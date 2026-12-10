import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import ButtonLink from './ButtonLink'
import Brand from './Brand'

const navigation = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Domains', href: '#domains' },
  { label: 'Features', href: '#features' },
]

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="container header-inner mx-auto w-full max-w-7xl px-6">
        <Brand />
        <nav
          aria-label="Main navigation"
          className={`header-nav${menuOpen ? ' is-open' : ''}`}
        >
          {navigation.map((item) => (
            <a
              href={item.href}
              key={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a
            className="header-login-link"
            href="/login"
            onClick={() => setMenuOpen(false)}
          >
            Log in
          </a>
          <ButtonLink
            href="/signup"
            onClick={() => setMenuOpen(false)}
            withArrow
          >
            Get Started
          </ButtonLink>
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}

export default SiteHeader
