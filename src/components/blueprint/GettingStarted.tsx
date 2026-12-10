import { ListChecks } from 'lucide-react'
import type { ImplementationStep } from '../../types/developmentBlueprint'

export default function GettingStarted({ steps }: { steps: ImplementationStep[] }) {
  const firstSteps = steps.slice(0, 3)
  const laterSteps = steps.slice(3)

  return (
    <section className="blueprint-section blueprint-getting-started" id="getting-started" aria-labelledby="blueprint-getting-started-title">
      <div className="blueprint-section-heading">
        <ListChecks aria-hidden="true" />
        <div><span>Keep it simple</span><h2 id="blueprint-getting-started-title">Where to start</h2></div>
      </div>
      <p className="blueprint-section-intro">Do these first. You can decide on the extra details later.</p>
      <ol className="blueprint-first-steps">
        {firstSteps.map((step) => (
          <li key={step.step}>
            <span>{step.step}</span>
            <div><h3>{step.title}</h3><p>{step.action}</p></div>
          </li>
        ))}
      </ol>
      {laterSteps.length > 0 && (
        <details className="blueprint-inline-details">
          <summary>Show the remaining {laterSteps.length} steps</summary>
          <ol className="blueprint-first-steps blueprint-later-steps">
            {laterSteps.map((step) => (
              <li key={step.step}>
                <span>{step.step}</span>
                <div><h3>{step.title}</h3><p>{step.action}</p></div>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  )
}
