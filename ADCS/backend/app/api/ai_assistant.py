from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.core.security import get_current_user
from app.models.user import User

router = APIRouter(prefix="/ai", tags=["AI Assistant"])


class ChatRequest(BaseModel):
    message: str


_KNOWLEDGE = {
    "register": (
        "To create an ADCS account, go to /register, select your institution, choose your account type, and provide your details. "
        "Students must enter their registration number; staff roles (lecturer, registrar, compliance officer, university admin) "
        "require a staff number and institutional approval before sign-in. After registering, check your email for a 6-digit "
        "verification code and enter it on the verification screen. Super Administrator accounts are provisioned by platform setup."
    ),
    "verify": (
        "After registering, a 6-digit verification code is sent to your email. Enter it on the email verification screen to activate your account. "
        "The code expires in 10 minutes. If you did not receive it, use Resend OTP or check your spam folder. "
        "Once verified, student accounts can sign in immediately; staff accounts remain pending until approved by your institution."
    ),
    "login": (
        "Sign in at /login with your email and password. Your account must be email-verified and active. "
        "Staff accounts also need approval status 'approved' before sign-in is allowed. "
        "If your account is pending, rejected, or inactive, you will be told why and what to do next."
    ),
    "approval": (
        "Staff role requests (lecturer, registrar, compliance officer, university admin) require institutional approval. "
        "Approvers can review pending account requests at the admin account-requests panel and approve or reject each one. "
        "University administrator approvals additionally require a Super Administrator. "
        "Students do not need approval after email verification."
    ),
    "compliance": (
        "ADCS tracks academic compliance including attendance, assessment submission, GPA, and open compliance cases. "
        "Each student has a risk score computed from these factors, with rule-based thresholds configurable per institution. "
        "Lecturers and compliance officers can view compliance cases and risk assessments for their students."
    ),
    "attendance": (
        "Attendance is recorded per course session and contributes to each student's compliance risk score. "
        "The default attendance threshold is 75%, configurable per institution. Below-threshold attendance raises the risk score."
    ),
    "assessment": (
        "Assessments record whether each student submitted their work by the due date. Missed assessments increase the compliance risk score. "
        "The default threshold allows up to 2 missed assessments before contributing to risk."
    ),
    "risk": (
        "A student's risk score combines attendance, missed assessments, GPA, and open compliance cases into a 0-100 score. "
        "Scores below 30 are Low, 30-59 are Moderate, and 60+ are High. Each level has recommended actions such as advising meetings, "
        "early-warning notifications, or monitoring. Lecturers and compliance officers can view risk assessments."
    ),
    "student_profile": (
        "Students can view their profile at /dashboard/student/profile, which includes personal details, enrollment, program, "
        "attendance rate, GPA, risk level, compliance cases, and appeals. Settings are available under the Settings tab."
    ),
    "settings": (
        "In Settings you can update your profile, change your email (with verification), change your password, manage active sessions, "
        "set notification and privacy preferences, and request account deactivation. Changes to sensitive actions are audited."
    ),
    "notifications": (
        "ADCS sends notifications for account verification, approval decisions, compliance alerts, and announcements. "
        "You can view unread notifications from the bell icon and manage delivery preferences in Settings. "
        "Email delivery depends on SMTP configuration; in development, email bodies are logged when SMTP is not configured."
    ),
    "roles": (
        "ADCS roles: Student, Lecturer, Registrar, Compliance Officer, University Admin, and Super Administrator. "
        "Students access their own records and risk status. Lecturers manage courses and view student risk. "
        "Registrars and Compliance Officers oversee compliance cases and approvals. University Admins manage institution-level settings. "
        "Super Administrators provision platform-level accounts and approve university admins."
    ),
    "institution": (
        "Each user belongs to an institution. During registration you select from active institutions in your region. "
        "Institutions configure their own compliance thresholds (attendance, missed assessments, GPA) and approve staff account requests. "
        "Data is scoped by institution so users only see their own institution's records."
    ),
    "google": (
        "Google Sign-In is available for student registration only. Select your institution, choose Student, and click Continue with Google. "
        "A Google account matching your email is required. Staff roles cannot register via Google."
    ),
}


def _match_topic(message: str) -> str:
    m = message.lower()
    topics = [
        ("register", ["register", "signup", "sign up", "create account", "new account"]),
        ("verify", ["verify", "verification", "otp", "code", "email code"]),
        ("login", ["login", "sign in", "signin", "password", "signin"]),
        ("approval", ["approv", "pending", "reject", "staff approval", "institutional approval"]),
        ("compliance", ["compliance", "rule", "policy"]),
        ("attendance", ["attendance", "present", "absent", "late"]),
        ("assessment", ["assessment", "exam", "assignment", "submitted", "missed"]),
        ("risk", ["risk", "risk score", "risk level"]),
        ("student_profile", ["profile", "student profile", "my record"]),
        ("settings", ["setting", "change email", "change password", "deactivat", "privacy"]),
        ("notifications", ["notification", "bell", "alert", "announcement"]),
        ("roles", ["role", "student", "lecturer", "registrar", "compliance officer", "university admin", "super admin"]),
        ("institution", ["institution", "college", "university", "school"]),
        ("google", ["google", "sign in with google"]),
    ]
    for topic, keywords in topics:
        if any(k in m for k in keywords):
            return topic
    return "general"


def _reply(message: str, role: str, full_name: str) -> str:
    topic = _match_topic(message)
    base = _KNOWLEDGE.get(topic, _KNOWLEDGE["general"]) if topic in _KNOWLEDGE else ""
    if topic == "general":
        base = (
            "I can help with ADCS questions about registration, email verification, login, staff approvals, "
            "compliance, attendance, assessments, risk scores, student profiles, settings, notifications, roles, and institutions. "
            "Ask me something like 'How do I register?' or 'What is my risk score?'"
        )
    role_hint = ""
    if role == "student":
        role_hint = " As a student, you can view your profile, attendance, assessments, risk score, and compliance cases."
    elif role in ("lecturer", "registrar", "compliance_officer"):
        role_hint = f" As a {role.replace('_', ' ')}, you can manage students, compliance cases, and approvals within your institution."
    elif role == "university_admin":
        role_hint = " As a university admin, you manage institution-level settings and oversee approvals."
    elif role == "super_admin":
        role_hint = " As a super administrator, you provision platform accounts and approve university admins."
    return f"Hello {full_name}. {base}{role_hint}"


@router.post("/chat")
def chat(payload: ChatRequest, current_user: User = Depends(get_current_user)):
    roles = [r.name for r in current_user.roles]
    role = roles[0] if roles else "student"
    return {
        "reply": _reply(payload.message, role, current_user.full_name),
        "role": role,
    }
