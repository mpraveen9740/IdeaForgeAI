import { Rocket } from 'lucide-react'
import type { DeploymentChecklist as DeploymentChecklistData } from '../../types/developmentBlueprint'

export default function DeploymentChecklist({ phases }: { phases: DeploymentChecklistData[] }) {
  return (
    <section className="blueprint-section" id="deployment" aria-labelledby="blueprint-deployment-title">
      <div className="blueprint-section-heading">
        <Rocket aria-hidden="true" />
        <div><span>Ship deliberately</span><h2 id="blueprint-deployment-title">Deployment checklist</h2></div>
      </div>
      <div className="blueprint-card-grid">
        {phases.map((phase) => (
          <article className="blueprint-subcard" key={phase.phase}>
            <h3>{phase.phase}</h3>
            <ul className="blueprint-checklist">
              {phase.items.map((item) => <li key={item}><span aria-hidden="true">□</span>{item}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
