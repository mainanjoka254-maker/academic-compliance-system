import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { Eye, EyeOff, GraduationCap, ArrowLeft } from 'lucide-react'

import api from '@/services/api'
import GoogleSignInButton from '@/components/GoogleSignInButton'
import PageContainer from '@/components/PageContainer'

interface InstitutionOption {
  id: number
  name: string
}

type RequestedRole = 'student' | 'lecturer' | 'registrar' | 'compliance_officer' | 'university_admin'

const ROLE_OPTIONS: { value: RequestedRole; label: string; staff: boolean; google: boolean }[] = [
  { value: 'student', label: 'Student', staff: false, google: true },
  { value: 'lecturer', label: 'Lecturer (requires institutional approval)', staff: true, google: false },
  { value: 'registrar', label: 'Registrar (requires institutional approval)', staff: true, google: false },
  { value: 'compliance_officer', label: 'Compliance Officer (requires institutional approval)', staff: true, google: false },
  { value: 'university_admin', label: 'University Administrator (requires institutional approval)', staff: true, google: false },
]

export default function Register() {
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [requestedRole, setRequestedRole] = useState<RequestedRole>('student')
  const [staffNumber, setStaffNumber] = useState('')
  const [institutionId, setInstitutionId] = useState<number | ''>('')
  const [institutions, setInstitutions] = useState<InstitutionOption[]>([])
  const [institutionsLoaded, setInstitutionsLoaded] = useState(false)
  const [institutionError, setInstitutionError] = useState('')
  const [googleEnabled, setGoogleEnabled] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [verificationPending, setVerificationPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get<InstitutionOption[]>('/institutions/registration-options')
      .then((response) => setInstitutions(response.data))
      .catch(() => setInstitutionError('Institutions could not be loaded. Please try again later.'))
      .finally(() => setInstitutionsLoaded(true))
    api.get<{ enabled: boolean }>('/auth/google/status')
      .then((response) => setGoogleEnabled(response.data.enabled))
      .catch(() => setGoogleEnabled(false))
  }, [])

  const selectedRole = ROLE_OPTIONS.find((r) => r.value === requestedRole) || ROLE_OPTIONS[0]
  const verifyLink = email.trim() ? `/verify-otp?email=${encodeURIComponent(email.trim())}` : '/verify-otp'

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!institutionId) {
      setError('Select your institution to continue.')
      return
    }
    if (selectedRole.staff && !staffNumber.trim()) {
      setError('A staff/employee number is required for this account type.')
      return
    }
    if (!selectedRole.staff && !registrationNumber.trim()) {
      setError('A registration number is required for student registration.')
      return
    }
    setSubmitting(true)
    window.sessionStorage.setItem('adcs_verification_email', email)
    try {
      await api.post('/auth/register', {
        email,
        phone: phone || undefined,
        password,
        full_name: fullName,
        institution_id: institutionId,
        role_requested: requestedRole,
        staff_number: selectedRole.staff ? staffNumber : undefined,
        registration_number: !selectedRole.staff ? registrationNumber : undefined,
      })
      setMessage(
        requestedRole === 'student'
          ? 'Registration saved. Check your email for the verification code.'
          : 'Account request saved. Verify your email; your institution must approve the request before you can sign in.',
      )
      window.setTimeout(() => navigate(verifyLink), 1000)
    } catch (requestError: unknown) {
      const detail = isAxiosError<{ detail?: string }>(requestError)
        ? requestError.response?.data?.detail
        : undefined
      if (isAxiosError(requestError) && requestError.response?.status === 503) {
        setVerificationPending(true)
      }
      setError(detail || 'Registration failed. Please review your details and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const startGoogleRegistration = () => {
    if (!institutionId) {
      setError('Select your institution before continuing with Google.')
      return
    }
    if (!selectedRole.google) {
      setError('Google registration is currently available for student accounts only.')
      return
    }
    window.location.assign(`/api/v1/auth/google?institution_id=${institutionId}`)
  }

  return (
    <PageContainer className="px-4 py-8 sm:px-6">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full bg-primary-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-6xl z-10">
        <div className="hidden lg:flex items-start justify-center gap-8 lg:py-6">
          <div className="pt-10 max-w-md text-navy-900">
            <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-primary-700 transition"><ArrowLeft size={16} /> Back to home</Link>
            <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-[2rem] bg-primary-600 shadow-lg shadow-primary-500/30">
              <GraduationCap size={30} className="text-white" />
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight leading-tight">Create your ADCS account<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-violet-600">.</span></h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">Register with your institution, verify your email, and access your role-based workspace.</p>
          </div>
        </div>

        <div className="adcs-n-card p-8 md:p-12 max-w-xl mx-auto w-full">
          <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-primary-700 transition lg:hidden"><ArrowLeft size={16} /> Home</Link>
          <div className="mb-1 inline-flex h-12 w-12 items-center justify-center rounded-[2rem] bg-primary-600 shadow-lg shadow-primary-500/30">
            <GraduationCap size={24} className="text-white" />
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy-900 lg:hidden">Create your ADCS account</h2>
          <p className="mt-1 text-slate-500">Verify your email, then sign in. Staff accounts require institutional approval.</p>
          {message && (
            <div role="status" className="mt-4 rounded-xl border border-emerald-200/50 bg-emerald-50 p-3 text-sm text-emerald-700 shadow-sm">
              {message}
              <Link to={verifyLink} className="mt-2 block font-medium text-emerald-800 hover:text-emerald-900 underline">Enter your verification code →</Link>
            </div>
          )}
          {error && (
            <div role="alert" className="mt-4 rounded-xl border border-red-200/50 bg-red-500/10 p-3 text-sm text-red-700 shadow-sm">
              {error}
              {error.includes('already registered') && (
                <span className="mt-2 block">
                  <Link to="/login" className="font-medium underline hover:text-red-800">Sign in</Link>
                  {' · '}
                  <Link to="/forgot-password" className="font-medium underline hover:text-red-800">Forgot password</Link>
                </span>
              )}
            </div>
          )}
          {institutionError && <p role="alert" className="mt-3 text-sm text-red-700">{institutionError}</p>}

          <form onSubmit={submit} aria-label="Registration form" className="space-y-5">
            <div className="grid gap-x-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="adcs-label" htmlFor="register-name">Full name</label>
                <input id="register-name" className="adcs-n-input pl-10 pr-4 py-3" autoComplete="name" minLength={2} required value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div>
                <label className="adcs-label" htmlFor="register-email">Email address</label>
                <div className="relative">
                  <input id="register-email" className="adcs-n-input pl-10 pr-4 py-3" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="adcs-label" htmlFor="register-phone">Phone number <span className="font-normal text-slate-400">(optional)</span></label>
                <input id="register-phone" className="adcs-n-input py-3" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="adcs-label" htmlFor="register-role">Account type</label>
                <select id="register-role" className="adcs-n-input py-3" value={requestedRole} onChange={(e) => setRequestedRole(e.target.value as RequestedRole)}>
                  {ROLE_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              {selectedRole.staff && (
                <div className="sm:col-span-2">
                  <label className="adcs-label" htmlFor="register-staff-number">Staff / employee number</label>
                  <input id="register-staff-number" className="adcs-n-input py-3" required minLength={1} maxLength={50} value={staffNumber} onChange={(e) => setStaffNumber(e.target.value)} />
                  <p className="mt-1 text-xs text-slate-500">Your institution will verify and approve this request before access is granted.</p>
                </div>
              )}
              {!selectedRole.staff && (
                <div className="sm:col-span-2">
                  <label className="adcs-label" htmlFor="register-registration-number">Student registration number</label>
                  <input id="register-registration-number" className="adcs-n-input py-3" required minLength={1} maxLength={50} value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value.toUpperCase())} />
                  <p className="mt-1 text-xs text-slate-500">Enter your institution-issued registration number (e.g. REG/2024/00123).</p>
                </div>
              )}
              <div className="sm:col-span-2">
                <label className="adcs-label" htmlFor="register-institution">Institution</label>
                <select id="register-institution" className="adcs-n-input py-3" required value={institutionId} onChange={(e) => setInstitutionId(e.target.value ? Number(e.target.value) : '')}>
                  <option value="">Select institution</option>
                  {institutions.map((institution) => <option key={institution.id} value={institution.id}>{institution.name}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="adcs-label" htmlFor="register-password">Password</label>
                <div className="relative">
                  <input id="register-password" className="adcs-n-input pl-10 pr-10 py-3" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary-600 transition">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="adcs-label" htmlFor="register-confirm">Confirm password</label>
                <input id="register-confirm" className="adcs-n-input py-3" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              </div>
            </div>

            {institutionsLoaded && institutions.length === 0 && !institutionError && (
              <p role="status" className="mt-3 rounded-xl border border-amber-200/50 bg-amber-50 p-3 text-sm text-amber-900 shadow-sm">
                No active institutions are available yet. Contact a system administrator before registering.
              </p>
            )}
            <button disabled={submitting || institutions.length === 0} className="adcs-n-btn mt-4 w-full py-3 text-base">
              {submitting ? (
                <>
                  <span className="adcs-spinner mr-2"></span> Creating account…
                </>
              ) : (
                <>
                  {requestedRole === 'student' ? 'Create student account' : 'Submit account request'}
                </>
              )}
            </button>
            {verificationPending && (
              <Link to={verifyLink} className="mt-3 block text-center text-sm font-medium text-primary-700 hover:text-primary-800 transition">Continue to email verification</Link>
            )}
            <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />OR<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
            <GoogleSignInButton
              label="Continue with Google"
              disabled={!googleEnabled || !selectedRole.google}
              onClick={startGoogleRegistration}
              className="w-full py-3 text-base"
            />
            {!googleEnabled && <p className="mt-2 text-center text-xs text-slate-400 dark:text-slate-500">Google Sign-In is not configured.</p>}
            {selectedRole.staff && <p className="mt-2 text-center text-xs text-slate-400 dark:text-slate-500">Google registration is available for student accounts only.</p>}
            <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">Super Administrator accounts are provisioned by platform setup and are not self-registered.</p>
            <div className="mt-5 text-center text-sm">
              <Link to="/login" className="font-medium text-primary-700 hover:text-primary-800 transition">Already registered? Sign in</Link>
            </div>
            <div className="mt-2 text-center text-sm">
              <Link to={verifyLink} className="text-slate-500 hover:text-primary-600 transition">Already have a verification code? Enter it here</Link>
            </div>
          </form>
        </div>
      </div>
    </PageContainer>
  )
}
