import { BrainCircuit, Database, ListChecks } from 'lucide-react'

export default function BlueprintLoading() {
  return (
    <section className="blueprint-loading" role="status" aria-live="polite">
      <div className="blueprint-loading-icon"><BrainCircuit aria-hidden="true" /></div>
      <span className="discovery-eyebrow">Building your technical plan</span>
      <h2>Turning your improved project into a build-ready blueprint</h2>
      <p>We’re combining the project proposal with your skills, team size, resources, and available time.</p>
      <ul>
        <li><Database aria-hidden="true" /> Designing the architecture and data model</li>
        <li><ListChecks aria-hidden="true" /> Scoping modules, tests, and implementation steps</li>
      </ul>
    </section>
  )
}
