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
  Globe,
  Clock,
  Award,
  Menu,
  X,
  GraduationCap,
  BookOpen,
  Building2,
  ClipboardCheck,
  TrendingUp,
  Cpu,
} from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI Compliance Engine',
    desc: 'Automated document analysis, gap detection and intelligent recommendations powered by machine learning.',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    desc: 'Live dashboards tracking compliance scores, institutional KPIs and academic performance metrics.',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
  },
  {
    icon: Users,
    title: 'Student Monitoring',
    desc: 'Track enrollment, attendance, performance and risk indicators across all student cohorts.',
    color: 'text-sky-600',
    bg: 'bg-sky-50',
  },
  {
    icon: FileText,
    title: 'Document Management',
    desc: 'Centralised storage with version control, smart search and automated compliance verification.',
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
  },
  {
    icon: Shield,
    title: 'Role-Based Access',
    desc: 'Granular permissions for students, lecturers, registrars, compliance officers and administrators.',
    color: 'text-cyan-600',
    bg: 'bg-cyan-50',
  },
  {
    icon: Zap,
    title: 'Automated Reporting',
    desc: 'Generate compliance reports, audit trails and institutional summaries with a single click.',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
  },
  {
    icon: ClipboardCheck,
    title: 'Attendance & Assessment',
    desc: 'Digital attendance tracking, grade management and examination scheduling in one platform.',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    icon: TrendingUp,
    title: 'Performance Insights',
    desc: 'AI-driven analytics identifying at-risk students and recommending intervention strategies.',
    color: 'text-sky-600',
    bg: 'bg-sky-50',
  },
]

const stakeholders = [
  { icon: GraduationCap, title: 'Students', desc: 'Track academic progress, view transcripts and receive personalised guidance.' },
  { icon: BookOpen, title: 'Lecturers', desc: 'Manage courses, attendance, grades and examination schedules efficiently.' },
  { icon: Building2, title: 'Registrars', desc: 'Oversee institutional records, compliance reporting and student administration.' },
  { icon: Shield, title: 'Compliance Officers', desc: 'Monitor regulatory adherence, audit trails and institutional governance.' },
  { icon: Cpu, title: 'Administrators', desc: 'Configure systems, manage users and oversee platform-wide operations.' },
  { icon: Globe, title: 'University Leadership', desc: 'Access executive dashboards and strategic institutional intelligence.' },
]

const steps = [
  { num: '01', title: 'Register Institution', desc: 'Create your institution profile and configure compliance frameworks.' },
  { num: '02', title: 'Onboard Users', desc: 'Invite students, lecturers and staff with role-based access control.' },
  { num: '03', title: 'Manage Compliance', desc: 'Track documents, monitor metrics and run AI-powered assessments.' },
  { num: '04', title: 'Generate Reports', desc: 'Export audit-ready reports and share insights with stakeholders.' },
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
    <div className="min-h-screen bg-white text-slate-800 overflow-x-hidden">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm border-b border-slate-100' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">ADCS</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#about" className="hover:text-blue-600 transition-colors">About</a>
            <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
            <a href="#stakeholders" className="hover:text-blue-600 transition-colors">Stakeholders</a>
            <a href="#how" className="hover:text-blue-600 transition-colors">How It Works</a>
            <a href="#security" className="hover:text-blue-600 transition-colors">Security</a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link to="/register" className="text-sm font-semibold bg-blue-600 text-white px-6 py-2.5 rounded-full hover:bg-blue-700 transition-colors shadow-md shadow-blue-600/20">
              Get Started
            </Link>
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-slate-600">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-6 py-4 space-y-3 shadow-lg">
            <a href="#about" onClick={() => setMobileOpen(false)} className="block text-slate-600 hover:text-blue-600">About</a>
            <a href="#features" onClick={() => setMobileOpen(false)} className="block text-slate-600 hover:text-blue-600">Features</a>
            <a href="#stakeholders" onClick={() => setMobileOpen(false)} className="block text-slate-600 hover:text-blue-600">Stakeholders</a>
            <a href="#how" onClick={() => setMobileOpen(false)} className="block text-slate-600 hover:text-blue-600">How It Works</a>
            <a href="#security" onClick={() => setMobileOpen(false)} className="block text-slate-600 hover:text-blue-600">Security</a>
            <Link to="/login" className="block text-slate-600 hover:text-blue-600">Sign In</Link>
            <Link to="/register" className="block text-blue-600 font-semibold">Get Started</Link>
          </div>
        )}
      </nav>

      {/* Hero Section - Split Screen */}
      <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        {/* Subtle background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 via-white to-sky-50/40" />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-50/30 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-16">
          {/* Left - Content */}
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5 mb-6">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">AI-Powered Academic Compliance</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6 text-slate-900">
              Intelligent Academic Compliance.{' '}
              <span className="bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
                Stronger Institutional Excellence.
              </span>
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed mb-8">
              ADCS empowers universities and colleges with AI-driven compliance monitoring, automated reporting, real-time analytics and intelligent academic management. Built for modern institutions that demand excellence.
            </p>

            <div className="flex flex-col sm:flex-row items-start gap-4">
              <Link to="/register" className="group flex items-center gap-2 bg-blue-600 text-white px-8 py-3.5 rounded-full font-semibold text-base hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30">
                Get Started
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login" className="flex items-center gap-2 border-2 border-slate-200 text-slate-700 px-8 py-3.5 rounded-full font-semibold text-base hover:border-blue-300 hover:text-blue-600 transition-all">
                Explore Platform
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex items-center gap-6 mt-10 pt-8 border-t border-slate-100">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <CheckCircle className="w-4 h-4 text-teal-500" />
                <span>Enterprise Security</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <CheckCircle className="w-4 h-4 text-teal-500" />
                <span>AI-Powered</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <CheckCircle className="w-4 h-4 text-teal-500" />
                <span>Role-Based Access</span>
              </div>
            </div>
          </div>

          {/* Right - Image + Floating UI */}
          <div className="relative">
            {/* University photo */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-blue-900/10">
              <img
                src="https://images.unsplash.com/photo-1562774053-701939374585?w=800&h=600&fit=crop&q=80"
                alt="Modern university campus"
                className="w-full h-[480px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 via-transparent to-transparent" />
            </div>

            {/* Floating UI card */}
            <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-5 max-w-[260px]">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Compliance Overview</p>
                  <p className="text-sm font-semibold text-slate-900">Institution Dashboard</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-blue-500 to-teal-400 rounded-full" />
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full w-4/5 bg-gradient-to-r from-blue-500 to-teal-400 rounded-full" />
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full w-2/3 bg-gradient-to-r from-blue-500 to-teal-400 rounded-full" />
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg shadow-slate-200/50 border border-slate-100 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
                  <Shield className="w-4 h-4 text-teal-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Secure Platform</p>
                  <p className="text-[10px] text-slate-500">Enterprise-grade</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About ADCS */}
      <section id="about" className="py-24 px-6 bg-slate-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-3">About ADCS</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6 leading-tight">
                Transforming Academic Compliance Through Intelligent Technology
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6">
                The Academic Compliance System (ADCS) is a comprehensive platform designed to streamline institutional academic compliance management. From student monitoring and lecturer performance tracking to AI-powered document analysis and automated reporting, ADCS provides the tools universities need to maintain excellence.
              </p>
              <p className="text-slate-600 leading-relaxed mb-8">
                Built with modern technology and enterprise-grade security, ADCS serves institutions of all sizes with role-based access control, real-time analytics and intelligent compliance monitoring.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Lock, label: 'Enterprise Security' },
                  { icon: Brain, label: 'AI-Powered Insights' },
                  { icon: Globe, label: 'Institution Scoping' },
                  { icon: Clock, label: 'Real-Time Monitoring' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                      <item.icon className="w-4 h-4 text-blue-600" />
                    </div>
                    <span className="text-sm font-medium text-slate-700">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50">
                <img
                  src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=700&h=500&fit=crop&q=80"
                  alt="University students in a lecture hall"
                  className="w-full h-[420px] object-cover"
                />
              </div>
              <div className="absolute -bottom-5 -right-5 bg-white rounded-2xl shadow-lg border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center">
                    <Award className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Accreditation Ready</p>
                    <p className="text-xs text-slate-500">Built for compliance standards</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-3">Platform Features</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Everything You Need to Stay Compliant
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              A comprehensive platform for academic compliance management, built for modern institutions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="group bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-lg hover:shadow-slate-200/50 hover:-translate-y-1 transition-all duration-300">
                <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Academic Stakeholders */}
      <section id="stakeholders" className="py-24 px-6 bg-gradient-to-b from-slate-50/80 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-teal-600 uppercase tracking-widest mb-3">Stakeholders</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Built for Every Academic Role
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              Tailored experiences for every member of your institution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stakeholders.map((s) => (
              <div key={s.title} className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-md hover:shadow-slate-200/40 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <s.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{s.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-3">Process</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">How ADCS Works</h2>
            <p className="text-slate-500 max-w-xl mx-auto text-lg">Get started in four simple steps.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((s, i) => (
              <div key={s.num} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-[60%] w-[80%] h-px bg-gradient-to-r from-blue-200 to-transparent" />
                )}
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-600/20">
                  <span className="text-xl font-bold text-white">{s.num}</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{s.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI-Powered Academic Assistance */}
      <section className="py-24 px-6 bg-gradient-to-br from-blue-50/60 to-sky-50/40">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1">
              <div className="rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50">
                <img
                  src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=700&h=500&fit=crop&q=80"
                  alt="Modern computer laboratory"
                  className="w-full h-[420px] object-cover"
                />
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-sm font-semibold text-teal-600 uppercase tracking-widest mb-3">AI Intelligence</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6 leading-tight">
                AI-Powered Academic Assistance
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6">
                ADCS leverages artificial intelligence to provide intelligent compliance analysis, gap detection, performance insights and automated recommendations. The AI engine continuously monitors institutional data to identify risks and suggest proactive interventions.
              </p>
              <ul className="space-y-3">
                {[
                  'Automated compliance gap detection and analysis',
                  'Intelligent student risk identification and alerts',
                  'Smart document verification and classification',
                  'Predictive performance analytics and recommendations',
                  'Natural language querying for institutional data',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-teal-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Governance */}
      <section id="security" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-3">Security</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Security & Institutional Governance
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              Enterprise-grade security protecting your institutional data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Lock, title: '256-bit Encryption', desc: 'All data encrypted in transit and at rest using industry-standard protocols.' },
              { icon: Shield, title: 'Role-Based Access Control', desc: 'Granular permissions ensuring users only access what they need.' },
              { icon: Globe, title: 'Institution Scoping', desc: 'Complete data isolation between institutions.' },
              { icon: Clock, title: 'Comprehensive Audit Trails', desc: 'Full activity logging for accountability and transparency.' },
              { icon: CheckCircle, title: 'Email Verification', desc: 'Secure account verification and authentication flows.' },
              { icon: Award, title: 'Compliance Standards', desc: 'Built to meet institutional and regulatory requirements.' },
            ].map((item) => (
              <div key={item.title} className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-md hover:shadow-slate-200/40 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <item.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Get Started CTA */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-600 to-teal-500 p-12 sm:p-16 text-center shadow-2xl shadow-blue-600/20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.15),transparent_50%)]" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Transform Your Institution?
              </h2>
              <p className="text-white/80 max-w-xl mx-auto mb-8 text-lg">
                Join institutions already using ADCS to streamline compliance and drive academic excellence.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/register" className="flex items-center gap-2 bg-white text-blue-700 px-8 py-3.5 rounded-full font-semibold hover:bg-blue-50 transition-colors shadow-lg">
                  Get Started Free <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/login" className="flex items-center gap-2 border-2 border-white/30 text-white px-8 py-3.5 rounded-full font-semibold hover:bg-white/10 transition-colors">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-slate-100 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold text-slate-900">ADCS</span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                Intelligent academic compliance management for modern institutions.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#features" className="hover:text-blue-600 transition-colors">Features</a></li>
                <li><a href="#stakeholders" className="hover:text-blue-600 transition-colors">Stakeholders</a></li>
                <li><a href="#how" className="hover:text-blue-600 transition-colors">How It Works</a></li>
                <li><a href="#security" className="hover:text-blue-600 transition-colors">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><Link to="/login" className="hover:text-blue-600 transition-colors">Sign In</Link></li>
                <li><Link to="/register" className="hover:text-blue-600 transition-colors">Register</Link></li>
                <li><a href="#about" className="hover:text-blue-600 transition-colors">About</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li>support@adcs.local</li>
                <li>Academic Compliance System</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400">© {new Date().getFullYear()} ADCS. All rights reserved.</p>
            <div className="flex items-center gap-6 text-xs text-slate-400">
              <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
