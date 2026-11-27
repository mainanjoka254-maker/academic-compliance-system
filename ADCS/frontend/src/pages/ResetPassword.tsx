import React, { useState } from 'react'
import { isAxiosError } from 'axios'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'

import api from '@/services/api'
import PageContainer from '@/components/PageContainer'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const token = params.get('token')

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!token) {
      setError('This password reset link is invalid or incomplete.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      await api.post('/auth/reset-password', { token, new_password: newPassword })
      setMessage('Password reset successfully. Redirecting to sign in…')
      window.setTimeout(() => navigate('/login'), 1200)
    } catch (requestError: unknown) {
      const detail = isAxiosError<{ detail?: string }>(requestError)
        ? requestError.response?.data?.detail
        : undefined
      setError(detail || 'The password could not be reset. Request a new link and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageContainer className="px-4 py-8 sm:px-6">
      <div className="relative mx-auto max-w-md z-10">
        <div className="adcs-n-card p-8 md:p-12 max-w-sm mx-auto w-full slide-up adcs-stagger-1">
          <div className="mb-1 inline-flex h-12 w-12 items-center justify-center rounded-[2rem] bg-primary-600 shadow-lg shadow-primary-500/30">
            <svg className="w-24 h-24 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy-900">Reset password</h2>
          <p className="mt-1 text-slate-500">Choose a new password with at least eight characters.</p>
          {message && <div role="status" className="mt-4 rounded-xl border border-emerald-200/50 bg-emerald-50 p-3 text-sm text-emerald-700 shadow-sm">{message}</div>}
          {error && <div role="alert" className="mt-4 rounded-xl border border-red-200/50 bg-red-500/10 p-3 text-sm text-red-700 shadow-sm">{error}</div>}
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="adcs-label" htmlFor="new-password">New password</label>
            <div className="relative">
              <input id="new-password" className="adcs-n-input pl-10 pr-10 py-3" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary-600 transition">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <label className="adcs-label mt-1" htmlFor="confirm-new-password">Confirm new password</label>
            <div className="relative">
              <input id="confirm-new-password" className="adcs-n-input pl-10 pr-4 py-3" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            </div>
            <button disabled={submitting || !token} className="adcs-n-btn w-full py-3">
              {submitting ? (
                <>
                  <span className="adcs-spinner mr-2"></span> Resetting…
                </>
              ) : 'Reset password'}
            </button>
          </form>
        </div>
      </div>
    </PageContainer>
  )
}
