import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'

function Signup() {
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState<'success' | 'error'>('success')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [pendingEmail, setPendingEmail] = useState('')
  const { configurationError, signUp, verifyEmailOtp, resendEmailOtp } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setNotice('')

    if (formData.get('password') !== formData.get('confirmPassword')) {
      setNoticeType('error')
      setNotice('Your passwords do not match. Please check and try again.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await signUp(
        String(formData.get('name')).trim(),
        String(formData.get('email')).trim(),
        String(formData.get('password')),
      )
      if (result.needsEmailConfirmation) {
        setNoticeType('success')
        setPendingEmail(String(formData.get('email')).trim())
        setNotice('')
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (error) {
      setNoticeType('error')
      setNotice(
        error instanceof Error
          ? error.message
          : 'Unable to create your account. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setNotice('')
    setIsSubmitting(true)

    try {
      await verifyEmailOtp(
        pendingEmail,
        String(formData.get('otp')),
      )
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setNoticeType('error')
      setNotice(
        error instanceof Error
          ? error.message
          : 'Unable to verify your code. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResendOtp() {
    setNotice('')
    setIsSubmitting(true)

    try {
      await resendEmailOtp(pendingEmail)
      setNoticeType('success')
      setNotice('A new verification code has been sent to your email.')
    } catch (error) {
      setNoticeType('error')
      setNotice(
        error instanceof Error
          ? error.message
          : 'Unable to resend the code. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      description={
        pendingEmail
          ? `Enter the 6-digit verification code sent to ${pendingEmail}.`
          : 'Create an account to save your project journey and discover ideas shaped around you.'
      }
      eyebrow={pendingEmail ? 'Verify your email' : 'Create your account'}
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
      title={pendingEmail ? 'One quick verification.' : 'Make space for your next big idea.'}
    >
      {pendingEmail ? (
        <form className="auth-form" onSubmit={handleOtpSubmit}>
          <label className="discovery-label" htmlFor="signup-otp">
            Verification code
            <input
              aria-label="6-digit verification code"
              autoComplete="one-time-code"
              id="signup-otp"
              inputMode="numeric"
              maxLength={6}
              minLength={6}
              name="otp"
              pattern="[0-9]{6}"
              placeholder="000000"
              required
              type="text"
            />
          </label>
          <button
            className="discovery-next-button auth-submit"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Verifying…' : 'Verify and create account'}
          </button>
          <div className="auth-secondary-actions">
            <button
              className="auth-text-button"
              disabled={isSubmitting}
              onClick={() => void handleResendOtp()}
              type="button"
            >
              Resend code
            </button>
            <button
              className="auth-text-button"
              disabled={isSubmitting}
              onClick={() => {
                setPendingEmail('')
                setNotice('')
              }}
              type="button"
            >
              Use a different email
            </button>
          </div>
          {(notice || configurationError) && (
            <p
              aria-live="polite"
              className={`auth-notice${
                noticeType === 'error' || configurationError
                  ? ' auth-notice-error'
                  : ''
              }`}
              role={noticeType === 'error' || configurationError ? 'alert' : 'status'}
            >
              {notice || configurationError}
            </p>
          )}
        </form>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="discovery-label" htmlFor="signup-name">
            Your name
            <input
              autoComplete="name"
              id="signup-name"
              maxLength={120}
              name="name"
              required
            />
          </label>
          <label className="discovery-label" htmlFor="signup-email">
            Email address
            <input
              autoComplete="email"
              id="signup-email"
              name="email"
              required
              type="email"
            />
          </label>
          <label className="discovery-label" htmlFor="signup-password">
            Password
            <input
              aria-describedby="signup-password-hint"
              autoComplete="new-password"
              id="signup-password"
              minLength={8}
              name="password"
              required
              type="password"
            />
            <span className="field-hint" id="signup-password-hint">
              Use at least 8 characters.
            </span>
          </label>
          <label className="discovery-label" htmlFor="signup-confirm-password">
            Confirm password
            <input
              autoComplete="new-password"
              id="signup-confirm-password"
              minLength={8}
              name="confirmPassword"
              required
              type="password"
            />
          </label>
          <button
            className="discovery-next-button auth-submit"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
          {(notice || configurationError) && (
            <p
              aria-live="polite"
              className={`auth-notice${
                noticeType === 'error' || configurationError
                  ? ' auth-notice-error'
                  : ''
              }`}
              role={noticeType === 'error' || configurationError ? 'alert' : 'status'}
            >
              {notice || configurationError}
            </p>
          )}
        </form>
      )}
    </AuthLayout>
  )
}

export default Signup
