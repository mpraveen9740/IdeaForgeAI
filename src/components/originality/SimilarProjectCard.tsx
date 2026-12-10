import { ArrowUpRight, GitCompareArrows } from 'lucide-react'
import type { OriginalitySource, SimilarProjectMatch } from '../../types/originality'

const labels = {
  low: 'Low similarity',
  medium: 'Medium similarity',
  high: 'High similarity',
}

function SimilarProjectCard({
  match,
  source,
}: {
  match: SimilarProjectMatch
  source: OriginalitySource
}) {
  return (
    <article className="originality-match-card">
      <div className="originality-match-heading">
        <div>
          <span className="originality-source-domain">{source.domain}</span>
          <h3>{source.title}</h3>
        </div>
        <span className={`originality-match-level match-${match.similarity_level}`}>
          {labels[match.similarity_level]}
        </span>
      </div>
      <p className="originality-match-explanation">{match.explanation}</p>
      <div className="originality-comparison">
        <section>
          <h4><GitCompareArrows aria-hidden="true" /> Similarities</h4>
          {match.similarities.length ? (
            <ul>{match.similarities.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          ) : <p>No specific similarities were supported by this source.</p>}
        </section>
        <section>
          <h4>Differences</h4>
          {match.differences.length ? (
            <ul>{match.differences.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          ) : <p>No verified differences were identified in the available snippet.</p>}
        </section>
      </div>
      <a
        className="originality-source-link"
        href={source.url}
        rel="noopener noreferrer"
        target="_blank"
      >
        View source <ArrowUpRight aria-hidden="true" />
      </a>
    </article>
  )
}

export default SimilarProjectCard
