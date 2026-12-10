import {
  fitsAvailableTime,
  improvedProposalSchema,
  improvementRequestSchema,
  referencesKnownSources,
} from './schemas.ts'
import type { ImprovedProposal } from './schemas.ts'

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message)
}

const proposal: ImprovedProposal = {
  improved_title: 'Focused Learning Planner',
  improved_description: 'A practical planner that helps independent learners structure accessible study sessions.',
  problem_statement: 'Independent learners need a simple way to plan study sessions around their available time.',
  proposed_solution: 'A lightweight planner schedules study blocks and tracks progress against user-selected goals.',
  target_audience: 'Independent learners',
  domain: 'Education',
  project_type: 'Software',
  key_features: [
    {
      name: 'Weekly plan',
      description: 'Organize study sessions into a clear weekly schedule.',
      priority: 'high',
    },
    {
      name: 'Flexible sessions',
      description: 'Adjust session lengths to fit available study time.',
      priority: 'medium',
    },
    {
      name: 'Progress review',
      description: 'Review completed sessions against the weekly plan.',
      priority: 'medium',
    },
  ],
  differentiators: [{
    feature: 'Flexible short sessions',
    explanation: 'A configurable session length makes the plan easier to adapt.',
    supporting_source_ids: ['source-1'],
    implementation_approach: 'Allow users to choose session lengths and reorder the plan.',
  }],
  innovation_strategy: 'Focus on adaptable scheduling rather than adding unrelated automation.',
  technologies: ['React', 'TypeScript'],
  required_skills: ['Frontend development'],
  mvp_features: [{
    name: 'Create a study plan',
    description: 'Create and edit a weekly schedule of study blocks.',
    estimated_hours: 8,
  }],
  roadmap: [{
    phase: 'Hackathon MVP',
    tasks: ['Build the schedule editor'],
    estimated_hours: 12,
  }, {
    phase: 'Optional advanced features',
    tasks: ['Add schedule export'],
    estimated_hours: 8,
  }, {
    phase: 'Future enhancements',
    tasks: ['Evaluate collaborative planning'],
    estimated_hours: 16,
  }],
  technical_challenges: [],
  improvement_summary: 'The proposal narrows the initial scope and makes schedule flexibility its primary differentiator.',
}

Deno.test('validates proposal structure and rejects incomplete generated data', () => {
  assert(improvedProposalSchema.safeParse(proposal).success, 'Expected valid proposal to pass.')
  assert(
    !improvedProposalSchema.safeParse({ ...proposal, mvp_features: [] }).success,
    'Expected an empty MVP to fail.',
  )
})

Deno.test('validates source IDs and enforces the available MVP time', () => {
  assert(referencesKnownSources(proposal, ['source-1']), 'Expected valid citations to pass.')
  assert(!referencesKnownSources(proposal, []), 'Expected unknown citations to fail.')
  assert(fitsAvailableTime(proposal, 24), 'Expected a feasible MVP to pass.')
  assert(!fitsAvailableTime(proposal, 10), 'Expected an over-scoped MVP to fail.')
})

Deno.test('requires a base version for roadmap regeneration', () => {
  const base = {
    idea_id: '00000000-0000-4000-8000-000000000001',
    generation_key: '00000000-0000-4000-8000-000000000002',
  }
  assert(
    improvementRequestSchema.safeParse({ ...base, mode: 'improve' }).success,
    'Expected a standard improvement request to pass.',
  )
  assert(
    !improvementRequestSchema.safeParse({ ...base, mode: 'roadmap' }).success,
    'Expected roadmap mode without a base version to fail.',
  )
})
