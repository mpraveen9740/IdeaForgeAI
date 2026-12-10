import { CalendarClock } from 'lucide-react'
import type { DevelopmentPhasePlan } from '../../types/developmentBlueprint'

export default function DevelopmentTimeline({ phases, availableHours }: {
  phases: DevelopmentPhasePlan[]
  availableHours: number
}) {
  const totalHours = phases.reduce((total, phase) => total + phase.estimated_hours, 0)
  const firstPhases = phases.slice(0, 3)
  const additionalPhases = phases.slice(3)

  function renderPhase(phase: DevelopmentPhasePlan, index: number) {
    const allocation = availableHours > 0
      ? Math.min(100, (phase.estimated_hours / availableHours) * 100)
      : 0
    return (
      <li key={phase.id}>
        <span className="blueprint-timeline-index">{String(index + 1).padStart(2, '0')}</span>
        <article className="blueprint-timeline-card">
          <div className="blueprint-card-topline">
            <h3>{phase.phase}</h3>
            <span>{phase.estimated_hours}h</span>
          </div>
          <p>{phase.milestone}</p>
          <div
            aria-label={`${phase.estimated_hours} of ${availableHours} available hours`}
            aria-valuemax={availableHours}
            aria-valuemin={0}
            aria-valuenow={phase.estimated_hours}
            className="blueprint-time-meter"
            role="meter"
          >
            <span style={{ width: `${allocation}%` }} />
          </div>
          <details className="blueprint-inline-details">
            <summary>What to do</summary>
            <div className="blueprint-phase-details">
              <div><strong>Tasks</strong><ul>{phase.tasks.map((task) => <li key={task}>{task}</li>)}</ul></div>
              <div><strong>Done when</strong><ul>{phase.expected_deliverables.map((item) => <li key={item}>{item}</li>)}</ul></div>
              {phase.depends_on.length > 0 && <p>Start after: {phase.depends_on.join(', ')}</p>}
            </div>
          </details>
        </article>
      </li>
    )
  }

  return (
    <section className="blueprint-section blueprint-timeline-section" id="timeline" aria-labelledby="blueprint-timeline-title">
      <div className="blueprint-section-heading">
        <CalendarClock aria-hidden="true" />
        <div><span>Start here</span><h2 id="blueprint-timeline-title">Build in a few steps</h2></div>
      </div>
      <div className="blueprint-timeline-summary">
        <span>{phases.length} steps, in order</span>
        <strong>{totalHours} of {availableHours} hours planned</strong>
      </div>
      <ol className="blueprint-timeline">
        {firstPhases.map(renderPhase)}
      </ol>
      {additionalPhases.length > 0 && (
        <details className="blueprint-inline-details">
          <summary>Show remaining {additionalPhases.length} steps</summary>
          <ol className="blueprint-timeline blueprint-extra-phases">
            {additionalPhases.map((phase, index) => renderPhase(phase, index + firstPhases.length))}
          </ol>
        </details>
      )}
    </section>
  )
}
