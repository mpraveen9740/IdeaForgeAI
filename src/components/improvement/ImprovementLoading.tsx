import { Sparkles } from 'lucide-react'

function ImprovementLoading() {
  return (
    <div className="improvement-loading" role="status" aria-live="polite">
      <span className="improvement-loading-icon"><Sparkles aria-hidden="true" /></span>
      <h2>Improving your project proposal</h2>
      <p>
        Analysing your original idea, originality research, and project constraints to create
        a practical, differentiated proposal.
      </p>
      <div className="improvement-indeterminate-track" aria-hidden="true"><span /></div>
      <span>Keeping the MVP scoped to your available time and resources.</span>
    </div>
  )
}

export default ImprovementLoading
