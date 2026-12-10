import { ListChecks } from 'lucide-react'
import type { ImprovedProject } from '../../types/improvement'

function ImprovedFeatures({ features }: { features: ImprovedProject['key_features'] }) {
  return (
    <section className="improvement-section" aria-labelledby="improved-features-heading">
      <div className="improvement-section-heading">
        <ListChecks aria-hidden="true" />
        <h2 id="improved-features-heading">Key features</h2>
      </div>
      <div className="improvement-card-grid">
        {features.map((feature, index) => (
          <article className="improvement-card" key={`${index}-${feature.name}`}>
            <div className="improvement-feature-heading">
              <h3>{feature.name}</h3>
              <span className={`improvement-priority priority-${feature.priority}`}>
                {feature.priority} priority
              </span>
            </div>
            <p>{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default ImprovedFeatures
