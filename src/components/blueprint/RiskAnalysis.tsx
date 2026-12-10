import { ShieldAlert } from 'lucide-react'
import type { ProjectRisk } from '../../types/developmentBlueprint'

export default function RiskAnalysis({ risks }: { risks: ProjectRisk[] }) {
  return (
    <section className="blueprint-section" id="risks" aria-labelledby="blueprint-risks-title">
      <div className="blueprint-section-heading">
        <ShieldAlert aria-hidden="true" />
        <div><span>Plan for uncertainty</span><h2 id="blueprint-risks-title">Risks and mitigations</h2></div>
      </div>
      <div className="blueprint-card-grid">
        {risks.map((risk, index) => (
          <article className="blueprint-subcard" key={`${risk.risk}-${index}`}>
            <div className="blueprint-card-topline"><h3>{risk.risk}</h3><span className={`blueprint-priority is-${risk.impact}`}>{risk.impact} impact</span></div>
            <p><strong>Likelihood:</strong> {risk.likelihood}</p>
            <p><strong>Mitigation:</strong> {risk.mitigation}</p>
            <p className="blueprint-muted"><strong>Fallback:</strong> {risk.alternative_approach}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
