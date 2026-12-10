import { ArrowRight, GitCompareArrows } from 'lucide-react'
import type { ImprovedProject } from '../../types/improvement'

type OriginalSummary = {
  title: string
  problem: string
  solution: string
  audience: string
}

function OriginalVsImproved({
  original,
  improved,
}: {
  original: OriginalSummary
  improved: ImprovedProject
}) {
  return (
    <section className="improvement-section" aria-labelledby="original-vs-improved-heading">
      <div className="improvement-section-heading">
        <GitCompareArrows aria-hidden="true" />
        <h2 id="original-vs-improved-heading">Original vs improved</h2>
      </div>
      <div className="original-improved-grid">
        <article className="original-project-panel">
          <span>Original idea</span>
          <h3>{original.title}</h3>
          <dl>
            <div><dt>Problem</dt><dd>{original.problem}</dd></div>
            <div><dt>Solution</dt><dd>{original.solution}</dd></div>
            <div><dt>Audience</dt><dd>{original.audience}</dd></div>
          </dl>
        </article>
        <div className="original-improved-arrow" aria-hidden="true"><ArrowRight /></div>
        <article className="improved-project-panel">
          <span>Improved proposal</span>
          <h3>{improved.improved_title}</h3>
          <dl>
            <div><dt>Problem</dt><dd>{improved.problem_statement}</dd></div>
            <div><dt>Solution</dt><dd>{improved.proposed_solution}</dd></div>
            <div><dt>Audience</dt><dd>{improved.target_audience}</dd></div>
          </dl>
        </article>
      </div>
    </section>
  )
}

export default OriginalVsImproved
