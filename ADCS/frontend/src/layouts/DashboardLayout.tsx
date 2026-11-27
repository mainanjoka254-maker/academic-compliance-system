import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import {
  LogOut, GraduationCap, Menu, X, LayoutDashboard, Settings,
  Bell, Bot, Search, ChevronDown
} from 'lucide-react'
import { useEffect, useState } from 'react'
import api from '@/services/api'
import PageContainer from '@/components/PageContainer'
import ThemeToggle from '@/components/ThemeToggle'

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifs, setNotifs] = useState<any[]>([])
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const handleLogout = () => { logout(); navigate('/login') }

  const links = [
    { to: '/dashboard/student', label: 'Student', roles: ['student'], icon: LayoutDashboard },
    { to: '/dashboard/lecturer', label: 'Lecturer', roles: ['lecturer'], icon: LayoutDashboard },
    { to: '/dashboard/admin', label: 'Admin', roles: ['university_admin'], icon: LayoutDashboard },
    { to: '/dashboard/registrar', label: 'Registrar', roles: ['registrar'], icon: LayoutDashboard },
    { to: '/dashboard/compliance', label: 'Compliance', roles: ['compliance_officer'], icon: LayoutDashboard },
    { to: '/dashboard/superadmin', label: 'Super Admin', roles: ['super_admin'], icon: LayoutDashboard },
  ].filter((l) => l.roles.some((r) => user?.roles.includes(r)))

  const roleLabel = (user?.roles?.[0] || 'user').replace(/_/g, ' ')
  const initials = user?.full_name
    ? user.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'AD'

  const loadNotifs = async () => {
    try {
      const r = await api.get('/notifications', { params: { format: 'center', limit: 8 } })
      const data = r.data
      if (Array.isArray(data)) { setNotifs(data); setUnread(data.filter((n: any) => !n.is_read).length) }
      else { setNotifs(data.items || []); setUnread(data.unread_count || 0) }
    } catch { /* ignore */ }
  }

  useEffect(() => {
    loadNotifs()
    let eventSource: EventSource | null = null
    let retryTimer: ReturnType<typeof setTimeout> | null = null

    const connectSSE = () => {
      try {
        eventSource = new EventSource('/api/v1/notifications/stream')
        eventSource.onopen = () => { if (retryTimer) { clearTimeout(retryTimer); retryTimer = null } }
        eventSource.onmessage = (e) => {
          try {
            const data = JSON.parse(e.data)
            if (data.event === 'connected') return
            setNotifs((prev) => [data, ...prev.slice(0, 7)])
            setUnread((u) => u + 1)
          } catch { /* ignore malformed event */ }
        }
        eventSource.onerror = () => {
          eventSource?.close()
          eventSource = null
          if (!retryTimer) {
            retryTimer = setTimeout(connectSSE, 5000)
          }
        }
      } catch {
        if (!retryTimer) {
          retryTimer = setTimeout(connectSSE, 5000)
        }
      }
    }

    connectSSE()

    return () => {
      eventSource?.close()
      if (retryTimer) clearTimeout(retryTimer)
    }
  }, [])

  const markRead = async (id: number) => {
    try { await api.patch(`/notifications/${id}/read`); setNotifs((ns) => ns.map((n) => n.id === id ? { ...n, is_read: true } : n)); setUnread((u) => Math.max(0, u - 1)) } catch {}
  }
  const markAll = async () => { try { await api.post('/notifications/read-all'); setNotifs((ns) => ns.map((n) => ({ ...n, is_read: true }))); setUnread(0) } catch {} }

  const Sidebar = ({ mobile }: { mobile?: boolean }) => (
    <div className="flex h-full flex-col border-r border-slate-200/60 bg-white/90 backdrop-blur-lg dark:border-slate-700/60 dark:bg-slate-950/90 text-slate-700 dark:text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-200/40 px-4 py-5 dark:border-slate-700/40">
        <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight text-navy-900 dark:text-white transition">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-[1.2rem] bg-primary-600 shadow-lg shadow-primary-500/30">
            <GraduationCap size={20} className="text-white" />
          </div>
          <span className="text-lg">ADCS</span>
        </Link>
        {mobile && <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close menu" onClick={() => setOpen(false)}><X size={18} /></button>}
      </div>
      <nav className="flex-1 space-y-0.5 p-3">
        {links.map((l) => {
          const active = location.pathname.startsWith(l.to)
          const Icon = l.icon
          return (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${active ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/50 dark:hover:text-white'}`}>
              <Icon size={16} /> {l.label}
            </Link>
          )
        })}
        <Link to="/dashboard/settings" onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${location.pathname.includes('/settings') ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/50 dark:hover:text-white'}`}>
          <Settings size={16} /> Settings
        </Link>
        <Link to="/ai" onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${location.pathname.startsWith('/ai') ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/50 dark:hover:text-white'}`}>
          <Bot size={16} /> AI Assistant
        </Link>
      </nav>
      <div className="border-t border-slate-200/40 p-4 dark:border-slate-700/40">
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-slate-200/60 bg-slate-50/50 p-2.5 dark:border-slate-700/40 dark:bg-white/5">
          <div className="h-9 w-9 rounded-xl flex items-center justify-center bg-primary-100 text-primary-700 font-semibold text-sm shadow-sm dark:bg-primary-900/30 dark:text-primary-300">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-navy-900 dark:text-white">{user?.full_name}</div>
            <div className="text-xs capitalize text-slate-500 dark:text-slate-400">{roleLabel}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-100/50 bg-red-50 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-100 dark:border-red-900/20 dark:bg-red-900/10 dark:text-red-400 dark:hover:bg-red-900/20 transition">
          <LogOut size={14} /> Logout
        </button>
      </div>
    </div>
  )

  return (
    <PageContainer>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 via-violet-500 to-primary-500" />
      <aside className="hidden w-72 shrink-0 lg:block"><Sidebar mobile={false} /></aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy-900/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl bg-white dark:bg-slate-950"><Sidebar mobile /></div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/30 bg-white/70 backdrop-blur-md dark:border-slate-700/30 dark:bg-slate-950/70 px-4 py-3 lg:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 text-slate-500 hover:bg-white/50 dark:text-slate-400 dark:hover:bg-white/5 lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
            <div className="hidden lg:flex items-center gap-4 max-w-md">
              <div className="relative w-full">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  placeholder="Search records, students, cases…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-white/40 bg-white/60 pl-10 pr-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 transition dark:border-slate-700 dark:bg-white/10 dark:text-white dark:placeholder-slate-400"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="relative">
              <button className="relative rounded-lg p-2 text-slate-500 hover:bg-white/50 dark:text-slate-400 dark:hover:bg-white/5" aria-label="Notifications" onClick={() => { setNotifOpen((v) => !v); if (!notifOpen) loadNotifs() }}>
                <Bell size={18} />
                {unread > 0 && <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm">{unread > 99 ? '99+' : unread}</span>}
              </button>
              {notifOpen && (
                <div className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-white/30 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                  <div className="flex items-center justify-between border-b border-white/30 px-3 py-2 dark:border-slate-700">
                    <span className="text-sm font-semibold text-navy-900 dark:text-white">Notifications</span>
                    <button onClick={markAll} className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 underline underline-offset-2 hover:no-underline">Mark all read</button>
                  </div>
                  <div className="max-h-80 overflow-auto py-1">
                    {notifs.length === 0 ? <div className="px-3 py-4 text-sm text-slate-500 text-center">No notifications.</div> : notifs.map((n) => (
                      <button key={n.id} onClick={() => markRead(n.id)} className={`block w-full border-b border-white/30 px-3 py-2.5 text-left hover:bg-white/40 ${n.is_read ? 'text-slate-500' : 'bg-primary-50/40 text-slate-800'} dark:border-slate-700/30 dark:hover:bg-white/5 dark:text-slate-300`}>
                        <div className="text-sm font-medium">{n.title}</div>
                        <div className="line-clamp-1 text-xs text-slate-500 mt-0.5">{n.message}</div>
                      </button>
                    ))}
                  </div>
                  <div className="px-3 py-2 text-center border-t border-white/30 dark:border-slate-700/30">
                    <Link to="/dashboard/settings" onClick={() => setNotifOpen(false)} className="text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 underline underline-offset-2 hover:no-underline">Open notification centre</Link>
                  </div>
                </div>
              )}
            </div>
            <div className="relative group">
              <button className="flex items-center gap-2 rounded-xl border border-transparent bg-white/40 px-3 py-2 text-sm font-medium text-navy-900 hover:bg-white/50 dark:bg-white/5 dark:text-white dark:hover:bg-white/10 transition" onClick={() => setUserMenuOpen((v) => !v)}>
                <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-gradient-to-br from-primary-500 to-violet-600 text-white font-semibold text-sm shadow-sm border border-white/40">
                  {initials}
                </div>
                <span className="hidden sm:block">{user?.full_name}</span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-48 rounded-2xl border border-white/30 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 py-1">
                  <div className="px-3 py-2 border-b border-white/30 dark:border-slate-700">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Account</div>
                    <div className="text-sm font-medium text-navy-900 dark:text-white">{user?.full_name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 capitalize">{roleLabel}</div>
                  </div>
                  <Link to="/dashboard/settings" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-white/50 dark:text-slate-300 dark:hover:bg-white/5">
                    <Settings size={16} /> Settings
                  </Link>
                  <Link to="/ai" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-white/50 dark:text-slate-300 dark:hover:bg-white/5">
                    <Bot size={16} /> AI Assistant
                  </Link>
                  <div className="px-3 py-1 border-t border-white/30 dark:border-slate-700"></div>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20">
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <div className="adcs-fade-in adcs-slide-up"><Outlet /></div>
        </main>
      </div>
    </PageContainer>
  )
}
