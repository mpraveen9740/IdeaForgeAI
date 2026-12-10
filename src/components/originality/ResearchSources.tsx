import { ExternalLink, FileSearch } from 'lucide-react'
import type { OriginalitySource } from '../../types/originality'

function ResearchSources({ sources }: { sources: OriginalitySource[] }) {
  return (
    <section className="originality-section" aria-labelledby="originality-sources-heading">
      <div className="originality-section-title">
        <FileSearch aria-hidden="true" />
        <h2 id="originality-sources-heading">Research sources</h2>
      </div>
      {sources.length ? (
        <div className="originality-sources-list">
          {sources.map((source) => (
            <article className="originality-source-card" key={source.source_id}>
              <div>
                <span>{source.domain}</span>
                <h3>{source.title}</h3>
                <p>{source.snippet || 'No source snippet was provided.'}</p>
                {source.published_date && <time>{source.published_date}</time>}
              </div>
              <a
                aria-label={`Open ${source.title} in a new tab`}
                href={source.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                <ExternalLink aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      ) : (
        <p className="originality-empty-copy">
          No usable public sources were returned for this search.
        </p>
      )}
    </section>
  )
}

export default ResearchSources
