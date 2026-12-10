import { Check } from 'lucide-react'

const stepLabels = [
  'Domains',
  'Project type',
  'Technical profile',
  'Resources',
  'Requirements',
]

type StepIndicatorProps = {
  currentStep: number
  isReview: boolean
  onSelectStep: (step: number) => void
}

function StepIndicator({
  currentStep,
  isReview,
  onSelectStep,
}: StepIndicatorProps) {
  const completedThrough = isReview ? stepLabels.length : currentStep

  return (
    <nav aria-label="Project discovery progress" className="discovery-progress">
      {stepLabels.map((label, index) => {
        const isComplete = index < completedThrough
        const isCurrent = !isReview && index === currentStep
        const canNavigate = index < currentStep || (isReview && index < stepLabels.length)

        return (
          <div
            aria-current={isCurrent ? 'step' : undefined}
            className={`progress-step${isCurrent ? ' is-current' : ''}${isComplete ? ' is-complete' : ''}`}
            key={label}
          >
            <button
              aria-label={`Step ${index + 1}: ${label}${isComplete ? ', completed' : ''}`}
              className="progress-step-button"
              disabled={!canNavigate}
              onClick={() => onSelectStep(index)}
              type="button"
            >
              <span className="progress-step-number">
                {isComplete ? <Check aria-hidden="true" /> : index + 1}
              </span>
              <span className="progress-step-label">{label}</span>
            </button>
            {index < stepLabels.length - 1 && (
              <span aria-hidden="true" className="progress-connector" />
            )}
          </div>
        )
      })}
    </nav>
  )
}

export default StepIndicator
