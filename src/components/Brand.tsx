import { Sparkles } from 'lucide-react'

type BrandProps = {
  footer?: boolean
}

function Brand({ footer = false }: BrandProps) {
  return (
    <a
      aria-label="IdeaForge AI home"
      className={`brand${footer ? ' brand-footer' : ''}`}
      href="/"
    >
      <span className="brand-mark">
        <Sparkles aria-hidden="true" />
      </span>
      <span>
        IdeaForge <span className="brand-ai">AI</span>
      </span>
    </a>
  )
}

export default Brand
