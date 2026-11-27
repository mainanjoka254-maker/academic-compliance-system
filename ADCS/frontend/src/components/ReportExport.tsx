import { useState } from 'react'
import api from '@/services/api'
import { FileText } from 'lucide-react'

type ReportType = 'students' | 'courses' | 'compliance-cases' | 'audit-logs'

const REPORT_LABELS: Record<ReportType, string> = {
  'students': 'Student Records',
  'courses': 'Course Catalogue',
  'compliance-cases': 'Compliance Cases',
  'audit-logs': 'Audit Logs',
}

const REPORT_DESC: Record<ReportType, string> = {
  'students': 'Export all student records for your institution.',
  'courses': 'Export all courses for your institution.',
  'compliance-cases': 'Export all compliance cases for your institution.',
  'audit-logs': 'Export recent audit/security logs (last 1,000).',
}

export default function ReportExport() {
  const [busy, setBusy] = useState<ReportType | null>(null)

  const exportReport = async (type: ReportType) => {
    setBusy(type)
    try {
      const response = await api.get(`/reports/export/${type}.csv`, {
        responseType: 'blob',
      })
      const url = URL.createObjectURL(response.data)
      const link = window.document.createElement('a')
      link.href = url
      const disposition = response.headers['content-disposition'] || ''
      const match = disposition.match(/filename="(.+)"/)
      link.download = match ? match[1] : `${type}.csv`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      // Error handled by api interceptor (401 redirect, etc.)
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="space-y-3 rounded-xl border p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-navy-900 dark:text-white">Export Reports (CSV)</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Download institution-scoped reports as CSV.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {(['students', 'courses', 'compliance-cases', 'audit-logs'] as ReportType[]).map((type) => (
          <div key={type} className="border rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-slate-400" />
                <span className="font-medium text-navy-900 dark:text-white">{REPORT_LABELS[type]}</span>
              </div>
              {busy === type && <span className="text-xs text-primary-600 animate-pulse">Preparing…</span>}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{REPORT_DESC[type]}</p>
            <button
              onClick={() => void exportReport(type)}
              className="w-full inline-flex items-center justify-center gap-2 rounded border border-primary-200 bg-white px-3 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50 dark:border-primary-500/30 dark:bg-slate-800 dark:text-primary-300 dark:hover:bg-primary-900/20 transition disabled:opacity-50"
              disabled={busy === type}
            >
              {busy === type ? 'Preparing…' : 'Download CSV'}
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
