export type SimilarityLevel = 'low' | 'medium' | 'high' | 'insufficient_evidence'
export type EvidenceConfidence = 'low' | 'medium' | 'high'

export type OriginalitySource = {
  source_id: string
  title: string
  url: string
  snippet: string
  relevance_score: number
  published_date: string | null
  domain: string
}

export type SimilarProjectMatch = {
  source_id: string
  similarity_level: Exclude<SimilarityLevel, 'insufficient_evidence'>
  similarities: string[]
  differences: string[]
  explanation: string
}

export type DifferentiationOpportunity = {
  title: string
  rationale: string
  suggested_implementation: string
}

export type OriginalityReport = {
  id: string
  user_id: string
  idea_id: string
  similarity_level: SimilarityLevel
  evidence_confidence: EvidenceConfidence
  executive_summary: string
  closest_matches: SimilarProjectMatch[]
  common_patterns: string[]
  differentiation_opportunities: DifferentiationOpportunity[]
  validation_questions: string[]
  sources: OriginalitySource[]
  search_queries: string[]
  limitations: string
  searched_at: string
  created_at: string
  updated_at: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function parseSource(value: unknown): OriginalitySource | null {
  if (!isRecord(value)) return null
  if (
    typeof value.source_id !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.url !== 'string' ||
    typeof value.snippet !== 'string' ||
    typeof value.relevance_score !== 'number' ||
    !Number.isFinite(value.relevance_score) ||
    !(typeof value.published_date === 'string' || value.published_date === null) ||
    typeof value.domain !== 'string'
  ) return null

  try {
    const url = new URL(value.url)
    if (!['http:', 'https:'].includes(url.protocol)) return null
  } catch {
    return null
  }
  return {
    source_id: value.source_id,
    title: value.title,
    url: value.url,
    snippet: value.snippet,
    relevance_score: value.relevance_score,
    published_date: value.published_date,
    domain: value.domain,
  }
}

function parseMatch(value: unknown): SimilarProjectMatch | null {
  if (!isRecord(value)) return null
  if (
    typeof value.source_id !== 'string' ||
    !['low', 'medium', 'high'].includes(String(value.similarity_level)) ||
    !isStringArray(value.similarities) ||
    !isStringArray(value.differences) ||
    typeof value.explanation !== 'string'
  ) return null
  return {
    source_id: value.source_id,
    similarity_level: value.similarity_level as SimilarProjectMatch['similarity_level'],
    similarities: value.similarities,
    differences: value.differences,
    explanation: value.explanation,
  }
}

function parseOpportunity(value: unknown): DifferentiationOpportunity | null {
  if (!isRecord(value)) return null
  if (
    typeof value.title !== 'string' ||
    typeof value.rationale !== 'string' ||
    typeof value.suggested_implementation !== 'string'
  ) return null
  return {
    title: value.title,
    rationale: value.rationale,
    suggested_implementation: value.suggested_implementation,
  }
}

export function parseOriginalityReport(value: unknown): OriginalityReport | null {
  if (!isRecord(value)) return null
  if (
    typeof value.id !== 'string' ||
    typeof value.user_id !== 'string' ||
    typeof value.idea_id !== 'string' ||
    !['low', 'medium', 'high', 'insufficient_evidence'].includes(
      String(value.similarity_level),
    ) ||
    !['low', 'medium', 'high'].includes(String(value.evidence_confidence)) ||
    typeof value.executive_summary !== 'string' ||
    typeof value.limitations !== 'string' ||
    typeof value.searched_at !== 'string' ||
    typeof value.created_at !== 'string' ||
    typeof value.updated_at !== 'string' ||
    !isStringArray(value.common_patterns) ||
    !isStringArray(value.validation_questions) ||
    !isStringArray(value.search_queries) ||
    !Array.isArray(value.sources) ||
    !Array.isArray(value.closest_matches) ||
    !Array.isArray(value.differentiation_opportunities)
  ) return null

  const sources = value.sources.map(parseSource)
  const matches = value.closest_matches.map(parseMatch)
  const opportunities = value.differentiation_opportunities.map(parseOpportunity)
  if (
    sources.some((source) => source === null) ||
    matches.some((match) => match === null) ||
    opportunities.some((opportunity) => opportunity === null)
  ) return null

  return {
    id: value.id,
    user_id: value.user_id,
    idea_id: value.idea_id,
    similarity_level: value.similarity_level as SimilarityLevel,
    evidence_confidence: value.evidence_confidence as EvidenceConfidence,
    executive_summary: value.executive_summary,
    closest_matches: matches as SimilarProjectMatch[],
    common_patterns: value.common_patterns,
    differentiation_opportunities: opportunities as DifferentiationOpportunity[],
    validation_questions: value.validation_questions,
    sources: sources as OriginalitySource[],
    search_queries: value.search_queries,
    limitations: value.limitations,
    searched_at: value.searched_at,
    created_at: value.created_at,
    updated_at: value.updated_at,
  }
}
