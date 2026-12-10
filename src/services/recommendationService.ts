import { getSupabaseClient } from '../lib/supabase'

type RecommendationResponse = {
  recommendations: Array<{ id: string }>
}

export class RecommendationGenerationError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function isRecommendationResponse(value: unknown): value is RecommendationResponse {
  if (!value || typeof value !== 'object' || !('recommendations' in value)) return false
  const recommendations = value.recommendations
  return Array.isArray(recommendations) &&
    recommendations.length === 5 &&
    recommendations.every((idea) =>
      typeof idea === 'object' &&
      idea !== null &&
      'id' in idea &&
      typeof idea.id === 'string',
    )
}

export const recommendationService = {
  async generateProjectIdeas(projectRequestId: string): Promise<void> {
    const { data, error } = await getSupabaseClient().functions.invoke<unknown>(
      'generate-project-ideas',
      { body: { project_request_id: projectRequestId } },
    )

    if (error) {
      if (error.context instanceof Response) {
        const status = error.context.status
        let body: unknown
        try {
          body = await error.context.clone().json()
        } catch {
          body = null
        }
        if (
          body &&
          typeof body === 'object' &&
          'error' in body &&
          typeof body.error === 'string'
        ) {
          throw new RecommendationGenerationError(status, body.error)
        }
        if (status === 503) {
          throw new RecommendationGenerationError(
            status,
            'The AI service is temporarily busy. Please retry recommendations shortly.',
          )
        }
        throw new RecommendationGenerationError(status, error.message)
      }
      throw new Error(error.message)
    }

    if (!isRecommendationResponse(data)) {
      throw new Error('Recommendation generation did not return five saved ideas.')
    }
  },
}
