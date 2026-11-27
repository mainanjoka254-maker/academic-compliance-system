import { useEffect, useState } from 'react'
import api from '@/services/api'

type TranscriptCourse = {
  course_id: number
  code: string
  name: string
  credits: number | null
  assessments_count: number
  percentage: number | null
}
type TranscriptStudent = {
  id: number
  student_number: string
  full_name: string | null
  email: string | null
  program: string | null
  year_of_study: number | null
  status: string
  institution_id: number
}
type TranscriptData = {
  student: TranscriptStudent
  gpa: number | null
  attendance_percentage: number | null
  attendance_records_count: number
  courses: TranscriptCourse[]
}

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

export default function TranscriptPanel({ studentId }: { studentId?: number }) {
  const [data, setData] = useState<TranscriptData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!studentId) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    ;(async () => {
      try {
        const response = await api.get<TranscriptData>(`/academic/transcript/${studentId}`)
        setData(response.data)
      } catch (requestError) {
        setError(errorMessage(requestError, 'Transcript could not be loaded.'))
      } finally {
        setLoading(false)
      }
    })()
  }, [studentId])

  const printTranscript = () => {
    window.print()
  }

  if (loading) return <div className="p-6 text-slate-500">Loading transcript…</div>
  if (error) return <p className="p-6 text-sm text-red-700" role="alert">{error}</p>
  if (!data) return null

  const totalCredits = data.courses.reduce((sum, c) => sum + (c.credits || 0), 0)
  const completedCourses = data.courses.filter((c) => c.percentage !== null).length

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">Academic Transcript</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Official academic record — generated {new Date().toLocaleDateString()}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={printTranscript}
            className="rounded border border-primary-200 bg-white px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50 dark:border-primary-500/30 dark:bg-slate-800 dark:text-primary-300 dark:hover:bg-primary-900/20 transition flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2a2 2 0 012 2v2a2 2 0 002 2v2a2 2 0 002-2h2a2 2 0 012-2v-2a2 2 0 012-2zM5 12h14m-7-7h7m-7 7v7" /></svg>
            Print / Save PDF
          </button>
        </div>
      </div>

      <div className="print-only bg-white p-8" id="transcript-content">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-navy-900 mb-2">ACADEMIC TRANSCRIPT</h2>
          <p className="text-sm text-slate-600">Official Record of Academic Achievement</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Student Name</p>
            <p className="text-base font-semibold text-navy-900">{data.student.full_name}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Student Number</p>
            <p className="text-base font-semibold text-navy-900">{data.student.student_number}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Programme</p>
            <p className="text-base font-semibold text-navy-900">{data.student.program || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Year of Study</p>
            <p className="text-base font-semibold text-navy-900">{data.student.year_of_study ?? 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Status</p>
            <p className="text-base font-semibold text-navy-900 capitalize">{data.student.status}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Cumulative GPA</p>
            <p className="text-2xl font-bold text-primary-600">{data.gpa?.toFixed(2) ?? 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Attendance</p>
            <p className="text-base font-semibold text-navy-900">{data.attendance_percentage?.toFixed(1) ?? 'N/A'}%</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Credits</p>
            <p className="text-base font-semibold text-navy-900">{totalCredits}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Courses Completed</p>
            <p className="text-base font-semibold text-navy-900">{completedCourses} / {data.courses.length}</p>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-lg font-bold text-navy-900 mb-3 border-b border-navy-200 pb-1">Course Records</h3>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-slate-500 border-b border-slate-200">
                <th className="text-left p-3">Course Code</th>
                <th className="text-left p-3">Course Name</th>
                <th className="text-center p-3">Credits</th>
                <th className="text-center p-3">Assessments</th>
                <th className="text-center p-3">Grade %</th>
              </tr>
            </thead>
            <tbody>
              {data.courses.map((c) => (
                <tr key={c.course_id} className="border-b border-slate-100/50 last:border-0">
                  <td className="p-3 font-mono text-navy-900">{c.code}</td>
                  <td className="p-3 text-navy-900">{c.name}</td>
                  <td className="p-3 text-center">{c.credits ?? '—'}</td>
                  <td className="p-3 text-center">{c.assessments_count}</td>
                  <td className="p-3 text-center">{c.percentage !== null ? c.percentage.toFixed(1) + '%' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 text-xs text-slate-500">
          <p>This transcript is an official academic record of {data.student.full_name}. Generated by the Academic Compliance System (ADCS).</p>
        </div>
      </div>

      {/* Screen view (non-print) card */}
      <div className="adcs-n-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">{data.student.full_name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{data.student.student_number} · {data.student.program || 'N/A'}</p>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-4 mb-6">
          <div className="adcs-stat p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">GPA</p>
            <p className="text-base font-semibold text-navy-900 dark:text-white">{data.gpa?.toFixed(2) ?? 'N/A'}</p>
          </div>
          <div className="adcs-stat p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Attendance</p>
            <p className="text-base font-semibold text-navy-900 dark:text-white">{data.attendance_percentage?.toFixed(1) ?? 'N/A'}%</p>
          </div>
          <div className="adcs-stat p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Credits</p>
            <p className="text-base font-semibold text-navy-900 dark:text-white">{totalCredits}</p>
          </div>
          <div className="adcs-stat p-3">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Courses</p>
            <p className="text-base font-semibold text-navy-900 dark:text-white">{completedCourses} / {data.courses.length}</p>
          </div>
        </div>
        <div className="overflow-auto max-h-80">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/50 dark:bg-slate-800/50">
              <tr>
                <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Course Code</th>
                <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-left text-slate-600 dark:text-slate-300 font-medium">Course Name</th>
                <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-center text-slate-600 dark:text-slate-300 font-medium">Credits</th>
                <th className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 text-center text-slate-600 dark:text-slate-300 font-medium">Grade %</th>
              </tr>
            </thead>
            <tbody>
              {data.courses.map((c) => (
                <tr key={c.course_id} className="border-b border-slate-100/50 dark:border-slate-700/20">
                  <td className="p-2 font-mono text-navy-900 dark:text-white">{c.code}</td>
                  <td className="p-2 text-navy-900 dark:text-white">{c.name}</td>
                  <td className="p-2 text-center">{c.credits ?? '—'}</td>
                  <td className="p-2 text-center">{c.percentage !== null ? c.percentage.toFixed(1) + '%' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <button onClick={printTranscript} className="adcs-n-btn text-sm">Print / Save as PDF</button>
        </div>
      </div>
    </section>
  )
}
