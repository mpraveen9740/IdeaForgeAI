import type { OriginalitySource } from './originality'

export type FeaturePriority = 'high' | 'medium' | 'low'

export type ImprovedFeature = {
  name: string
  description: string
  priority: FeaturePriority
}

export type ProjectDifferentiator = {
  feature: string
  explanation: string
  supporting_source_ids: string[]
  implementation_approach: string
}

export type MVPFeature = {
  name: string
  description: string
  estimated_hours: number
}

export type DevelopmentPhase = {
  phase: string
  tasks: string[]
  estimated_hours: number
}

export type TechnicalChallenge = {
  challenge: string
  impact: string
  mitigation: string
}

export type ImprovedProject = {
  id: string
  user_id: string
  idea_id: string
  originality_report_id: string
  generation_key: string
  version: number
  is_saved: boolean
  improved_title: string
  improved_description: string
  problem_statement: string
  proposed_solution: string
  target_audience: string
  domain: string
  project_type: 'Software' | 'Hardware' | 'Hybrid'
  key_features: ImprovedFeature[]
  differentiators: ProjectDifferentiator[]
  innovation_strategy: string
  technologies: string[]
  required_skills: string[]
  mvp_features: MVPFeature[]
  roadmap: DevelopmentPhase[]
  technical_challenges: TechnicalChallenge[]
  evidence_references: OriginalitySource[]
  improvement_summary: string
  created_at: string
  updated_at: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function finiteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function parseSource(value: unknown): OriginalitySource | null {
  if (!isRecord(value)) return null
  if (
    typeof value.source_id !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.url !== 'string' ||
    typeof value.snippet !== 'string' ||
    typeof value.domain !== 'string' ||
    typeof value.relevance_score !== 'number' ||
    !(typeof value.published_date === 'string' || value.published_date === null)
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
    domain: value.domain,
    relevance_score: value.relevance_score,
    published_date: value.published_date,
  }
}

function parseImprovedFeature(value: unknown): ImprovedFeature | null {
  if (!isRecord(value)) return null
  if (
    typeof value.name !== 'string' ||
    typeof value.description !== 'string' ||
    !['high', 'medium', 'low'].includes(String(value.priority))
  ) return null
  return {
    name: value.name,
    description: value.description,
    priority: value.priority as FeaturePriority,
  }
}

function parseDifferentiator(value: unknown): ProjectDifferentiator | null {
  if (!isRecord(value)) return null
  if (
    typeof value.feature !== 'string' ||
    typeof value.explanation !== 'string' ||
    !stringArray(value.supporting_source_ids) ||
    typeof value.implementation_approach !== 'string'
  ) return null
  return {
    feature: value.feature,
    explanation: value.explanation,
    supporting_source_ids: value.supporting_source_ids,
    implementation_approach: value.implementation_approach,
  }
}

function parseMvpFeature(value: unknown): MVPFeature | null {
  if (!isRecord(value)) return null
  if (
    typeof value.name !== 'string' ||
    typeof value.description !== 'string' ||
    !Number.isInteger(value.estimated_hours) ||
    !finiteNumber(value.estimated_hours)
  ) return null
  return {
    name: value.name,
    description: value.description,
    estimated_hours: value.estimated_hours,
  }
}

function parseDevelopmentPhase(value: unknown): DevelopmentPhase | null {
  if (!isRecord(value)) return null
  if (
    typeof value.phase !== 'string' ||
    !stringArray(value.tasks) ||
    !Number.isInteger(value.estimated_hours) ||
    !finiteNumber(value.estimated_hours)
  ) return null
  return {
    phase: value.phase,
    tasks: value.tasks,
    estimated_hours: value.estimated_hours,
  }
}

function parseTechnicalChallenge(value: unknown): TechnicalChallenge | null {
  if (!isRecord(value)) return null
  if (
    typeof value.challenge !== 'string' ||
    typeof value.impact !== 'string' ||
    typeof value.mitigation !== 'string'
  ) return null
  return {
    challenge: value.challenge,
    impact: value.impact,
    mitigation: value.mitigation,
  }
}

export function parseImprovedProject(value: unknown): ImprovedProject | null {
  if (!isRecord(value)) return null
  const stringFields = [
    'id',
    'user_id',
    'idea_id',
    'originality_report_id',
    'generation_key',
    'improved_title',
    'improved_description',
    'problem_statement',
    'proposed_solution',
    'target_audience',
    'domain',
    'innovation_strategy',
    'improvement_summary',
    'created_at',
    'updated_at',
  ] as const
  if (
    stringFields.some((field) => typeof value[field] !== 'string') ||
    !Number.isInteger(value.version) ||
    !finiteNumber(value.version) ||
    typeof value.is_saved !== 'boolean' ||
    !['Software', 'Hardware', 'Hybrid'].includes(String(value.project_type)) ||
    !stringArray(value.technologies) ||
    !stringArray(value.required_skills) ||
    !Array.isArray(value.key_features) ||
    !Array.isArray(value.differentiators) ||
    !Array.isArray(value.mvp_features) ||
    !Array.isArray(value.roadmap) ||
    !Array.isArray(value.technical_challenges) ||
    !Array.isArray(value.evidence_references)
  ) return null

  const keyFeatures = value.key_features.map(parseImprovedFeature)
  const differentiators = value.differentiators.map(parseDifferentiator)
  const mvpFeatures = value.mvp_features.map(parseMvpFeature)
  const roadmap = value.roadmap.map(parseDevelopmentPhase)
  const challenges = value.technical_challenges.map(parseTechnicalChallenge)
  const evidence = value.evidence_references.map(parseSource)
  if (
    keyFeatures.some((item) => item === null) ||
    differentiators.some((item) => item === null) ||
    mvpFeatures.some((item) => item === null) ||
    roadmap.some((item) => item === null) ||
    challenges.some((item) => item === null) ||
    evidence.some((item) => item === null)
  ) return null

  return {
    id: value.id as string,
    user_id: value.user_id as string,
    idea_id: value.idea_id as string,
    originality_report_id: value.originality_report_id as string,
    generation_key: value.generation_key as string,
    version: value.version,
    is_saved: value.is_saved,
    improved_title: value.improved_title as string,
    improved_description: value.improved_description as string,
    problem_statement: value.problem_statement as string,
    proposed_solution: value.proposed_solution as string,
    target_audience: value.target_audience as string,
    domain: value.domain as string,
    project_type: value.project_type as ImprovedProject['project_type'],
    key_features: keyFeatures as ImprovedFeature[],
    differentiators: differentiators as ProjectDifferentiator[],
    innovation_strategy: value.innovation_strategy as string,
    technologies: value.technologies,
    required_skills: value.required_skills,
    mvp_features: mvpFeatures as MVPFeature[],
    roadmap: roadmap as DevelopmentPhase[],
    technical_challenges: challenges as TechnicalChallenge[],
    evidence_references: evidence as OriginalitySource[],
    improvement_summary: value.improvement_summary as string,
    created_at: value.created_at as string,
    updated_at: value.updated_at as string,
  }
}
