import { Target } from 'lucide-react'
import type { ProjectOverviewData } from '../../types/developmentBlueprint'

export default function BlueprintOverview({ overview }: { overview: ProjectOverviewData }) {
  return (
    <section className="blueprint-section blueprint-overview" id="overview" aria-labelledby="blueprint-overview-title">
      <div className="blueprint-section-heading">
        <Target aria-hidden="true" />
        <div><span>Your project</span><h2 id="blueprint-overview-title">{overview.project_title}</h2></div>
      </div>
      <p className="blueprint-lead">{overview.project_description}</p>
      <div className="blueprint-overview-highlights">
        <span><strong>Who it helps</strong> · {overview.target_audience}</span>
        {overview.main_objectives.slice(0, 3).map((objective) => (
          <span className="blueprint-objective-chip" key={objective}>{objective}</span>
        ))}
      </div>
      <details className="blueprint-overview-details">
        <summary>What problem does it solve?</summary>
        <div className="blueprint-detail-pair">
          <p><strong>Problem</strong>{overview.problem}</p>
          <p><strong>Solution</strong>{overview.proposed_solution}</p>
        </div>
      </details>
    </section>
  )
}
