import { ListOrdered } from 'lucide-react'
import type { ImplementationStep } from '../../types/developmentBlueprint'

export default function ImplementationOrder({ steps }: { steps: ImplementationStep[] }) {
  return (
    <section className="blueprint-section" id="implementation-order" aria-labelledby="blueprint-order-title">
      <div className="blueprint-section-heading">
        <ListOrdered aria-hidden="true" />
        <div><span>Where to begin</span><h2 id="blueprint-order-title">Implementation order</h2></div>
      </div>
      <ol className="blueprint-order-list">
        {steps.map((step) => (
          <li key={step.step}>
            <span>{step.step}</span>
            <div><h3>{step.title}</h3><p>{step.action}</p>
              {step.depends_on_steps.length > 0 && <small>Depends on step {step.depends_on_steps.join(', ')}</small>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
