import { getSupabaseClient } from '../lib/supabase'
import { parseOriginalityReport, type OriginalityReport } from '../types/originality'

export class OriginalityAnalysisError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export const originalityService = {
  async getReportForIdea(ideaId: string): Promise<OriginalityReport | null> {
    const { data, error } = await getSupabaseClient()
      .from('originality_reports')
      .select('*')
      .eq('idea_id', ideaId)
      .maybeSingle()
    if (error) throw error
    if (!data) return null

    const report = parseOriginalityReport(data)
    if (!report) throw new Error('The saved originality report has an invalid format.')
    return report
  },

  async analyzeIdea(ideaId: string, refresh = false): Promise<OriginalityReport> {
    const { data, error } = await getSupabaseClient().functions.invoke<unknown>(
      'analyze-idea-originality',
      { body: { idea_id: ideaId, refresh } },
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
          throw new OriginalityAnalysisError(status, body.error)
        }
        throw new OriginalityAnalysisError(status, error.message)
      }
      throw new Error(error.message)
    }

    if (!data || typeof data !== 'object' || !('report' in data)) {
      throw new Error('Originality analysis did not return a saved report.')
    }
    const report = parseOriginalityReport(data.report)
    if (!report || report.idea_id !== ideaId) {
      throw new Error('Originality analysis returned an invalid report.')
    }
    return report
  },
}
