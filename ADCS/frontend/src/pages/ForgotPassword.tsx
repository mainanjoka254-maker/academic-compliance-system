import React, { useState } from 'react'
import { isAxiosError } from 'axios'
import { Link } from 'react-router-dom'

import api from '@/services/api'
import PageContainer from '@/components/PageContainer'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setMessage('')
    setError('')
    setSubmitting(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setMessage('If the email exists, a time-limited reset link has been sent.')
    } catch (requestError: unknown) {
      const detail = isAxiosError<{ detail?: string }>(requestError)
        ? requestError.response?.data?.detail
        : undefined
      setError(detail || 'The reset request could not be completed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageContainer className="px-4 py-8 sm:px-6">
      <div className="relative mx-auto max-w-md z-10">
        <div className="adcs-n-card p-8 md:p-12 max-w-sm mx-auto w-full slide-up adcs-stagger-1">
          <div className="mb-1 inline-flex h-12 w-12 items-center justify-center rounded-[2rem] bg-primary-600 shadow-lg shadow-primary-500/30">
            <svg className="w-24 h-24 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy-900">Forgot password?</h2>
          <p className="mt-1 text-slate-500">We'll send a time-limited password reset link if the account exists.</p>
          {message && <div role="status" className="mt-4 rounded-xl border border-emerald-200/50 bg-emerald-50 p-3 text-sm text-emerald-700 shadow-sm">{message}</div>}
          {error && <div role="alert" className="mt-4 rounded-xl border border-red-200/50 bg-red-500/10 p-3 text-sm text-red-700 shadow-sm">{error}</div>}
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="adcs-label" htmlFor="reset-email">Email address</label>
            <div className="relative">
              <input id="reset-email" className="adcs-n-input pl-10 pr-4 py-3" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <button disabled={submitting} className="adcs-n-btn w-full py-3">
              {submitting ? (
                <>
                  <span className="adcs-spinner mr-2"></span> Sending…
                </>
              ) : 'Send reset link'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm"><Link to="/login" className="font-medium text-primary-700 hover:text-primary-800 transition">Back to sign in</Link></p>
        </div>
      </div>
    </PageContainer>
  )
}
