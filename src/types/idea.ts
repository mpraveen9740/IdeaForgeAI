import type { Json } from './database'

export type ProjectIdeaDetails = {
  short_description: string
  problem_statement: string
  proposed_solution: string
  target_audience: string
  required_skills: string[]
  innovation_explanation: string
  feasibility_explanation: string
  implementation_approach: string
  resource_requirements: string
  evaluation_analysis: {
    problem_relevance_score: number
    problem_relevance_rationale: string
    innovation_potential_score: number
    innovation_potential_rationale: string
  }
}

function isRecord(value: Json | undefined): value is { [key: string]: Json | undefined } {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getString(value: Json | undefined): string | null {
  return typeof value === 'string' ? value : null
}

function getStringArray(value: Json | undefined): string[] | null {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
    ? value
    : null
}

function getNumber(value: Json | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export function parseProjectIdeaDetails(value: Json): ProjectIdeaDetails | null {
  if (!isRecord(value)) return null
  const analysis = isRecord(value.evaluation_analysis) ? value.evaluation_analysis : null
  if (!analysis) return null

  const shortDescription = getString(value.short_description)
  const problemStatement = getString(value.problem_statement)
  const proposedSolution = getString(value.proposed_solution)
  const targetAudience = getString(value.target_audience)
  const requiredSkills = getStringArray(value.required_skills)
  const innovationExplanation = getString(value.innovation_explanation)
  const feasibilityExplanation = getString(value.feasibility_explanation)
  const implementationApproach = getString(value.implementation_approach)
  const resourceRequirements = getString(value.resource_requirements)
  const problemRelevanceScore = getNumber(analysis.problem_relevance_score)
  const problemRelevanceRationale = getString(analysis.problem_relevance_rationale)
  const innovationPotentialScore = getNumber(analysis.innovation_potential_score)
  const innovationPotentialRationale = getString(analysis.innovation_potential_rationale)

  if (
    shortDescription === null ||
    problemStatement === null ||
    proposedSolution === null ||
    targetAudience === null ||
    requiredSkills === null ||
    innovationExplanation === null ||
    feasibilityExplanation === null ||
    implementationApproach === null ||
    resourceRequirements === null ||
    problemRelevanceScore === null ||
    problemRelevanceRationale === null ||
    innovationPotentialScore === null ||
    innovationPotentialRationale === null
  ) {
    return null
  }

  return {
    short_description: shortDescription,
    problem_statement: problemStatement,
    proposed_solution: proposedSolution,
    target_audience: targetAudience,
    required_skills: requiredSkills,
    innovation_explanation: innovationExplanation,
    feasibility_explanation: feasibilityExplanation,
    implementation_approach: implementationApproach,
    resource_requirements: resourceRequirements,
    evaluation_analysis: {
      problem_relevance_score: problemRelevanceScore,
      problem_relevance_rationale: problemRelevanceRationale,
      innovation_potential_score: innovationPotentialScore,
      innovation_potential_rationale: innovationPotentialRationale,
    },
  }
}
