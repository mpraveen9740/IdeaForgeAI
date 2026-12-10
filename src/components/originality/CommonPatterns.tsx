import { Layers3 } from 'lucide-react'

function CommonPatterns({ patterns }: { patterns: string[] }) {
  return (
    <section className="originality-section" aria-labelledby="originality-patterns-heading">
      <div className="originality-section-title">
        <Layers3 aria-hidden="true" />
        <h2 id="originality-patterns-heading">Patterns across existing solutions</h2>
      </div>
      {patterns.length ? (
        <ul className="originality-pattern-list">
          {patterns.map((pattern, index) => <li key={`${index}-${pattern}`}>{pattern}</li>)}
        </ul>
      ) : (
        <p className="originality-empty-copy">
          There is not enough evidence to identify reliable cross-project patterns.
        </p>
      )}
    </section>
  )
}

export default CommonPatterns
