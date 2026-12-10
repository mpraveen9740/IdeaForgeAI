import Brand from './Brand'

const CURRENT_YEAR = new Date().getFullYear()

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner mx-auto w-full max-w-7xl px-6">
        <div className="footer-brand-wrap">
          <Brand footer />
          <p>Find the idea that moves you forward.</p>
        </div>
        <nav aria-label="Footer navigation" className="footer-links">
          <a href="#how-it-works">How it works</a>
          <a href="#domains">Domains</a>
          <a href="#features">Features</a>
          <a href="#get-started">Get started</a>
        </nav>
        <span className="footer-credit">© {CURRENT_YEAR} IdeaForge AI</span>
      </div>
    </footer>
  )
}

export default SiteFooter
