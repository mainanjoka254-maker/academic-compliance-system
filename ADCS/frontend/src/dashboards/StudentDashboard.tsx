import { useEffect, useState } from 'react'
import api from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import AcademicDocumentsPanel from '@/components/AcademicDocumentsPanel'
import TimetableExamPanel from '@/components/TimetableExamPanel'
import TranscriptPanel from '@/components/TranscriptPanel'
import { Link } from 'react-router-dom'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [student, setStudent] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [assessments, setAssessments] = useState<any[]>([])
  const [cases, setCases] = useState<any[]>([])
  const [notifs, setNotifs] = useState<any[]>([])

  useEffect(() => {
    (async () => {
      try { const p = await api.get('/profile/me'); setProfile(p.data) } catch {}
      try {
        const students = await api.get('/students')
        const me = students.data.find((s: any) => s.user_id === user?.id)
        if (me) {
          setStudent(me)
          const a = await api.get(`/academic/assessments/${me.id}`).catch(()=>({data:[]}))
          setAssessments(a.data || [])
          const c = await api.get('/compliance/cases').catch(()=>({data:[]}))
          setCases(Array.isArray(c.data) ? c.data : (c.data?.items || []))
        }
      } catch {}
      try { const n = await api.get('/notifications', { params: { format: 'center', limit: 20 } }); const d=n.data; setNotifs(Array.isArray(d)?d:(d.items||[])) } catch {}
    })()
  }, [user])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">Student Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Your academic compliance overview at a glance.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/student/profile" className="rounded-xl border border-primary-200 bg-white px-4 py-2.5 text-sm font-medium text-primary-700 hover:bg-primary-50 dark:border-primary-500/30 dark:bg-slate-800 dark:text-primary-300 dark:hover:bg-primary-900/20 transition">My Profile</Link>
          <Link to="/dashboard/settings" className="adcs-n-btn py-2 px-4 text-sm">Settings</Link>
        </div>
      </div>

      {profile && (
        <div className="adcs-glass-card rounded-xl p-5 dark:bg-white/5 dark:border-white/10">
          <h2 className="mb-3 adcs-section-title">Overview</h2>
          <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div className="adcs-stat p-3">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Name</p>
              <p className="text-base font-semibold text-navy-900 dark:text-white">{profile.full_name}</p>
            </div>
            <div className="adcs-stat p-3">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Email</p>
              <p className="text-base font-semibold text-navy-900 dark:text-white">{profile.email}</p>
            </div>
            <div className="adcs-stat p-3">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Student No</p>
              <p className="text-base font-semibold text-navy-900 dark:text-white">{profile.student?.student_number || student?.student_number || 'N/A'}</p>
            </div>
            <div className="adcs-stat p-3">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Programme</p>
              <p className="text-base font-semibold text-navy-900 dark:text-white">{profile.student?.program || 'N/A'}</p>
            </div>
            <div className="adcs-stat p-3">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Institution</p>
              <p className="text-base font-semibold text-navy-900 dark:text-white">{profile.institution?.name || 'N/A'}</p>
            </div>
            <div className="adcs-stat p-3">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Status</p>
              <p className="text-base font-semibold text-navy-900 dark:text-white">{profile.account_status}</p>
            </div>
          </div>
        </div>
      )}
      {student && (
        <div className="grid gap-3 md:grid-cols-3">
          <div className="adcs-n-card p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Attendance</p>
              <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
            </div>
            <p className="text-3xl font-bold text-navy-900 dark:text-white">{student.attendance_percentage?.toFixed ? student.attendance_percentage.toFixed(1) : student.attendance_percentage}%</p>
          </div>
          <div className="adcs-n-card p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-slate-500 uppercase tracking-wider">GPA</p>
              <div className="h-2 w-2 rounded-full bg-primary-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]" />
            </div>
            <p className="text-3xl font-bold text-navy-900 dark:text-white">{student.gpa ?? 'N/A'}</p>
          </div>
          <div className="adcs-n-card p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Status</p>
              <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
            </div>
            <p className="text-3xl font-bold text-navy-900 dark:text-white capitalize">{student.status}</p>
          </div>
        </div>
      )}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="adcs-n-card p-5">
          <h2 className="adcs-section-title mb-3">Compliance & Cases</h2>
          {cases.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No compliance cases.</p>
          ) : cases.map((c:any)=><div key={c.id || c.case_number} className="border-b border-slate-100 py-2 text-sm dark:border-slate-700/50 dark:text-slate-300 flex justify-between items-center">
            <span className="font-medium">{c.case_number || c.id}</span>
            <span className="text-xs px-2 py-0.5 rounded-full border {c.status === 'resolved' ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/30 dark:bg-emerald-900/20 dark:text-emerald-300' : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/30 dark:bg-amber-900/20 dark:text-amber-300'}">{c.status}</span>
            {c.priority && <span className="text-xs text-slate-400">({c.priority})</span>}
          </div>)}
        </div>
        <div className="adcs-n-card p-5">
          <h2 className="adcs-section-title mb-3">Assessments & Academic Progress</h2>
          {assessments.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No assessments recorded.</p>
          ) : assessments.slice(0, 8).map((assessment: any) => (
            <div key={assessment.id} className="border-b border-slate-100 py-2 text-sm dark:border-slate-700/50 dark:text-slate-300">
              {assessment.title} - {assessment.submitted ? <span className="text-emerald-600 font-medium">Submitted</span> : <span className="text-amber-600 font-medium">Not submitted</span>}
              {assessment.due_date && <span className="text-slate-400 ml-2">(Due {assessment.due_date})</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="adcs-n-card p-5">
        <h2 className="adcs-section-title mb-3">Notifications</h2>
        {notifs.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No notifications.</p>
        ) : notifs.slice(0,8).map((n:any)=><div key={n.id} className="border-b border-slate-100 py-2 text-sm dark:border-slate-700/50 dark:text-slate-300 flex justify-between items-start">
          <div>
            <b className="text-navy-900 dark:text-white">{n.title}</b> — {n.message}
          </div>
        </div>)}
      </div>
      <AcademicDocumentsPanel mode="student" />
      <TimetableExamPanel role="student" />
      {student && <TranscriptPanel studentId={student.id} />}
    </div>
  )
}
