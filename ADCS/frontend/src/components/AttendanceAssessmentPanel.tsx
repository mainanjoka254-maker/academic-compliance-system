import { FormEvent, useEffect, useState } from 'react'
import api from '@/services/api'

type CourseOption = {
  id: number
  code: string
  name: string
  enrolled_students: number
}
type StudentRecord = {
  id: number
  user_id: number
  student_number: string
  full_name: string
  email: string
  program: string | null
  year_of_study: number | null
  status: string
  attendance_percentage: number | null
  gpa: number | null
  courses: { id: number; code: string; name: string }[]
}
type AssessmentRecord = {
  id: number
  course_id: number
  student_id: number
  title: string
  assessment_type: string
  max_score: number
  score: number | null
  submitted: boolean
  submitted_at: string | null
  due_date: string | null
}

type Tab = 'attendance' | 'assessments'

function errorMessage(error: unknown, fallback: string) {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof error.response === 'object' &&
    error.response !== null &&
    'data' in error.response &&
    typeof error.response.data === 'object' &&
    error.response.data !== null &&
    'detail' in error.response.data &&
    typeof error.response.data.detail === 'string'
  ) {
    return error.response.data.detail
  }
  return fallback
}

export default function AttendanceAssessmentPanel() {
  const [courses, setCourses] = useState<CourseOption[]>([])
  const [allStudents, setAllStudents] = useState<StudentRecord[]>([])
  const [students, setStudents] = useState<StudentRecord[]>([])
  const [selectedCourse, setSelectedCourse] = useState<number | ''>('')
  const [selectedStudent, setSelectedStudent] = useState<number | ''>('')
  const [activeTab, setActiveTab] = useState<Tab>('attendance')
  const [attendanceDate, setAttendanceDate] = useState<string>('')
  const [attendanceStatus, setAttendanceStatus] = useState<Record<number, string>>({})
  const [assessmentForm, setAssessmentForm] = useState({
    student_id: '',
    title: '',
    assessment_type: 'assignment',
    max_score: 100,
    score: '',
    submitted: false,
    due_date: '',
  })
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<{ type: string; id: number } | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    setLoading(true)
    setError('')
    ;(async () => {
      try {
        const [profResp, studentsResp] = await Promise.all([
          api.get('/lecturers/me'),
          api.get('/lecturers/me/students'),
        ])
        const detail = profResp.data?.courses_detail || []
        setCourses(
          detail.map((c: CourseOption) => ({
            id: c.id,
            code: c.code,
            name: c.name,
            enrolled_students: c.enrolled_students ?? 0,
          })),
        )
        setAllStudents(Array.isArray(studentsResp.data) ? studentsResp.data : [])
        setStudents(Array.isArray(studentsResp.data) ? studentsResp.data : [])
        if (courses.length === 0 && detail.length > 0) setSelectedCourse(detail[0].id)
      } catch (requestError) {
        setError(errorMessage(requestError, 'Courses and students could not be loaded.'))
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  useEffect(() => {
    if (!selectedCourse || typeof selectedCourse !== 'number') {
      setStudents([])
      setSelectedStudent('')
      setAssessments([])
      return
    }
    const courseStudents = allStudents.filter((s) =>
      s.courses.some((c) => c.id === selectedCourse),
    )
    setStudents(courseStudents)
    if (courseStudents.length > 0) {
      setSelectedStudent(courseStudents[0].id)
    } else {
      setSelectedStudent('')
      setAssessments([])
    }
  }, [selectedCourse, allStudents])

  useEffect(() => {
    if (!selectedStudent || typeof selectedStudent !== 'number') {
      setAssessments([])
      return
    }
    setLoading(true)
    ;(async () => {
      try {
        const a = await api.get<AssessmentRecord[]>(`/academic/assessments/${selectedStudent}`)
        setAssessments(Array.isArray(a.data) ? a.data : [])
      } catch {
        setAssessments([])
      } finally {
        setLoading(false)
      }
    })()
  }, [selectedStudent])

  const courseStudents = students

  const handleAttendanceChange = (studentId: number, status: string) => {
    setAttendanceStatus((prev) => ({ ...prev, [studentId]: status }))
  }

  const saveAttendance = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedCourse || typeof selectedCourse !== 'number') return
    if (!attendanceDate) {
      setError('Select a date.')
      return
    }
    const validStatuses = ['present', 'absent', 'late', 'excused']
    const entries = courseStudents.map((s) => {
      const st = attendanceStatus[s.id]
      if (!st || !validStatuses.includes(st)) return null
      return { student_id: s.id, course_id: selectedCourse, date: attendanceDate, status: st }
    }).filter(Boolean)
    if (entries.length === 0) {
      setError('Select a status for each student.')
      return
    }
    setBusy({ type: 'attendance', id: -1 })
    setError('')
    try {
      await Promise.all(entries.map((e) => api.post('/academic/attendance', e)))
      setNotice('Attendance recorded.')
      setAttendanceStatus({})
    } catch (requestError) {
      setError(errorMessage(requestError, 'Attendance could not be recorded.'))
    } finally {
      setBusy(null)
    }
  }

  const saveAssessment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedCourse || typeof selectedCourse !== 'number') return
    if (!assessmentForm.student_id) {
      setError('Select a student.')
      return
    }
    if (!assessmentForm.title.trim()) {
      setError('Enter an assessment title.')
      return
    }
    const scoreVal = assessmentForm.score ? parseFloat(assessmentForm.score) : null
    if (scoreVal !== null && (isNaN(scoreVal) || scoreVal < 0 || scoreVal > assessmentForm.max_score)) {
      setError('Score must be between 0 and max score.')
      return
    }
    setBusy({ type: 'assessment', id: -1 })
    setError('')
    try {
      await api.post('/academic/assessments', {
        student_id: Number(assessmentForm.student_id),
        course_id: selectedCourse,
        title: assessmentForm.title,
        assessment_type: assessmentForm.assessment_type,
        max_score: assessmentForm.max_score,
        score: scoreVal,
        submitted: assessmentForm.submitted,
        due_date: assessmentForm.due_date || undefined,
      })
      setAssessmentForm({
        student_id: assessmentForm.student_id,
        title: '',
        assessment_type: 'assignment',
        max_score: 100,
        score: '',
        submitted: false,
        due_date: '',
      })
      setNotice('Assessment recorded.')
      const a = await api.get<AssessmentRecord[]>(`/academic/assessments/${assessmentForm.student_id}`)
      setAssessments(Array.isArray(a.data) ? a.data : [])
    } catch (requestError) {
      setError(errorMessage(requestError, 'Assessment could not be recorded.'))
    } finally {
      setBusy(null)
    }
  }

  if (loading) return <div className="p-6 text-slate-500">Loading attendance and assessment data…</div>
  if (courses.length === 0) {
    return (
      <section className="rounded-xl border p-5 bg-slate-50/50 dark:bg-slate-800/30 dark:border-slate-700/50 text-sm text-slate-600 dark:text-slate-400">
        No assigned courses. Contact your registrar to be assigned courses.
      </section>
    )
  }

  return (
    <section className="space-y-5 rounded-xl border p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-navy-900 dark:text-white">Attendance & Assessments</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Mark class attendance and record assessment results for your assigned courses.</p>
      </div>
      {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="rounded bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}

      <div className="flex flex-wrap gap-3 items-end">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Course
          <select
            className="rounded border px-3 py-2 min-w-[220px]"
            value={selectedCourse === '' ? '' : String(selectedCourse)}
            onChange={(e) => setSelectedCourse(e.target.value ? Number(e.target.value) : '')}
          >
            <option value="">Select a course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name} ({c.enrolled_students} enrolled)
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2 text-sm font-medium">
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-3 py-1.5 rounded text-sm font-medium transition ${activeTab === 'attendance' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}`}
          >
            Attendance
          </button>
          <button
            onClick={() => setActiveTab('assessments')}
            className={`px-3 py-1.5 rounded text-sm font-medium transition ${activeTab === 'assessments' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}`}
          >
            Assessments
          </button>
        </div>
      </div>

      {activeTab === 'attendance' && (
        <form onSubmit={saveAttendance} className="space-y-3">
          <div className="flex flex-wrap gap-3 items-end">
            <label className="flex flex-col gap-1 text-sm">
              Date
              <input
                type="date"
                className="rounded border px-3 py-2"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                defaultValue={today}
                required
              />
            </label>
            <button
              type="submit"
              className="rounded bg-primary-600 px-4 py-2 text-white disabled:opacity-50"
              disabled={busy?.type === 'attendance' || courseStudents.length === 0 || !attendanceDate}
            >
              {busy?.type === 'attendance' ? 'Recording…' : 'Save attendance'}
            </button>
          </div>
          {courseStudents.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No enrolled students in this course.</p>
          ) : (
            <div className="rounded border overflow-hidden max-h-96 overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/50 dark:bg-slate-800/50">
                  <tr>
                    <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Student</th>
                    <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Number</th>
                    <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {courseStudents.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100/50 dark:border-slate-700/20">
                      <td className="p-2 font-medium text-navy-900 dark:text-white">{s.full_name}</td>
                      <td className="p-2 text-slate-500 dark:text-slate-400">{s.student_number}</td>
                      <td className="p-2">
                        <select
                          className="rounded border px-2 py-1 text-sm"
                          value={attendanceStatus[s.id] || 'present'}
                          onChange={(e) => handleAttendanceChange(s.id, e.target.value)}
                        >
                          <option value="present">Present</option>
                          <option value="absent">Absent</option>
                          <option value="late">Late</option>
                          <option value="excused">Excused</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </form>
      )}

      {activeTab === 'assessments' && (
        <div className="space-y-4">
          <form onSubmit={saveAssessment} className="grid gap-3 sm:grid-cols-5 items-end">
            <div className="sm:col-span-2">
              <label className="flex flex-col gap-1 text-sm font-medium block">Student</label>
              <select
                className="rounded border px-3 py-2"
                value={assessmentForm.student_id}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, student_id: e.target.value })}
              >
                <option value="">Select a student</option>
                {courseStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} ({s.student_number})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-4 sm:col-span-2">
              <label className="flex flex-col gap-1 text-sm font-medium block">Title</label>
              <input
                className="rounded border px-3 py-2"
                value={assessmentForm.title}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, title: e.target.value })}
                placeholder="e.g. Mid-semester exam"
                required
              />
            </div>
            <div className="sm:col-span-1">
              <label className="flex flex-col gap-1 text-sm font-medium block">Type</label>
              <select
                className="rounded border px-3 py-2"
                value={assessmentForm.assessment_type}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, assessment_type: e.target.value })}
              >
                <option value="assignment">Assignment</option>
                <option value="exam">Exam</option>
                <option value="quiz">Quiz</option>
                <option value="project">Project</option>
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="flex flex-col gap-1 text-sm font-medium block">Max score</label>
              <input
                className="rounded border px-3 py-2"
                type="number"
                value={assessmentForm.max_score}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, max_score: Number(e.target.value) || 100 })}
                min="1"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="flex flex-col gap-1 text-sm font-medium block">Student score (optional)</label>
              <input
                className="rounded border px-3 py-2"
                type="number"
                value={assessmentForm.score}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, score: e.target.value })}
                min="0"
                step="0.01"
                placeholder="Score"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="flex flex-col gap-1 text-sm font-medium block">Due date</label>
              <input
                className="rounded border px-3 py-2"
                type="date"
                value={assessmentForm.due_date}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, due_date: e.target.value })}
              />
            </div>
            <div className="sm:col-span-1">
              <label className="flex items-center gap-2 text-sm font-medium block">
                <input
                  type="checkbox"
                  checked={assessmentForm.submitted}
                  onChange={(e) => setAssessmentForm({ ...assessmentForm, submitted: e.target.checked })}
                />
                Submitted
              </label>
            </div>
            <div className="col-span-5 sm:col-span-1">
              <button
                type="submit"
                className="rounded bg-primary-600 px-4 py-2 text-white disabled:opacity-50 w-full"
                disabled={busy?.type === 'assessment' || !assessmentForm.student_id}
              >
                {busy?.type === 'assessment' ? 'Recording…' : 'Record assessment'}
              </button>
            </div>
          </form>

          <div className="rounded border overflow-hidden max-h-80 overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/50 dark:bg-slate-800/50">
                <tr>
                  <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Student</th>
                  <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Title</th>
                  <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Type</th>
                  <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-right text-slate-600 dark:text-slate-300 font-medium">Score</th>
                  <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {assessments.length === 0 ? (
                  <tr><td colSpan={5} className="p-4 text-center text-slate-500 dark:text-slate-400">Select a student to view their assessments.</td></tr>
                ) : assessments.map((a) => {
                  const student = courseStudents.find((s) => s.id === a.student_id)
                  return (
                    <tr key={a.id} className="border-b border-slate-100/50 dark:border-slate-700/20">
                      <td className="p-2 font-medium text-navy-900 dark:text-white">{student?.full_name || 'Student ' + a.student_id}</td>
                      <td className="p-2 text-navy-900 dark:text-white">{a.title}</td>
                      <td className="p-2 text-slate-500 dark:text-slate-400 capitalize">{a.assessment_type}</td>
                      <td className="p-2 text-right">
                        {a.score !== null ? `${a.score} / ${a.max_score}` : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="p-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                          a.submitted
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-900/30'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/30'
                        }`}>
                          {a.submitted ? 'Submitted' : 'Not submitted'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
