import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Brand from './Brand'

type AuthLayoutProps = {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
  footer: ReactNode
}

function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <header className="auth-header">
        <Brand />
        <Link className="auth-home-link" to="/">Back to home</Link>
      </header>
      <section className="auth-card">
        <span className="discovery-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>
        {children}
        <div className="auth-footer">{footer}</div>
      </section>
    </main>
  )
}

export default AuthLayout
