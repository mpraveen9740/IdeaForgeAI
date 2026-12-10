import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, RefreshCw, Sparkles } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Brand from '../components/Brand'
import CommonPatterns from '../components/originality/CommonPatterns'
import DifferentiationOpportunities from '../components/originality/DifferentiationOpportunities'
import ImprovementLoading from '../components/improvement/ImprovementLoading'
import OriginalityLoading from '../components/originality/OriginalityLoading'
import OriginalityOverview from '../components/originality/OriginalityOverview'
import ResearchSources from '../components/originality/ResearchSources'
import SimilarProjectCard from '../components/originality/SimilarProjectCard'
import { ideaService } from '../services/ideaService'
import { improvedProjectService } from '../services/improvedProjectService'
import { originalityService } from '../services/originalityService'
import type { GeneratedIdea } from '../services/ideaService'
import type { OriginalityReport } from '../types/originality'

function OriginalityReportPage() {
  const { ideaId } = useParams()
  const navigate = useNavigate()
  const [idea, setIdea] = useState<GeneratedIdea | null>(null)
  const [report, setReport] = useState<OriginalityReport | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isImproving, setIsImproving] = useState(false)
  const [error, setError] = useState('')
  const [improvementError, setImprovementError] = useState('')
  const [generationKey, setGenerationKey] = useState<string | null>(null)
  const improvementInFlight = useRef(false)

  const runAnalysis = useCallback(async (refresh: boolean) => {
    if (!ideaId) {
      setError('The project idea could not be identified.')
      return
    }
    setError('')
    if (refresh) setIsRefreshing(true)
    else setIsLoading(true)
    try {
      const completedReport = await originalityService.analyzeIdea(ideaId, refresh)
      setReport(completedReport)
    } catch (analysisError) {
      setError(
        analysisError instanceof Error
          ? analysisError.message
          : 'Unable to analyze project originality.',
      )
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [ideaId])

  async function improveProject() {
    if (!ideaId || improvementInFlight.current) return
    improvementInFlight.current = true
    const requestKey = generationKey ?? crypto.randomUUID()
    setGenerationKey(requestKey)
    setImprovementError('')
    setIsImproving(true)
    try {
      const project = await improvedProjectService.generate(ideaId, requestKey)
      setGenerationKey(null)
      navigate(`/ideas/${ideaId}/improvements/${project.id}`)
    } catch (improveError) {
      setImprovementError(
        improveError instanceof Error
          ? improveError.message
          : 'Unable to improve this project. Please retry.',
      )
    } finally {
      improvementInFlight.current = false
      setIsImproving(false)
    }
  }

  useEffect(() => {
    let active = true
    async function loadReport() {
      if (!ideaId) {
        setError('The project idea could not be identified.')
        setIsLoading(false)
        return
      }
      try {
        const [loadedIdea, cachedReport] = await Promise.all([
          ideaService.getIdea(ideaId),
          originalityService.getReportForIdea(ideaId),
        ])
        if (!active) return
        setIdea(loadedIdea)
        if (cachedReport) {
          setReport(cachedReport)
          setIsLoading(false)
          return
        }
        setIsLoading(true)
        try {
          const completedReport = await originalityService.analyzeIdea(ideaId)
          if (active) setReport(completedReport)
        } catch (analysisError) {
          if (active) {
            setError(
              analysisError instanceof Error
                ? analysisError.message
                : 'Unable to analyze project originality.',
            )
          }
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load this report.')
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }
    void loadReport()
    return () => {
      active = false
    }
  }, [ideaId])

  const sourceById = new Map(report?.sources.map((source) => [source.source_id, source]) ?? [])

  return (
    <main className="dashboard-page originality-page">
      <header className="discovery-header">
        <div className="discovery-header-inner">
          <Brand />
          <Link className="discovery-exit-link" to={ideaId ? `/ideas/${ideaId}` : '/dashboard'}>
            <ArrowLeft aria-hidden="true" />
            Back to idea details
          </Link>
        </div>
      </header>
      <section className="dashboard-content originality-content">
        <div className="originality-page-heading">
          <span className="discovery-eyebrow">Project research</span>
          <h1>Project originality analysis</h1>
          {idea && <p>{idea.title}</p>}
        </div>
        {error && <p className="dashboard-error originality-error" role="alert">{error}</p>}
        {isLoading ? (
          <OriginalityLoading />
        ) : report ? (
          <>
            <div className="originality-report-toolbar">
              <p>
                Researched <time dateTime={report.searched_at}>
                  {new Date(report.searched_at).toLocaleString()}
                </time>
              </p>
              <div className="originality-toolbar-actions">
                <button
                  className="originality-refresh-button"
                  disabled={isRefreshing || isImproving}
                  onClick={() => void runAnalysis(true)}
                  type="button"
                >
                  <RefreshCw aria-hidden="true" className={isRefreshing ? 'is-spinning' : undefined} />
                  {isRefreshing ? 'Refreshing…' : 'Refresh analysis'}
                </button>
                <button
                  className="improve-project-button"
                  disabled={isImproving || isRefreshing}
                  onClick={() => void improveProject()}
                  type="button"
                >
                  <Sparkles aria-hidden="true" />
                  {isImproving ? 'Improving project…' : 'Improve My Project'}
                </button>
              </div>
            </div>
            {improvementError && (
              <p className="dashboard-error originality-error" role="alert">
                {improvementError}
              </p>
            )}
            {isImproving ? <ImprovementLoading /> : isRefreshing ? <OriginalityLoading /> : (
              <>
                <OriginalityOverview report={report} />
                <section className="originality-section" aria-labelledby="originality-matches-heading">
                  <div className="originality-section-title">
                    <h2 id="originality-matches-heading">Closest matching projects</h2>
                  </div>
                  {report.closest_matches.length ? (
                    <div className="originality-match-list">
                      {report.closest_matches.map((match) => {
                        const source = sourceById.get(match.source_id)
                        return source
                          ? <SimilarProjectCard key={match.source_id} match={match} source={source} />
                          : null
                      })}
                    </div>
                  ) : (
                    <p className="originality-empty-copy">
                      No comparable projects could be confidently identified from the available evidence.
                    </p>
                  )}
                </section>
                <CommonPatterns patterns={report.common_patterns} />
                <DifferentiationOpportunities
                  opportunities={report.differentiation_opportunities}
                />
                <section className="originality-section" aria-labelledby="originality-questions-heading">
                  <div className="originality-section-title">
                    <h2 id="originality-questions-heading">Questions to validate next</h2>
                  </div>
                  {report.validation_questions.length ? (
                    <ul className="originality-question-list">
                      {report.validation_questions.map((question, index) => (
                        <li key={`${index}-${question}`}>{question}</li>
                      ))}
                    </ul>
                  ) : <p className="originality-empty-copy">No validation questions were generated.</p>}
                </section>
                <ResearchSources sources={report.sources} />
                <section className="originality-limitations">
                  <div>
                    <h2>Research limitations</h2>
                    <p>{report.limitations}</p>
                  </div>
                  <p className="originality-disclaimer">
                    This analysis is based on publicly discoverable sources and does not guarantee that an idea is completely original, patentable or legally distinct.
                  </p>
                </section>
              </>
            )}
          </>
        ) : !isLoading && !error ? (
          <p className="originality-empty-copy">No originality report is available yet.</p>
        ) : null}
      </section>
    </main>
  )
}

export default OriginalityReportPage
