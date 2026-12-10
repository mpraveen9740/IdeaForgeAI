import { BadgeCheck, Lightbulb, Sparkles } from 'lucide-react'
import type { ImprovedProject } from '../../types/improvement'

function ImprovementOverview({ project }: { project: ImprovedProject }) {
  return (
    <section className="improvement-overview" aria-labelledby="improved-title">
      <div className="improvement-overview-topline">
        <span className="improvement-version-badge">Version {project.version}</span>
        {project.is_saved && <span className="improvement-saved-badge"><BadgeCheck aria-hidden="true" /> Saved</span>}
        <span>{project.domain} · {project.project_type}</span>
      </div>
      <h1 id="improved-title">{project.improved_title}</h1>
      <p className="improvement-description">{project.improved_description}</p>
      <div className="improvement-strategy">
        <div className="improvement-section-heading">
          <Sparkles aria-hidden="true" />
          <h2>Innovation strategy</h2>
        </div>
        <p>{project.innovation_strategy}</p>
      </div>
      <div className="improvement-summary-card">
        <div className="improvement-section-heading">
          <Lightbulb aria-hidden="true" />
          <h2>What changed</h2>
        </div>
        <p>{project.improvement_summary}</p>
      </div>
      <div className="improvement-stack">
        <div>
          <strong>Recommended technologies</strong>
          <p>{project.technologies.join(', ')}</p>
        </div>
        <div>
          <strong>Required skills</strong>
          <p>{project.required_skills.join(', ')}</p>
        </div>
      </div>
    </section>
  )
}

export default ImprovementOverview
