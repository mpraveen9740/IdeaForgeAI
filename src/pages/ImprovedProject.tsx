import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, BookmarkCheck, BookmarkPlus, RefreshCw, Route, Sparkles, Wrench } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Brand from '../components/Brand'
import DevelopmentRoadmap from '../components/improvement/DevelopmentRoadmap'
import DifferentiatorsList from '../components/improvement/DifferentiatorsList'
import ImprovedFeatures from '../components/improvement/ImprovedFeatures'
import ImprovementLoading from '../components/improvement/ImprovementLoading'
import ImprovementOverview from '../components/improvement/ImprovementOverview'
import MVPPlanner from '../components/improvement/MVPPlanner'
import OriginalVsImproved from '../components/improvement/OriginalVsImproved'
import TechnicalChallenges from '../components/improvement/TechnicalChallenges'
import { ideaService } from '../services/ideaService'
import {
  improvedProjectService,
  type ImprovementMode,
} from '../services/improvedProjectService'
import { projectRequestService } from '../services/projectRequestService'
import type { GeneratedIdea } from '../services/ideaService'
import type { ImprovedProject } from '../types/improvement'
import { parseProjectIdeaDetails } from '../types/idea'

type PendingGeneration = {
  mode: ImprovementMode
  baseVersionId?: string
  generationKey: string
}

function ImprovedProjectPage() {
  const { ideaId, projectId } = useParams()
  const navigate = useNavigate()
  const [idea, setIdea] = useState<GeneratedIdea | null>(null)
  const [project, setProject] = useState<ImprovedProject | null>(null)
  const [versions, setVersions] = useState<ImprovedProject[]>([])
  const [availableHours, setAvailableHours] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [generatingMode, setGeneratingMode] = useState<ImprovementMode | null>(null)
  const [pendingGeneration, setPendingGeneration] = useState<PendingGeneration | null>(null)
  const [error, setError] = useState('')
  const generationInFlight = useRef(false)

  useEffect(() => {
    let active = true
    async function loadProject() {
      if (!ideaId || !projectId) {
        setError('The improved project version could not be identified.')
        setIsLoading(false)
        return
      }
      setIsLoading(true)
      setError('')
      try {
        const [loadedIdea, loadedProject, loadedVersions] = await Promise.all([
          ideaService.getIdea(ideaId),
          improvedProjectService.getVersion(ideaId, projectId),
          improvedProjectService.listVersions(ideaId),
        ])
        const requirements = await projectRequestService.getProjectRequest(loadedIdea.request_id)
        if (!active) return
        setIdea(loadedIdea)
        setProject(loadedProject)
        setVersions(loadedVersions)
        setAvailableHours(requirements.duration_hours)
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load this improved project.',
          )
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }
    void loadProject()
    return () => {
      active = false
    }
  }, [ideaId, projectId])

  async function generateVersion(mode: ImprovementMode, baseVersionId?: string) {
    if (!ideaId || generationInFlight.current) return
    generationInFlight.current = true
    const samePendingRequest =
      pendingGeneration?.mode === mode &&
      pendingGeneration.baseVersionId === baseVersionId
    const request = samePendingRequest
      ? pendingGeneration
      : {
        mode,
        ...(baseVersionId ? { baseVersionId } : {}),
        generationKey: crypto.randomUUID(),
      }
    setPendingGeneration(request)
    setGeneratingMode(mode)
    setError('')
    try {
      const nextProject = await improvedProjectService.generate(
        ideaId,
        request.generationKey,
        mode,
        baseVersionId,
      )
      setPendingGeneration(null)
      navigate(`/ideas/${ideaId}/improvements/${nextProject.id}`)
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : 'Unable to generate a new project version.',
      )
    } finally {
      generationInFlight.current = false
      setGeneratingMode(null)
    }
  }

  async function saveVersion() {
    if (!project || project.is_saved || isSaving) return
    setIsSaving(true)
    setError('')
    try {
      const savedProject = await improvedProjectService.saveVersion(project.id)
      setProject(savedProject)
      setVersions((current) =>
        current.map((version) => version.id === savedProject.id ? savedProject : version),
      )
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save this version.')
    } finally {
      setIsSaving(false)
    }
  }

  const originalDetails = idea ? parseProjectIdeaDetails(idea.details) : null
  const originalSummary = idea
    ? {
      title: idea.title,
      problem: originalDetails?.problem_statement ?? idea.description,
      solution: originalDetails?.proposed_solution ?? idea.description,
      audience: originalDetails?.target_audience ?? 'Not specified',
    }
    : null

  return (
    <main className="dashboard-page improvement-page">
      <header className="discovery-header">
        <div className="discovery-header-inner">
          <Brand />
          <Link
            className="discovery-exit-link"
            to={ideaId ? `/ideas/${ideaId}/originality` : '/dashboard'}
          >
            <ArrowLeft aria-hidden="true" />
            Back to originality report
          </Link>
        </div>
      </header>
      <section className="dashboard-content improvement-content">
        {isLoading ? (
          <p className="dashboard-loading" role="status">Loading improved project…</p>
        ) : error && !project ? (
          <div className="improvement-error-state">
            <p className="dashboard-error" role="alert">{error}</p>
            {ideaId && <Link className="recommendation-inline-link" to={`/ideas/${ideaId}`}>View original project</Link>}
          </div>
        ) : project && idea && originalSummary ? (
          <>
            <div className="improvement-page-heading">
              <span className="discovery-eyebrow">Improved project proposal</span>
              <p>Original idea: <Link to={`/ideas/${idea.id}`}>{idea.title}</Link></p>
            </div>
            {error && <p className="dashboard-error improvement-inline-error" role="alert">{error}</p>}
            <div className="improvement-actions">
              <button
                className="improvement-primary-action"
                disabled={project.is_saved || isSaving || generatingMode !== null}
                onClick={() => void saveVersion()}
                type="button"
              >
                {project.is_saved
                  ? <BookmarkCheck aria-hidden="true" />
                  : <BookmarkPlus aria-hidden="true" />}
                {project.is_saved ? 'Saved Improved Version' : isSaving ? 'Saving…' : 'Save Improved Version'}
              </button>
              <button
                className="improvement-secondary-action"
                disabled={generatingMode !== null || isSaving}
                onClick={() => void generateVersion('improve')}
                type="button"
              >
                <RefreshCw aria-hidden="true" />
                {generatingMode === 'improve' ? 'Regenerating…' : 'Regenerate Proposal'}
              </button>
              <button
                className="improvement-secondary-action"
                disabled={generatingMode !== null || isSaving}
                onClick={() => void generateVersion('roadmap', project.id)}
                type="button"
              >
                <Route aria-hidden="true" />
                {generatingMode === 'roadmap' ? 'Generating roadmap…' : 'Generate Development Roadmap'}
              </button>
              <Link className="improvement-original-link" to={`/ideas/${idea.id}`}>
                <ArrowLeft aria-hidden="true" />
                View Original Project
              </Link>
              <Link
                className="improvement-primary-action"
                to={`/ideas/${idea.id}/improvements/${project.id}/blueprint`}
              >
                <Wrench aria-hidden="true" />
                Start Building
              </Link>
            </div>
            {versions.length > 1 && (
              <nav className="improvement-version-history" aria-label="Improved project versions">
                <strong>Version history</strong>
                <div>
                  {versions.map((version) => (
                    <Link
                      aria-current={version.id === project.id ? 'page' : undefined}
                      className={version.id === project.id ? 'is-current' : undefined}
                      key={version.id}
                      to={`/ideas/${idea.id}/improvements/${version.id}`}
                    >
                      v{version.version}{version.is_saved ? ' · saved' : ''}
                    </Link>
                  ))}
                </div>
              </nav>
            )}
            {generatingMode ? (
              <ImprovementLoading />
            ) : (
              <>
                <ImprovementOverview project={project} />
                <OriginalVsImproved original={originalSummary} improved={project} />
                <section className="improvement-section" aria-labelledby="refined-problem-heading">
                  <div className="improvement-section-heading">
                    <Sparkles aria-hidden="true" />
                    <h2 id="refined-problem-heading">Refined problem and solution</h2>
                  </div>
                  <div className="improvement-problem-solution">
                    <article><h3>Problem statement</h3><p>{project.problem_statement}</p></article>
                    <article><h3>Proposed solution</h3><p>{project.proposed_solution}</p></article>
                    <article><h3>Target audience</h3><p>{project.target_audience}</p></article>
                  </div>
                </section>
                <ImprovedFeatures features={project.key_features} />
                <DifferentiatorsList project={project} />
                <MVPPlanner features={project.mvp_features} availableHours={availableHours} />
                <DevelopmentRoadmap phases={project.roadmap} />
                <TechnicalChallenges challenges={project.technical_challenges} />
              </>
            )}
            {error && pendingGeneration && !generatingMode && (
              <div className="improvement-retry">
                <p>Generation did not complete. Retry the same request safely.</p>
                <button
                  className="improvement-secondary-action"
                  onClick={() => void generateVersion(pendingGeneration.mode, pendingGeneration.baseVersionId)}
                  type="button"
                >
                  <RefreshCw aria-hidden="true" /> Retry generation
                </button>
              </div>
            )}
          </>
        ) : null}
      </section>
    </main>
  )
}

export default ImprovedProjectPage
