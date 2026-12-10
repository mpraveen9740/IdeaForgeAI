import { useEffect, useState } from 'react'
import { ArrowLeft, Bookmark, Clock3, Sparkles } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Brand from '../components/Brand'
import { useAuth } from '../context/AuthContext'
import { ideaService, type GeneratedIdea, type IdeaEvaluation } from '../services/ideaService'
import { savedIdeaService } from '../services/savedIdeaService'

type Recommendation = GeneratedIdea & { evaluation: IdeaEvaluation }

function Recommendations() {
  const { requestId } = useParams()
  const { user } = useAuth()
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [savedIdeaIds, setSavedIdeaIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [savingIdeaId, setSavingIdeaId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let active = true

    async function loadRecommendations() {
      try {
        const ideas = requestId
          ? await ideaService.listIdeasForRequest(requestId)
          : await ideaService.listIdeas()

        if (requestId && ideas.length !== 5) {
          throw new Error('Five recommendations were not found for this project request.')
        }
        if (!ideas.length) {
          throw new Error('No generated ideas found yet. Start project discovery to generate recommendations.')
        }

        const [evaluations, savedIds] = await Promise.all([
          ideaService.listEvaluations(ideas.map((idea) => idea.id)),
          savedIdeaService.listSavedIdeaIds(),
        ])
        const evaluationsByIdea = new Map(
          evaluations.map((evaluation) => [evaluation.idea_id, evaluation]),
        )
        const scoredIdeas = ideas.flatMap((idea) => {
          const evaluation = evaluationsByIdea.get(idea.id)
          return evaluation ? [{ ...idea, evaluation }] : []
        })

        if (scoredIdeas.length !== ideas.length) {
          throw new Error('Recommendation scores are incomplete. Please retry generation.')
        }
        scoredIdeas.sort((left, right) =>
          right.evaluation.final_score - left.evaluation.final_score,
        )

        if (active) {
          setRecommendations(scoredIdeas)
          setSavedIdeaIds(savedIds)
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load your recommendations.',
          )
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadRecommendations()
    return () => {
      active = false
    }
  }, [requestId])

  async function saveIdea(ideaId: string) {
    if (!user || savedIdeaIds.includes(ideaId) || savingIdeaId) return
    setSavingIdeaId(ideaId)
    setActionError('')
    try {
      await savedIdeaService.saveIdea(ideaId, user.id)
      setSavedIdeaIds((ids) => ids.includes(ideaId) ? ids : [...ids, ideaId])
    } catch (saveError) {
      setActionError(
        saveError instanceof Error ? saveError.message : 'Unable to save this idea.',
      )
    } finally {
      setSavingIdeaId(null)
    }
  }

  return (
    <main className="dashboard-page">
      <header className="discovery-header">
        <div className="discovery-header-inner">
          <Brand />
          <Link className="discovery-exit-link" to="/dashboard">
            <ArrowLeft aria-hidden="true" />
            Back to workspace
          </Link>
        </div>
      </header>
      <section className="dashboard-content recommendation-content">
        <span className="discovery-eyebrow">
          <Sparkles aria-hidden="true" />
          {requestId ? 'Personalized for you' : 'Your projects'}
        </span>
        <h1>{requestId ? 'Your project recommendations' : 'Generated ideas'}</h1>
        <p>
          {requestId
            ? 'Five ideas shaped around your selected domains, experience, and resources.'
            : 'Browse all the project ideas generated from your saved project briefs.'}
        </p>

        {actionError && <p className="dashboard-error" role="alert">{actionError}</p>}
        {isLoading ? (
          <p className="dashboard-loading" role="status">
            {requestId
              ? 'Loading your five project recommendations…'
              : 'Loading your generated ideas…'}
          </p>
        ) : error ? (
          <div className="dashboard-error" role="alert">
            <p>{error}</p>
            <Link className="recommendation-inline-link" to="/create-project">
              Return to project discovery
            </Link>
          </div>
        ) : (
          <div className="recommendation-grid">
            {recommendations.map((idea) => {
              const isSaved = savedIdeaIds.includes(idea.id)
              return (
                <article className="recommendation-card" key={idea.id}>
                  <div className="recommendation-card-topline">
                    <span className="recommendation-domain">{idea.domain}</span>
                    <span className="recommendation-score">
                      {Math.round(idea.evaluation.final_score)}% fit
                    </span>
                  </div>
                  <h2>{idea.title}</h2>
                  <p className="recommendation-description">{idea.description}</p>
                  <div className="recommendation-meta">
                    <span>{idea.project_type}</span>
                    <span>{idea.difficulty}</span>
                    <span><Clock3 aria-hidden="true" /> {idea.estimated_hours} hours</span>
                  </div>
                  <div className="recommendation-score-grid">
                    <div>
                      <span>Skill match</span>
                      <strong>{Math.round(idea.evaluation.skill_match_score)}%</strong>
                    </div>
                    <div>
                      <span>Feasibility</span>
                      <strong>{Math.round(idea.evaluation.feasibility_score)}%</strong>
                    </div>
                  </div>
                  {idea.technologies.length > 0 && (
                    <div className="recommendation-technologies">
                      <span>Recommended technologies</span>
                      <p>{idea.technologies.join(' · ')}</p>
                    </div>
                  )}
                  <div className="recommendation-actions">
                    <Link className="discovery-next-button" to={`/ideas/${idea.id}`}>
                      View details
                    </Link>
                    <button
                      aria-pressed={isSaved}
                      className="recommendation-save-button"
                      disabled={isSaved || savingIdeaId !== null}
                      onClick={() => void saveIdea(idea.id)}
                      type="button"
                    >
                      <Bookmark aria-hidden="true" />
                      {isSaved
                        ? 'Saved'
                        : savingIdeaId === idea.id
                          ? 'Saving…'
                          : 'Save idea'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}

export default Recommendations
