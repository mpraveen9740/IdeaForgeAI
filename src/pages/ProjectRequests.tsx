import { useEffect, useState } from 'react'
import { ArrowLeft, ClipboardList, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Brand from '../components/Brand'
import {
  projectRequestService,
  type ProjectRequest,
} from '../services/projectRequestService'

function RequestDetail({
  request,
  onDelete,
  deletingRequestId,
}: {
  request: ProjectRequest
  onDelete: (request: ProjectRequest) => void
  deletingRequestId: string | null
}) {
  const rows = [
    ['Domains', request.domains.join(', ')],
    ['Project type', request.project_type],
    ['Programming languages', request.programming_languages.join(', ')],
    ['Technical skills', request.technical_skills.join(', ')],
    ['Experience level', request.experience_level],
    ['Preferred technologies', request.technologies.join(', ')],
    ['Areas of interest', request.interests.join(', ')],
    ['Team size', request.team_size],
    ['Available time', request.duration_label],
    ['Budget', request.budget ?? 'Not specified'],
    ['Hardware and resources', request.available_resources.join(', ')],
  ]

  return (
    <article className="project-request-card">
      <header>
        <div>
          <span>{request.project_type} · {request.experience_level}</span>
          <h2>{request.domains.join(', ')}</h2>
        </div>
        <div className="project-request-header-actions">
          <time dateTime={request.created_at}>
            {new Date(request.created_at).toLocaleDateString()}
          </time>
          <button
            aria-label={`Delete ${request.domains.join(', ')} project request`}
            className="project-request-delete-button"
            disabled={deletingRequestId !== null}
            onClick={() => onDelete(request)}
            type="button"
          >
            <Trash2 aria-hidden="true" />
            <span>{deletingRequestId === request.id ? 'Deleting…' : 'Delete'}</span>
          </button>
        </div>
      </header>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || 'Not specified'}</dd>
          </div>
        ))}
      </dl>
      <section>
        <h3>Additional requirements</h3>
        <p>{request.additional_requirements || 'None specified.'}</p>
      </section>
    </article>
  )
}

function ProjectRequests() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const [requests, setRequests] = useState<ProjectRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionNotice, setActionNotice] = useState('')
  const [deletingRequestId, setDeletingRequestId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const requestLoad = requestId
      ? projectRequestService.getProjectRequest(requestId).then((item) => [item])
      : projectRequestService.listProjectRequests()

    requestLoad.then((items) => {
      if (active) setRequests(items)
    }).catch((loadError: unknown) => {
      if (active) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Unable to load your project requests.',
        )
      }
    }).finally(() => {
      if (active) setIsLoading(false)
    })

    return () => {
      active = false
    }
  }, [requestId])

  async function deleteRequest(request: ProjectRequest) {
    if (deletingRequestId) return
    const confirmed = window.confirm(
      'Delete this project request? Any generated ideas and saved ideas linked to it will also be deleted. This cannot be undone.',
    )
    if (!confirmed) return

    setDeletingRequestId(request.id)
    setError('')
    setActionNotice('')
    try {
      await projectRequestService.deleteProjectRequest(request.id)
      setRequests((items) => items.filter((item) => item.id !== request.id))
      setActionNotice('Project request deleted.')
      if (requestId === request.id) {
        navigate('/project-requests', { replace: true })
      }
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Unable to delete this project request.',
      )
    } finally {
      setDeletingRequestId(null)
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
          <ClipboardList aria-hidden="true" />
          Your workspace
        </span>
        <h1>{requestId ? 'Project request details' : 'Project requests'}</h1>
        <p>
          {requestId
            ? 'Review the complete brief and resources for this project request.'
            : 'Review the project briefs you have submitted.'}
        </p>
        {actionNotice && <p className="dashboard-action-notice" role="status">{actionNotice}</p>}
        {isLoading ? (
          <p className="dashboard-loading" role="status">Loading project requests…</p>
        ) : error ? (
          <p className="dashboard-error" role="alert">{error}</p>
        ) : requests.length ? (
          <div className="project-request-list">
            {requests.map((request) => (
              <RequestDetail
                deletingRequestId={deletingRequestId}
                key={request.id}
                onDelete={(item) => void deleteRequest(item)}
                request={request}
              />
            ))}
          </div>
        ) : (
          <div className="dashboard-empty-state">
            <span className="dashboard-empty-icon">
              <ClipboardList aria-hidden="true" />
            </span>
            <h2>No project requests yet</h2>
            <p>Submitted project briefs will be available here.</p>
            <Link
              className="discovery-next-button dashboard-create-link"
              to="/create-project"
            >
              Start project discovery
            </Link>
          </div>
        )}
      </section>
    </main>
  )
}

export default ProjectRequests
