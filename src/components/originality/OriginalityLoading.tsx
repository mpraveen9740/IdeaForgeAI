import { SearchCheck } from 'lucide-react'

function OriginalityLoading() {
  return (
    <div className="originality-loading" role="status" aria-live="polite">
      <span className="originality-loading-icon"><SearchCheck aria-hidden="true" /></span>
      <h2>Researching project originality</h2>
      <p>Searching public projects, products, and research, then comparing the available evidence.</p>
      <div className="originality-indeterminate-track" aria-hidden="true">
        <span />
      </div>
      <span className="originality-loading-caption">This can take a little while. Please keep this page open.</span>
    </div>
  )
}

export default OriginalityLoading
