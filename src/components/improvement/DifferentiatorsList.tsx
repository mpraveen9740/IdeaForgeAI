import { Compass, ExternalLink } from 'lucide-react'
import type { ImprovedProject } from '../../types/improvement'

function DifferentiatorsList({ project }: { project: ImprovedProject }) {
  const sourcesById = new Map(
    project.evidence_references.map((source) => [source.source_id, source]),
  )
  return (
    <section className="improvement-section" aria-labelledby="differentiators-heading">
      <div className="improvement-section-heading">
        <Compass aria-hidden="true" />
        <h2 id="differentiators-heading">Differentiation strategy</h2>
      </div>
      <div className="improvement-card-grid">
        {project.differentiators.map((item, index) => (
          <article className="improvement-card" key={`${index}-${item.feature}`}>
            <h3>{item.feature}</h3>
            <p>{item.explanation}</p>
            <div className="improvement-implementation">
              <strong>Implementation approach</strong>
              <p>{item.implementation_approach}</p>
            </div>
            {item.supporting_source_ids.length > 0 && (
              <div className="improvement-evidence-links" aria-label="Supporting research sources">
                {item.supporting_source_ids.map((sourceId) => {
                  const source = sourcesById.get(sourceId)
                  return source ? (
                    <a
                      href={source.url}
                      key={sourceId}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {source.title} <ExternalLink aria-hidden="true" />
                    </a>
                  ) : null
                })}
              </div>
            )}
          </article>
        ))}
      </div>
      {!project.evidence_references.length && (
        <p className="improvement-note">
          No public sources were cited for these differentiators. Treat uncited opportunities as hypotheses to validate.
        </p>
      )}
    </section>
  )
}

export default DifferentiatorsList
