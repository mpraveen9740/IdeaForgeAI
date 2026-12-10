import type { Tables } from './database'

export type BlueprintPriority = 'high' | 'medium' | 'low'
export type ArchitectureCategory =
  | 'frontend'
  | 'backend'
  | 'database'
  | 'external-service'
  | 'infrastructure'
export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type RelationshipType = 'one-to-one' | 'one-to-many' | 'many-to-many'
export type TestCategory =
  | 'unit'
  | 'integration'
  | 'end-to-end'
  | 'security'
  | 'performance'
  | 'user-acceptance'

export interface ProjectOverviewData {
  project_title: string
  project_description: string
  problem: string
  proposed_solution: string
  target_audience: string
  main_objectives: string[]
}

export interface ArchitectureComponent {
  name: string
  category: ArchitectureCategory
  responsibility: string
  technologies: string[]
}

export interface ArchitectureConnection {
  from: string
  to: string
  label: string
}

export interface SystemArchitectureData {
  description: string
  components: ArchitectureComponent[]
  connections: ArchitectureConnection[]
  data_flow: string[]
  mermaid_diagram: string
}

export interface TechnologyRecommendation {
  technology: string
  purpose: string
  reason: string
  alternative: string | null
  priority: BlueprintPriority
}

export interface DatabaseColumn {
  name: string
  data_type: string
  primary_key: boolean
  foreign_key: boolean
  references: string | null
  nullable: boolean
  constraints: string[]
}

export interface DatabaseTable {
  name: string
  purpose: string
  columns: DatabaseColumn[]
}

export interface DatabaseRelationship {
  from_table: string
  to_table: string
  relationship: RelationshipType
  description: string
}

export interface DatabaseDesignData {
  tables: DatabaseTable[]
  relationships: DatabaseRelationship[]
}

export interface ApiErrorResponse {
  status: string
  meaning: string
}

export interface ApiEndpoint {
  endpoint: string
  method: ApiMethod
  purpose: string
  authentication: string
  request_parameters: string[]
  request_body: string
  response_format: string
  error_responses: ApiErrorResponse[]
}

export interface ProjectModule {
  name: string
  responsibility: string
  features: string[]
  technologies: string[]
  dependencies: string[]
  priority: BlueprintPriority
}

export interface TeamRole {
  role: string
  responsibility: string
  assigned_modules: string[]
  required_skills: string[]
  deliverables: string[]
  estimated_hours: number
}

export interface DevelopmentPhasePlan {
  id: string
  phase: string
  milestone: string
  tasks: string[]
  depends_on: string[]
  estimated_hours: number
  expected_deliverables: string[]
}

export interface TestCase {
  category: TestCategory
  test: string
  expected_result: string
}

export interface ProjectRisk {
  risk: string
  likelihood: BlueprintPriority
  impact: BlueprintPriority
  mitigation: string
  alternative_approach: string
}

export interface DeploymentChecklist {
  phase: string
  items: string[]
}

export interface ImplementationStep {
  step: number
  title: string
  action: string
  depends_on_steps: number[]
}

export interface DevelopmentBlueprint {
  project_overview: ProjectOverviewData
  system_architecture: SystemArchitectureData
  technology_stack: TechnologyRecommendation[]
  database_design: DatabaseDesignData
  api_design: ApiEndpoint[]
  project_modules: ProjectModule[]
  team_allocation: TeamRole[]
  development_timeline: DevelopmentPhasePlan[]
  testing_strategy: TestCase[]
  risks_and_mitigations: ProjectRisk[]
  deployment_checklist: DeploymentChecklist[]
  implementation_order: ImplementationStep[]
}

export type DevelopmentBlueprintRecord = Omit<
  Tables<'development_blueprints'>,
  'blueprint' | 'status'
> & {
  blueprint: DevelopmentBlueprint
  status: 'draft' | 'finalized'
}

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isNullableString(value: unknown): value is string | null {
  return value === null || isString(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString)
}

function isInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value)
}

function isEnum<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === 'string' && values.includes(value as T)
}

function isArrayOf<T>(value: unknown, guard: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(guard)
}

const priorities = ['high', 'medium', 'low'] as const

function isOverview(value: unknown): value is ProjectOverviewData {
  return isRecord(value) &&
    isString(value.project_title) &&
    isString(value.project_description) &&
    isString(value.problem) &&
    isString(value.proposed_solution) &&
    isString(value.target_audience) &&
    isStringArray(value.main_objectives)
}

function isArchitectureComponent(value: unknown): value is ArchitectureComponent {
  return isRecord(value) &&
    isString(value.name) &&
    isEnum(value.category, ['frontend', 'backend', 'database', 'external-service', 'infrastructure']) &&
    isString(value.responsibility) &&
    isStringArray(value.technologies)
}

function isArchitectureConnection(value: unknown): value is ArchitectureConnection {
  return isRecord(value) &&
    isString(value.from) &&
    isString(value.to) &&
    isString(value.label)
}

function isSystemArchitecture(value: unknown): value is SystemArchitectureData {
  return isRecord(value) &&
    isString(value.description) &&
    isArrayOf(value.components, isArchitectureComponent) &&
    isArrayOf(value.connections, isArchitectureConnection) &&
    isStringArray(value.data_flow) &&
    isString(value.mermaid_diagram)
}

function isTechnology(value: unknown): value is TechnologyRecommendation {
  return isRecord(value) &&
    isString(value.technology) &&
    isString(value.purpose) &&
    isString(value.reason) &&
    isNullableString(value.alternative) &&
    isEnum(value.priority, priorities)
}

function isDatabaseColumn(value: unknown): value is DatabaseColumn {
  return isRecord(value) &&
    isString(value.name) &&
    isString(value.data_type) &&
    typeof value.primary_key === 'boolean' &&
    typeof value.foreign_key === 'boolean' &&
    isNullableString(value.references) &&
    typeof value.nullable === 'boolean' &&
    isStringArray(value.constraints)
}

function isDatabaseTable(value: unknown): value is DatabaseTable {
  return isRecord(value) &&
    isString(value.name) &&
    isString(value.purpose) &&
    isArrayOf(value.columns, isDatabaseColumn)
}

function isDatabaseRelationship(value: unknown): value is DatabaseRelationship {
  return isRecord(value) &&
    isString(value.from_table) &&
    isString(value.to_table) &&
    isEnum(value.relationship, ['one-to-one', 'one-to-many', 'many-to-many']) &&
    isString(value.description)
}

function isDatabaseDesign(value: unknown): value is DatabaseDesignData {
  return isRecord(value) &&
    isArrayOf(value.tables, isDatabaseTable) &&
    isArrayOf(value.relationships, isDatabaseRelationship)
}

function isApiError(value: unknown): value is ApiErrorResponse {
  return isRecord(value) && isString(value.status) && isString(value.meaning)
}

function isApiEndpoint(value: unknown): value is ApiEndpoint {
  return isRecord(value) &&
    isString(value.endpoint) &&
    isEnum(value.method, ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) &&
    isString(value.purpose) &&
    isString(value.authentication) &&
    isStringArray(value.request_parameters) &&
    isString(value.request_body) &&
    isString(value.response_format) &&
    isArrayOf(value.error_responses, isApiError)
}

function isProjectModule(value: unknown): value is ProjectModule {
  return isRecord(value) &&
    isString(value.name) &&
    isString(value.responsibility) &&
    isStringArray(value.features) &&
    isStringArray(value.technologies) &&
    isStringArray(value.dependencies) &&
    isEnum(value.priority, priorities)
}

function isTeamRole(value: unknown): value is TeamRole {
  return isRecord(value) &&
    isString(value.role) &&
    isString(value.responsibility) &&
    isStringArray(value.assigned_modules) &&
    isStringArray(value.required_skills) &&
    isStringArray(value.deliverables) &&
    isInteger(value.estimated_hours)
}

function isDevelopmentPhase(value: unknown): value is DevelopmentPhasePlan {
  return isRecord(value) &&
    isString(value.id) &&
    isString(value.phase) &&
    isString(value.milestone) &&
    isStringArray(value.tasks) &&
    isStringArray(value.depends_on) &&
    isInteger(value.estimated_hours) &&
    isStringArray(value.expected_deliverables)
}

function isTestCase(value: unknown): value is TestCase {
  return isRecord(value) &&
    isEnum(value.category, ['unit', 'integration', 'end-to-end', 'security', 'performance', 'user-acceptance']) &&
    isString(value.test) &&
    isString(value.expected_result)
}

function isProjectRisk(value: unknown): value is ProjectRisk {
  return isRecord(value) &&
    isString(value.risk) &&
    isEnum(value.likelihood, priorities) &&
    isEnum(value.impact, priorities) &&
    isString(value.mitigation) &&
    isString(value.alternative_approach)
}

function isDeploymentChecklist(value: unknown): value is DeploymentChecklist {
  return isRecord(value) && isString(value.phase) && isStringArray(value.items)
}

function isImplementationStep(value: unknown): value is ImplementationStep {
  return isRecord(value) &&
    isInteger(value.step) &&
    isString(value.title) &&
    isString(value.action) &&
    Array.isArray(value.depends_on_steps) &&
    value.depends_on_steps.every(isInteger)
}

function isDevelopmentBlueprint(value: unknown): value is DevelopmentBlueprint {
  if (!isRecord(value)) return false
  return isOverview(value.project_overview) &&
    isSystemArchitecture(value.system_architecture) &&
    isArrayOf(value.technology_stack, isTechnology) &&
    isDatabaseDesign(value.database_design) &&
    isArrayOf(value.api_design, isApiEndpoint) &&
    isArrayOf(value.project_modules, isProjectModule) &&
    isArrayOf(value.team_allocation, isTeamRole) &&
    isArrayOf(value.development_timeline, isDevelopmentPhase) &&
    isArrayOf(value.testing_strategy, isTestCase) &&
    isArrayOf(value.risks_and_mitigations, isProjectRisk) &&
    isArrayOf(value.deployment_checklist, isDeploymentChecklist) &&
    isArrayOf(value.implementation_order, isImplementationStep)
}

export function parseDevelopmentBlueprint(value: unknown): DevelopmentBlueprint | null {
  return isDevelopmentBlueprint(value) ? value : null
}

export function parseDevelopmentBlueprintRecord(
  value: unknown,
): DevelopmentBlueprintRecord | null {
  if (!isRecord(value)) return null
  const stringFields = [
    'id',
    'user_id',
    'idea_id',
    'improved_project_id',
    'generation_key',
    'created_at',
    'updated_at',
  ] as const
  if (
    stringFields.some((field) => !isString(value[field])) ||
    !isInteger(value.version) ||
    !isEnum(value.status, ['draft', 'finalized'])
  ) return null
  const blueprint = parseDevelopmentBlueprint(value.blueprint)
  if (!blueprint) return null
  return {
    id: value.id as string,
    user_id: value.user_id as string,
    idea_id: value.idea_id as string,
    improved_project_id: value.improved_project_id as string,
    generation_key: value.generation_key as string,
    version: value.version,
    blueprint,
    status: value.status,
    created_at: value.created_at as string,
    updated_at: value.updated_at as string,
  }
}
