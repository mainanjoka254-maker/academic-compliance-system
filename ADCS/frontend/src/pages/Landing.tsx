import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck, BarChart3, Building2, GraduationCap, Users, FileCheck2,
  Bot, Menu, X, ChevronRight, ArrowRight, Sparkles,
  CheckCircle2, Clock, UserCheck, Mail, MapPin, Award, Lock,
  Globe, Zap, TrendingUp, FileText, Eye, Fingerprint,
  ChevronDown, ArrowUpRight, Play,
} from 'lucide-react'
import api from '@/services/api'

const features = [
  { icon: Bot, title: 'AI-Powered Compliance', text: 'Machine-learning models detect compliance gaps, flag anomalies, and generate intelligent recommendations automatically.' },
  { icon: GraduationCap, title: 'Student Academic Monitoring', text: 'Track enrollment, progression, grades, and academic standing across every institution.' },
  { icon: BarChart3, title: 'Lecturer Performance Tracking', text: 'Monitor teaching loads, assessments, attendance, and outcomes with real-time dashboards.' },
  { icon: Building2, title: 'Institutional Management', text: 'Multi-institution onboarding with strict data isolation and role-based governance.' },
  { icon: FileText, title: 'Automated Compliance Reporting', text: 'Generate accreditation-ready reports and evidence packages on demand.' },
  { icon: TrendingUp, title: 'Real-Time Analytics', text: 'Role-aware dashboards powered by live institutional data and KPI tracking.' },
  { icon: FileCheck2, title: 'Document Management', text: 'Secure upload, verification, and versioning of academic and compliance documents.' },
  { icon: Lock, title: 'Secure Authentication', text: 'Email verification, role-based access control, and audit-trail logging at every level.' },
]

const steps = [
  { n: '01', title: 'Register & Verify', text: 'Students register directly; staff submit verified requests. Email confirmation activates access.', icon: UserCheck },
  { n: '02', title: 'Approve & Onboard', text: 'Institution administrators review staff requests and approve role-appropriate access.', icon: ShieldCheck },
  { n: '03', title: 'Manage Academics', text: 'Maintain records, attendance, assessments, timetables, and compliance evidence.', icon: Building2 },
  { n: '04', title: 'Monitor & Report', text: 'Track compliance status, generate reports, resolve actions, and audit all activity.', icon: BarChart3 },
]

const security = [
  { icon: Fingerprint, title: 'Role-Based Access Control', text: 'Every user sees only what they are authorized to access, enforced at the API level.' },
  { icon: Mail, title: 'Email Verification', text: 'Accounts require email confirmation before any access is granted.' },
  { icon: Clock, title: 'Audit Trails', text: 'All actions are logged for compliance review and forensic investigation.' },
  { icon: MapPin, title: 'Institution-Scoped Data', text: 'Data is isolated per institution by design — no cross-institution leakage.' },
  { icon: Lock, title: 'Protected Information', text: 'Encrypted credentials, secure sessions, and privacy-first architecture.' },
  { icon: Award, title: 'Accreditation Ready', text: 'Generate evidence packages and reports for accreditation audits.' },
]

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    api.get('/announcements').then((r: any) => setAnnouncements(Array.isArray(r.data) ? r.data : [])).catch(() => setAnnouncements([]))
  }, [])

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      {/* ── Navigation ── */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200/60' : 'bg-transparent'}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 font-extrabold tracking-tight text-navy-900">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 shadow-lg shadow-primary-600/30">
              <GraduationCap size={20} className="text-white" />
            </span>
            <span className="text-xl tracking-tight">ADCS<span className="text-primary-600">.</span></span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#about" className="hover:text-primary-600 transition-colors">About</a>
            <a href="#features" className="hover:text-primary-600 transition-colors">Features</a>
            <a href="#how" className="hover:text-primary-600 transition-colors">How It Works</a>
            <a href="#security" className="hover:text-primary-600 transition-colors">Security</a>
            <a href="#contact" className="hover:text-primary-600 transition-colors">Contact</a>
            <Link to="/login" className="text-slate-700 hover:text-primary-600 transition-colors font-semibold">Sign In</Link>
            <Link to="/register" className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary-600/25 hover:bg-primary-700 hover:shadow-lg transition-all">
              Get Started <ArrowRight size={16} />
            </Link>
          </nav>
          <button className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 md:hidden" aria-label="Toggle menu" onClick={() => setMenuOpen((v) => !v)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden shadow-lg">
            <div className="flex flex-col gap-2 text-sm">
              <a href="#about" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-primary-600">About ADCS</a>
              <a href="#features" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-primary-600">Features</a>
              <a href="#how" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-primary-600">How It Works</a>
              <a href="#security" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-primary-600">Security</a>
              <a href="#contact" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-primary-600">Contact</a>
              <div className="mt-2 flex flex-col gap-2">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block rounded-xl bg-primary-600 px-5 py-3 text-center text-sm font-semibold text-white">Sign In</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="block rounded-xl border border-slate-200 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50">Get Started</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-primary-900 to-primary-800 pt-32 pb-24 sm:pt-40 sm:pb-32">
        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-primary-500/20 blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-accent-500/10 blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-white/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-white/5" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Left: text */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-blue-100 uppercase tracking-wider backdrop-blur-sm mb-8">
                <Sparkles size={14} className="text-accent-400" /> Intelligent Academic Technology
              </div>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Intelligent Academic Compliance.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-accent-400">Smarter Institutional Management.</span>
              </h1>
              <p className="mt-6 max-w-xl mx-auto lg:mx-0 text-lg text-blue-100/80 leading-relaxed">
                Empowering educational institutions with intelligent academic monitoring, automated compliance analysis, and data-driven decision-making.
              </p>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-semibold text-navy-900 shadow-xl shadow-white/10 hover:bg-blue-50 hover:shadow-2xl transition-all min-w-[180px]">
                  Get Started <ArrowRight size={18} />
                </Link>
                <a href="#features" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-all min-w-[180px]">
                  Explore Features <ChevronDown size={18} />
                </a>
              </div>
              <div className="mt-12 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-sm text-blue-200/70">
                <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-accent-400" /> Role-based access</div>
                <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-accent-400" /> Multi-institution</div>
                <div className="flex items-center gap-2"><CheckCircle2 size={16} className="text-accent-400" /> Audit-ready</div>
              </div>
            </div>

            {/* Right: dashboard preview mockup */}
            <div className="relative hidden lg:block">
              <div className="relative rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-6 shadow-2xl shadow-navy-950/40">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-yellow-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                  <span className="ml-3 text-xs text-blue-200/60 font-medium">ADCS Dashboard</span>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[
                    { label: 'Students', val: '2,847', color: 'bg-primary-500/20 text-blue-200' },
                    { label: 'Compliance', val: '94.2%', color: 'bg-emerald-500/20 text-emerald-200' },
                    { label: 'Cases', val: '12', color: 'bg-amber-500/20 text-amber-200' },
                  ].map((s) => (
                    <div key={s.label} className={`rounded-xl ${s.color} p-3 text-center`}>
                      <div className="text-lg font-bold">{s.val}</div>
                      <div className="text-[10px] uppercase tracking-wider opacity-70">{s.label}</div>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  {[
                    { text: 'Compliance report generated', time: '2m ago', icon: CheckCircle2, color: 'text-emerald-300' },
                    { text: 'New student enrollment', time: '5m ago', icon: Users, color: 'text-blue-300' },
                    { text: 'Assessment submitted', time: '12m ago', icon: FileCheck2, color: 'text-amber-300' },
                    { text: 'Audit trail recorded', time: '18m ago', icon: Clock, color: 'text-slate-300' },
                  ].map((a, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5">
                      <a.icon size={14} className={a.color} />
                      <span className="text-xs text-blue-100/80 flex-1">{a.text}</span>
                      <span className="text-[10px] text-blue-200/40">{a.time}</span>
                    </div>
                  ))}
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -left-4 rounded-xl bg-white shadow-xl shadow-navy-950/20 px-4 py-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <TrendingUp size={20} className="text-emerald-600" />
                </div>
                <div>
                  <div className="text-sm font-bold text-navy-900">Compliance Rate</div>
                  <div className="text-xs text-slate-500">+12.4% this month</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <section id="about" className="py-24 sm:py-32 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3.5 py-1 text-xs font-bold text-primary-700 uppercase tracking-wider mb-6">
                <Building2 size={14} /> About ADCS
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl mb-6">
                A unified platform for academic compliance and institutional governance
              </h2>
              <p className="text-lg text-slate-600 leading-relaxed mb-6">
                ADCS is an AI-driven academic compliance system designed to help educational institutions manage academic records, monitor compliance, verify evidence, and guide every role — with secure access, real-time visibility, and auditable workflows.
              </p>
              <p className="text-lg text-slate-600 leading-relaxed mb-8">
                From student enrollment to accreditation reporting, ADCS connects governance, academics, evidence, and reporting into one secure, permission-aware platform.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { icon: ShieldCheck, text: 'Multi-institution governance' },
                  { icon: Users, text: 'Role-based dashboards' },
                  { icon: Eye, text: 'Real-time monitoring' },
                  { icon: Award, text: 'Accreditation ready' },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                      <item.icon size={18} />
                    </div>
                    <span className="text-sm font-medium text-navy-900">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl bg-gradient-to-br from-primary-50 to-blue-100 p-8 border border-primary-100">
                <div className="space-y-4">
                  {[
                    { icon: ShieldCheck, label: 'Super Administrator', desc: 'Platform governance & onboarding' },
                    { icon: Building2, label: 'University Administrator', desc: 'Institution operations & staff' },
                    { icon: FileCheck2, label: 'Registrar', desc: 'Records & progression tracking' },
                    { icon: BarChart3, label: 'Compliance Officer', desc: 'Monitoring & reporting' },
                    { icon: Users, label: 'Lecturer', desc: 'Teaching, attendance & assessments' },
                    { icon: GraduationCap, label: 'Student', desc: 'Profile, records & results' },
                  ].map((r) => (
                    <div key={r.label} className="flex items-center gap-4 rounded-xl bg-white/80 backdrop-blur-sm p-4 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
                        <r.icon size={18} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-navy-900">{r.label}</div>
                        <div className="text-xs text-slate-500">{r.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 sm:py-32 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3.5 py-1 text-xs font-bold text-primary-700 uppercase tracking-wider mb-6">
              <Zap size={14} /> Platform Capabilities
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl mb-4">
              Everything institutions need to stay compliant
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              Modular capabilities that connect governance, academics, evidence, and reporting — without exposing unauthorized data.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-lg hover:border-primary-200 transition-all duration-300">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600 group-hover:bg-primary-100 group-hover:scale-110 transition-all duration-300">
                  <f.icon size={22} />
                </div>
                <h3 className="text-base font-bold text-navy-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how" className="py-24 sm:py-32 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3.5 py-1 text-xs font-bold text-primary-700 uppercase tracking-wider mb-6">
              <Play size={14} /> How It Works
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl mb-4">
              A secure onboarding flow that protects institutions
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              From registration to compliance reporting — a guided, permission-aware workflow.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="relative group">
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-lg transition-all duration-300 text-center h-full">
                  <div className="mb-4 inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-primary-600 to-primary-800 text-white font-bold text-sm shadow-lg shadow-primary-600/30 group-hover:scale-110 transition-transform duration-300">
                    {s.n}
                  </div>
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                    <s.icon size={20} />
                  </div>
                  <h3 className="text-lg font-bold text-navy-900 mb-3">{s.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.text}</p>
                </div>
                {/* Connector arrow (hidden on last) */}
                {s.n !== '04' && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 z-10">
                    <ChevronRight size={24} className="text-primary-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI Intelligence ── */}
      <section className="py-24 sm:py-32 bg-gradient-to-br from-navy-900 via-primary-900 to-primary-800 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-primary-500/20 blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-accent-500/10 blur-[120px]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold text-blue-100 uppercase tracking-wider mb-6 backdrop-blur-sm">
                <Bot size={14} className="text-accent-400" /> AI Intelligence
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-6">
                Intelligence that drives better decisions
              </h2>
              <p className="text-lg text-blue-100/80 leading-relaxed mb-8">
                ADCS leverages artificial intelligence to identify compliance gaps, analyze academic performance, detect irregularities, and provide intelligent recommendations — empowering institutions to act proactively.
              </p>
              <div className="space-y-4">
                {[
                  { title: 'Compliance Gap Detection', text: 'Automatically identify missing evidence, overdue submissions, and policy violations.' },
                  { title: 'Performance Analytics', text: 'Analyze student and lecturer performance trends with predictive insights.' },
                  { title: 'Anomaly Detection', text: 'Flag unusual patterns in grades, attendance, and enrollment data.' },
                  { title: 'Smart Recommendations', text: 'Receive actionable suggestions for corrective actions and improvements.' },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent-400 mt-0.5">
                      <CheckCircle2 size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{item.title}</div>
                      <div className="text-sm text-blue-200/70">{item.text}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-6 shadow-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <Bot size={18} className="text-accent-400" />
                  <span className="text-sm font-semibold text-white">AI Compliance Assistant</span>
                </div>
                <div className="space-y-3">
                  <div className="rounded-xl bg-white/5 p-4">
                    <div className="text-xs text-blue-200/60 mb-1">Analysis</div>
                    <div className="text-sm text-white">3 compliance gaps detected in Faculty of Engineering. Recommend reviewing overdue assessment submissions.</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-4">
                    <div className="text-xs text-blue-200/60 mb-1">Insight</div>
                    <div className="text-sm text-white">Student retention rate increased 8.2% after implementing attendance monitoring.</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-4">
                    <div className="text-xs text-blue-200/60 mb-1">Recommendation</div>
                    <div className="text-sm text-white">Schedule compliance review for 2 departments before accreditation deadline.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Security ── */}
      <section id="security" className="py-24 sm:py-32 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3.5 py-1 text-xs font-bold text-primary-700 uppercase tracking-wider mb-6">
              <Lock size={14} /> Security & Trust
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl mb-4">
              Built for trust and compliance
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              Security and accountability at every level of the platform.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {security.map((s) => (
              <div key={s.title} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-lg transition-all duration-300">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600 group-hover:bg-primary-100 group-hover:scale-110 transition-all duration-300">
                  <s.icon size={22} />
                </div>
                <h3 className="text-base font-bold text-navy-900 mb-2">{s.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Announcements ── */}
      {announcements.length > 0 && (
        <section id="announcements" className="py-24 sm:py-32 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl mb-4">Latest Announcements</h2>
              <p className="text-lg text-slate-600">Public updates from the platform.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {announcements.slice(0, 6).map((a: any) => (
                <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-lg transition-all">
                  <div className="text-base font-bold text-navy-900 mb-2">{a.title}</div>
                  <div className="text-sm text-slate-600 leading-relaxed">{a.body}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section className="py-24 sm:py-32 bg-gradient-to-br from-primary-600 to-primary-800 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-white/10 blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-accent-500/20 blur-[120px]" />
        </div>
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl mb-6">
            Transform the Way Your Institution Manages Academic Compliance
          </h2>
          <p className="text-lg text-blue-100/80 mb-10 max-w-2xl mx-auto">
            Join institutions already using ADCS to streamline compliance, improve academic outcomes, and build trust through transparent, auditable workflows.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-semibold text-primary-700 shadow-xl shadow-white/10 hover:bg-blue-50 hover:shadow-2xl transition-all min-w-[200px]">
              Get Started <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-all min-w-[200px]">
              Sign In <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer id="contact" className="bg-navy-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5 font-extrabold tracking-tight text-white mb-4">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800">
                  <GraduationCap size={20} className="text-white" />
                </span>
                <span className="text-xl tracking-tight">ADCS<span className="text-primary-400">.</span></span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                AI-Driven Academic Compliance System. Driving academic excellence through intelligent compliance and institutional management.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Platform</h4>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#security" className="hover:text-white transition-colors">Security</a></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-white transition-colors">Get Started</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Resources</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/about" className="hover:text-white transition-colors">About ADCS</Link></li>
                <li><Link to="/features" className="hover:text-white transition-colors">Feature Details</Link></li>
                <li><Link to="/account-status" className="hover:text-white transition-colors">Check Account Status</Link></li>
                <li><Link to="/verify-otp" className="hover:text-white transition-colors">Verify Email</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact</h4>
              <ul className="space-y-2.5 text-sm">
                <li className="flex items-center gap-2"><Mail size={14} className="text-primary-400" /> support@adcs.local</li>
                <li className="flex items-center gap-2"><Globe size={14} className="text-primary-400" /> Academic Compliance Platform</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t border-slate-700/50 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} ADCS — AI-Driven Academic Compliance System. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <Link to="/login" className="hover:text-slate-300 transition-colors">Sign In</Link>
              <Link to="/register" className="hover:text-slate-300 transition-colors">Register</Link>
              <Link to="/account-status" className="hover:text-slate-300 transition-colors">Account Status</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
