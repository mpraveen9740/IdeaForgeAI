import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Bookmark,
  ChevronRight,
  FolderPlus,
  Lightbulb,
  LogOut,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../components/Brand'
import { useAuth } from '../context/AuthContext'
import { ideaService } from '../services/ideaService'
import { projectRequestService, type ProjectRequest } from '../services/projectRequestService'
import { savedIdeaService } from '../services/savedIdeaService'

type DashboardData = {
  requestCount: number
  ideaCount: number
  savedIdeaCount: number
  recentRequests: ProjectRequest[]
}

function Dashboard() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState('')
  const [logoutError, setLogoutError] = useState('')
  const [requestActionError, setRequestActionError] = useState('')
  const [requestActionNotice, setRequestActionNotice] = useState('')
  const [deletingRequestId, setDeletingRequestId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSigningOut, setIsSigningOut] = useState(false)

  useEffect(() => {
    let active = true
    setIsLoading(true)
    setError('')

    Promise.all([
      projectRequestService.getProjectRequestCount(),
      ideaService.getIdeaCount(),
      savedIdeaService.getSavedIdeaCount(),
      projectRequestService.listProjectRequests(5),
    ]).then(([requestCount, ideaCount, savedIdeaCount, recentRequests]) => {
      if (!active) return
      setData({ requestCount, ideaCount, savedIdeaCount, recentRequests })
    }).catch((loadError: unknown) => {
      if (!active) return
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load your workspace. Please try again.',
      )
    }).finally(() => {
      if (active) setIsLoading(false)
    })

    return () => {
      active = false
    }
  }, [])

  async function handleSignOut() {
    setIsSigningOut(true)
    setLogoutError('')
    try {
      await signOut()
      navigate('/', { replace: true })
    } catch (signOutError) {
      setLogoutError(
        signOutError instanceof Error
          ? signOutError.message
          : 'Unable to log out. Please try again.',
      )
    } finally {
      setIsSigningOut(false)
    }
  }

  async function deleteRequest(request: ProjectRequest) {
    if (deletingRequestId) return
    const confirmed = window.confirm(
      'Delete this project request? Any generated ideas and saved ideas linked to it will also be deleted. This cannot be undone.',
    )
    if (!confirmed) return

    setDeletingRequestId(request.id)
    setRequestActionError('')
    setRequestActionNotice('')
    try {
      await projectRequestService.deleteProjectRequest(request.id)
      setData((current) => current ? {
        ...current,
        requestCount: Math.max(0, current.requestCount - 1),
        recentRequests: current.recentRequests.filter((item) => item.id !== request.id),
      } : current)
      setRequestActionNotice('Project request deleted.')

      try {
        const [ideaCount, savedIdeaCount] = await Promise.all([
          ideaService.getIdeaCount(),
          savedIdeaService.getSavedIdeaCount(),
        ])
        setData((current) => current ? { ...current, ideaCount, savedIdeaCount } : current)
      } catch (refreshError) {
        setRequestActionError(
          refreshError instanceof Error
            ? `Request deleted, but dashboard counts could not refresh: ${refreshError.message}`
            : 'Request deleted, but dashboard counts could not refresh.',
        )
      }
    } catch (deleteError) {
      setRequestActionError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Unable to delete this project request.',
      )
    } finally {
      setDeletingRequestId(null)
    }
  }

  const metadataName = user?.user_metadata.full_name
  const displayName = typeof metadataName === 'string' && metadataName.trim()
    ? metadataName.trim()
    : user?.email ?? 'Your workspace'

  return (
    <main className="dashboard-page">
      <header className="discovery-header">
        <div className="discovery-header-inner">
          <Brand />
          <div className="dashboard-nav-actions">
            <Link className="discovery-exit-link" to="/saved-ideas">
              <Bookmark aria-hidden="true" />
              Saved ideas
            </Link>
            <button
              className="discovery-exit-link dashboard-logout"
              disabled={isSigningOut}
              onClick={handleSignOut}
              type="button"
            >
              <LogOut aria-hidden="true" />
              {isSigningOut ? 'Logging out…' : 'Log out'}
            </button>
          </div>
        </div>
      </header>
      <section className="dashboard-content">
        <span className="discovery-eyebrow">
          <Lightbulb aria-hidden="true" />
          Your workspace
        </span>
        <h1>Welcome, {displayName}.</h1>
        <p>Track your project briefs and saved recommendations in one place.</p>
        <Link className="discovery-next-button dashboard-create-link" to="/create-project">
          <FolderPlus aria-hidden="true" />
          Start project discovery
          <ArrowRight aria-hidden="true" />
        </Link>

        {logoutError && <p className="dashboard-error" role="alert">{logoutError}</p>}
        {requestActionError && (
          <p className="dashboard-error" role="alert">{requestActionError}</p>
        )}
        {requestActionNotice && !requestActionError && (
          <p className="dashboard-action-notice" role="status">{requestActionNotice}</p>
        )}

        {isLoading ? (
          <p className="dashboard-loading" role="status">Loading your workspace…</p>
        ) : error ? (
          <p className="dashboard-error" role="alert">{error}</p>
        ) : (
          <>
            <div className="dashboard-stat-grid">
              <Link
                aria-label={`View ${data?.requestCount ?? 0} project requests`}
                className="dashboard-stat dashboard-stat-link"
                to="/project-requests"
              >
                <span>Project requests</span>
                <strong>{data?.requestCount ?? 0}</strong>
                <span className="dashboard-stat-hint">View requests</span>
              </Link>
              <Link
                aria-label={`View ${data?.ideaCount ?? 0} generated ideas`}
                className="dashboard-stat dashboard-stat-link"
                to="/generated-ideas"
              >
                <span>Generated ideas</span>
                <strong>{data?.ideaCount ?? 0}</strong>
                <span className="dashboard-stat-hint">View ideas</span>
              </Link>
              <Link
                aria-label={`View ${data?.savedIdeaCount ?? 0} saved ideas`}
                className="dashboard-stat dashboard-stat-link"
                to="/saved-ideas"
              >
                <span>Saved ideas</span>
                <strong>{data?.savedIdeaCount ?? 0}</strong>
                <span className="dashboard-stat-hint">View saved ideas</span>
              </Link>
            </div>

            <section aria-labelledby="recent-requests-heading" className="dashboard-requests">
              <div className="dashboard-section-heading">
                <h2 id="recent-requests-heading">Recent project requests</h2>
                <Link className="dashboard-all-requests" to="/project-requests">
                  View all
                </Link>
              </div>
              {data?.recentRequests.length ? (
                <ul className="dashboard-request-list">
                  {data.recentRequests.map((request) => (
                    <li key={request.id}>
                      <Link
                        aria-label={`View ${request.domains.join(', ')} project request details`}
                        className="dashboard-request-link"
                        to={`/project-requests/${request.id}`}
                      >
                        <div>
                          <strong>{request.domains.join(', ')}</strong>
                          <span>{request.project_type} · {request.experience_level}</span>
                        </div>
                        <span className="dashboard-request-link-end">
                          <time dateTime={request.created_at}>
                            {new Date(request.created_at).toLocaleDateString()}
                          </time>
                          <ChevronRight aria-hidden="true" />
                        </span>
                      </Link>
                      <button
                        aria-label={`Delete ${request.domains.join(', ')} project request`}
                        className="dashboard-request-delete"
                        disabled={deletingRequestId !== null}
                        onClick={() => void deleteRequest(request)}
                        title="Delete project request"
                        type="button"
                      >
                        <Trash2 aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="dashboard-empty-state">
                  <span className="dashboard-empty-icon">
                    <FolderPlus aria-hidden="true" />
                  </span>
                  <h2>Your project space starts here</h2>
                  <p>Submitted project briefs will appear here after you save one.</p>
                </div>
              )}
            </section>
          </>
        )}
      </section>
    </main>
  )
}

export default Dashboard
