from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.core.deps import require_roles, ensure_institution_access, is_super_admin
from app.models.academic import ExamSession, Course, CourseEnrollment
from app.models.student import Lecturer, Student
from app.schemas.academic import (
    ExamSessionCreate,
    ExamSessionOut,
    ExamSessionUpdate,
)

router = APIRouter(prefix="/exams", tags=["Exams & Timetable"])


def _role_names(current_user) -> set[str]:
    return {role.name for role in current_user.roles}


def _ensure_timetable_access(db: Session, current_user, course_id: int) -> Course:
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    ensure_institution_access(current_user, course.institution_id)
    roles = _role_names(current_user)
    if not is_super_admin(current_user) and not roles.intersection(
        {"university_admin", "registrar", "compliance_officer"}
    ):
        if "lecturer" in roles:
            lecturer = (
                db.query(Lecturer)
                .filter(
                    Lecturer.user_id == current_user.id,
                    Lecturer.institution_id == course.institution_id,
                )
                .first()
            )
            if not lecturer or course.lecturer_id != lecturer.id:
                raise HTTPException(status_code=403, detail="Course is not assigned to this lecturer")
        elif "student" in roles:
            enrollment = (
                db.query(CourseEnrollment)
                .join(Student)
                .filter(
                    Student.user_id == current_user.id,
                    Student.institution_id == course.institution_id,
                    CourseEnrollment.course_id == course.id,
                    CourseEnrollment.status == "enrolled",
                )
                .first()
            )
            if not enrollment:
                raise HTTPException(status_code=403, detail="Student is not enrolled in this course")
        else:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
    return course


@router.get("")
def list_exams(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    course_id: int | None = None,
    institution_id: int | None = None,
):
    roles = _role_names(current_user)
    q = db.query(ExamSession)
    if is_super_admin(current_user):
        if institution_id is not None:
            q = q.filter(ExamSession.institution_id == institution_id)
    else:
        if institution_id is not None and institution_id != current_user.institution_id:
            raise HTTPException(status_code=403, detail="Cross-institution access denied")
        q = q.filter(ExamSession.institution_id == current_user.institution_id)
    if course_id is not None:
        q = q.filter(ExamSession.course_id == course_id)
    # Students only see published exams
    if "student" in roles and not roles.intersection(
        {"university_admin", "registrar", "compliance_officer", "lecturer", "super_admin"}
    ):
        q = q.filter(ExamSession.is_published.is_(True))
    exams = q.order_by(ExamSession.scheduled_date, ExamSession.start_time).all()
    return [
        {
            "id": e.id,
            "institution_id": e.institution_id,
            "course_id": e.course_id,
            "title": e.title,
            "exam_type": e.exam_type,
            "scheduled_date": str(e.scheduled_date),
            "start_time": e.start_time,
            "end_time": e.end_time,
            "duration_minutes": e.duration_minutes,
            "venue": e.venue,
            "instructions": e.instructions,
            "is_published": e.is_published,
            "created_by": e.created_by,
        }
        for e in exams
    ]


@router.post("", status_code=201, response_model=dict)
def create_exam(
    payload: ExamSessionCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("lecturer", "university_admin", "registrar", "super_admin")),
):
    course = _ensure_timetable_access(db, current_user, payload.course_id)
    institution_id = course.institution_id
    exam = ExamSession(
        institution_id=institution_id,
        course_id=payload.course_id,
        title=payload.title,
        exam_type=payload.exam_type,
        scheduled_date=payload.scheduled_date,
        start_time=payload.start_time,
        end_time=payload.end_time,
        duration_minutes=payload.duration_minutes,
        venue=payload.venue,
        instructions=payload.instructions,
        is_published=payload.is_published,
        created_by=current_user.id,
    )
    db.add(exam)
    db.commit()
    db.refresh(exam)
    return {
        "id": exam.id,
        "course_id": exam.course_id,
        "title": exam.title,
        "exam_type": exam.exam_type,
        "scheduled_date": str(exam.scheduled_date),
        "start_time": exam.start_time,
        "end_time": exam.end_time,
        "is_published": exam.is_published,
    }


@router.get("/{exam_id:int}")
def get_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    exam = db.query(ExamSession).filter(ExamSession.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    course = _ensure_timetable_access(db, current_user, exam.course_id)
    # Students only see published exams
    roles = _role_names(current_user)
    if "student" in roles and not roles.intersection(
        {"university_admin", "registrar", "compliance_officer", "lecturer", "super_admin"}
    ):
        if not exam.is_published:
            raise HTTPException(status_code=403, detail="Exam is not published")
    return {
        "id": exam.id,
        "institution_id": exam.institution_id,
        "course_id": exam.course_id,
        "title": exam.title,
        "exam_type": exam.exam_type,
        "scheduled_date": str(exam.scheduled_date),
        "start_time": exam.start_time,
        "end_time": exam.end_time,
        "duration_minutes": exam.duration_minutes,
        "venue": exam.venue,
        "instructions": exam.instructions,
        "is_published": exam.is_published,
        "created_by": exam.created_by,
    }


@router.put("/{exam_id:int}")
def update_exam(
    exam_id: int,
    payload: ExamSessionUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("lecturer", "university_admin", "registrar", "super_admin")),
):
    exam = db.query(ExamSession).filter(ExamSession.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    course = _ensure_timetable_access(db, current_user, exam.course_id)
    changes = payload.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(exam, field, value)
    db.commit()
    db.refresh(exam)
    return {
        "id": exam.id,
        "title": exam.title,
        "is_published": exam.is_published,
    }


@router.delete("/{exam_id:int}", status_code=204)
def delete_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("lecturer", "university_admin", "registrar", "super_admin")),
):
    exam = db.query(ExamSession).filter(ExamSession.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    _ensure_timetable_access(db, current_user, exam.course_id)
    db.delete(exam)
    db.commit()
    return None


@router.get("/timetable")
def get_timetable(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    roles = _role_names(current_user)
    q = db.query(ExamSession)
    if is_super_admin(current_user):
        pass
    else:
        q = q.filter(ExamSession.institution_id == current_user.institution_id)
    if "student" in roles and not roles.intersection(
        {"university_admin", "registrar", "compliance_officer", "lecturer", "super_admin"}
    ):
        # Student timetable: only their enrolled courses' published exams
        student = (
            db.query(Student).filter(Student.user_id == current_user.id).first()
        )
        if not student:
            return []
        enrolled_course_ids = [
            e.course_id
            for e in db.query(CourseEnrollment).filter(
                CourseEnrollment.student_id == student.id,
                CourseEnrollment.status == "enrolled",
            ).all()
        ]
        q = q.filter(
            ExamSession.course_id.in_(enrolled_course_ids),
            ExamSession.is_published.is_(True),
        )
    elif "lecturer" in roles:
        lecturer = (
            db.query(Lecturer)
            .filter(Lecturer.user_id == current_user.id)
            .first()
        )
        if not lecturer:
            return []
        q = q.filter(ExamSession.course_id.in_(
            [c.id for c in db.query(Course).filter(Course.lecturer_id == lecturer.id).all()]
        ))
    exams = q.order_by(ExamSession.scheduled_date, ExamSession.start_time).all()
    return [
        {
            "id": e.id,
            "course_id": e.course_id,
            "title": e.title,
            "exam_type": e.exam_type,
            "scheduled_date": str(e.scheduled_date),
            "start_time": e.start_time,
            "end_time": e.end_time,
            "duration_minutes": e.duration_minutes,
            "venue": e.venue,
            "is_published": e.is_published,
        }
        for e in exams
    ]
