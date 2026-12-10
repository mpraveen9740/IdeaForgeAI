import type { ProjectIdea } from './schemas.ts'

export type ProjectRequirements = {
  domains: string[]
  project_type: string
  programming_languages: string[]
  technical_skills: string[]
  experience_level: string
  technologies: string[]
  interests: string[]
  team_size: string
  duration_hours: number
  duration_label: string
  budget: string | null
  available_resources: string[]
  additional_requirements: string
}

export type IdeaEvaluation = {
  feasibility_score: number
  innovation_score: number
  skill_match_score: number
  time_suitability_score: number
  problem_relevance_score: number
  resource_compatibility_score: number
  final_score: number
}

const scoreWeights = {
  skill_match_score: 0.25,
  feasibility_score: 0.2,
  time_suitability_score: 0.2,
  problem_relevance_score: 0.15,
  innovation_score: 0.1,
  resource_compatibility_score: 0.1,
} as const

function normalize(value: string): string {
  return value.toLocaleLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function roundScore(value: number): number {
  return Math.round(Math.max(0, Math.min(100, value)) * 100) / 100
}

function skillCompatibility(idea: ProjectIdea, request: ProjectRequirements): number {
  const skills = [
    ...request.technical_skills,
    ...request.programming_languages,
    ...request.technologies,
  ].map(normalize).filter(Boolean)

  if (!idea.required_skills.length) return 50

  const matched = idea.required_skills.filter((required) => {
    const normalizedRequired = normalize(required)
    return skills.some((skill) =>
      skill === normalizedRequired ||
      (
        skill.length >= 4 &&
        normalizedRequired.length >= 4 &&
        (skill.includes(normalizedRequired) || normalizedRequired.includes(skill))
      ),
    )
  }).length

  return (matched / idea.required_skills.length) * 100
}

function timeSuitability(idea: ProjectIdea, request: ProjectRequirements): number {
  const ratio = idea.estimated_hours / request.duration_hours
  if (ratio <= 0.5) return 100
  if (ratio <= 0.75) return 96
  if (ratio <= 1) return 88
  if (ratio <= 1.25) return 62
  if (ratio <= 1.5) return 36
  return 15
}

function experienceLevel(value: string): number {
  if (value === 'Advanced') return 3
  if (value === 'Intermediate') return 2
  return 1
}

function teamCount(value: string): number {
  if (value.startsWith('7+')) return 7
  if (value.startsWith('4–6') || value.startsWith('4-6')) return 5
  if (value.startsWith('2–3') || value.startsWith('2-3')) return 2.5
  return 1
}

function feasibility(idea: ProjectIdea, request: ProjectRequirements, timeScore: number): number {
  const levelGap = experienceLevel(idea.difficulty) - experienceLevel(request.experience_level)
  const experienceFit = levelGap <= 0 ? 100 : levelGap === 1 ? 65 : 35
  const neededTeam = idea.difficulty === 'Advanced' ? 3 : idea.difficulty === 'Intermediate' ? 2 : 1
  const teamFit = teamCount(request.team_size) >= neededTeam ? 100 : 70
  const capabilityFit = (experienceFit * 0.7) + (teamFit * 0.3)
  return (capabilityFit * 0.65) + (timeScore * 0.35)
}

function resourceCompatibility(idea: ProjectIdea, request: ProjectRequirements): number {
  const requirement = normalize(idea.resource_requirements)
  let requiredBudgetBand = 1

  if (/no additional cost|free|open source/.test(requirement)) {
    requiredBudgetBand = 0
  } else if (
    /specialized|medical grade|gpu|paid api|custom hardware|over 500/.test(requirement)
  ) {
    requiredBudgetBand = 3
  } else if (
    /sensor|microcontroller|raspberry pi|arduino|prototype|equipment|hardware/.test(requirement) ||
    idea.project_type !== 'Software'
  ) {
    requiredBudgetBand = 2
  }

  const available = normalize(request.available_resources.join(' '))
  const resourceTokens = requirement.split(' ').filter((token) => token.length > 4)
  const matchedResources = resourceTokens.some((token) => available.includes(token))
  if (matchedResources) requiredBudgetBand = Math.max(0, requiredBudgetBand - 1)

  const budget = normalize(request.budget ?? '')
  if (!budget || budget === 'not sure yet') return 75

  const availableBudgetBand = budget === 'no budget'
    ? 0
    : budget.includes('under 100')
      ? 1
      : budget.includes('100 500')
        ? 2
        : budget.includes('500 2')
          ? 3
          : budget.includes('over 2000')
            ? 4
            : 2

  const difference = requiredBudgetBand - availableBudgetBand
  if (difference <= 0) return 100
  if (difference === 1) return 70
  if (difference === 2) return 45
  return 20
}

export function scoreIdea(
  idea: ProjectIdea,
  request: ProjectRequirements,
): IdeaEvaluation {
  const skill = skillCompatibility(idea, request)
  const time = timeSuitability(idea, request)
  const resources = resourceCompatibility(idea, request)
  const feasible = feasibility(idea, request, time)
  const relevance = idea.evaluation_analysis.problem_relevance_score
  const innovation = idea.evaluation_analysis.innovation_potential_score

  const scores = {
    skill_match_score: roundScore(skill),
    feasibility_score: roundScore(feasible),
    time_suitability_score: roundScore(time),
    problem_relevance_score: roundScore(relevance),
    innovation_score: roundScore(innovation),
    resource_compatibility_score: roundScore(resources),
  }
  const finalScore =
    scores.skill_match_score * scoreWeights.skill_match_score +
    scores.feasibility_score * scoreWeights.feasibility_score +
    scores.time_suitability_score * scoreWeights.time_suitability_score +
    scores.problem_relevance_score * scoreWeights.problem_relevance_score +
    scores.innovation_score * scoreWeights.innovation_score +
    scores.resource_compatibility_score * scoreWeights.resource_compatibility_score

  return { ...scores, final_score: roundScore(finalScore) }
}
