import {
  ArrowLeft,
  ArrowRight,
  CircleHelp,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AdditionalRequirements from '../components/discovery/AdditionalRequirements'
import DomainSelector from '../components/discovery/DomainSelector'
import ProjectTypeSelector from '../components/discovery/ProjectTypeSelector'
import ResourceForm from '../components/discovery/ResourceForm'
import ReviewSummary from '../components/discovery/ReviewSummary'
import SkillsSelector from '../components/discovery/SkillsSelector'
import StepIndicator from '../components/discovery/StepIndicator'
import Brand from '../components/Brand'
import {
  createEmptyProjectBrief,
  type ProjectBrief,
} from '../types/project'
import { useAuth } from '../context/AuthContext'
import { projectRequestService } from '../services/projectRequestService'
import {
  recommendationService,
  RecommendationGenerationError,
} from '../services/recommendationService'

type WizardErrors = {
  domains?: string
  otherDomain?: string
  projectType?: string
  experienceLevel?: string
  teamSize?: string
  developmentTime?: string
}

const stepContent = [
  {
    eyebrow: 'Start with what inspires you',
    title: 'Which domains spark your curiosity?',
    description:
      'Choose one or more areas you would be excited to explore. You can refine your focus later.',
  },
  {
    eyebrow: 'Choose your format',
    title: 'What kind of project do you have in mind?',
    description:
      'Your project can be entirely digital, physical, or a combination of both.',
  },
  {
    eyebrow: 'Tell us about your toolkit',
    title: 'What experience and interests do you bring?',
    description:
      'There are no wrong answers. This helps us keep future recommendations relevant to you.',
  },
  {
    eyebrow: 'Plan for what you have',
    title: 'What resources are available?',
    description:
      'A realistic scope starts with the time, team and equipment you can access.',
  },
  {
    eyebrow: 'Add your perspective',
    title: 'What else should we know?',
    description:
      'Share the problems you care about or the outcomes you hope your project can create.',
  },
]

function ProjectDiscovery() {
  const [brief, setBrief] = useState<ProjectBrief>(createEmptyProjectBrief)
  const [step, setStep] = useState(0)
  const [isReview, setIsReview] = useState(false)
  const [errors, setErrors] = useState<WizardErrors>({})
  const [submissionNotice, setSubmissionNotice] = useState('')
  const [submissionError, setSubmissionError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [savedRequestId, setSavedRequestId] = useState<string | null>(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  function updateField<K extends keyof ProjectBrief>(
    key: K,
    value: ProjectBrief[K],
  ) {
    setBrief((previous) => ({ ...previous, [key]: value }))
    setSubmissionNotice('')
    setSubmissionError(false)
    setSavedRequestId(null)
  }

  function validateCurrentStep() {
    const nextErrors: WizardErrors = {}
    if (step === 0) {
      if (brief.domains.length === 0) {
        nextErrors.domains = 'Choose at least one domain to continue.'
      }
      if (brief.domains.includes('Other') && !brief.otherDomain.trim()) {
        nextErrors.otherDomain = 'Tell us which other domain you have in mind.'
      }
    }

    if (step === 1 && !brief.projectType) {
      nextErrors.projectType = 'Choose a project type to continue.'
    }

    if (step === 2 && !brief.experienceLevel) {
      nextErrors.experienceLevel = 'Select your experience level to continue.'
    }

    if (step === 3) {
      if (!brief.teamSize) {
        nextErrors.teamSize = 'Select your team size to continue.'
      }
      if (!brief.developmentTime) {
        nextErrors.developmentTime = 'Select your available time to continue.'
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function goNext() {
    if (!validateCurrentStep()) return
    setErrors({})
    setSubmissionNotice('')
    if (step === stepContent.length - 1) {
      setIsReview(true)
      return
    }
    setStep((current) => current + 1)
  }

  function goPrevious() {
    setErrors({})
    setSubmissionNotice('')
    if (isReview) {
      setIsReview(false)
      return
    }
    setStep((current) => Math.max(0, current - 1))
  }

  function selectStep(nextStep: number) {
    if (nextStep > step && !isReview) return
    setStep(nextStep)
    setIsReview(false)
    setErrors({})
    setSubmissionNotice('')
  }

  async function handleSubmit() {
    if (!user || isSubmitting) return
    setIsSubmitting(true)
    setSubmissionNotice('')
    setSubmissionError(false)
    let requestId = savedRequestId

    try {
      if (!requestId) {
        setSubmissionNotice('Saving your project brief…')
        const projectRequest = await projectRequestService.createProjectRequest(brief, user.id)
        requestId = projectRequest.id
        setSavedRequestId(requestId)
      }

      setSubmissionNotice('Generating five tailored project ideas. This may take a moment…')
      await recommendationService.generateProjectIdeas(requestId)
      navigate(`/recommendations/${requestId}`)
    } catch (error) {
      setSubmissionError(true)
      if (requestId && error instanceof RecommendationGenerationError && error.status === 503) {
        setSubmissionNotice(
          'Your project brief is saved. The AI service is temporarily busy. Select “Retry recommendations” to try again shortly.',
        )
        return
      }

      const message = error instanceof Error
        ? error.message
        : 'An unexpected error occurred.'
      setSubmissionNotice(requestId
        ? `Your brief is saved, but recommendations could not be generated: ${message}`
        : `Unable to save your project brief: ${message}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="discovery-page">
      <header className="discovery-header">
        <div className="discovery-header-inner">
          <Brand />
          <Link className="discovery-exit-link" to="/dashboard">
            <ArrowLeft aria-hidden="true" />
            Back to workspace
          </Link>
        </div>
      </header>

      <div className="discovery-container">
        <div className="discovery-intro">
          <span className="discovery-eyebrow">
            <Lightbulb aria-hidden="true" />
            Project discovery
          </span>
          <h1>Let’s find a project that fits you.</h1>
          <p>
            A few details about your goals and resources will help shape a
            thoughtful project brief.
          </p>
        </div>

        <StepIndicator
          currentStep={step}
          isReview={isReview}
          onSelectStep={selectStep}
        />

        <form
          className="discovery-card"
          onSubmit={(event) => event.preventDefault()}
        >
          {!isReview ? (
            <>
              <div className="discovery-card-heading">
                <span className="discovery-step-caption">
                  STEP {step + 1} OF {stepContent.length}
                </span>
                <h2>{stepContent[step].title}</h2>
                <p>{stepContent[step].description}</p>
              </div>

              {step === 0 && (
                <DomainSelector
                  error={errors.domains ?? errors.otherDomain}
                  onChange={(domains) => updateField('domains', domains)}
                  onOtherDomainChange={(value) => updateField('otherDomain', value)}
                  otherDomain={brief.otherDomain}
                  value={brief.domains}
                />
              )}
              {step === 1 && (
                <ProjectTypeSelector
                  error={errors.projectType}
                  onChange={(value) => updateField('projectType', value)}
                  value={brief.projectType}
                />
              )}
              {step === 2 && (
                <SkillsSelector
                  error={errors.experienceLevel}
                  onChange={updateField}
                  value={brief}
                />
              )}
              {step === 3 && (
                <ResourceForm
                  errors={{
                    teamSize: errors.teamSize,
                    developmentTime: errors.developmentTime,
                  }}
                  onChange={updateField}
                  value={brief}
                />
              )}
              {step === 4 && (
                <AdditionalRequirements
                  onChange={(value) => updateField('additionalRequirements', value)}
                  value={brief.additionalRequirements}
                />
              )}
            </>
          ) : (
            <>
              <div className="discovery-card-heading review-heading">
                <span className="discovery-step-caption">FINAL REVIEW</span>
                <h2>Make sure it feels like you.</h2>
                <p>
                  Review your project brief. You can go back and change any
                  answer before finishing.
                </p>
              </div>
              <ReviewSummary onEdit={selectStep} value={brief} />
              <div className="submission-disclaimer">
                <CircleHelp aria-hidden="true" />
                <p>
                  We’ll save your brief and generate five recommendations
                  tailored to your skills, interests, and resources.
                </p>
              </div>
            </>
          )}

          <div className="discovery-card-footer">
            <button
              className="discovery-back-button"
              onClick={goPrevious}
              type="button"
            >
              <ArrowLeft aria-hidden="true" />
              {step === 0 && !isReview ? 'Back to workspace' : 'Previous'}
            </button>
            {!isReview ? (
              <button
                className="discovery-next-button"
                onClick={goNext}
                type="button"
              >
                {step === stepContent.length - 1 ? 'Review your brief' : 'Continue'}
                <ArrowRight aria-hidden="true" />
              </button>
            ) : (
              <button
                className="discovery-next-button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                type="button"
              >
                {isSubmitting
                  ? savedRequestId ? 'Generating ideas…' : 'Saving brief…'
                  : savedRequestId ? 'Retry recommendations' : 'Generate project ideas'}
                {isSubmitting
                  ? <Lightbulb aria-hidden="true" />
                  : <ArrowRight aria-hidden="true" />}
              </button>
            )}
          </div>
          {submissionNotice && (
            <p
              aria-live="polite"
              className={`submission-notice${submissionError ? ' submission-notice-error' : ''}`}
              role={submissionError ? 'alert' : 'status'}
            >
              <ShieldCheck aria-hidden="true" />
              {submissionNotice}
            </p>
          )}
        </form>

        <p className="discovery-privacy-note">
          <ShieldCheck aria-hidden="true" />
          Your project brief is only visible to your authenticated account.
        </p>
      </div>
    </main>
  )
}

export default ProjectDiscovery
