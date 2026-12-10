import { assertEquals, assertNotEquals } from 'jsr:@std/assert@1'
import {
  developmentBlueprintSchema,
  maximumTeamMembers,
  validateBlueprintPlan,
  type DevelopmentBlueprint,
} from './schemas.ts'

function validBlueprint(): DevelopmentBlueprint {
  return {
    project_overview: {
      project_title: 'Focused Study Planner',
      project_description: 'A practical planner for student study sessions.',
      problem: 'Students have difficulty organizing study sessions.',
      proposed_solution: 'A small web planner that breaks work into sessions.',
      target_audience: 'University students',
      main_objectives: ['Create a study plan', 'Track completion'],
    },
    system_architecture: {
      description: 'A browser client with a small API and relational storage.',
      components: [
        { name: 'Web client', category: 'frontend', responsibility: 'Displays plans.', technologies: ['React'] },
        { name: 'Application API', category: 'backend', responsibility: 'Persists plans.', technologies: ['TypeScript'] },
        { name: 'PostgreSQL', category: 'database', responsibility: 'Stores project data.', technologies: ['PostgreSQL'] },
      ],
      connections: [
        { from: 'Web client', to: 'Application API', label: 'Authenticated requests' },
        { from: 'Application API', to: 'PostgreSQL', label: 'Read/write data' },
      ],
      data_flow: ['User submits a plan.', 'The API validates and stores it.', 'The client displays the saved plan.'],
      mermaid_diagram: 'flowchart LR\n  Client --> API\n  API --> Database',
    },
    technology_stack: [
      { technology: 'React', purpose: 'User interface', reason: 'Already used by the project.', alternative: null, priority: 'high' },
    ],
    database_design: {
      tables: [{
        name: 'study_plans',
        purpose: 'Stores user plans.',
        columns: [
          { name: 'id', data_type: 'uuid', primary_key: true, foreign_key: false, references: null, nullable: false, constraints: ['generated UUID'] },
          { name: 'user_id', data_type: 'uuid', primary_key: false, foreign_key: true, references: 'auth.users.id', nullable: false, constraints: ['owner scoped'] },
        ],
      }],
      relationships: [],
    },
    api_design: [{
      endpoint: '/api/study-plans',
      method: 'POST',
      purpose: 'Create a study plan.',
      authentication: 'Requires an authenticated session.',
      request_parameters: [],
      request_body: 'Plan title and sessions.',
      response_format: 'Saved plan object.',
      error_responses: [{ status: '400', meaning: 'Request validation failed.' }],
    }],
    project_modules: [{
      name: 'Plan editor',
      responsibility: 'Create and edit study plans.',
      features: ['Add a study session.'],
      technologies: ['React'],
      dependencies: [],
      priority: 'high',
    }],
    team_allocation: [{
      role: 'Member 1 - Full-stack',
      responsibility: 'Build and validate the application.',
      assigned_modules: ['Plan editor'],
      required_skills: ['React'],
      deliverables: ['Working plan editor'],
      estimated_hours: 12,
    }],
    development_timeline: [{
      id: 'mvp',
      phase: 'MVP',
      milestone: 'Plan editor is usable.',
      tasks: ['Build the form.', 'Persist the plan.'],
      depends_on: [],
      estimated_hours: 12,
      expected_deliverables: ['Working plan editor'],
    }],
    testing_strategy: [
      { category: 'unit', test: 'Validate plan input.', expected_result: 'Invalid input is rejected.' },
      { category: 'integration', test: 'Save a plan.', expected_result: 'The plan is returned.' },
      { category: 'end-to-end', test: 'Create a plan from the UI.', expected_result: 'The saved plan is visible.' },
      { category: 'security', test: 'Read another user plan.', expected_result: 'Access is denied.' },
      { category: 'performance', test: 'Load a plan list.', expected_result: 'The list is responsive.' },
      { category: 'user-acceptance', test: 'Complete a planning flow.', expected_result: 'A student can create a plan.' },
    ],
    risks_and_mitigations: [{
      risk: 'The plan editor may exceed the initial scope.',
      likelihood: 'medium',
      impact: 'medium',
      mitigation: 'Keep the first version to core create and edit flows.',
      alternative_approach: 'Use a single-page form.',
    }],
    deployment_checklist: [{
      phase: 'Release',
      items: ['Configure the required environment variables.', 'Run the production build.'],
    }],
    implementation_order: [
      { step: 1, title: 'Define the data model', action: 'Create the plan schema.', depends_on_steps: [] },
      { step: 2, title: 'Build the editor', action: 'Implement the plan form.', depends_on_steps: [1] },
    ],
  }
}

Deno.test('maps known team-size labels conservatively', () => {
  assertEquals(maximumTeamMembers('Just me'), 1)
  assertEquals(maximumTeamMembers('2–3 people'), 3)
  assertEquals(maximumTeamMembers('4–6 people'), 6)
  assertEquals(maximumTeamMembers('7+ people'), 7)
  assertEquals(maximumTeamMembers('unknown'), 1)
})

Deno.test('accepts a complete blueprint with all required test categories', () => {
  assertEquals(developmentBlueprintSchema.safeParse(validBlueprint()).success, true)
})

Deno.test('rejects blueprints missing a required testing category', () => {
  const blueprint = validBlueprint()
  blueprint.testing_strategy = blueprint.testing_strategy.filter((test) => test.category !== 'security')
  assertEquals(developmentBlueprintSchema.safeParse(blueprint).success, false)
})

Deno.test('enforces team, timeline, module, dependency, and stack constraints', () => {
  const blueprint = validBlueprint()
  assertEquals(validateBlueprintPlan(blueprint, 24, 1, ['React']), null)

  assertNotEquals(validateBlueprintPlan(blueprint, 10, 1, ['React']), null)
  assertNotEquals(validateBlueprintPlan(blueprint, 24, 1, ['Vue']), null)

  blueprint.team_allocation.push({
    role: 'Member 2',
    responsibility: 'Build another module.',
    assigned_modules: ['Plan editor'],
    required_skills: ['TypeScript'],
    deliverables: ['Another module'],
    estimated_hours: 4,
  })
  assertNotEquals(validateBlueprintPlan(blueprint, 24, 1, ['React']), null)
})
