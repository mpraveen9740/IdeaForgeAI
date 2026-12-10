import { Clock3, Flag } from 'lucide-react'
import type { ImprovedProject } from '../../types/improvement'

function MVPPlanner({
  features,
  availableHours,
}: {
  features: ImprovedProject['mvp_features']
  availableHours: number
}) {
  const estimatedHours = features.reduce((total, feature) => total + feature.estimated_hours, 0)
  return (
    <section className="improvement-section" aria-labelledby="mvp-planner-heading">
      <div className="improvement-section-heading">
        <Flag aria-hidden="true" />
        <h2 id="mvp-planner-heading">Hackathon MVP</h2>
        <span className="improvement-time-summary">
          <Clock3 aria-hidden="true" /> {estimatedHours}h estimated / {availableHours}h available
        </span>
      </div>
      <div className="mvp-feature-list">
        {features.map((feature, index) => (
          <article className="mvp-feature-item" key={`${index}-${feature.name}`}>
            <div>
              <h3>{feature.name}</h3>
              <p>{feature.description}</p>
            </div>
            <strong>{feature.estimated_hours}h</strong>
          </article>
        ))}
      </div>
    </section>
  )
}

export default MVPPlanner
