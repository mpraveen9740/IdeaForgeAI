import { scoreIdea, type ProjectRequirements } from './scoring.ts'
import type { ProjectIdea } from './schemas.ts'

function assertEqual(actual: number, expected: number, label: string) {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${expected}, received ${actual}`)
  }
}

const requirements: ProjectRequirements = {
  domains: ['Education'],
  project_type: 'Software',
  programming_languages: ['TypeScript'],
  technical_skills: ['Frontend Development', 'API Design'],
  experience_level: 'Intermediate',
  technologies: ['React'],
  interests: ['Accessibility'],
  team_size: 'Just me',
  duration_hours: 80,
  duration_label: '1–2 weeks',
  budget: 'No budget',
  available_resources: [],
  additional_requirements: 'Keep the interface accessible.',
}

const idea: ProjectIdea = {
  title: 'Accessible Learning Planner',
  short_description: 'A focused planner that helps learners organize study work.',
  problem_statement: 'Learners often struggle to plan accessible study routines.',
  proposed_solution: 'A web application generates a clear, accessible study plan.',
  target_audience: 'Independent learners',
  domain: 'Education',
  project_type: 'Software',
  difficulty: 'Intermediate',
  estimated_hours: 64,
  required_skills: ['TypeScript', 'Frontend Development'],
  technologies: ['React'],
  key_features: ['Accessible schedule', 'Progress tracking', 'Reminder settings'],
  innovation_explanation: 'Combines accessible planning with personal pacing.',
  feasibility_explanation: 'The core scope fits a solo intermediate developer.',
  implementation_approach: 'Build a web interface, schedule model, and accessible checks.',
  resource_requirements: 'Free development tools and open-source packages.',
  evaluation_analysis: {
    problem_relevance_score: 80,
    problem_relevance_rationale: 'Directly serves the selected education interest.',
    innovation_potential_score: 70,
    innovation_potential_rationale: 'A useful combination of established approaches.',
  },
}

Deno.test('scores a well-matched idea with the requested component weights', () => {
  const score = scoreIdea(idea, requirements)
  assertEqual(score.skill_match_score, 100, 'skill match')
  assertEqual(score.feasibility_score, 89.95, 'feasibility')
  assertEqual(score.time_suitability_score, 88, 'time suitability')
  assertEqual(score.problem_relevance_score, 80, 'problem relevance')
  assertEqual(score.innovation_score, 70, 'innovation')
  assertEqual(score.resource_compatibility_score, 100, 'resource compatibility')
  assertEqual(score.final_score, 89.59, 'weighted final score')
})

Deno.test('penalizes recommendations that exceed available time and resources', () => {
  const constrainedRequest = {
    ...requirements,
    duration_hours: 24,
    budget: 'No budget',
    available_resources: [],
  }
  const constrainedIdea = {
    ...idea,
    estimated_hours: 240,
    project_type: 'Hardware' as const,
    resource_requirements: 'Specialized sensors and custom hardware are required.',
  }
  const score = scoreIdea(constrainedIdea, constrainedRequest)
  assertEqual(score.feasibility_score, 64.4, 'feasibility')
  assertEqual(score.time_suitability_score, 15, 'time suitability')
  assertEqual(score.resource_compatibility_score, 20, 'resource compatibility')
  assertEqual(score.final_score, 61.88, 'weighted final score')
})
