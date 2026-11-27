import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle,
  Shield,
  Zap,
  Brain,
  Users,
  FileText,
  BarChart3,
  Lock,
  Sparkles,
  ChevronDown,
  Globe,
  Clock,
  Award,
  Menu,
  X,
} from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI Compliance Engine',
    desc: 'Automated document analysis, gap detection, and intelligent recommendations powered by machine learning.',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    desc: 'Live dashboards tracking compliance scores, institutional KPIs, and academic performance metrics.',
    gradient: 'from-cyan-500 to-blue-600',
  },
  {
    icon: Users,
    title: 'Student Monitoring',
    desc: 'Track enrollment, attendance, performance, and risk indicators across all student cohorts.',
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    icon: FileText,
    title: 'Document Management',
    desc: 'Centralized storage with version control, smart search, and automated compliance verification.',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    icon: Shield,
    title: 'Role-Based Access',
    desc: 'Granular permissions for students, lecturers, registrars, compliance officers, and administrators.',
    gradient: 'from-rose-500 to-pink-600',
  },
  {
    icon: Zap,
    title: 'Automated Reporting',
    desc: 'Generate compliance reports, audit trails, and institutional summaries with a single click.',
    gradient: 'from-indigo-500 to-violet-600',
  },
]

const steps = [
  { num: '01', title: 'Register Institution', desc: 'Create your institution profile and configure compliance frameworks.' },
  { num: '02', title: 'Onboard Users', desc: 'Invite students, lecturers, and staff with role-based access control.' },
  { num: '03', title: 'Manage Compliance', desc: 'Track documents, monitor metrics, and run AI-powered assessments.' },
  { num: '04', title: 'Generate Reports', desc: 'Export audit-ready reports and share insights with stakeholders.' },
]

const stats = [
  { value: '99.9%', label: 'Uptime' },
  { value: '256-bit', label: 'Encryption' },
  { value: '5+', label: 'User Roles' },
  { value: 'AI', label: 'Powered' },
]

export default function Landing() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Nav */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-slate-950/80 backdrop-blur-xl border-b border-white/5' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">ADCS</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how" className="hover:text-white transition-colors">How It Works</a>
            <a href="#security" className="hover:text-white transition-colors">Security</a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="text-sm text-slate-400 hover:text-white transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link to="/register" className="text-sm font-medium bg-white text-slate-950 px-5 py-2 rounded-full hover:bg-slate-200 transition-colors">
              Get Started
            </Link>
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-slate-400">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-slate-950/95 backdrop-blur-xl border-t border-white/5 px-6 py-4 space-y-3">
            <a href="#features" onClick={() => setMobileOpen(false)} className="block text-slate-400 hover:text-white">Features</a>
            <a href="#how" onClick={() => setMobileOpen(false)} className="block text-slate-400 hover:text-white">How It Works</a>
            <a href="#security" onClick={() => setMobileOpen(false)} className="block text-slate-400 hover:text-white">Security</a>
            <Link to="/login" className="block text-slate-400 hover:text-white">Sign In</Link>
            <Link to="/register" className="block text-white font-medium">Get Started</Link>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px]" />
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-8 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="text-sm text-slate-300">AI-Powered Academic Compliance</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black tracking-tight leading-[0.9] mb-6">
            <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Intelligent
            </span>
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Compliance
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Streamline institutional academic compliance with AI-driven monitoring, automated reporting, and real-time analytics for universities and colleges.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to="/register" className="group flex items-center gap-2 bg-gradient-to-r from-violet-600 to-cyan-600 text-white px-8 py-3.5 rounded-full font-semibold text-lg hover:shadow-2xl hover:shadow-violet-500/25 transition-all">
              Start Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="flex items-center gap-2 border border-white/10 text-slate-300 px-8 py-3.5 rounded-full font-medium hover:bg-white/5 transition-all">
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">{s.value}</div>
                <div className="text-xs text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-6 h-6 text-slate-600" />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-medium text-violet-400 uppercase tracking-widest mb-3">Features</p>
            <h2 className="text-3xl sm:text-5xl font-bold mb-4">
              Everything you need to
              <br />
              <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">stay compliant</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              A comprehensive platform for academic compliance management, built for modern institutions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div key={f.title} className="group relative bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 hover:bg-white/[0.06] transition-all duration-300 hover:-translate-y-1">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-24 px-6 bg-white/[0.02]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-medium text-cyan-400 uppercase tracking-widest mb-3">Process</p>
            <h2 className="text-3xl sm:text-5xl font-bold mb-4">How ADCS Works</h2>
            <p className="text-slate-400 max-w-xl mx-auto">Get started in four simple steps.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((s, i) => (
              <div key={s.num} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-white/20 to-transparent -translate-x-4" />
                )}
                <div className="text-5xl font-black text-white/5 mb-3">{s.num}</div>
                <h3 className="text-lg font-semibold mb-2">{s.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-medium text-emerald-400 uppercase tracking-widest mb-3">Security</p>
            <h2 className="text-3xl sm:text-5xl font-bold mb-4">Enterprise-Grade Security</h2>
            <p className="text-slate-400 max-w-xl mx-auto">Your data is protected by industry-leading security standards.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Lock, title: '256-bit Encryption', desc: 'All data encrypted in transit and at rest.' },
              { icon: Shield, title: 'Role-Based Access', desc: 'Granular permissions per user role.' },
              { icon: Globe, title: 'Institution Scoping', desc: 'Data isolated per institution.' },
              { icon: Clock, title: 'Audit Trails', desc: 'Complete activity logging and tracking.' },
              { icon: CheckCircle, title: 'Email Verification', desc: 'Secure account verification flow.' },
              { icon: Award, title: 'Compliance Ready', desc: 'Built for accreditation standards.' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-4 bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-slate-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-cyan-600" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.15),transparent_50%)]" />
            <div className="relative px-8 py-16 sm:px-16 sm:py-20 text-center">
              <h2 className="text-3xl sm:text-5xl font-bold mb-4">Ready to transform your institution?</h2>
              <p className="text-white/80 max-w-xl mx-auto mb-8 text-lg">
                Join universities already using ADCS to streamline compliance and drive academic excellence.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/register" className="flex items-center gap-2 bg-white text-slate-950 px-8 py-3.5 rounded-full font-semibold hover:bg-slate-100 transition-colors">
                  Get Started Free <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/login" className="flex items-center gap-2 border border-white/30 text-white px-8 py-3.5 rounded-full font-medium hover:bg-white/10 transition-colors">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold">ADCS</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how" className="hover:text-white transition-colors">How It Works</a>
            <a href="#security" className="hover:text-white transition-colors">Security</a>
            <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
          </div>
          <p className="text-xs text-slate-600">© {new Date().getFullYear()} ADCS. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
