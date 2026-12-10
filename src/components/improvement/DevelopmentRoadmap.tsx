import { Milestone } from 'lucide-react'
import type { ImprovedProject } from '../../types/improvement'

function DevelopmentRoadmap({ phases }: { phases: ImprovedProject['roadmap'] }) {
  return (
    <section
      className="improvement-section"
      id="development-roadmap"
      aria-labelledby="development-roadmap-heading"
    >
      <div className="improvement-section-heading">
        <Milestone aria-hidden="true" />
        <h2 id="development-roadmap-heading">Development roadmap</h2>
      </div>
      <ol className="development-roadmap-list">
        {phases.map((phase, index) => (
          <li className="development-roadmap-phase" key={`${index}-${phase.phase}`}>
            <span className="roadmap-phase-number">{index + 1}</span>
            <div>
              <div className="roadmap-phase-heading">
                <h3>{phase.phase}</h3>
                <span>{phase.estimated_hours}h estimated</span>
              </div>
              <ul>
                {phase.tasks.map((task, taskIndex) => <li key={`${taskIndex}-${task}`}>{task}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default DevelopmentRoadmap
