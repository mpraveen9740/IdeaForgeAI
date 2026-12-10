import { TriangleAlert } from 'lucide-react'
import type { ImprovedProject } from '../../types/improvement'

function TechnicalChallenges({
  challenges,
}: {
  challenges: ImprovedProject['technical_challenges']
}) {
  return (
    <section className="improvement-section" aria-labelledby="technical-challenges-heading">
      <div className="improvement-section-heading">
        <TriangleAlert aria-hidden="true" />
        <h2 id="technical-challenges-heading">Technical challenges</h2>
      </div>
      {challenges.length ? (
        <div className="improvement-card-grid">
          {challenges.map((challenge, index) => (
            <article className="improvement-card" key={`${index}-${challenge.challenge}`}>
              <h3>{challenge.challenge}</h3>
              <p><strong>Impact:</strong> {challenge.impact}</p>
              <p><strong>Mitigation:</strong> {challenge.mitigation}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="improvement-note">No significant technical challenges were identified for this proposed scope.</p>
      )}
    </section>
  )
}

export default TechnicalChallenges
