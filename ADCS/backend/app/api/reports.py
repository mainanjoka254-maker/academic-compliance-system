from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import csv
import io

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.deps import require_roles
from app.core.deps import is_super_admin
from app.models.student import Student
from app.models.compliance_case import ComplianceCase
from app.models.risk import RiskAssessment, RiskAlert
from app.models.user import User
from app.models.notification import AuditLog
from app.models.academic import Course

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/institution-summary")
def institution_summary(db: Session = Depends(get_db), current_user=Depends(require_roles("university_admin", "registrar", "compliance_officer", "super_admin"))):
    inst_id = current_user.institution_id
    if is_super_admin(current_user):
        from app.models.institution import Institution
        return {
            "total_institutions": db.query(Institution).count(),
            "total_students": db.query(Student).count(),
            "total_users": db.query(User).count(),
            "active_cases": db.query(ComplianceCase).filter(ComplianceCase.status.notin_(["resolved", "closed"])).count(),
            "resolved_cases": db.query(ComplianceCase).filter(ComplianceCase.status.in_(["resolved", "closed"])).count(),
            "high_risk_students": db.query(RiskAssessment).filter(RiskAssessment.risk_level == "high").count(),
            "unread_alerts": db.query(RiskAlert).filter(RiskAlert.is_read.is_(False)).count(),
        }
    if inst_id is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="An institution is required")
    return {
        "total_students": db.query(Student).filter(Student.institution_id == inst_id).count(),
        "total_users": db.query(User).filter(User.institution_id == inst_id).count(),
        "active_cases": db.query(ComplianceCase).filter(ComplianceCase.institution_id == inst_id, ComplianceCase.status.notin_(["resolved", "closed"])).count(),
        "resolved_cases": db.query(ComplianceCase).filter(ComplianceCase.institution_id == inst_id, ComplianceCase.status.in_(["resolved", "closed"])).count(),
        "high_risk_students": db.query(RiskAssessment).filter(RiskAssessment.institution_id == inst_id, RiskAssessment.risk_level == "high").count(),
        "unread_alerts": db.query(RiskAlert).filter(RiskAlert.institution_id == inst_id, RiskAlert.is_read == False).count(),
    }


@router.get("/platform-summary")
def platform_summary(db: Session = Depends(get_db), current_user=Depends(require_roles("super_admin"))):
    from app.models.institution import Institution
    return {
        "total_institutions": db.query(Institution).count(),
        "active_institutions": db.query(Institution).filter(Institution.is_active == True).count(),
        "total_users": db.query(User).count(),
    }


# ── CSV export endpoints ───────────────────────────────────────────────
def _csv_response(rows: list[list], filename: str) -> StreamingResponse:
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerows(rows)
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/export/students.csv")
def export_students(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("university_admin", "registrar", "compliance_officer", "super_admin")),
):
    inst_id = current_user.institution_id
    if is_super_admin(current_user):
        inst_id = None
    q = db.query(Student)
    if inst_id is not None:
        q = q.filter(Student.institution_id == inst_id)
    rows = [["id", "student_number", "full_name", "email", "program", "year_of_study", "status", "gpa", "attendance_percentage"]]
    for s in q.all():
        user = db.query(User).filter(User.id == s.user_id).first()
        rows.append([
            s.id, s.student_number, user.full_name if user else "", user.email if user else "",
            s.program or "", s.year_of_study or "", s.status, s.gpa or "", s.attendance_percentage or "",
        ])
    return _csv_response(rows, "students.csv")


@router.get("/export/courses.csv")
def export_courses(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("university_admin", "registrar", "compliance_officer", "super_admin")),
):
    inst_id = current_user.institution_id
    if is_super_admin(current_user):
        inst_id = None
    q = db.query(Course)
    if inst_id is not None:
        q = q.filter(Course.institution_id == inst_id)
    rows = [["id", "code", "name", "credits", "department_id", "term_id", "lecturer_id", "program_id", "is_active"]]
    for c in q.all():
        rows.append([c.id, c.code, c.name, c.credits, c.department_id or "", c.term_id or "", c.lecturer_id or "", c.program_id or "", c.is_active])
    return _csv_response(rows, "courses.csv")


@router.get("/export/compliance-cases.csv")
def export_compliance_cases(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("university_admin", "registrar", "compliance_officer", "super_admin")),
):
    inst_id = current_user.institution_id
    if is_super_admin(current_user):
        inst_id = None
    q = db.query(ComplianceCase)
    if inst_id is not None:
        q = q.filter(ComplianceCase.institution_id == inst_id)
    rows = [["id", "case_number", "title", "status", "priority", "current_stage", "student_id", "created_at"]]
    for c in q.all():
        rows.append([c.id, c.case_number or "", c.title or "", c.status or "", c.priority or "", c.current_stage or "", c.student_id or "", str(c.created_at)])
    return _csv_response(rows, "compliance_cases.csv")


@router.get("/export/audit-logs.csv")
def export_audit_logs(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("university_admin", "registrar", "compliance_officer", "super_admin")),
):
    inst_id = current_user.institution_id
    if is_super_admin(current_user):
        inst_id = None
    q = db.query(AuditLog)
    if inst_id is not None:
        q = q.filter(AuditLog.institution_id == inst_id)
    rows = [["id", "action", "resource_type", "resource_id", "user_id", "ip_address", "success", "created_at"]]
    for l in q.order_by(AuditLog.created_at.desc()).limit(1000).all():
        rows.append([l.id, l.action, l.resource_type or "", l.resource_id or "", l.user_id or "", l.ip_address or "", l.success, str(l.created_at)])
    return _csv_response(rows, "audit_logs.csv")
