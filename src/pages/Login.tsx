import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'

function Login() {
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { configurationError, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setIsSubmitting(true)
    const formData = new FormData(event.currentTarget)

    try {
      await signIn(
        String(formData.get('email')).trim(),
        String(formData.get('password')),
      )
      const state = location.state as { from?: { pathname?: string } } | null
      navigate(state?.from?.pathname ?? '/dashboard', { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      setNotice(
        /invalid login credentials/i.test(message)
          ? 'Email or password is incorrect.'
          : message || 'Unable to log in. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      description="Log in to continue your project journey."
      eyebrow="Welcome back"
      footer={
        <>
          New to IdeaForge AI? <Link to="/signup">Create an account</Link>
        </>
      }
      title="Good ideas are worth coming back to."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="discovery-label" htmlFor="login-email">
          Email address
          <input
            autoComplete="email"
            id="login-email"
            name="email"
            required
            type="email"
          />
        </label>
        <label className="discovery-label" htmlFor="login-password">
          Password
          <input
            autoComplete="current-password"
            id="login-password"
            name="password"
            required
            type="password"
          />
        </label>
        <button
          className="discovery-next-button auth-submit"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
        {(notice || configurationError) && (
          <p
            aria-live="polite"
            className="auth-notice auth-notice-error"
            role="alert"
          >
            {notice || configurationError}
          </p>
        )}
      </form>
    </AuthLayout>
  )
}

export default Login
