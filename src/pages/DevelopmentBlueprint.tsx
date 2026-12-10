import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Download, RefreshCw, ShieldCheck, Wrench } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Brand from '../components/Brand'
import ApiDesigner from '../components/blueprint/ApiDesigner'
import ArchitectureViewer from '../components/blueprint/ArchitectureViewer'
import BlueprintLoading from '../components/blueprint/BlueprintLoading'
import BlueprintOverview from '../components/blueprint/BlueprintOverview'
import DatabaseDesigner from '../components/blueprint/DatabaseDesigner'
import DeploymentChecklist from '../components/blueprint/DeploymentChecklist'
import DevelopmentTimeline from '../components/blueprint/DevelopmentTimeline'
import GettingStarted from '../components/blueprint/GettingStarted'
import ImplementationOrder from '../components/blueprint/ImplementationOrder'
import ModuleBreakdown from '../components/blueprint/ModuleBreakdown'
import RiskAnalysis from '../components/blueprint/RiskAnalysis'
import TeamAllocation from '../components/blueprint/TeamAllocation'
import TechnologyStack from '../components/blueprint/TechnologyStack'
import TestingStrategy from '../components/blueprint/TestingStrategy'
import { developmentBlueprintService } from '../services/developmentBlueprintService'
import { ideaService } from '../services/ideaService'
import { improvedProjectService } from '../services/improvedProjectService'
import { projectRequestService } from '../services/projectRequestService'
import type { GeneratedIdea } from '../services/ideaService'
import type { ImprovedProject } from '../types/improvement'
import type { DevelopmentBlueprintRecord } from '../types/developmentBlueprint'

function markdownForBlueprint(record: DevelopmentBlueprintRecord): string {
  const blueprint = record.blueprint
  const overview = blueprint.project_overview
  const bullets = (items: string[]) => items.map((item) => `- ${item}`).join('\n')
  const table = (headers: string[], rows: string[][]) =>
    [headers, ...rows].map((row) => `| ${row.join(' | ')} |`).join('\n')
  const sectionsMarkdown = [
    `# ${overview.project_title} — Development Blueprint v${record.version}`,
    `\n**Status:** ${record.status}  \n**Generated:** ${new Date(record.created_at).toLocaleDateString()}`,
    `\n## Project overview\n\n${overview.project_description}\n\n**Problem:** ${overview.problem}\n\n**Proposed solution:** ${overview.proposed_solution}\n\n**Target audience:** ${overview.target_audience}\n\n${bullets(overview.main_objectives)}`,
    `\n## System architecture\n\n${blueprint.system_architecture.description}\n\n${blueprint.system_architecture.components.map((component) => `### ${component.name}\n\n- Category: ${component.category}\n- Responsibility: ${component.responsibility}\n- Technologies: ${component.technologies.join(', ') || 'None specified'}`).join('\n\n')}\n\n### Connections\n\n${blueprint.system_architecture.connections.map((connection) => `- ${connection.from} → ${connection.to}: ${connection.label}`).join('\n')}\n\n### Data flow\n\n${blueprint.system_architecture.data_flow.map((step, index) => `${index + 1}. ${step}`).join('\n')}\n\n\`\`\`mermaid\n${blueprint.system_architecture.mermaid_diagram}\n\`\`\``,
    `\n## Recommended technology stack\n\n${table(['Technology', 'Purpose', 'Reason', 'Priority'], blueprint.technology_stack.map((item) => [item.technology, item.purpose, item.reason, item.priority]))}`,
    `\n## Database design\n\n${blueprint.database_design.tables.map((databaseTable) => `### ${databaseTable.name}\n\n${databaseTable.purpose}\n\n${table(['Column', 'Type', 'Key / constraints', 'References'], databaseTable.columns.map((column) => [column.name, column.data_type, [column.primary_key ? 'PK' : '', column.foreign_key ? 'FK' : '', ...column.constraints].filter(Boolean).join(', ') || '—', column.references ?? '—']))}`).join('\n\n')}\n\n${blueprint.database_design.relationships.map((relation) => `- ${relation.from_table} → ${relation.to_table} (${relation.relationship}): ${relation.description}`).join('\n')}`,
    `\n## API design\n\n${blueprint.api_design.map((endpoint) => `### ${endpoint.method} ${endpoint.endpoint}\n\n${endpoint.purpose}\n\n- Authentication: ${endpoint.authentication}\n- Request: ${endpoint.request_body}\n- Response: ${endpoint.response_format}\n- Parameters: ${endpoint.request_parameters.join(', ') || 'None'}\n- Errors: ${endpoint.error_responses.map((item) => `${item.status}: ${item.meaning}`).join('; ') || 'None specified'}`).join('\n\n') || 'No dedicated API endpoints are required.'}`,
    `\n## Project modules\n\n${blueprint.project_modules.map((module) => `### ${module.name} (${module.priority} priority)\n\n${module.responsibility}\n\nFeatures:\n${bullets(module.features)}\n\nTechnologies: ${module.technologies.join(', ') || 'None specified'}\n\nDependencies: ${module.dependencies.join(', ') || 'None'}`).join('\n\n')}`,
    `\n## Team allocation\n\n${blueprint.team_allocation.map((role) => `### ${role.role} — ${role.estimated_hours} person-hours\n\n${role.responsibility}\n\n- Modules: ${role.assigned_modules.join(', ')}\n- Required skills: ${role.required_skills.join(', ') || 'To be agreed'}\n- Deliverables:\n${bullets(role.deliverables)}`).join('\n\n')}`,
    `\n## Development timeline\n\n**Total:** ${blueprint.development_timeline.reduce((sum, phase) => sum + phase.estimated_hours, 0)} hours\n\n${blueprint.development_timeline.map((phase, index) => `### ${index + 1}. ${phase.phase} — ${phase.estimated_hours} hours\n\n**Milestone:** ${phase.milestone}\n\nTasks:\n${bullets(phase.tasks)}\n\nDeliverables:\n${bullets(phase.expected_deliverables)}\n\nDependencies: ${phase.depends_on.join(', ') || 'None'}`).join('\n\n')}`,
    `\n## Testing strategy\n\n${blueprint.testing_strategy.map((test) => `- **${test.category}:** ${test.test} Expected: ${test.expected_result}`).join('\n')}`,
    `\n## Risks and mitigations\n\n${blueprint.risks_and_mitigations.map((risk) => `### ${risk.risk}\n\n- Likelihood: ${risk.likelihood}\n- Impact: ${risk.impact}\n- Mitigation: ${risk.mitigation}\n- Alternative: ${risk.alternative_approach}`).join('\n\n')}`,
    `\n## Deployment checklist\n\n${blueprint.deployment_checklist.map((phase) => `### ${phase.phase}\n\n${phase.items.map((item) => `- [ ] ${item}`).join('\n')}`).join('\n\n')}`,
    `\n## Implementation order\n\n${blueprint.implementation_order.map((step) => `${step.step}. **${step.title}:** ${step.action}${step.depends_on_steps.length ? ` (depends on: ${step.depends_on_steps.join(', ')})` : ''}`).join('\n')}`,
  ]
  return `${sectionsMarkdown.join('\n')}\n`
}

function downloadBlueprint(record: DevelopmentBlueprintRecord) {
  const markdown = markdownForBlueprint(record)
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `development-blueprint-v${record.version}.md`
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

function DevelopmentBlueprintPage() {
  const { ideaId, projectId, blueprintId } = useParams()
  const navigate = useNavigate()
  const [idea, setIdea] = useState<GeneratedIdea | null>(null)
  const [project, setProject] = useState<ImprovedProject | null>(null)
  const [blueprint, setBlueprint] = useState<DevelopmentBlueprintRecord | null>(null)
  const [versions, setVersions] = useState<DevelopmentBlueprintRecord[]>([])
  const [availableHours, setAvailableHours] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isFinalizing, setIsFinalizing] = useState(false)
  const [error, setError] = useState('')
  const [pendingGenerationKey, setPendingGenerationKey] = useState<string | null>(null)
  const generationInFlight = useRef(false)

  useEffect(() => {
    let active = true
    async function loadBlueprint() {
      if (!ideaId || !projectId) {
        setError('The improved project could not be identified.')
        setIsLoading(false)
        return
      }
      setIsLoading(true)
      setError('')
      setBlueprint(null)
      try {
        const [loadedIdea, loadedProject, loadedVersions] = await Promise.all([
          ideaService.getIdea(ideaId),
          improvedProjectService.getVersion(ideaId, projectId),
          developmentBlueprintService.listVersions(projectId),
        ])
        const requirements = await projectRequestService.getProjectRequest(loadedIdea.request_id)
        if (!active) return
        setIdea(loadedIdea)
        setProject(loadedProject)
        setVersions(loadedVersions)
        setAvailableHours(requirements.duration_hours)
        if (blueprintId) {
          setBlueprint(await developmentBlueprintService.getVersion(projectId, blueprintId))
        } else if (loadedVersions.length > 0) {
          setBlueprint(loadedVersions[0])
          navigate(
            `/ideas/${ideaId}/improvements/${projectId}/blueprint/${loadedVersions[0].id}`,
            { replace: true },
          )
        } else {
          const generationKey = crypto.randomUUID()
          setPendingGenerationKey(generationKey)
          setIsGenerating(true)
          generationInFlight.current = true
          const generated = await developmentBlueprintService.generate(projectId, generationKey)
          if (!active) return
          setBlueprint(generated)
          setVersions([generated])
          setPendingGenerationKey(null)
          navigate(`/ideas/${ideaId}/improvements/${projectId}/blueprint/${generated.id}`, { replace: true })
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load or generate this development blueprint.',
          )
        }
      } finally {
        generationInFlight.current = false
        if (active) {
          setIsLoading(false)
          setIsGenerating(false)
        }
      }
    }
    void loadBlueprint()
    return () => {
      active = false
    }
  }, [ideaId, projectId, blueprintId, navigate])

  async function generateVersion(retry = false) {
    if (!project || !ideaId || !projectId || generationInFlight.current) return
    const generationKey = retry && pendingGenerationKey
      ? pendingGenerationKey
      : crypto.randomUUID()
    generationInFlight.current = true
    setPendingGenerationKey(generationKey)
    setIsGenerating(true)
    setError('')
    try {
      const generated = await developmentBlueprintService.generate(project.id, generationKey)
      setBlueprint(generated)
      setVersions((current) => [
        generated,
        ...current.filter((version) => version.id !== generated.id),
      ])
      setPendingGenerationKey(null)
      navigate(`/ideas/${ideaId}/improvements/${projectId}/blueprint/${generated.id}`)
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : 'Unable to generate a development blueprint.',
      )
    } finally {
      generationInFlight.current = false
      setIsGenerating(false)
    }
  }

  async function finalizeBlueprint() {
    if (!blueprint || blueprint.status === 'finalized' || isFinalizing) return
    setIsFinalizing(true)
    setError('')
    try {
      const finalized = await developmentBlueprintService.finalize(blueprint.id)
      setBlueprint(finalized)
      setVersions((current) => current.map((version) =>
        version.improved_project_id === finalized.improved_project_id
          ? { ...version, status: version.id === finalized.id ? 'finalized' : 'draft' }
          : version,
      ))
    } catch (finalizeError) {
      setError(
        finalizeError instanceof Error
          ? finalizeError.message
          : 'Unable to finalize this development blueprint.',
      )
    } finally {
      setIsFinalizing(false)
    }
  }

  return (
    <main className="dashboard-page blueprint-page">
      <header className="discovery-header">
        <div className="discovery-header-inner">
          <Brand />
          <Link className="discovery-exit-link" to={ideaId && projectId ? `/ideas/${ideaId}/improvements/${projectId}` : '/dashboard'}>
            <ArrowLeft aria-hidden="true" /> Back to improved project
          </Link>
        </div>
      </header>
      <section className="dashboard-content blueprint-content">
        {isLoading ? (
          isGenerating ? <BlueprintLoading /> : <p className="dashboard-loading" role="status">Loading development blueprint…</p>
        ) : isGenerating && !blueprint ? (
          <BlueprintLoading />
        ) : error && !blueprint ? (
          <div className="blueprint-error-state">
            <p className="dashboard-error" role="alert">{error}</p>
            {pendingGenerationKey && project && (
              <button className="blueprint-action blueprint-action-primary" onClick={() => void generateVersion(true)} type="button">
                <RefreshCw aria-hidden="true" /> Retry generation
              </button>
            )}
          </div>
        ) : blueprint && idea && project ? (
          <>
            <div className="blueprint-page-heading">
              <div>
                <span className="discovery-eyebrow">Project development assistant</span>
                <h1>Simple project plan</h1>
                <p>For <Link to={`/ideas/${idea.id}`}>{idea.title}</Link> · improved proposal: <Link to={`/ideas/${idea.id}/improvements/${project.id}`}>{project.improved_title}</Link></p>
                <small className="blueprint-heading-hint">Start with the overview and build steps. Technical details are optional.</small>
              </div>
              <div className="blueprint-page-actions">
                <button className="blueprint-action" onClick={() => downloadBlueprint(blueprint)} type="button">
                  <Download aria-hidden="true" /> Download plan
                </button>
                <button className="blueprint-action" disabled={isGenerating} onClick={() => void generateVersion()} type="button">
                  <RefreshCw aria-hidden="true" /> {isGenerating ? 'Making it simpler…' : 'Create simpler version'}
                </button>
                <button
                  className="blueprint-action blueprint-action-primary"
                  disabled={blueprint.status === 'finalized' || isFinalizing}
                  onClick={() => void finalizeBlueprint()}
                  type="button"
                >
                  <ShieldCheck aria-hidden="true" />
                  {blueprint.status === 'finalized' ? 'Plan selected' : isFinalizing ? 'Saving…' : 'Use this plan'}
                </button>
              </div>
            </div>
            {error && <p className="dashboard-error blueprint-inline-error" role="alert">{error}</p>}
            <div className="blueprint-version-bar">
              <div>
                <span className="blueprint-version-badge">Blueprint v{blueprint.version}</span>
                <span className={`blueprint-status-badge is-${blueprint.status}`}>{blueprint.status}</span>
              </div>
              {versions.length > 1 && (
                <nav aria-label="Development blueprint versions" className="blueprint-version-history">
                  <strong>Version history</strong>
                  {versions.map((version) => (
                    <Link
                      aria-current={version.id === blueprint.id ? 'page' : undefined}
                      className={version.id === blueprint.id ? 'is-current' : undefined}
                      key={version.id}
                      to={`/ideas/${idea.id}/improvements/${project.id}/blueprint/${version.id}`}
                    >
                      v{version.version} · {version.status}
                    </Link>
                  ))}
                </nav>
              )}
            </div>
            {isGenerating ? (
              <BlueprintLoading />
            ) : (
              <div className="blueprint-sections">
                {error && (
                  <div className="blueprint-retry-note" role="status">
                    <span>Generation did not complete. Your current version is safe; retry the same request or generate a new version.</span>
                    {pendingGenerationKey && (
                      <button className="blueprint-action" onClick={() => void generateVersion(true)} type="button">
                        <RefreshCw aria-hidden="true" /> Retry generation
                      </button>
                    )}
                  </div>
                )}
                <BlueprintOverview overview={blueprint.blueprint.project_overview} />
                <ArchitectureViewer architecture={blueprint.blueprint.system_architecture} />
                <GettingStarted steps={blueprint.blueprint.implementation_order} />
                <details className="blueprint-accordion">
                  <summary>
                    <span>More project details (optional)</span>
                    <small>Tools, parts, and the time plan</small>
                  </summary>
                  <div className="blueprint-accordion-content">
                    <TechnologyStack technologies={blueprint.blueprint.technology_stack} />
                    <ModuleBreakdown modules={blueprint.blueprint.project_modules} />
                    <DevelopmentTimeline phases={blueprint.blueprint.development_timeline} availableHours={availableHours} />
                  </div>
                </details>
                <details className="blueprint-accordion">
                  <summary>
                    <span>Technical details (optional)</span>
                    <small>How information is stored, app connections, and testing</small>
                  </summary>
                  <div className="blueprint-accordion-content">
                    <DatabaseDesigner design={blueprint.blueprint.database_design} />
                    <ApiDesigner endpoints={blueprint.blueprint.api_design} />
                    <TeamAllocation roles={blueprint.blueprint.team_allocation} />
                    <TestingStrategy tests={blueprint.blueprint.testing_strategy} />
                  </div>
                </details>
                <details className="blueprint-accordion">
                  <summary>
                    <span>Before you launch</span>
                    <small>Things to watch for and a release checklist</small>
                  </summary>
                  <div className="blueprint-accordion-content">
                    <RiskAnalysis risks={blueprint.blueprint.risks_and_mitigations} />
                    <DeploymentChecklist phases={blueprint.blueprint.deployment_checklist} />
                    <ImplementationOrder steps={blueprint.blueprint.implementation_order} />
                  </div>
                </details>
                <aside className="blueprint-note">
                  <Wrench aria-hidden="true" />
                  <p>This is a starting point, not a fixed specification. Build the first step, test it, then adjust the rest.</p>
                </aside>
              </div>
            )}
          </>
        ) : null}
      </section>
    </main>
  )
}

export default DevelopmentBlueprintPage
