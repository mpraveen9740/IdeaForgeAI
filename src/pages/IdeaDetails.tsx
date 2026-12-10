import { useEffect, useState } from 'react'
import { ArrowLeft, Bookmark, Clock3, Lightbulb, SearchCheck } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Brand from '../components/Brand'
import { useAuth } from '../context/AuthContext'
import { ideaService, type GeneratedIdea, type IdeaEvaluation } from '../services/ideaService'
import { originalityService } from '../services/originalityService'
import { savedIdeaService } from '../services/savedIdeaService'
import { parseProjectIdeaDetails, type ProjectIdeaDetails } from '../types/idea'

type IdeaRecord = {
  idea: GeneratedIdea
  evaluation: IdeaEvaluation
  details: ProjectIdeaDetails
}

function IdeaDetails() {
  const { ideaId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [record, setRecord] = useState<IdeaRecord | null>(null)
  const [isSaved, setIsSaved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadIdea() {
      if (!ideaId) {
        setError('The project idea could not be identified.')
        setIsLoading(false)
        return
      }

      try {
        const [idea, evaluation, savedIds] = await Promise.all([
          ideaService.getIdea(ideaId),
          ideaService.getEvaluation(ideaId),
          savedIdeaService.listSavedIdeaIds(),
        ])
        const details = parseProjectIdeaDetails(idea.details)
        if (!evaluation) throw new Error('Evaluation scores are not available for this idea.')
        if (!details) throw new Error('Complete project details are unavailable for this idea.')
        if (active) {
          setRecord({ idea, evaluation, details })
          setIsSaved(savedIds.includes(idea.id))
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load this project idea.',
          )
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadIdea()
    return () => {
      active = false
    }
  }, [ideaId])

  async function saveIdea() {
    if (!record || !user || isSaved || isSaving) return
    setIsSaving(true)
    setError('')
    try {
      await savedIdeaService.saveIdea(record.idea.id, user.id)
      setIsSaved(true)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save this idea.')
    } finally {
      setIsSaving(false)
    }
  }

  async function checkOriginality() {
    if (!record || !user || isAnalyzing) return
    setIsAnalyzing(true)
    setError('')
    try {
      await originalityService.analyzeIdea(record.idea.id)
      navigate(`/ideas/${record.idea.id}/originality`)
    } catch (analysisError) {
      setError(
        analysisError instanceof Error
          ? analysisError.message
          : 'Unable to analyze project originality.',
      )
    } finally {
      setIsAnalyzing(false)
    }
  }

  const { idea, evaluation, details } = record ?? {}

  return (
    <main className="dashboard-page">
      <header className="discovery-header">
        <div className="discovery-header-inner">
          <Brand />
          <Link
            className="discovery-exit-link"
            to={idea ? `/recommendations/${idea.request_id}` : '/dashboard'}
          >
            <ArrowLeft aria-hidden="true" />
            Back to recommendations
          </Link>
        </div>
      </header>
      <section className="dashboard-content idea-detail-content">
        {isLoading ? (
          <p className="dashboard-loading" role="status">Loading project details…</p>
        ) : error && !record ? (
          <p className="dashboard-error" role="alert">{error}</p>
        ) : idea && evaluation && details ? (
          <>
            <span className="discovery-eyebrow">
              <Lightbulb aria-hidden="true" />
              {idea.domain} · {idea.project_type}
            </span>
            <div className="idea-detail-heading">
              <div>
                <h1>{idea.title}</h1>
                <p>{details.short_description}</p>
              </div>
              <div className="idea-detail-actions">
                <button
                  className="originality-check-button"
                  disabled={isAnalyzing}
                  onClick={() => void checkOriginality()}
                  type="button"
                >
                  <SearchCheck aria-hidden="true" />
                  {isAnalyzing ? 'Analyzing…' : 'Check Project Originality'}
                </button>
                <button
                  className="recommendation-save-button"
                  disabled={isSaved || isSaving}
                  onClick={() => void saveIdea()}
                  type="button"
                >
                  <Bookmark aria-hidden="true" />
                  {isSaved ? 'Saved' : isSaving ? 'Saving…' : 'Save idea'}
                </button>
              </div>
            </div>
            {error && <p className="dashboard-error" role="alert">{error}</p>}
            <div className="idea-detail-summary">
              <span>{idea.difficulty}</span>
              <span><Clock3 aria-hidden="true" /> {idea.estimated_hours} estimated hours</span>
              <strong>{Math.round(evaluation.final_score)}% suitability</strong>
              {idea.generation_model && <span>Generated with {idea.generation_model}</span>}
            </div>
            <section className="idea-detail-section">
              <h2>Problem statement</h2>
              <p>{details.problem_statement}</p>
            </section>
            <section className="idea-detail-section">
              <h2>Proposed solution</h2>
              <p>{details.proposed_solution}</p>
            </section>
            <section className="idea-detail-section">
              <h2>Target audience</h2>
              <p>{details.target_audience}</p>
            </section>
            <section className="idea-detail-section">
              <h2>Key features</h2>
              <ul className="idea-detail-list">
                {Array.isArray(idea.features) && idea.features.map((feature, index) => (
                  typeof feature === 'string'
                    ? <li key={`${feature}-${index}`}>{feature}</li>
                    : null
                ))}
              </ul>
            </section>
            <section className="idea-detail-section">
              <h2>Required skills and technologies</h2>
              <p><strong>Skills:</strong> {details.required_skills.join(', ')}</p>
              <p><strong>Technologies:</strong> {idea.technologies.join(', ')}</p>
            </section>
            <section className="idea-detail-section">
              <h2>Implementation approach</h2>
              <p>{details.implementation_approach}</p>
            </section>
            <section className="idea-detail-section">
              <h2>Resource requirements</h2>
              <p>{details.resource_requirements}</p>
            </section>
            <section className="idea-detail-section">
              <h2>Why this idea fits</h2>
              <p>{details.feasibility_explanation}</p>
              <p>{details.innovation_explanation}</p>
            </section>
            <section className="idea-detail-section">
              <h2>Evaluation scores</h2>
              <dl className="idea-evaluation-grid">
                <div><dt>Suitability</dt><dd>{evaluation.final_score}%</dd></div>
                <div><dt>Skill match</dt><dd>{evaluation.skill_match_score}%</dd></div>
                <div><dt>Feasibility</dt><dd>{evaluation.feasibility_score}%</dd></div>
                <div><dt>Time suitability</dt><dd>{evaluation.time_suitability_score}%</dd></div>
                <div><dt>Problem relevance</dt><dd>{evaluation.problem_relevance_score}%</dd></div>
                <div><dt>Innovation</dt><dd>{evaluation.innovation_score}%</dd></div>
                <div>
                  <dt>Resource compatibility</dt>
                  <dd>{evaluation.resource_compatibility_score}%</dd>
                </div>
              </dl>
              <p>{details.evaluation_analysis.problem_relevance_rationale}</p>
              <p>{details.evaluation_analysis.innovation_potential_rationale}</p>
            </section>
          </>
        ) : null}
      </section>
    </main>
  )
}

export default IdeaDetails
