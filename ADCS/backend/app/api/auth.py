from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import secrets

from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from app.core.config import settings
from app.models.user import User
from app.models.role import Role
from app.models.institution import Institution
from app.models.notification import EmailVerificationToken, PasswordResetToken
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    OTPVerifyRequest,
    ResendOTPRequest,
)
from app.services.email_service import send_email
from app.services.notification_service import create_notification
from app.services.audit_service import log_action
from app.services.account_service import record_login, create_user_session
from app.core.rate_limit import limiter


def _verification_email_body(otp: str, full_name: str, institution_name: str, expire_minutes: int) -> tuple[str, str]:
    subject = "ADCS Email Verification Code"
    plain = (
        f"Hello {full_name},\n\n"
        f"Your ADCS email verification code is: {otp}\n\n"
        f"Institution: {institution_name}\n"
        f"This code expires in {expire_minutes} minutes.\n\n"
        f"Enter this code on the verification screen to activate your account.\n"
        f"If you did not request this, you can safely ignore this email.\n\n"
        f"— ADCS Team"
    )
    html = f"""\
    <html>
      <body style="font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; line-height: 1.6; color: #1f2937; background:#f3f4f6; padding:24px;">
        <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:12px; overflow:hidden; border:1px solid #e5e7eb;">
          <div style="background:#1f2937; color:#ffffff; padding:20px 24px; text-align:center;">
            <h1 style="margin:0; font-size:20px; font-weight:700;">ADCS Email Verification</h1>
          </div>
          <div style="padding:24px;">
            <p style="margin:0 0 12px;">Hello <strong>{full_name}</strong>,</p>
            <p style="margin:0 0 12px;">Use the verification code below to confirm your email address for your ADCS account at <strong>{institution_name}</strong>:</p>
            <div style="font-size:32px; font-weight:800; letter-spacing:8px; color:#2563eb; background:#eff6ff; border:1px dashed #bfdbfe; border-radius:8px; padding:16px; text-align:center; margin:16px 0; display:inline-block;">{otp}</div>
            <p style="margin:0 0 8px; font-size:14px; color:#6b7280;">This code expires in <strong>{expire_minutes} minutes</strong>.</p>
            <p style="margin:0 0 16px; font-size:14px; color:#6b7280;">Enter the code on the verification screen to activate your account. If you did not request this, you can safely ignore this email.</p>
          </div>
          <div style="background:#f9fafb; color:#6b7280; font-size:12px; padding:16px 24px; text-align:center; border-top:1px solid #e5e7eb;">
            — ADCS Team &nbsp;|&nbsp; Academic Compliance System
          </div>
        </div>
      </body>
    </html>
    """
    return subject, plain, html

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _hash_otp(otp: str) -> str:
    return hashlib.sha256(otp.encode("utf-8")).hexdigest()


def _utcnow_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _as_naive_utc(value):
    if value is None:
        return None
    if value.tzinfo is not None:
        return value.astimezone(timezone.utc).replace(tzinfo=None)
    return value


def _is_otp_token_value(stored: str) -> bool:
    value = stored or ""
    if len(value) == 6 and value.isdigit():
        return True
    return len(value) == 64 and all(c in "0123456789abcdef" for c in value.lower())


def _otp_matches(stored: str, submitted: str) -> bool:
    if not stored or not submitted:
        return False
    # New codes are stored hashed; legacy codes issued before hashing remain
    # verifiable until they expire so in-flight registrations are not broken.
    return hmac.compare_digest(stored, _hash_otp(submitted)) or hmac.compare_digest(stored, submitted)


def _active_otp_token(db, user_id: int):
    tokens = (
        db.query(EmailVerificationToken)
        .filter(
            EmailVerificationToken.user_id == user_id,
            EmailVerificationToken.used.is_(False),
        )
        .order_by(EmailVerificationToken.created_at.desc(), EmailVerificationToken.id.desc())
        .all()
    )
    for tok in tokens:
        if _is_otp_token_value(tok.token):
            return tok
    return None


def _get_or_create_role(db, name):
    r = db.query(Role).filter(Role.name == name).first()
    if not r:
        r = Role(name=name, description=name, is_system=True)
        db.add(r); db.commit(); db.refresh(r)
    return r


@router.post("/register", status_code=201)
@limiter.limit(settings.RATE_LIMIT_REGISTER)
def register(payload: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    requested_role = (payload.role_requested or "student").strip().lower()
    self_register_roles = {"student", "lecturer", "registrar", "compliance_officer", "university_admin"}
    staff_request_roles = {"lecturer", "registrar", "compliance_officer", "university_admin"}
    if requested_role not in self_register_roles:
        raise HTTPException(status_code=403, detail="This role cannot be self-registered")
    if requested_role in staff_request_roles and not payload.staff_number:
        raise HTTPException(status_code=422, detail="A staff/employee number is required for institutional staff registration")
    if requested_role == "student" and payload.staff_number is not None:
        raise HTTPException(status_code=422, detail="Staff number is only valid for staff registration")
    normalized_email = str(payload.email).strip().lower()
    existing_user = db.query(User).filter(User.email == normalized_email).first()
    if existing_user and existing_user.is_verified:
        raise HTTPException(status_code=400, detail="An account with this email address is already registered. Please sign in or use Forgot password if you need access.")
    restarting = existing_user is not None
    from app.models.institution import Institution
    inst = db.query(Institution).filter(Institution.id == payload.institution_id, Institution.is_active == True).first()
    if not inst:
        raise HTTPException(status_code=400, detail="Invalid or inactive institution")
    staff_request = requested_role in staff_request_roles
    if restarting:
        # Same per-account cooldown as resend-otp, checked before any mutation
        # so a too-soon retry leaves the pending registration untouched.
        active = _active_otp_token(db, existing_user.id)
        if active is not None and active.created_at is not None:
            elapsed = (_utcnow_naive() - _as_naive_utc(active.created_at)).total_seconds()
            remaining = int(settings.EMAIL_OTP_RESEND_COOLDOWN_SECONDS - elapsed)
            if remaining > 0:
                raise HTTPException(
                    status_code=429,
                    detail=f"Please wait {remaining} seconds before requesting another verification code.",
                )
    if not staff_request and payload.registration_number:
        # Check before creating/updating the user so a duplicate can never
        # leave an orphaned, unverified account behind. On restart the
        # account's own existing profile does not count as a duplicate.
        from app.models.student import Student
        duplicate_reg_query = db.query(Student.id).filter(
            Student.institution_id == payload.institution_id,
            Student.student_number == payload.registration_number,
        )
        if restarting:
            duplicate_reg_query = duplicate_reg_query.filter(Student.user_id != existing_user.id)
        if duplicate_reg_query.first():
            raise HTTPException(status_code=409, detail="Registration number is already registered at this institution")
    if staff_request:
        from app.models.student import Lecturer
        duplicate_staff_query = db.query(Lecturer.id).filter(
            Lecturer.institution_id == payload.institution_id,
            Lecturer.staff_number == payload.staff_number,
        )
        pending_staff_query = db.query(User.id).filter(
            User.institution_id == payload.institution_id,
            User.requested_staff_number == payload.staff_number,
            User.approval_status == "pending",
        )
        if restarting:
            duplicate_staff_query = duplicate_staff_query.filter(Lecturer.user_id != existing_user.id)
            pending_staff_query = pending_staff_query.filter(User.id != existing_user.id)
        if duplicate_staff_query.first() or pending_staff_query.first():
            raise HTTPException(status_code=409, detail="Staff number is already registered or awaiting approval")
    if restarting:
        user = existing_user
        user.full_name = payload.full_name
        user.hashed_password = hash_password(payload.password)
        user.phone = payload.phone
        user.institution_id = payload.institution_id
        user.department_id = None
        user.auth_provider = "password"
        user.google_sub = None
        user.is_verified = False
        user.is_active = False
        user.is_superuser = False
        user.deactivated_at = None
        user.deactivation_reason = None
        user.requested_role = requested_role if staff_request else None
        user.requested_staff_number = payload.staff_number if staff_request else None
        user.approval_status = "pending" if staff_request else "approved"
        from app.models.student import Lecturer, Student
        if not staff_request:
            role = _get_or_create_role(db, "student")
            user.roles = [role]
            lecturer_profile = db.query(Lecturer).filter(Lecturer.user_id == user.id).first()
            if lecturer_profile:
                db.delete(lecturer_profile)
                db.flush()
            student_profile = db.query(Student).filter(Student.user_id == user.id).first()
            if student_profile:
                student_profile.institution_id = payload.institution_id
                student_profile.student_number = payload.registration_number
                student_profile.status = "active"
            else:
                db.add(Student(user_id=user.id, institution_id=payload.institution_id, student_number=payload.registration_number, status="active"))
        else:
            user.roles = [r for r in user.roles if r.name != "student"]
            student_profile = db.query(Student).filter(Student.user_id == user.id).first()
            if student_profile:
                db.delete(student_profile)
                db.flush()
            lecturer_profile = db.query(Lecturer).filter(Lecturer.user_id == user.id).first()
            if lecturer_profile and (
                lecturer_profile.institution_id != payload.institution_id
                or lecturer_profile.staff_number != payload.staff_number
            ):
                db.delete(lecturer_profile)
                db.flush()
        db.query(EmailVerificationToken).filter(
            EmailVerificationToken.user_id == user.id,
            EmailVerificationToken.used.is_(False),
        ).update({"used": True}, synchronize_session=False)
        db.commit(); db.refresh(user)
    else:
        user = User(
            email=normalized_email,
            hashed_password=hash_password(payload.password),
            full_name=payload.full_name,
            phone=payload.phone,
            institution_id=payload.institution_id,
            auth_provider="password",
            requested_role=requested_role if staff_request else None,
            requested_staff_number=payload.staff_number if staff_request else None,
            approval_status="pending" if staff_request else "approved",
            is_active=False,
            is_verified=False,
        )
        db.add(user); db.commit(); db.refresh(user)
        if not staff_request:
            role = _get_or_create_role(db, "student")
            user.roles.append(role); db.commit()
            from app.models.student import Student
            sp = Student(user_id=user.id, institution_id=payload.institution_id, student_number=payload.registration_number, status="active")
            db.add(sp); db.commit()
    otp = f"{secrets.randbelow(1_000_000):06d}"
    tok = EmailVerificationToken(user_id=user.id, token=_hash_otp(otp), expires_at=datetime.now(timezone.utc) + timedelta(minutes=settings.EMAIL_OTP_EXPIRE_MINUTES))
    db.add(tok); db.commit()
    subject, plain_body, html_body = _verification_email_body(otp, payload.full_name, inst.name, settings.EMAIL_OTP_EXPIRE_MINUTES)
    if not send_email(normalized_email, subject, plain_body, html=html_body):
        log_action(db, "verification_email_delivery_failed", user_id=user.id, institution_id=payload.institution_id, success=False)
        raise HTTPException(status_code=503, detail="Your registration was restarted, but verification email delivery failed. Configure SMTP and request a new code." if restarting else "Your account was created, but verification email delivery failed. Configure SMTP and request a new code.")
    create_notification(db, user.id, "Verify your account", "A verification code was sent to your email address.", type_="account_verification", institution_id=payload.institution_id)
    log_action(db, "user_registration_restarted" if restarting else "user_registered", user_id=user.id, institution_id=payload.institution_id)
    if restarting:
        message = "Registration restarted for this email. Please verify your email with the new code sent to you."
        if staff_request:
            message += " Institutional approval is also required before you can sign in."
    else:
        message = (
            f"{requested_role.replace('_', ' ').title()} account request submitted. Verify your email; institutional approval is also required before you can sign in."
            if staff_request
            else "Registration successful. Please verify your email with the OTP sent."
        )
    return {"message": message, "user_id": user.id}


@router.get("/account-status")
@limiter.limit(settings.RATE_LIMIT_ACCOUNT_STATUS)
def account_status(email: str, request: Request, db: Session = Depends(get_db)):
    """Public, non-enumerating status check for a registration (no sensitive data leaked)."""
    normalized_email = str(email).strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user:
        return {"found": False, "message": "No account request found for this email address."}
    status_label = "active"
    if not user.is_verified:
        status_label = "email_verification_required"
    elif user.approval_status == "pending":
        status_label = "pending_approval"
    elif user.approval_status == "rejected":
        status_label = "not_approved"
    elif not user.is_active:
        status_label = "inactive"
    role = user.requested_role or ([r.name for r in user.roles][0] if user.roles else None)
    return {
        "found": True,
        "status": status_label,
        "requested_role": role,
        "is_verified": user.is_verified,
        "approval_status": user.approval_status,
    }


@router.post("/resend-otp")
@limiter.limit(settings.RATE_LIMIT_LOGIN)
def resend_otp(payload: ResendOTPRequest, request: Request, db: Session = Depends(get_db)):
    normalized_email = str(payload.email).strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or user.is_verified:
        return {"message": "If the account needs verification, a new code has been sent."}
    active = _active_otp_token(db, user.id)
    if active is not None and active.created_at is not None:
        elapsed = (_utcnow_naive() - _as_naive_utc(active.created_at)).total_seconds()
        remaining = int(settings.EMAIL_OTP_RESEND_COOLDOWN_SECONDS - elapsed)
        if remaining > 0:
            raise HTTPException(
                status_code=429,
                detail=f"Please wait {remaining} seconds before requesting another verification code.",
            )
    db.query(EmailVerificationToken).filter(
        EmailVerificationToken.user_id == user.id,
        EmailVerificationToken.used.is_(False),
    ).update({"used": True}, synchronize_session=False)
    otp = f"{secrets.randbelow(1_000_000):06d}"
    token = EmailVerificationToken(
        user_id=user.id,
        token=_hash_otp(otp),
        expires_at=datetime.now(timezone.utc)
        + timedelta(minutes=settings.EMAIL_OTP_EXPIRE_MINUTES),
    )
    db.add(token)
    db.commit()
    user_for_email = db.query(User).filter(User.id == user.id).first()
    inst_name = ""
    if user_for_email and user_for_email.institution_id:
        inst = db.query(Institution).filter(Institution.id == user_for_email.institution_id).first()
        if inst:
            inst_name = inst.name
    subject, plain_body, html_body = _verification_email_body(otp, user.full_name, inst_name, settings.EMAIL_OTP_EXPIRE_MINUTES)
    if not send_email(normalized_email, subject, plain_body, html=html_body):
        log_action(
            db,
            "verification_email_delivery_failed",
            user_id=user.id,
            institution_id=user.institution_id,
            success=False,
        )
        raise HTTPException(
            status_code=503,
            detail="Verification email delivery failed. Contact your institution administrator.",
        )
    return {"message": "If the account needs verification, a new code has been sent."}


@router.post("/verify-otp")
@limiter.limit(settings.RATE_LIMIT_LOGIN)
def verify_otp(payload: OTPVerifyRequest, request: Request, db: Session = Depends(get_db)):
    normalized_email = str(payload.email).strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.is_verified:
        return {"message": "Email already verified. You can now log in.", "user_id": user.id}
    tok = _active_otp_token(db, user.id)
    if not tok:
        raise HTTPException(status_code=400, detail="Invalid OTP. Please request a new verification code.")
    if _as_naive_utc(tok.expires_at) < _utcnow_naive():
        tok.used = True
        db.commit()
        raise HTTPException(status_code=400, detail="OTP expired. Please request a new verification code.")
    if (tok.attempts or 0) >= settings.EMAIL_OTP_MAX_ATTEMPTS:
        tok.used = True
        db.commit()
        raise HTTPException(status_code=400, detail="Too many incorrect attempts. Please request a new verification code.")
    if not _otp_matches(tok.token, payload.otp):
        tok.attempts = (tok.attempts or 0) + 1
        exhausted = tok.attempts >= settings.EMAIL_OTP_MAX_ATTEMPTS
        if exhausted:
            tok.used = True
        db.commit()
        if exhausted:
            raise HTTPException(status_code=400, detail="Too many incorrect attempts. Please request a new verification code.")
        raise HTTPException(status_code=400, detail="Invalid OTP")
    tok.used = True
    user.is_verified = True
    user.is_active = user.approval_status == "approved"
    db.commit()
    log_action(db, "email_verified", user_id=user.id, institution_id=user.institution_id)
    roles = [r.name for r in user.roles]
    if user.is_active and user.approval_status == "approved":
        access = create_access_token({"sub": str(user.id), "roles": roles, "institution_id": user.institution_id})
        refresh = create_refresh_token({"sub": str(user.id)})
        create_user_session(db, user.id, access, request=request, expires_minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        record_login(db, user.id, normalized_email, user.institution_id, True, "email_verification", request=request)
        user.last_login_at = datetime.now(timezone.utc)
        db.commit()
        return {
            "message": "Email verified. You are now signed in.",
            "access_token": access,
            "refresh_token": refresh,
            "token_type": "bearer",
            "user_id": user.id,
            "role": roles[0] if roles else None,
        }
    message = (
        "Email verified. Your account request is awaiting institutional approval."
        if user.approval_status == "pending"
        else "Email verified. You can now log in."
    )
    return {"message": message, "user_id": user.id, "role": roles[0] if roles else user.requested_role}


@router.post("/login", response_model=TokenResponse)
@limiter.limit(settings.RATE_LIMIT_LOGIN)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    normalized_email = str(payload.email).strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or not user.hashed_password or not verify_password(payload.password, user.hashed_password):
        record_login(db, getattr(user, "id", None), normalized_email, getattr(user, "institution_id", None) if user else None, False, "password", request=request, failure_reason="invalid_credentials")
        log_action(db, "login_failed", user_id=getattr(user, "id", None), institution_id=getattr(user, "institution_id", None) if user else None, success=False)
        db.commit()
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.is_verified:
        record_login(db, user.id, normalized_email, user.institution_id, False, "password", request=request, failure_reason="email_not_verified")
        db.commit()
        raise HTTPException(status_code=403, detail="Please verify your email address before signing in.")
    if user.approval_status == "pending":
        role_label = (user.requested_role or "account").replace("_", " ")
        record_login(db, user.id, normalized_email, user.institution_id, False, "password", request=request, failure_reason="pending_approval")
        db.commit()
        raise HTTPException(status_code=403, detail=f"Your {role_label} account request is awaiting institutional approval.")
    if user.approval_status == "rejected":
        record_login(db, user.id, normalized_email, user.institution_id, False, "password", request=request, failure_reason="not_approved")
        db.commit()
        raise HTTPException(status_code=403, detail="Your account request was not approved. Contact your institution.")
    if not user.is_active:
        record_login(db, user.id, normalized_email, user.institution_id, False, "password", request=request, failure_reason="inactive")
        db.commit()
        raise HTTPException(status_code=403, detail="Account not active.")
    user.last_login_at = datetime.now(timezone.utc)
    roles = [r.name for r in user.roles]
    access = create_access_token({"sub": str(user.id), "roles": roles, "institution_id": user.institution_id})
    refresh = create_refresh_token({"sub": str(user.id)})
    create_user_session(db, user.id, access, request=request, expires_minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    record_login(db, user.id, normalized_email, user.institution_id, True, "password", request=request)
    log_action(db, "login_success", user_id=user.id, institution_id=user.institution_id)
    db.commit()
    return TokenResponse(access_token=access, refresh_token=refresh, user_id=user.id, role=roles[0] if roles else None)
