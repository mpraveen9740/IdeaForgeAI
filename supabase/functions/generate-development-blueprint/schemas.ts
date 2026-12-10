import { z } from 'npm:zod@3.24.2'

const text = z.string().trim().min(1).max(4000)
const priority = z.enum(['high', 'medium', 'low'])

export const blueprintRequestSchema = z.object({
  improved_project_id: z.string().uuid(),
  generation_key: z.string().uuid(),
}).strict()

const projectOverviewSchema = z.object({
  project_title: text.max(160),
  project_description: text,
  problem: text,
  proposed_solution: text,
  target_audience: text.max(800),
  main_objectives: z.array(text).min(2).max(10),
}).strict()

const architectureComponentSchema = z.object({
  name: text.max(100),
  category: z.enum(['frontend', 'backend', 'database', 'external-service', 'infrastructure']),
  responsibility: text,
  technologies: z.array(text).max(15),
}).strict()

const architectureConnectionSchema = z.object({
  from: text.max(100),
  to: text.max(100),
  label: text.max(200),
}).strict()

const systemArchitectureSchema = z.object({
  description: text,
  components: z.array(architectureComponentSchema).min(2).max(20),
  connections: z.array(architectureConnectionSchema).min(1).max(40),
  data_flow: z.array(text).min(2).max(20),
  mermaid_diagram: z.string().trim().min(10).max(10000).regex(
    /^(flowchart|graph)\s+(TB|TD|BT|RL|LR)\b/,
    'Provide a Mermaid flowchart source.',
  ),
}).strict()

const technologySchema = z.object({
  technology: text.max(100),
  purpose: text,
  reason: text,
  alternative: z.string().trim().max(200).nullable(),
  priority,
}).strict()

const databaseColumnSchema = z.object({
  name: text.max(100),
  data_type: text.max(100),
  primary_key: z.boolean(),
  foreign_key: z.boolean(),
  references: z.string().trim().max(200).nullable(),
  nullable: z.boolean(),
  constraints: z.array(text).max(15),
}).strict()

const databaseTableSchema = z.object({
  name: text.max(100),
  purpose: text,
  columns: z.array(databaseColumnSchema).min(1).max(40),
}).strict()

const databaseRelationshipSchema = z.object({
  from_table: text.max(100),
  to_table: text.max(100),
  relationship: z.enum(['one-to-one', 'one-to-many', 'many-to-many']),
  description: text,
}).strict()

const databaseDesignSchema = z.object({
  tables: z.array(databaseTableSchema).min(1).max(30),
  relationships: z.array(databaseRelationshipSchema).max(40),
}).strict()

const apiEndpointSchema = z.object({
  endpoint: z.string().trim().min(1).max(200),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
  purpose: text,
  authentication: text.max(300),
  request_parameters: z.array(text).max(20),
  request_body: text,
  response_format: text,
  error_responses: z.array(z.object({
    status: text.max(30),
    meaning: text,
  }).strict()).max(15),
}).strict()

const moduleSchema = z.object({
  name: text.max(100),
  responsibility: text,
  features: z.array(text).min(1).max(20),
  technologies: z.array(text).max(15),
  dependencies: z.array(text.max(100)).max(15),
  priority,
}).strict()

const teamRoleSchema = z.object({
  role: z.string().trim().min(1).max(100).regex(
    /^Member\s+[1-9]\d*(?:\s*[-—:].*)?$/i,
    'Use a neutral Member N label without inventing team member names.',
  ),
  responsibility: text,
  assigned_modules: z.array(text.max(100)).min(1).max(12),
  required_skills: z.array(text).max(20),
  deliverables: z.array(text).min(1).max(15),
  estimated_hours: z.number().int().min(1).max(10000),
}).strict()

const timelinePhaseSchema = z.object({
  id: z.string().trim().min(1).max(60).regex(/^[a-z0-9-]+$/),
  phase: text.max(120),
  milestone: text,
  tasks: z.array(text).min(1).max(30),
  depends_on: z.array(z.string().trim().min(1).max(60)).max(20),
  estimated_hours: z.number().int().min(1).max(10000),
  expected_deliverables: z.array(text).min(1).max(20),
}).strict()

const testCaseSchema = z.object({
  category: z.enum([
    'unit',
    'integration',
    'end-to-end',
    'security',
    'performance',
    'user-acceptance',
  ]),
  test: text,
  expected_result: text,
}).strict()

const riskSchema = z.object({
  risk: text,
  likelihood: priority,
  impact: priority,
  mitigation: text,
  alternative_approach: text,
}).strict()

const deploymentChecklistSchema = z.object({
  phase: text.max(120),
  items: z.array(text).min(1).max(20),
}).strict()

const implementationStepSchema = z.object({
  step: z.number().int().min(1).max(100),
  title: text.max(150),
  action: text,
  depends_on_steps: z.array(z.number().int().min(1).max(100)).max(30),
}).strict()

export const developmentBlueprintSchema = z.object({
  project_overview: projectOverviewSchema,
  system_architecture: systemArchitectureSchema,
  technology_stack: z.array(technologySchema).min(1).max(30),
  database_design: databaseDesignSchema,
  api_design: z.array(apiEndpointSchema).max(40),
  project_modules: z.array(moduleSchema).min(1).max(30),
  team_allocation: z.array(teamRoleSchema).min(1).max(15),
  development_timeline: z.array(timelinePhaseSchema).min(1).max(30),
  testing_strategy: z.array(testCaseSchema).min(6).max(80),
  risks_and_mitigations: z.array(riskSchema).min(1).max(30),
  deployment_checklist: z.array(deploymentChecklistSchema).min(1).max(15),
  implementation_order: z.array(implementationStepSchema).min(1).max(100),
}).strict().superRefine((blueprint, context) => {
  const categories = new Set(blueprint.testing_strategy.map((test) => test.category))
  const requiredCategories = [
    'unit',
    'integration',
    'end-to-end',
    'security',
    'performance',
    'user-acceptance',
  ] as const
  for (const category of requiredCategories) {
    if (!categories.has(category)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['testing_strategy'],
        message: `Include at least one ${category} test.`,
      })
    }
  }
})

export type BlueprintRequest = z.infer<typeof blueprintRequestSchema>
export type DevelopmentBlueprint = z.infer<typeof developmentBlueprintSchema>

export function maximumTeamMembers(teamSize: string): number {
  const normalized = teamSize.trim().toLocaleLowerCase()
  if (normalized === 'just me') return 1
  if (/^2\s*[–-]\s*3\s+people$/.test(normalized)) return 3
  if (/^4\s*[–-]\s*6\s+people$/.test(normalized)) return 6
  if (/^7\+\s+people$/.test(normalized)) return 7
  return 1
}

export function validateBlueprintPlan(
  blueprint: DevelopmentBlueprint,
  availableHours: number,
  maxTeamMembers: number,
  projectTechnologies: string[],
): string | null {
  if (blueprint.team_allocation.length > maxTeamMembers) {
    return 'Team allocation exceeds the available team size.'
  }
  const roleMembers = blueprint.team_allocation.map((role) => {
    const match = role.role.match(/^Member\s+([1-9]\d*)/i)
    return match ? Number(match[1]) : null
  })
  if (
    roleMembers.some((member) => member === null || member > maxTeamMembers) ||
    new Set(roleMembers).size !== roleMembers.length
  ) {
    return 'Team roles must use unique Member N labels within the available team size.'
  }

  const timelineHours = blueprint.development_timeline
    .reduce((total, phase) => total + phase.estimated_hours, 0)
  if (timelineHours > availableHours) {
    return 'Development timeline exceeds the available project hours.'
  }
  const allocatedHours = blueprint.team_allocation
    .reduce((total, role) => total + role.estimated_hours, 0)
  if (allocatedHours > availableHours * maxTeamMembers) {
    return 'Team workload exceeds the available person-hours.'
  }

  const moduleNames = blueprint.project_modules.map((module) => module.name)
  if (new Set(moduleNames).size !== moduleNames.length) {
    return 'Project module names must be unique.'
  }
  const knownModules = new Set(moduleNames)
  if (
    blueprint.project_modules.some((module) =>
      module.dependencies.some((dependency) => !knownModules.has(dependency))
    ) ||
    blueprint.team_allocation.some((role) =>
      role.assigned_modules.some((module) => !knownModules.has(module))
    )
  ) {
    return 'Module dependencies and team assignments must reference defined project modules.'
  }

  const componentNames = blueprint.system_architecture.components.map((component) => component.name)
  if (
    new Set(componentNames).size !== componentNames.length ||
    blueprint.system_architecture.connections.some((connection) =>
      !componentNames.includes(connection.from) ||
      !componentNames.includes(connection.to) ||
      connection.from === connection.to
    )
  ) {
    return 'Architecture connections must reference distinct, defined components.'
  }

  const phases = blueprint.development_timeline
  const phaseIds = phases.map((phase) => phase.id)
  if (new Set(phaseIds).size !== phaseIds.length) {
    return 'Development timeline phase IDs must be unique.'
  }
  const seenPhases = new Set<string>()
  for (const phase of phases) {
    if (phase.depends_on.some((dependency) => !seenPhases.has(dependency))) {
      return 'Timeline dependencies must point to an earlier defined phase.'
    }
    seenPhases.add(phase.id)
  }

  const steps = blueprint.implementation_order
  if (steps.some((step, index) => step.step !== index + 1)) {
    return 'Implementation steps must be sequential and start at 1.'
  }
  if (
    steps.some((step) =>
      step.depends_on_steps.some((dependency) => dependency >= step.step)
    )
  ) {
    return 'Implementation steps can only depend on earlier steps.'
  }

  const existingTechnologies = new Set(
    projectTechnologies.map((technology) => technology.trim().toLocaleLowerCase()),
  )
  if (
    existingTechnologies.size > 0 &&
    !blueprint.technology_stack.some((item) =>
      existingTechnologies.has(item.technology.trim().toLocaleLowerCase())
    )
  ) {
    return 'The recommended stack must retain at least one technology from the improved project or user requirements.'
  }
  return null
}

export function responseSchema() {
  const string = { type: 'STRING' }
  const integer = { type: 'INTEGER' }
  const stringArray = { type: 'ARRAY', items: string }
  const array = (items: Record<string, unknown>) => ({ type: 'ARRAY', items })
  const object = (properties: Record<string, unknown>) => ({
    type: 'OBJECT',
    properties,
    required: Object.keys(properties),
  })
  const prioritySchema = { type: 'STRING', enum: ['high', 'medium', 'low'] }

  return {
    ...object({
      project_overview: object({
        project_title: string,
        project_description: string,
        problem: string,
        proposed_solution: string,
        target_audience: string,
        main_objectives: stringArray,
      }),
      system_architecture: object({
        description: string,
        components: array(object({
          name: string,
          category: {
            type: 'STRING',
            enum: ['frontend', 'backend', 'database', 'external-service', 'infrastructure'],
          },
          responsibility: string,
          technologies: stringArray,
        })),
        connections: array(object({
          from: string,
          to: string,
          label: string,
        })),
        data_flow: stringArray,
        mermaid_diagram: string,
      }),
      technology_stack: array(object({
        technology: string,
        purpose: string,
        reason: string,
        alternative: { type: 'STRING', nullable: true },
        priority: prioritySchema,
      })),
      database_design: object({
        tables: array(object({
          name: string,
          purpose: string,
          columns: array(object({
            name: string,
            data_type: string,
            primary_key: { type: 'BOOLEAN' },
            foreign_key: { type: 'BOOLEAN' },
            references: { type: 'STRING', nullable: true },
            nullable: { type: 'BOOLEAN' },
            constraints: stringArray,
          })),
        })),
        relationships: array(object({
          from_table: string,
          to_table: string,
          relationship: {
            type: 'STRING',
            enum: ['one-to-one', 'one-to-many', 'many-to-many'],
          },
          description: string,
        })),
      }),
      api_design: array(object({
        endpoint: string,
        method: {
          type: 'STRING',
          enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
        },
        purpose: string,
        authentication: string,
        request_parameters: stringArray,
        request_body: string,
        response_format: string,
        error_responses: array(object({ status: string, meaning: string })),
      })),
      project_modules: array(object({
        name: string,
        responsibility: string,
        features: stringArray,
        technologies: stringArray,
        dependencies: stringArray,
        priority: prioritySchema,
      })),
      team_allocation: array(object({
        role: string,
        responsibility: string,
        assigned_modules: stringArray,
        required_skills: stringArray,
        deliverables: stringArray,
        estimated_hours: integer,
      })),
      development_timeline: array(object({
        id: string,
        phase: string,
        milestone: string,
        tasks: stringArray,
        depends_on: stringArray,
        estimated_hours: integer,
        expected_deliverables: stringArray,
      })),
      testing_strategy: array(object({
        category: {
          type: 'STRING',
          enum: ['unit', 'integration', 'end-to-end', 'security', 'performance', 'user-acceptance'],
        },
        test: string,
        expected_result: string,
      })),
      risks_and_mitigations: array(object({
        risk: string,
        likelihood: prioritySchema,
        impact: prioritySchema,
        mitigation: string,
        alternative_approach: string,
      })),
      deployment_checklist: array(object({
        phase: string,
        items: stringArray,
      })),
      implementation_order: array(object({
        step: integer,
        title: string,
        action: string,
        depends_on_steps: array(integer),
      })),
    }),
  }
}
