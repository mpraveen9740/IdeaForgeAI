import { z } from 'npm:zod@3.24.2'

export const requestSchema = z.object({
  idea_id: z.string().uuid(),
  refresh: z.boolean().optional().default(false),
}).strict()

export const sourceSchema = z.object({
  source_id: z.string().min(1).max(20),
  title: z.string().min(1).max(300),
  url: z.string().url().max(2048),
  snippet: z.string().max(1600),
  relevance_score: z.number().min(0).max(1),
  published_date: z.string().max(80).nullable(),
  domain: z.string().min(1).max(255),
}).strict()

export const analysisSchema = z.object({
  similarity_level: z.enum(['low', 'medium', 'high', 'insufficient_evidence']),
  evidence_confidence: z.enum(['low', 'medium', 'high']),
  executive_summary: z.string().trim().min(1).max(3000),
  closest_matches: z.array(z.object({
    source_id: z.string().min(1).max(20),
    similarity_level: z.enum(['low', 'medium', 'high']),
    similarities: z.array(z.string().trim().min(1).max(500)).max(8),
    differences: z.array(z.string().trim().min(1).max(500)).max(8),
    explanation: z.string().trim().min(1).max(1500),
  }).strict()).max(5),
  common_patterns: z.array(z.string().trim().min(1).max(500)).max(10),
  differentiation_opportunities: z.array(z.object({
    title: z.string().trim().min(1).max(180),
    rationale: z.string().trim().min(1).max(1000),
    suggested_implementation: z.string().trim().min(1).max(1500),
  }).strict()).max(8),
  validation_questions: z.array(z.string().trim().min(1).max(500)).max(10),
  limitations: z.string().trim().min(1).max(2000),
}).strict()

export type Analysis = z.infer<typeof analysisSchema>
export type ResearchSource = z.infer<typeof sourceSchema>

export function referencesKnownSources(
  analysis: Analysis,
  sources: Pick<ResearchSource, 'source_id'>[],
): boolean {
  const sourceIds = new Set(sources.map((source) => source.source_id))
  return analysis.closest_matches.every((match) => sourceIds.has(match.source_id))
}
