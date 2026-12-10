import { Compass } from 'lucide-react'
import type { DifferentiationOpportunity } from '../../types/originality'

function DifferentiationOpportunities({
  opportunities,
}: {
  opportunities: DifferentiationOpportunity[]
}) {
  return (
    <section className="originality-section" aria-labelledby="originality-opportunities-heading">
      <div className="originality-section-title">
        <Compass aria-hidden="true" />
        <h2 id="originality-opportunities-heading">Ways to differentiate</h2>
      </div>
      {opportunities.length ? (
        <div className="originality-opportunity-grid">
          {opportunities.map((opportunity, index) => (
            <article className="originality-opportunity-card" key={`${index}-${opportunity.title}`}>
              <h3>{opportunity.title}</h3>
              <p>{opportunity.rationale}</p>
              <div>
                <strong>Possible implementation</strong>
                <p>{opportunity.suggested_implementation}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="originality-empty-copy">
          No evidence-backed differentiation opportunities could be suggested from the available sources.
        </p>
      )}
    </section>
  )
}

export default DifferentiationOpportunities
