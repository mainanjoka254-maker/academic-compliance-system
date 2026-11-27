import { useEffect, useState } from 'react'
import api from '@/services/api'
import AcademicDocumentsPanel from '@/components/AcademicDocumentsPanel'
import AttendanceAssessmentPanel from '@/components/AttendanceAssessmentPanel'
import TimetableExamPanel from '@/components/TimetableExamPanel'
import { Link } from 'react-router-dom'

export default function LecturerDashboard() {
  const [profile, setProfile] = useState<any>(null)
  const [courses, setCourses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [compliance, setCompliance] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    (async () => {
      setLoading(true); setError('')
      try {
        const [p, c, s] = await Promise.all([
          api.get('/profile/me'),
          api.get('/courses').catch(()=>({data:[]})),
          api.get('/lecturers/me/students').catch(()=>({data:[]})),
        ])
        setProfile(p.data)
        setCourses(Array.isArray(c.data)?c.data:[])
        setStudents(Array.isArray(s.data)?s.data:[])
        try { const lp = await api.get('/lecturers/me'); setCompliance(lp.data?.compliance || null) } catch {}
      } catch (e:any) { setError(e?.response?.data?.detail || 'Failed to load lecturer data') }
      finally { setLoading(false) }
    })()
  }, [])

  if (loading) return <div className="p-6">Loading...</div>
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">Lecturer Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage your courses and students.</p>
        </div>
        <Link to="/dashboard/settings" className="adcs-n-btn py-2 px-4 text-sm">Settings & Profile</Link>
      </div>
      {error && <div className="rounded-xl border border-red-200/50 bg-red-500/10 p-3 text-sm text-red-700 shadow-sm">{error}</div>}
      {profile && (
        <div className="adcs-glass-card rounded-xl p-5 dark:bg-white/5 dark:border-white/10">
          <h2 className="mb-3 adcs-section-title">Profile</h2>
          <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div className="adcs-stat p-3"><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Name</p><p className="text-base font-semibold text-navy-900 dark:text-white">{profile.full_name}</p></div>
            <div className="adcs-stat p-3"><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Staff ID</p><p className="text-base font-semibold text-navy-900 dark:text-white">{profile.lecturer?.staff_number || 'N/A'}</p></div>
            <div className="adcs-stat p-3"><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Department</p><p className="text-base font-semibold text-navy-900 dark:text-white">{profile.lecturer?.department?.name || profile.department?.name || 'N/A'}</p></div>
            <div className="adcs-stat p-3"><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Faculty</p><p className="text-base font-semibold text-navy-900 dark:text-white">{profile.lecturer?.faculty?.name || 'N/A'}</p></div>
            <div className="adcs-stat p-3"><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Institution</p><p className="text-base font-semibold text-navy-900 dark:text-white">{profile.institution?.name || 'N/A'}</p></div>
            <div className="adcs-stat p-3"><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Email</p><p className="text-base font-semibold text-navy-900 dark:text-white">{profile.email}</p></div>
          </div>
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-4">
        <div className="adcs-n-card p-5"><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Assigned Courses</p><p className="text-3xl font-bold text-navy-900 dark:text-white">{courses.length}</p></div>
        <div className="adcs-n-card p-5"><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Students (assigned)</p><p className="text-3xl font-bold text-navy-900 dark:text-white">{students.length}</p></div>
        <div className="adcs-n-card p-5"><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Pending verifications</p><p className="text-3xl font-bold text-navy-900 dark:text-white">{compliance?.pending_verification ?? 'N/A'}</p></div>
        <div className="adcs-n-card p-5"><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Compliance</p><p className="text-lg font-semibold text-navy-900 dark:text-white capitalize">{compliance?.compliance_status || 'N/A'}</p></div>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="adcs-n-card p-5">
          <h2 className="adcs-section-title mb-3">Assigned courses & classes</h2>
          {courses.length===0 ? <p className="text-sm text-slate-500 dark:text-slate-400">No courses assigned.</p> : courses.map((c:any)=>(<div key={c.id} className="border-b border-slate-100 py-2 text-sm dark:border-slate-700/50 dark:text-slate-300"><b className="text-navy-900 dark:text-white">{c.code}</b> — {c.name} {c.credits ? `(${c.credits} cr)` : ''}</div>))}
        </div>
        <div className="adcs-n-card p-5">
          <h2 className="adcs-section-title mb-3">Student list (assigned courses)</h2>
          {students.length===0 ? <p className="text-sm text-slate-500 dark:text-slate-400">No students found.</p> : <div className="max-h-80 overflow-auto">{students.map((s:any)=>(<div key={s.id} className="border-b border-slate-100 py-2 text-sm dark:border-slate-700/50 dark:text-slate-300"><div className="font-medium">{s.full_name} <span className="text-slate-500">({s.student_number})</span></div><div className="text-slate-600 dark:text-slate-400">{s.program || '—'} · Yr {s.year_of_study ?? '—'} · GPA {s.gpa ?? 'N/A'} · Att {s.attendance_percentage ?? 'N/A'}%</div><div className="text-xs text-slate-400 mt-0.5">{(s.courses||[]).map((c:any)=>c.code).join(', ')}</div></div>))}</div>}
        </div>
      </div>
      {compliance?.courses_without_submission?.length > 0 && (
        <div className="rounded-xl border border-amber-200/50 bg-amber-50 p-4 text-sm text-amber-900 shadow-sm dark:border-amber-900/30 dark:bg-amber-900/10 dark:text-amber-200">
          <b>Courses without recorded submission:</b> {compliance.courses_without_submission.map((c:any)=>c.code).join(', ')}
        </div>
      )}
      <AcademicDocumentsPanel mode="lecturer" courses={courses} />
      <AttendanceAssessmentPanel />
      <TimetableExamPanel role="lecturer" />
    </div>
  )
}
