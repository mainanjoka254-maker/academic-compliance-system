import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { Eye, EyeOff, Mail, Lock, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react'

import { useAuth } from '@/contexts/AuthContext'
import api from '@/services/api'
import GoogleSignInButton from '@/components/GoogleSignInButton'
import PageContainer from '@/components/PageContainer'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleEnabled, setGoogleEnabled] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    api.get<{ enabled: boolean }>('/auth/google/status')
      .then((response) => setGoogleEnabled(response.data.enabled))
      .catch(() => setGoogleEnabled(false))
  }, [])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (requestError: unknown) {
      const detail = isAxiosError<{ detail?: string }>(requestError)
        ? requestError.response?.data?.detail
        : undefined
      const status = isAxiosError(requestError) ? requestError.response?.status : undefined
      if (status === 403 && typeof detail === 'string' && /verif/i.test(detail)) {
        window.sessionStorage.setItem('adcs_verification_email', email.trim())
        navigate(`/verify-otp?email=${encodeURIComponent(email.trim())}`)
        return
      }
      setError(detail || 'Sign-in failed. Check your credentials and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageContainer className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-2 z-10">
        {/* Left panel — brand */}
        <div className="hidden lg:flex flex-col items-center justify-center gap-6 max-w-xl px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
            <ShieldCheck size={16} className="text-primary-500" /> ADCS Academic Compliance
          </div>
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-[3rem] bg-gradient-to-br from-primary-500 to-violet-600 shadow-xl shadow-primary-500/40">
            <ShieldCheck size={36} className="text-white" />
          </div>
          <div className="text-center max-w-md">
            <h1 className="text-5xl font-extrabold tracking-tight text-navy-900 leading-tight">
              Welcome Back<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-violet-600">.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600">
              Sign in to continue to ADCS — your intelligent academic compliance workspace.
            </p>
          </div>
          <div className="w-full space-y-3 text-base text-slate-500 mt-8">
            <div className="flex items-center gap-3"><ShieldCheck size={18} className="text-primary-500" /> Secure, permission-enforced access</div>
            <div className="flex items-center gap-3"><ShieldCheck size={18} className="text-primary-500" /> Works on desktop, tablet & mobile</div>
            <div className="flex items-center gap-3"><ShieldCheck size={18} className="text-primary-500" /> Real-time compliance insights</div>
          </div>
        </div>

        {/* Right panel — login form */}
        <div className="adcs-n-card p-10 md:p-14 max-w-md mx-auto w-full slide-up adcs-stagger-1">
          <div className="mb-2 flex items-center gap-2">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-primary-600 transition lg:hidden">
              <ArrowLeft size={16} /> Back to home
            </Link>
          </div>
          <div className="mb-1 inline-flex h-12 w-12 items-center justify-center rounded-[2rem] bg-gradient-to-br from-primary-500 to-violet-600 shadow-lg shadow-primary-500/30">
            <ShieldCheck size={24} className="text-white" />
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy-900">Sign in</h2>
          <p className="mt-1 text-slate-500">Use your verified ADCS account.</p>
          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-red-200/50 bg-red-500/10 p-3 text-sm text-red-700 shadow-sm adcs-fade-in adcs-stagger-2">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-5 adcs-fade-in adcs-stagger-3">
            <label className="adcs-label" htmlFor="login-email">Email address</label>
            <div className="relative mb-1">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                id="login-email"
                className="adcs-n-input pl-11 pr-4 py-3.5"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <label className="adcs-label" htmlFor="login-password">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                id="login-password"
                className="adcs-n-input pl-11 pr-10 py-3.5"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary-600 transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <input
                id="remember-me"
                type="checkbox"
                checked={remember}
                onChange={() => setRemember((v) => !v)}
                className="rounded border-slate-300 bg-f1f5f9 text-primary-600 focus:ring-primary-500 focus:ring-1 shadow-[inset_2px_2px_4px_#cbd5e1,inset_-2px_-2px_4px_#ffffff] dark:bg-0f172a dark:border-slate-700 dark:text-primary-400 dark:shadow-[inset_2px_2px_4px_#0a0c11,inset_-2px_-2px_4px_#161c25]"
              />
              <label htmlFor="remember-me" className="text-sm text-slate-600 dark:text-slate-400">Remember me</label>
            </div>

            <button
              disabled={submitting}
              className="adcs-n-btn mt-4 w-full py-3.5 text-base"
            >
              {submitting ? (
                <>
                  <span className="adcs-spinner mr-2.5"></span> Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={18} className="ml-2" />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 flex items-center gap-3 text-xs text-slate-400 adcs-fade-in adcs-stagger-4">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />OR<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          </div>
          <GoogleSignInButton
            label="Sign in with Google"
            disabled={!googleEnabled}
            onClick={() => { window.location.assign('/api/v1/auth/google') }}
            className="w-full py-3 text-base adcs-fade-in adcs-stagger-5"
          />
          {!googleEnabled && <p className="mt-2 text-center text-xs text-slate-400 dark:text-slate-500">Google Sign-In is not configured.</p>}

          <div className="mt-7 flex flex-col gap-2 text-center text-sm sm:flex-row sm:justify-between sm:text-left adcs-fade-in adcs-stagger-4">
            <Link to="/forgot-password" className="font-medium text-primary-600 hover:text-primary-700 transition">Forgot password?</Link>
            <Link to="/register" className="font-medium text-primary-600 hover:text-primary-700 transition">Create account</Link>
          </div>
          <div className="mt-2 text-center text-sm adcs-fade-in adcs-stagger-5">
            <Link to="/account-status" className="text-slate-500 hover:text-slate-700 transition">Check registration/approval status</Link>
          </div>
          <div className="mt-2 text-center text-sm adcs-fade-in adcs-stagger-5">
            <Link to="/verify-otp" className="text-slate-500 hover:text-primary-600 transition">Verify your email with a code</Link>
          </div>
        </div>
      </div>

      <footer className="relative mt-14 mx-auto max-w-6xl px-4 py-8 z-10">
        <div className="adcs-n-card p-6 md:p-9 max-w-md mx-auto w-full slide-up adcs-stagger-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-9 w-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-primary-500 to-violet-600 text-white shadow-lg shadow-primary-500/40">
              <ShieldCheck size={18} />
            </div>
            <span className="font-bold text-navy-900 text-sm tracking-tight">ADCS</span>
          </div>
          <p className="text-xs text-slate-500 text-center leading-relaxed">
            Academic Driven Compliance System. Driving Academic Excellence Through Intelligent Compliance.
          </p>
        </div>
      </footer>
    </PageContainer>
  )
}
