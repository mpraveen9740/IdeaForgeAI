import { ShieldCheck, Sparkles } from 'lucide-react'
import type { OriginalityReport } from '../../types/originality'

const similarityLabels = {
  low: 'Low similarity found',
  medium: 'Some similar solutions',
  high: 'Strong similar solutions',
  insufficient_evidence: 'Insufficient public evidence',
}

function OriginalityOverview({ report }: { report: OriginalityReport }) {
  return (
    <section className="originality-overview" aria-labelledby="originality-summary-heading">
      <div className={`originality-assessment originality-${report.similarity_level}`}>
        <Sparkles aria-hidden="true" />
        <div>
          <span>Overall assessment</span>
          <strong>{similarityLabels[report.similarity_level]}</strong>
        </div>
      </div>
      <div className="originality-confidence">
        <ShieldCheck aria-hidden="true" />
        <div>
          <span>Evidence confidence</span>
          <strong className={`confidence-${report.evidence_confidence}`}>
            {report.evidence_confidence[0].toUpperCase() + report.evidence_confidence.slice(1)}
          </strong>
        </div>
      </div>
      <div className="originality-match-count">
        <strong>{report.closest_matches.length}</strong>
        <span>similar {report.closest_matches.length === 1 ? 'project' : 'projects'} found</span>
      </div>
      <div className="originality-executive-summary">
        <h2 id="originality-summary-heading">Executive summary</h2>
        <p>{report.executive_summary}</p>
      </div>
    </section>
  )
}

export default OriginalityOverview
