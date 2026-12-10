import { z } from 'npm:zod@3.24.2'

export const improvementRequestSchema = z.object({
  idea_id: z.string().uuid(),
  generation_key: z.string().uuid(),
  mode: z.enum(['improve', 'roadmap']).optional().default('improve'),
  base_version_id: z.string().uuid().optional(),
}).strict().superRefine((request, context) => {
  if (request.mode === 'roadmap' && !request.base_version_id) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'A base version is required to generate a development roadmap.',
      path: ['base_version_id'],
    })
  }
})

export const improvedProposalSchema = z.object({
  improved_title: z.string().trim().min(3).max(160),
  improved_description: z.string().trim().min(20).max(2000),
  problem_statement: z.string().trim().min(20).max(2500),
  proposed_solution: z.string().trim().min(20).max(2500),
  target_audience: z.string().trim().min(3).max(500),
  domain: z.string().trim().min(2).max(100),
  project_type: z.enum(['Software', 'Hardware', 'Hybrid']),
  key_features: z.array(z.object({
    name: z.string().trim().min(2).max(140),
    description: z.string().trim().min(10).max(500),
    priority: z.enum(['high', 'medium', 'low']),
  }).strict()).min(3).max(10),
  differentiators: z.array(z.object({
    feature: z.string().trim().min(2).max(180),
    explanation: z.string().trim().min(10).max(1000),
    supporting_source_ids: z.array(z.string().trim().min(1).max(20)).max(10),
    implementation_approach: z.string().trim().min(10).max(1000),
  }).strict()).min(1).max(8),
  innovation_strategy: z.string().trim().min(10).max(2000),
  technologies: z.array(z.string().trim().min(1).max(80)).min(1).max(12),
  required_skills: z.array(z.string().trim().min(1).max(80)).min(1).max(12),
  mvp_features: z.array(z.object({
    name: z.string().trim().min(2).max(140),
    description: z.string().trim().min(10).max(500),
    estimated_hours: z.number().int().min(1).max(480),
  }).strict()).min(1).max(8),
  roadmap: z.array(z.object({
    phase: z.enum(['Hackathon MVP', 'Optional advanced features', 'Future enhancements']),
    tasks: z.array(z.string().trim().min(3).max(300)).min(1).max(8),
    estimated_hours: z.number().int().min(1).max(2000),
  }).strict()).length(3),
  technical_challenges: z.array(z.object({
    challenge: z.string().trim().min(5).max(500),
    impact: z.string().trim().min(5).max(500),
    mitigation: z.string().trim().min(5).max(700),
  }).strict()).max(8),
  improvement_summary: z.string().trim().min(10).max(3000),
}).strict()

export type ImprovedProposal = z.infer<typeof improvedProposalSchema>
export type ImprovementRequest = z.infer<typeof improvementRequestSchema>

export function fitsAvailableTime(proposal: ImprovedProposal, availableHours: number): boolean {
  const mvpHours = proposal.mvp_features.reduce((total, feature) => total + feature.estimated_hours, 0)
  return proposal.roadmap[0].phase === 'Hackathon MVP' &&
    proposal.roadmap[0].estimated_hours <= availableHours &&
    mvpHours <= availableHours
}

export function referencesKnownSources(
  proposal: ImprovedProposal,
  sourceIds: string[],
): boolean {
  const allowedIds = new Set(sourceIds)
  return proposal.differentiators.every((item) =>
    item.supporting_source_ids.every((sourceId) => allowedIds.has(sourceId)),
  )
}
