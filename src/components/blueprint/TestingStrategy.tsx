import { TestTubeDiagonal } from 'lucide-react'
import type { TestCase } from '../../types/developmentBlueprint'

export default function TestingStrategy({ tests }: { tests: TestCase[] }) {
  return (
    <section className="blueprint-section" id="testing" aria-labelledby="blueprint-testing-title">
      <div className="blueprint-section-heading">
        <TestTubeDiagonal aria-hidden="true" />
        <div><span>Quality plan</span><h2 id="blueprint-testing-title">Testing strategy</h2></div>
      </div>
      <div className="blueprint-card-grid">
        {tests.map((test, index) => (
          <article className="blueprint-subcard" key={`${test.category}-${test.test}-${index}`}>
            <span className="blueprint-category">{test.category.replaceAll('-', ' ')}</span>
            <h3>{test.test}</h3>
            <p><strong>Expected result:</strong> {test.expected_result}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
