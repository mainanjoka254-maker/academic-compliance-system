import React, { useState } from 'react'
import { isAxiosError } from 'axios'
import { Link, useNavigate } from 'react-router-dom'

import api from '@/services/api'

export default function VerifyOTP() {
  const [email, setEmail] = useState(() => window.sessionStorage.getItem('adcs_verification_email') || '')
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const navigate = useNavigate()

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)
    try {
      await api.post('/auth/verify-otp', { email, otp })
      window.sessionStorage.removeItem('adcs_verification_email')
      setMessage('Email verified. Redirecting to sign in…')
      window.setTimeout(() => navigate('/login'), 1200)
    } catch (requestError: unknown) {
      const detail = isAxiosError<{ detail?: string }>(requestError)
        ? requestError.response?.data?.detail
        : undefined
      setError(detail || 'Verification failed. Check the email and code.')
    } finally {
      setSubmitting(false)
    }
  }

  const resend = async () => {
    setError('')
    setMessage('')
    setResending(true)
    try {
      await api.post('/auth/resend-otp', { email })
      setMessage('If this account needs verification, a new code has been sent.')
    } catch (requestError: unknown) {
      const detail = isAxiosError<{ detail?: string }>(requestError)
        ? requestError.response?.data?.detail
        : undefined
      setError(detail || 'A new verification code could not be sent.')
    } finally {
      setResending(false)
    }
  }

  return (
    <main className="relative min-h-screen adcs-bg-gradient adcs-bg-mesh px-4 py-8 sm:px-6 overflow-x-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-80 h-80 rounded-full bg-primary-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-md z-10">
        <div className="adcs-n-card p-8 md:p-12 max-w-sm mx-auto w-full">
          <div className="mb-1 inline-flex h-12 w-12 items-center justify-center rounded-[2rem] bg-primary-600 shadow-lg shadow-primary-500/30">
            <svg className="w-24 h-24 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy-900">Verify your email</h2>
          <p className="mt-1 text-slate-500">Enter the six-digit code sent to your email address.</p>
          {message && <div role="status" className="mt-4 rounded-xl border border-emerald-200/50 bg-emerald-50 p-3 text-sm text-emerald-700 shadow-sm">{message}</div>}
          {error && <div role="alert" className="mt-4 rounded-xl border border-red-200/50 bg-red-500/10 p-3 text-sm text-red-700 shadow-sm">{error}</div>}
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="adcs-label" htmlFor="verification-email">Email address</label>
            <div className="relative">
              <input id="verification-email" className="adcs-n-input pl-10 pr-4 py-3" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <label className="adcs-label mt-1" htmlFor="verification-code">Verification code</label>
            <div className="relative">
              <input id="verification-code" className="adcs-n-input pl-10 pr-4 py-3" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} />
            </div>
            <button disabled={submitting} className="adcs-n-btn w-full py-3">
              {submitting ? (
                <>
                  <span className="adcs-spinner mr-2"></span> Verifying…
                </>
              ) : 'Verify email'}
            </button>
            <button type="button" disabled={resending || !email} onClick={resend} className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition disabled:opacity-60">
              {resending ? 'Sending…' : 'Resend code'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm"><Link to="/login" className="font-medium text-primary-700 hover:text-primary-800 transition">Back to sign in</Link></p>
        </div>
      </div>
    </main>
  )
}
