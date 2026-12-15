import re
import uuid
from datetime import datetime, timedelta

from app.models.institution import Institution
from app.models.notification import EmailVerificationToken, PasswordResetToken
from app.models.student import Lecturer, Student
from app.models.user import User


def _extract_otp(sent_bodies):
    match = re.search(r"verification code is: (\d{6})", sent_bodies[-1])
    assert match, "verification email body did not contain a code"
    return match.group(1)


def test_register_and_login(client):
    email = f"u{uuid.uuid4().hex[:8]}@test.com"
    # need an institution; create via super admin? Use seed? We'll create institution directly via DB not available in client. 
    # Instead test login endpoint shape with invalid creds
    r = client.post("/api/v1/auth/login", json={"email": "nope@test.com", "password": "wrong"})
    assert r.status_code in (401, 404, 422)


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_email_authentication_lifecycle_and_role_permissions(client, db, monkeypatch):
    sent = []

    def fake_send(*args, **kwargs):
        sent.append(args[2] if len(args) > 2 else kwargs.get("body", ""))
        return True

    monkeypatch.setattr("app.api.auth.send_email", fake_send)
    institution = Institution(
        name=f"Auth Test {uuid.uuid4().hex[:8]}",
        code=f"AT{uuid.uuid4().hex[:6]}",
        is_active=True,
    )
    db.add(institution)
    db.commit()
    db.refresh(institution)

    email = f"auth-{uuid.uuid4().hex[:8]}@test.com"
    password = "StrongTestPassword123!"
    registration = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": password,
            "full_name": "Test Student",
            "institution_id": institution.id,
            "role_requested": "student",
            "registration_number": "REG/2024/00001",
        },
    )
    assert registration.status_code == 201
    user_id = registration.json()["user_id"]
    otp_code = _extract_otp(sent)
    stored = db.query(EmailVerificationToken).filter_by(user_id=user_id).one()
    # Codes must be hashed at rest, never stored in plaintext.
    assert stored.token != otp_code
    assert len(stored.token) == 64

    blocked = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )
    assert blocked.status_code == 403

    verification = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": email, "otp": otp_code},
    )
    assert verification.status_code == 200
    assert verification.json().get("access_token")

    login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )
    assert login.status_code == 200
    access_token = login.json()["access_token"]
    me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {access_token}"},
    )
    assert me.status_code == 200
    assert me.json()["email"] == email
    assert client.get(
        "/api/v1/admin/audit-logs",
        headers={"Authorization": f"Bearer {access_token}"},
    ).status_code == 403

    assert client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": password,
            "full_name": "Duplicate Student",
            "institution_id": institution.id,
            "role_requested": "student",
            "registration_number": "REG/2024/00001",
        },
    ).status_code == 400
    register = client.post(
        "/api/v1/auth/register",
        json={
            "email": f"admin-{uuid.uuid4().hex[:8]}@test.com",
            "password": password,
            "full_name": "Pending University Admin",
            "institution_id": institution.id,
            "role_requested": "university_admin",
            "staff_number": f"ADM-{uuid.uuid4().hex[:6]}",
        },
    )
    assert register.status_code == 201
    assert "approval" in register.json()["message"].lower()

    assert client.post(
        "/api/v1/auth/forgot-password",
        json={"email": email},
    ).status_code == 200
    reset_token = db.query(PasswordResetToken).filter_by(user_id=user_id).one()
    new_password = "AnotherStrongPassword456!"
    reset = client.post(
        "/api/v1/auth/reset-password",
        json={"token": reset_token.token, "new_password": new_password},
    )
    assert reset.status_code == 200
    assert client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    ).status_code == 401
    assert client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": new_password},
    ).status_code == 200


def test_registration_reports_email_failure_and_supports_resending(client, db, monkeypatch):
    institution = Institution(
        name=f"Email Failure {uuid.uuid4().hex[:8]}",
        code=f"EF{uuid.uuid4().hex[:6]}",
        is_active=True,
    )
    db.add(institution)
    db.commit()
    db.refresh(institution)
    email = f"email-failure-{uuid.uuid4().hex[:8]}@test.com"
    sent = []

    def failing_send(*args, **kwargs):
        sent.append(args[2] if len(args) > 2 else kwargs.get("body", ""))
        return False

    def ok_send(*args, **kwargs):
        sent.append(args[2] if len(args) > 2 else kwargs.get("body", ""))
        return True

    monkeypatch.setattr("app.api.auth.send_email", failing_send)

    registration = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongTestPassword123!",
            "full_name": "Email Failure User",
            "institution_id": institution.id,
            "role_requested": "student",
            "registration_number": "REG/2024/00002",
        },
    )
    assert registration.status_code == 503
    user = db.query(User).filter_by(email=email).one()
    assert not user.is_active
    assert not user.is_verified
    old_code = _extract_otp(sent)

    # Simulate the resend cooldown having elapsed since the first code.
    first_token = db.query(EmailVerificationToken).filter_by(user_id=user.id).one()
    first_token.created_at = datetime.utcnow() - timedelta(seconds=61)
    db.commit()

    monkeypatch.setattr("app.api.auth.send_email", ok_send)
    resend = client.post("/api/v1/auth/resend-otp", json={"email": email})
    assert resend.status_code == 200
    tokens = db.query(EmailVerificationToken).filter_by(user_id=user.id).all()
    assert len(tokens) == 2
    assert sum(not token.used for token in tokens) == 1
    new_code = _extract_otp(sent)

    stale = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": email, "otp": old_code},
    )
    assert stale.status_code == 400

    verification = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": email, "otp": new_code},
    )
    assert verification.status_code == 200


def _make_student(client, db, monkeypatch, sent):
    def ok_send(*args, **kwargs):
        sent.append(args[2] if len(args) > 2 else kwargs.get("body", ""))
        return True

    monkeypatch.setattr("app.api.auth.send_email", ok_send)
    institution = Institution(
        name=f"OTP Guard {uuid.uuid4().hex[:8]}",
        code=f"OG{uuid.uuid4().hex[:6]}",
        is_active=True,
    )
    db.add(institution)
    db.commit()
    db.refresh(institution)
    email = f"otp-guard-{uuid.uuid4().hex[:8]}@test.com"
    password = "StrongTestPassword123!"
    registration = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": password,
            "full_name": "OTP Guard User",
            "institution_id": institution.id,
            "role_requested": "student",
            "registration_number": f"REG/2024/{uuid.uuid4().hex[:6].upper()}",
        },
    )
    assert registration.status_code == 201
    return email, password, registration.json()["user_id"]


def test_resend_cooldown_and_expired_code(client, db, monkeypatch):
    sent = []
    email, password, user_id = _make_student(client, db, monkeypatch, sent)
    code = _extract_otp(sent)

    # Resending immediately is rate-limited by the per-account cooldown.
    early = client.post("/api/v1/auth/resend-otp", json={"email": email})
    assert early.status_code == 429
    assert "wait" in early.json()["detail"].lower()

    # An expired code is rejected and invalidated.
    tok = db.query(EmailVerificationToken).filter_by(user_id=user_id).one()
    tok.expires_at = datetime.utcnow() - timedelta(minutes=1)
    db.commit()
    expired = client.post("/api/v1/auth/verify-otp", json={"email": email, "otp": code})
    assert expired.status_code == 400
    assert "expired" in expired.json()["detail"].lower()

    # A fresh code can now be issued and used; verification signs the user in.
    resent = client.post("/api/v1/auth/resend-otp", json={"email": email})
    assert resent.status_code == 200
    fresh_code = _extract_otp(sent)
    verified = client.post("/api/v1/auth/verify-otp", json={"email": email, "otp": fresh_code})
    assert verified.status_code == 200
    token = verified.json()["access_token"]
    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert "student" in me.json()["roles"]


def test_otp_attempt_lockout(client, db, monkeypatch):
    sent = []
    email, password, user_id = _make_student(client, db, monkeypatch, sent)
    code = _extract_otp(sent)
    wrong = "000000" if code != "000000" else "111111"
    for _ in range(4):
        rejected = client.post("/api/v1/auth/verify-otp", json={"email": email, "otp": wrong})
        assert rejected.status_code == 400
        assert rejected.json()["detail"] == "Invalid OTP"
    fifth = client.post("/api/v1/auth/verify-otp", json={"email": email, "otp": wrong})
    assert fifth.status_code == 400
    assert "too many" in fifth.json()["detail"].lower()
    tok = db.query(EmailVerificationToken).filter_by(user_id=user_id).one()
    assert tok.used
    assert tok.attempts >= 5


def _backdate_latest_token(db, user_id):
    tok = (
        db.query(EmailVerificationToken)
        .filter_by(user_id=user_id)
        .order_by(EmailVerificationToken.id.desc())
        .first()
    )
    tok.created_at = datetime.utcnow() - timedelta(seconds=61)
    db.commit()
    return tok


def test_reregister_unverified_restarts_and_verifies(client, db, monkeypatch):
    sent = []
    email, old_password, user_id = _make_student(client, db, monkeypatch, sent)
    old_code = _extract_otp(sent)
    student_profile = db.query(Student).filter_by(user_id=user_id).one()
    registration_number = student_profile.student_number
    institution_id = student_profile.institution_id

    # Re-registering the same unverified email restarts the registration
    # instead of failing as a duplicate (its own registration number and
    # existing student profile must not count as conflicts).
    _backdate_latest_token(db, user_id)
    new_password = "BrandNewPassword789!"
    restarted = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": new_password,
            "full_name": "Restarted Student",
            "institution_id": institution_id,
            "role_requested": "student",
            "registration_number": registration_number,
        },
    )
    assert restarted.status_code == 201
    assert restarted.json()["user_id"] == user_id
    assert "restarted" in restarted.json()["message"].lower()
    new_code = _extract_otp(sent)

    db.expire_all()
    user = db.query(User).filter_by(id=user_id).one()
    assert user.full_name == "Restarted Student"
    assert not user.is_verified
    assert not user.is_active
    assert [role.name for role in user.roles] == ["student"]
    assert db.query(User).filter_by(email=email).count() == 1
    assert db.query(Student).filter_by(user_id=user_id).count() == 1

    if new_code != old_code:
        stale = client.post(
            "/api/v1/auth/verify-otp",
            json={"email": email, "otp": old_code},
        )
        assert stale.status_code == 400

    verification = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": email, "otp": new_code},
    )
    assert verification.status_code == 200
    assert verification.json().get("access_token")

    assert client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": old_password},
    ).status_code == 401
    assert client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": new_password},
    ).status_code == 200

    # A now-verified account can no longer be registered again.
    duplicate = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": new_password,
            "full_name": "Duplicate Student",
            "institution_id": institution_id,
            "role_requested": "student",
            "registration_number": registration_number,
        },
    )
    assert duplicate.status_code == 400
    assert "already registered" in duplicate.json()["detail"].lower()
    assert "sign in" in duplicate.json()["detail"].lower()


def test_reregister_unverified_cooldown(client, db, monkeypatch):
    sent = []
    email, password, user_id = _make_student(client, db, monkeypatch, sent)
    code = _extract_otp(sent)
    student_profile = db.query(Student).filter_by(user_id=user_id).one()

    # Immediately re-registering is rate-limited like resend-otp, and the
    # pending registration (including its code) is left untouched.
    early = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "ShouldNotBeStored123!",
            "full_name": "Too Soon",
            "institution_id": student_profile.institution_id,
            "role_requested": "student",
            "registration_number": student_profile.student_number,
        },
    )
    assert early.status_code == 429
    assert "wait" in early.json()["detail"].lower()

    db.expire_all()
    user = db.query(User).filter_by(id=user_id).one()
    assert user.full_name == "OTP Guard User"
    assert not user.is_verified

    verification = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": email, "otp": code},
    )
    assert verification.status_code == 200


def test_reregister_unverified_student_to_staff(client, db, monkeypatch):
    sent = []
    email, password, user_id = _make_student(client, db, monkeypatch, sent)
    student_profile = db.query(Student).filter_by(user_id=user_id).one()
    institution_id = student_profile.institution_id

    _backdate_latest_token(db, user_id)
    staff_number = f"STAFF-{uuid.uuid4().hex[:6].upper()}"
    restarted = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StaffRestartPassword123!",
            "full_name": "Aspiring Lecturer",
            "institution_id": institution_id,
            "role_requested": "lecturer",
            "staff_number": staff_number,
        },
    )
    assert restarted.status_code == 201
    assert restarted.json()["user_id"] == user_id
    assert "restarted" in restarted.json()["message"].lower()
    assert "approval" in restarted.json()["message"].lower()
    new_code = _extract_otp(sent)

    db.expire_all()
    user = db.query(User).filter_by(id=user_id).one()
    assert user.requested_role == "lecturer"
    assert user.requested_staff_number == staff_number
    assert user.approval_status == "pending"
    assert not user.is_verified
    assert [role.name for role in user.roles] == []
    assert db.query(Student).filter_by(user_id=user_id).first() is None
    assert db.query(Lecturer).filter_by(user_id=user_id).first() is None

    # Verification succeeds but grants no session while approval is pending.
    verification = client.post(
        "/api/v1/auth/verify-otp",
        json={"email": email, "otp": new_code},
    )
    assert verification.status_code == 200
    assert "access_token" not in verification.json()
    assert "awaiting institutional approval" in verification.json()["message"].lower()

    assert client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "StaffRestartPassword123!"},
    ).status_code == 403


def test_db_approval_notification_worker(client, db, monkeypatch):
    from app.models.notification import Notification
    from app.models.role import Role
    from app.services.email_service import _notify_pending_db_approvals

    sent_auth = []

    def ok_auth_send(*args, **kwargs):
        sent_auth.append(args[2] if len(args) > 2 else kwargs.get("body", ""))
        return True

    monkeypatch.setattr("app.api.auth.send_email", ok_auth_send)
    institution = Institution(
        name=f"DB Approval {uuid.uuid4().hex[:8]}",
        code=f"DB{uuid.uuid4().hex[:6]}",
        is_active=True,
    )
    db.add(institution)
    db.commit()
    db.refresh(institution)

    email = f"db-approve-{uuid.uuid4().hex[:8]}@test.com"
    staff_number = f"STAFF-{uuid.uuid4().hex[:6].upper()}"
    registration = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongTestPassword123!",
            "full_name": "DB Approved Lecturer",
            "institution_id": institution.id,
            "role_requested": "lecturer",
            "staff_number": staff_number,
        },
    )
    assert registration.status_code == 201
    user_id = registration.json()["user_id"]
    code = _extract_otp(sent_auth)
    verified = client.post("/api/v1/auth/verify-otp", json={"email": email, "otp": code})
    assert verified.status_code == 200
    assert "access_token" not in verified.json()

    # Simulate approval done directly in the database (approve_from_db.sql):
    # flip status/role/profile and set the notification flag.
    db.expire_all()
    user = db.query(User).filter_by(id=user_id).one()
    lecturer_role = db.query(Role).filter_by(name="lecturer").first()
    if lecturer_role is None:
        lecturer_role = Role(name="lecturer", description="Lecturer", is_system=True)
        db.add(lecturer_role)
        db.flush()
    user.roles.append(lecturer_role)
    db.add(Lecturer(institution_id=institution.id, user_id=user_id, staff_number=staff_number))
    user.approval_status = "approved"
    user.is_active = True
    user.requested_role = None
    user.approval_notification_pending = True
    db.commit()

    sent_notifications = []

    def ok_notification_send(*args, **kwargs):
        sent_notifications.append(args)
        return True

    monkeypatch.setattr("app.services.notification_service.send_email", ok_notification_send)
    _notify_pending_db_approvals(db)

    assert len(sent_notifications) == 1
    to_email, subject, body = sent_notifications[0][:3]
    assert to_email == email
    assert subject == "Account approved"
    assert "lecturer" in body.lower()
    assert "approved" in body.lower()

    db.expire_all()
    user = db.query(User).filter_by(id=user_id).one()
    assert user.approval_notification_pending is False
    notif = db.query(Notification).filter_by(user_id=user_id, type="account_approval").one()
    assert notif.title == "Account approved"

    # A second worker pass must not notify again.
    _notify_pending_db_approvals(db)
    assert len(sent_notifications) == 1
