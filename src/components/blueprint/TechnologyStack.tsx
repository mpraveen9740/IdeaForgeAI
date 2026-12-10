import { Layers3 } from 'lucide-react'
import type { TechnologyRecommendation } from '../../types/developmentBlueprint'

export default function TechnologyStack({ technologies }: { technologies: TechnologyRecommendation[] }) {
  return (
    <section className="blueprint-section blueprint-compact-section" id="technology" aria-labelledby="blueprint-technology-title">
      <div className="blueprint-section-heading">
        <Layers3 aria-hidden="true" />
        <div><span>Tools for the project</span><h2 id="blueprint-technology-title">Tools to use</h2></div>
      </div>
      <div className="blueprint-tech-pills">
        {technologies.slice(0, 5).map((item) => (
          <span className={`blueprint-tech-pill is-${item.priority}`} key={item.technology}>
            {item.technology}
          </span>
        ))}
      </div>
      <details className="blueprint-inline-details">
        <summary>{technologies.length > 5 ? `See all ${technologies.length} tools and why` : 'Why these tools?'}</summary>
        <div className="blueprint-stack-details">
          {technologies.map((item) => (
            <article key={item.technology}>
              <strong>{item.technology}</strong>
              <p>{item.purpose} — {item.reason}</p>
              {item.alternative && <small>Alternative: {item.alternative}</small>}
            </article>
          ))}
        </div>
      </details>
    </section>
  )
}
