import { useEffect, useState } from 'react'
import { ArrowLeft, Bookmark, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Brand from '../components/Brand'
import { savedIdeaService, type SavedIdea } from '../services/savedIdeaService'

function SavedIdeas() {
  const [savedIdeas, setSavedIdeas] = useState<SavedIdea[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [removingId, setRemovingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    savedIdeaService.listSavedIdeas().then((items) => {
      if (active) setSavedIdeas(items)
    }).catch((loadError: unknown) => {
      if (active) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Unable to load your saved ideas.',
        )
      }
    }).finally(() => {
      if (active) setIsLoading(false)
    })

    return () => {
      active = false
    }
  }, [])

  async function removeIdea(savedIdeaId: string) {
    setRemovingId(savedIdeaId)
    setError('')
    try {
      await savedIdeaService.removeSavedIdea(savedIdeaId)
      setSavedIdeas((items) => items.filter((item) => item.id !== savedIdeaId))
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : 'Unable to remove this saved idea.',
      )
    } finally {
      setRemovingId(null)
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
      <section className="dashboard-content">
        <span className="discovery-eyebrow">
          <Bookmark aria-hidden="true" />
          Your collection
        </span>
        <h1>Saved ideas</h1>
        <p>Ideas you have saved from your project recommendations.</p>

        {error && <p className="dashboard-error" role="alert">{error}</p>}
        {isLoading ? (
          <p className="dashboard-loading" role="status">Loading saved ideas…</p>
        ) : savedIdeas.length ? (
          <ul className="saved-idea-list">
            {savedIdeas.map(({ id, idea, created_at }) => (
              <li className="saved-idea-card" key={id}>
                <div className="saved-idea-heading">
                  <div>
                    <span>{idea.domain} · {idea.difficulty}</span>
                    <h2>{idea.title}</h2>
                  </div>
                  <button
                    aria-label={`Remove ${idea.title} from saved ideas`}
                    disabled={removingId === id}
                    onClick={() => void removeIdea(id)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
                <p>{idea.description}</p>
                {idea.technologies.length > 0 && (
                  <p className="saved-idea-technologies">
                    Technologies: {idea.technologies.join(', ')}
                  </p>
                )}
                <Link className="recommendation-inline-link" to={`/ideas/${idea.id}`}>
                  View project details
                </Link>
                <time dateTime={created_at}>
                  Saved {new Date(created_at).toLocaleDateString()}
                </time>
              </li>
            ))}
          </ul>
        ) : !error ? (
          <div className="dashboard-empty-state">
            <span className="dashboard-empty-icon">
              <Bookmark aria-hidden="true" />
            </span>
            <h2>No saved ideas yet</h2>
            <p>When recommendations are available, save an idea to find it here.</p>
          </div>
        ) : null}
      </section>
    </main>
  )
}

export default SavedIdeas
