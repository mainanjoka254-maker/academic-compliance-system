import React, { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import ErrorBoundary from '@/components/ErrorBoundary'

const Landing = lazy(() => import('@/pages/Landing'))
const Login = lazy(() => import('@/pages/Login'))
const Register = lazy(() => import('@/pages/Register'))
const AccountStatus = lazy(() => import('@/pages/AccountStatus'))
const VerifyOTP = lazy(() => import('@/pages/VerifyOTP'))
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'))
const ResetPassword = lazy(() => import('@/pages/ResetPassword'))
const GoogleCallback = lazy(() => import('@/pages/GoogleCallback'))
const About = lazy(() => import('@/pages/About'))
const Features = lazy(() => import('@/pages/Features'))
const InstitutionsPage = lazy(() => import('@/pages/Institutions'))
const Settings = lazy(() => import('@/pages/Settings'))
const StudentProfile = lazy(() => import('@/pages/StudentProfile'))
const VerifyEmailChange = lazy(() => import('@/pages/VerifyEmailChange'))
const AIChat = lazy(() => import('@/pages/AIChat'))

const DashboardLayout = lazy(() => import('@/layouts/DashboardLayout'))
const StudentDashboard = lazy(() => import('@/dashboards/StudentDashboard'))
const LecturerDashboard = lazy(() => import('@/dashboards/LecturerDashboard'))
const AdminDashboard = lazy(() => import('@/dashboards/AdminDashboard'))
const RegistrarDashboard = lazy(() => import('@/dashboards/RegistrarDashboard'))
const ComplianceDashboard = lazy(() => import('@/dashboards/ComplianceDashboard'))
const SuperAdminDashboard = lazy(() => import('@/dashboards/SuperAdminDashboard'))

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-slate-500">Loading...</p>
    </div>
  </div>
)

const Protected: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-8">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.some((r) => user.roles.includes(r))) return <Navigate to="/" replace />
  return <>{children}</>
}

const HomeRedirect: React.FC = () => {
  const { user } = useAuth()
  if (!user) return <Landing />
  const r = user.roles[0]
  if (r === 'super_admin') return <Navigate to="/dashboard/superadmin" />
  if (r === 'university_admin') return <Navigate to="/dashboard/admin" />
  if (r === 'registrar') return <Navigate to="/dashboard/registrar" />
  if (r === 'lecturer') return <Navigate to="/dashboard/lecturer" />
  if (r === 'compliance_officer') return <Navigate to="/dashboard/compliance" />
  return <Navigate to="/dashboard/student" />
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/about" element={<About />} />
            <Route path="/features" element={<Features />} />
            <Route path="/institutions" element={<InstitutionsPage />} />
            <Route path="/settings" element={<Protected><Settings /></Protected>} />
            <Route path="/ai" element={<Protected><AIChat /></Protected>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/account-status" element={<AccountStatus />} />
            <Route path="/verify-otp" element={<VerifyOTP />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/auth/callback" element={<GoogleCallback />} />

            <Route path="/verify-email-change" element={<VerifyEmailChange />} />

            <Route path="/dashboard" element={<Protected><DashboardLayout /></Protected>}>
              <Route path="student" element={<Protected roles={['student']}><StudentDashboard /></Protected>} />
              <Route path="student/profile" element={<Protected roles={['student']}><StudentProfile /></Protected>} />
              <Route path="lecturer" element={<Protected roles={['lecturer']}><LecturerDashboard /></Protected>} />
              <Route path="admin" element={<Protected roles={['university_admin']}><AdminDashboard /></Protected>} />
              <Route path="registrar" element={<Protected roles={['registrar']}><RegistrarDashboard /></Protected>} />
              <Route path="compliance" element={<Protected roles={['compliance_officer']}><ComplianceDashboard /></Protected>} />
              <Route path="superadmin" element={<Protected roles={['super_admin']}><SuperAdminDashboard /></Protected>} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </ErrorBoundary>
  )
}
