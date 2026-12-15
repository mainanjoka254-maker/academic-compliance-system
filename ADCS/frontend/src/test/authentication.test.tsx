import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Routes, Route, MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import Login from '@/pages/Login'
import Register from '@/pages/Register'
import VerifyOTP from '@/pages/VerifyOTP'
import api from '@/services/api'

const { login } = vi.hoisted(() => ({ login: vi.fn() }))

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ login }),
}))

vi.mock('@/services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}))

function renderPage(page: React.ReactNode) {
  return render(<MemoryRouter>{page}</MemoryRouter>)
}

function axiosLikeError(status: number, detail: string) {
  const error = new Error('Request failed') as Error & {
    isAxiosError?: boolean
    response?: { status: number; data: { detail: string } }
  }
  error.isAxiosError = true
  error.response = { status, data: { detail } }
  return error
}

describe('authentication pages', () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset()
    vi.mocked(api.post).mockReset()
    login.mockReset()
    window.sessionStorage.clear()
    window.localStorage.clear()
  })

  it('submits email and password, and displays a login failure', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { enabled: true } } as never)
    login.mockRejectedValue(new Error('login failed'))
    renderPage(<Login />)

    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'student@example.test' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'not-the-password' } })
    fireEvent.click(screen.getByRole('button', { name: /^Sign in$/ }))

    await waitFor(() => expect(login).toHaveBeenCalledWith('student@example.test', 'not-the-password'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-in failed.')
    expect(await screen.findByRole('button', { name: 'Sign in with Google' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text')
  })

  it('shows Google as unavailable when backend credentials are not configured', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { enabled: false } } as never)
    renderPage(<Login />)

    expect(await screen.findByText('Google Sign-In is not configured.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in with Google' })).toBeDisabled()
  })

  it('explains why registration is unavailable when no active institutions exist', async () => {
    vi.mocked(api.get).mockImplementation((url) => Promise.resolve({
      data: url.includes('registration-options') ? [] : { enabled: false },
    } as never))
    renderPage(<Register />)

    expect(await screen.findByText(/No active institutions are available yet/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create student account' })).toBeDisabled()
  })

  it('rejects mismatched registration passwords before posting', async () => {
    vi.mocked(api.get).mockImplementation((url) => Promise.resolve({
      data: url.includes('registration-options') ? [{ id: 8, name: 'Example University' }] : { enabled: true },
    } as never))
    renderPage(<Register />)

    await screen.findByRole('option', { name: 'Example University' })
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Student' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'new@example.test' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongPass123!' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'DifferentPass123!' } })
    fireEvent.change(screen.getByLabelText('Student registration number'), { target: { value: 'REG/2024/00123' } })
    fireEvent.change(screen.getByLabelText('Institution'), { target: { value: '8' } })
    fireEvent.submit(screen.getByRole('form', { name: 'Registration form' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match.')
    expect(api.post).not.toHaveBeenCalled()
    expect(await screen.findByRole('button', { name: 'Continue with Google' })).toBeEnabled()
  })

  it('submits a valid student registration to the existing authentication API', async () => {
    vi.mocked(api.get).mockImplementation((url) => Promise.resolve({
      data: url.includes('registration-options') ? [{ id: 8, name: 'Example University' }] : { enabled: true },
    } as never))
    vi.mocked(api.post).mockResolvedValue({ data: { message: 'registered' } } as never)
    renderPage(<Register />)

    await screen.findByRole('option', { name: 'Example University' })
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Student' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'new@example.test' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongPass123!' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'StrongPass123!' } })
    fireEvent.change(screen.getByLabelText('Student registration number'), { target: { value: 'REG/2024/00123' } })
    fireEvent.change(screen.getByLabelText('Institution'), { target: { value: '8' } })
    fireEvent.submit(screen.getByRole('form', { name: 'Registration form' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/register', {
      email: 'new@example.test',
      phone: undefined,
      password: 'StrongPass123!',
      full_name: 'Test Student',
      institution_id: 8,
      role_requested: 'student',
      registration_number: 'REG/2024/00123',
    }))
  })

  it('submits lecturer registration as a pending approval request', async () => {
    vi.mocked(api.get).mockImplementation((url) => Promise.resolve({
      data: url.includes('registration-options') ? [{ id: 8, name: 'Example University' }] : { enabled: true },
    } as never))
    vi.mocked(api.post).mockResolvedValue({ data: { message: 'request saved' } } as never)
    renderPage(<Register />)

    await screen.findByRole('option', { name: 'Example University' })
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Lecturer' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'lecturer@example.test' } })
    fireEvent.change(screen.getByLabelText('Account type'), { target: { value: 'lecturer' } })
    fireEvent.change(screen.getByLabelText('Staff / employee number'), { target: { value: 'STAFF-8' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongPass123!' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'StrongPass123!' } })
    fireEvent.change(screen.getByLabelText('Institution'), { target: { value: '8' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit account request' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/register', {
      email: 'lecturer@example.test',
      phone: undefined,
      password: 'StrongPass123!',
      full_name: 'Test Lecturer',
      institution_id: 8,
      role_requested: 'lecturer',
      staff_number: 'STAFF-8',
    }))
    expect(await screen.findByText(/institution must approve the request/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeDisabled()
  })

  it('redirects unverified users from login to email verification with their email remembered', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { enabled: false } } as never)
    login.mockRejectedValue(axiosLikeError(403, 'Please verify your email address before signing in.'))
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'pending@example.test' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongPass123!' } })
    fireEvent.click(screen.getByRole('button', { name: /^Sign in$/ }))

    expect(await screen.findByRole('heading', { name: 'Verify your email' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email address')).toHaveValue('pending@example.test')
    expect(window.sessionStorage.getItem('adcs_verification_email')).toBe('pending@example.test')
  })

  it('accepts a typed verification code, verifies the account, and stores the returned session token', async () => {
    window.sessionStorage.setItem('adcs_verification_email', 'pending@example.test')
    vi.mocked(api.post).mockResolvedValue({
      data: { message: 'Email verified. You are now signed in.', access_token: 'verify-token', role: 'student' },
    } as never)
    renderPage(<VerifyOTP />)

    const codeInput = screen.getByLabelText('Verification code')
    expect(codeInput).toBeEnabled()
    expect(screen.getByLabelText('Email address')).toHaveValue('pending@example.test')
    expect(screen.getByRole('button', { name: 'Verify Account' })).toBeDisabled()

    fireEvent.paste(codeInput, { clipboardData: { getData: () => '123456' } })
    expect(codeInput).toHaveValue('123456')
    expect(screen.getByRole('button', { name: 'Verify Account' })).toBeEnabled()

    fireEvent.click(screen.getByRole('button', { name: 'Verify Account' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/verify-otp', {
      email: 'pending@example.test',
      otp: '123456',
    }))
    expect(await screen.findByText(/You are now signed in|Redirecting to your dashboard/)).toBeInTheDocument()
    expect(window.localStorage.getItem('adcs_token')).toBe('verify-token')
  })

  it('shows an error for an incorrect verification code', async () => {
    window.sessionStorage.setItem('adcs_verification_email', 'pending@example.test')
    vi.mocked(api.post).mockRejectedValue(axiosLikeError(400, 'Invalid OTP'))
    renderPage(<VerifyOTP />)

    fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '000000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Verify Account' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid OTP')
  })

  it('starts a resend countdown after requesting a new code', async () => {
    window.sessionStorage.setItem('adcs_verification_email', 'pending@example.test')
    vi.mocked(api.post).mockResolvedValue({ data: { message: 'sent' } } as never)
    renderPage(<VerifyOTP />)

    fireEvent.click(screen.getByRole('button', { name: 'Resend code' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/resend-otp', {
      email: 'pending@example.test',
    }))
    const resendButton = await screen.findByRole('button', { name: /Resend code in \d+s/ })
    expect(resendButton).toBeDisabled()
  })

  it('offers sign-in and password recovery when the email is already registered', async () => {
    vi.mocked(api.get).mockImplementation((url) => Promise.resolve({
      data: url.includes('registration-options') ? [{ id: 8, name: 'Example University' }] : { enabled: false },
    } as never))
    vi.mocked(api.post).mockRejectedValue(axiosLikeError(
      400,
      'An account with this email address is already registered. Please sign in or use Forgot password if you need access.',
    ))
    renderPage(<Register />)

    await screen.findByRole('option', { name: 'Example University' })
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Existing Student' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'existing@example.test' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongPass123!' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'StrongPass123!' } })
    fireEvent.change(screen.getByLabelText('Student registration number'), { target: { value: 'REG/2024/00123' } })
    fireEvent.change(screen.getByLabelText('Institution'), { target: { value: '8' } })
    fireEvent.submit(screen.getByRole('form', { name: 'Registration form' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('already registered')
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Forgot password' })).toHaveAttribute('href', '/forgot-password')
  })
})
