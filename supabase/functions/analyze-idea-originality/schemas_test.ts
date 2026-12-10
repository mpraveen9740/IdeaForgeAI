import { analysisSchema, referencesKnownSources, requestSchema } from './schemas.ts'
import type { Analysis } from './schemas.ts'

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message)
}

const validAnalysis: Analysis = {
  similarity_level: 'medium',
  evidence_confidence: 'high',
  executive_summary: 'Several sources describe related workflows, but the implementations differ.',
  closest_matches: [{
    source_id: 'source-1',
    similarity_level: 'medium',
    similarities: ['Both support progress tracking.'],
    differences: ['The available source describes a different audience.'],
    explanation: 'The source discusses similar tracking functionality.',
  }],
  common_patterns: ['Progress tracking is common in the sources.'],
  differentiation_opportunities: [{
    title: 'Focus on the target audience',
    rationale: 'The available evidence describes a broader user group.',
    suggested_implementation: 'Test audience-specific workflows with users.',
  }],
  validation_questions: ['Which workflow is most valuable to the target audience?'],
  limitations: 'The analysis is limited to the snippets returned by public search.',
}

Deno.test('validates structured originality responses and rejects unsupported levels', () => {
  assert(analysisSchema.safeParse(validAnalysis).success, 'Expected valid analysis to pass.')
  assert(
    !analysisSchema.safeParse({ ...validAnalysis, similarity_level: 'original' }).success,
    'Expected an unsupported similarity level to fail.',
  )
})

Deno.test('rejects source references that were not supplied by backend search', () => {
  assert(
    referencesKnownSources(validAnalysis, [{ source_id: 'source-1' }]),
    'Expected supplied source IDs to pass.',
  )
  assert(
    !referencesKnownSources(validAnalysis, [{ source_id: 'source-2' }]),
    'Expected unknown source IDs to fail.',
  )
})

Deno.test('validates authenticated analysis request shape', () => {
  assert(
    requestSchema.safeParse({
      idea_id: '00000000-0000-4000-8000-000000000001',
      refresh: true,
    }).success,
    'Expected valid request to pass.',
  )
  assert(
    !requestSchema.safeParse({
      idea_id: 'not-an-id',
      refresh: 'yes',
    }).success,
    'Expected malformed request to fail.',
  )
})
