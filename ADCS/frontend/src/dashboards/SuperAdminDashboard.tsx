import { useEffect, useState } from 'react'
import api from '@/services/api'
import InstitutionManagementPanel from '@/components/InstitutionManagementPanel'
import AccountRequestsPanel from '@/components/AccountRequestsPanel'
import { Link } from 'react-router-dom'

export default function SuperAdminDashboard() {
  const [profile, setProfile] = useState<any>(null)
  const [summary, setSummary] = useState<any>(null)
  const [instSummary, setInstSummary] = useState<any>(null)
  const [audit, setAudit] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [summaryError, setSummaryError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    (async () => {
      try { const p = await api.get('/profile/me'); setProfile(p.data) } catch {}
      try { const r = await api.get('/reports/platform-summary'); setSummary(r.data) } catch { setSummaryError('Platform summary could not be loaded.') }
      try { const r = await api.get('/reports/institution-summary'); setInstSummary(r.data) } catch {}
      try { const a = await api.get('/admin/audit-logs'); setAudit(Array.isArray(a.data)?a.data:[]) } catch {}
      try { const u = await api.get('/users'); setUsers(Array.isArray(u.data)?u.data:[]) } catch {}
    })()
  }, [])

  const toggleUser = async (id: number, active: boolean) => {
    try { await api.patch(`/users/${id}`, { is_active: !active }); setUsers(us=>us.map(u=>u.id===id?{...u,is_active:!active}:u)); setNotice('User status updated (audited).'); setTimeout(()=>setNotice(''),3000) } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">Super Administrator Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Platform-level administration and oversight.</p>
        </div>
        <Link to="/dashboard/settings" className="adcs-n-btn py-2 px-4 text-sm">Platform Settings & Profile</Link>
      </div>
      {profile && <div className="adcs-glass-card rounded-xl p-4 dark:bg-white/5 dark:border-white/10"><b>{profile.full_name}</b> · Platform Super Administrator · Global scope</div>}
      {summaryError && <p role="alert" className="rounded-xl border border-red-200/50 bg-red-500/10 p-3 text-sm text-red-700 shadow-sm">{summaryError}</p>}
      {notice && <p className="rounded-xl border border-emerald-200/50 bg-emerald-50 p-3 text-sm text-emerald-700 shadow-sm">{notice}</p>}

      <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-4">
        {summary && Object.entries(summary).map(([k, v]) => (
          <div key={k} className="adcs-n-card p-5"><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">{k.replace(/_/g, ' ')}</p><p className="text-3xl font-bold text-navy-900 dark:text-white">{String(v)}</p></div>
        ))}
        {instSummary && Object.entries(instSummary).slice(0,4).map(([k,v]) => (
          <div key={k} className="adcs-n-card p-5"><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Global {k.replace(/_/g,' ')}</p><p className="text-2xl font-bold text-navy-900 dark:text-white">{String(v)}</p></div>
        ))}
      </div>

      <InstitutionManagementPanel />

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="adcs-n-card p-5">
          <h2 className="adcs-section-title mb-3">User management</h2>
          <div className="max-h-80 overflow-auto text-sm">
            {users.length===0 ? <p className="text-slate-500 dark:text-slate-400">No users found.</p> : users.map(u => (
              <div key={u.id} className="flex items-center justify-between border-b border-slate-100 py-2 dark:border-slate-700/50 dark:text-slate-300">
                <div><div className="font-medium text-navy-900 dark:text-white">{u.full_name || u.email}</div><div className="text-slate-500 dark:text-slate-400">{u.email} · {(u.roles||[]).join(', ')} · {u.is_active?'Active':'Inactive'}</div></div>
                <button onClick={()=>toggleUser(u.id, u.is_active)} className="rounded border border-primary-200 bg-white px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50 dark:border-primary-500/30 dark:bg-slate-800 dark:text-primary-300 dark:hover:bg-primary-900/20 transition">{u.is_active?'Deactivate':'Activate'}</button>
              </div>
            ))}
          </div>
        </div>
        <div className="adcs-n-card p-5">
          <h2 className="adcs-section-title mb-3">Audit logs & security (recent)</h2>
          <div className="max-h-72 overflow-auto text-sm">
            {audit.length===0 ? <p className="text-slate-500 dark:text-slate-400">No audit logs visible.</p> : audit.slice(0,50).map((l:any)=>(<div key={l.id} className="border-b border-slate-100 py-1 text-sm dark:border-slate-700/50 dark:text-slate-300"><b className="text-navy-900 dark:text-white">{l.action}</b> · {l.resource_type || ''} {l.resource_id||''} · user {l.user_id||'—'} · {l.created_at?new Date(l.created_at).toLocaleString():''} {l.success===false?'(failed)':''}</div>))}
          </div>
        </div>
      </div>

      <AccountRequestsPanel />
    </div>
  )
}
