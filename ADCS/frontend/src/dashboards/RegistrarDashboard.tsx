import { useEffect, useState } from 'react'
import api from '@/services/api'
import AcademicDocumentsPanel from '@/components/AcademicDocumentsPanel'
import LecturerManagementPanel from '@/components/LecturerManagementPanel'
import ComplianceAnalysisPanel from '@/components/ComplianceAnalysisPanel'
import LecturerRegistrationRequestsPanel from '@/components/LecturerRegistrationRequestsPanel'
import ReportExport from '@/components/ReportExport'
import { Link } from 'react-router-dom'

export default function RegistrarDashboard() {
  const [profile, setProfile] = useState<any>(null)
  const [students, setStudents] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])

  useEffect(() => {
    (async () => {
      try { const p = await api.get('/profile/me'); setProfile(p.data) } catch {}
      try { const s = await api.get('/students'); setStudents(Array.isArray(s.data)?s.data:[]) } catch {}
      try { const c = await api.get('/courses'); setCourses(Array.isArray(c.data)?c.data:[]) } catch {}
    })()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">Registrar Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Oversee student records and registration.</p>
        </div>
        <Link to="/dashboard/settings" className="adcs-n-btn py-2 px-4 text-sm">Settings & Profile</Link>
      </div>
      {profile && <div className="adcs-glass-card rounded-xl p-4 dark:bg-white/5 dark:border-white/10"><b>{profile.full_name}</b> · {profile.staff?.staff_number || 'Staff'} · {profile.institution?.name || 'Institution'} · Registrar</div>}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="adcs-n-card p-5"><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Student Records</p><p className="text-3xl font-bold text-navy-900 dark:text-white">{students.length}</p></div>
        <div className="adcs-n-card p-5"><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Courses</p><p className="text-3xl font-bold text-navy-900 dark:text-white">{courses.length}</p></div>
        <div className="adcs-n-card p-5"><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Registration & approvals</p><p className="text-sm font-medium text-navy-900 dark:text-white">Manage requests, enrolments & records</p></div>
      </div>
      <ComplianceAnalysisPanel />
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="adcs-n-card p-5">
          <h2 className="adcs-section-title mb-3">Student registration & academic records</h2>
          <div className="max-h-80 overflow-auto text-sm">
            {students.length===0 ? <p className="text-slate-500">No student records.</p> : students.slice(0,30).map((s:any)=>(<div key={s.id} className="border-b border-slate-100 py-2 text-sm dark:border-slate-700/50 dark:text-slate-300"><div className="font-medium">{s.student_number} — {s.full_name}</div><div className="text-slate-600 dark:text-slate-400">{s.program || '—'} · Yr {s.year_of_study ?? '—'} · {s.status} · GPA {s.gpa ?? 'N/A'} · Att {s.attendance_percentage ?? 'N/A'}%</div></div>))}
          </div>
        </div>
        <div className="adcs-n-card p-5">
          <h2 className="adcs-section-title mb-3">Course registration oversight</h2>
          <div className="max-h-80 overflow-auto text-sm">
            {courses.length===0 ? <p className="text-slate-500">No courses.</p> : courses.map((c:any)=>(<div key={c.id} className="border-b border-slate-100 py-2 text-sm dark:border-slate-700/50 dark:text-slate-300"><b className="text-navy-900 dark:text-white">{c.code}</b> — {c.name} {c.credits?`(${c.credits} cr)`:''}</div>))}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Academic request approvals, transcript/document verification and calendar management are available via authorized modules and records workflows.</p>
        </div>
      </div>
      <AcademicDocumentsPanel mode="reviewer" />
      <LecturerRegistrationRequestsPanel />
      <LecturerManagementPanel />
      <ReportExport />
    </div>
  )
}
