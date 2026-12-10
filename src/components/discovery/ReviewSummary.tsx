import { Pencil } from 'lucide-react'
import type { ProjectBrief } from '../../types/project'

type ReviewSummaryProps = {
  value: ProjectBrief
  onEdit: (step: number) => void
}

function ReviewRow({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="review-row">
      <dt>{label}</dt>
      <dd>{value || <span className="review-empty">Not specified</span>}</dd>
    </div>
  )
}

function ReviewSummary({ value, onEdit }: ReviewSummaryProps) {
  const domains = value.domains.map((domain) =>
    domain === 'Other' && value.otherDomain.trim()
      ? value.otherDomain.trim()
      : domain,
  )

  return (
    <div className="review-sections">
      <section className="review-section">
        <div className="review-section-heading">
          <div>
            <span className="review-step-label">Step 1</span>
            <h3>Project direction</h3>
          </div>
          <button onClick={() => onEdit(0)} type="button">
            <Pencil aria-hidden="true" />
            Edit
          </button>
        </div>
        <dl className="review-details">
          <ReviewRow label="Domains" value={domains.join(', ')} />
          <ReviewRow label="Project type" value={value.projectType} />
        </dl>
      </section>

      <section className="review-section">
        <div className="review-section-heading">
          <div>
            <span className="review-step-label">Step 3</span>
            <h3>Technical profile</h3>
          </div>
          <button onClick={() => onEdit(2)} type="button">
            <Pencil aria-hidden="true" />
            Edit
          </button>
        </div>
        <dl className="review-details">
          <ReviewRow
            label="Programming languages"
            value={value.programmingLanguages.join(', ')}
          />
          <ReviewRow
            label="Technical skills"
            value={value.technicalSkills.join(', ')}
          />
          <ReviewRow label="Experience" value={value.experienceLevel} />
          <ReviewRow
            label="Preferred technologies"
            value={value.preferredTechnologies.join(', ')}
          />
          <ReviewRow
            label="Areas of interest"
            value={value.areasOfInterest.join(', ')}
          />
        </dl>
      </section>

      <section className="review-section">
        <div className="review-section-heading">
          <div>
            <span className="review-step-label">Step 4</span>
            <h3>Available resources</h3>
          </div>
          <button onClick={() => onEdit(3)} type="button">
            <Pencil aria-hidden="true" />
            Edit
          </button>
        </div>
        <dl className="review-details">
          <ReviewRow label="Team size" value={value.teamSize} />
          <ReviewRow label="Development time" value={value.developmentTime} />
          <ReviewRow label="Budget" value={value.budget} />
          <ReviewRow
            label="Hardware and resources"
            value={value.hardwareResources}
          />
        </dl>
      </section>

      <section className="review-section">
        <div className="review-section-heading">
          <div>
            <span className="review-step-label">Step 5</span>
            <h3>Additional requirements</h3>
          </div>
          <button onClick={() => onEdit(4)} type="button">
            <Pencil aria-hidden="true" />
            Edit
          </button>
        </div>
        <p className="review-requirements">
          {value.additionalRequirements || (
            <span className="review-empty">No additional requirements.</span>
          )}
        </p>
      </section>
    </div>
  )
}

export default ReviewSummary
