import { getSupabaseClient } from '../lib/supabase'
import { parseImprovedProject, type ImprovedProject } from '../types/improvement'

export type ImprovementMode = 'improve' | 'roadmap'

export class ImprovementGenerationError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function parseProjectOrThrow(value: unknown): ImprovedProject {
  const project = parseImprovedProject(value)
  if (!project) throw new Error('The saved improved project has an invalid format.')
  return project
}

export const improvedProjectService = {
  async generate(
    ideaId: string,
    generationKey: string,
    mode: ImprovementMode = 'improve',
    baseVersionId?: string,
  ): Promise<ImprovedProject> {
    const { data, error } = await getSupabaseClient().functions.invoke<unknown>(
      'improve-project',
      {
        body: {
          idea_id: ideaId,
          generation_key: generationKey,
          mode,
          ...(baseVersionId ? { base_version_id: baseVersionId } : {}),
        },
      },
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
          throw new ImprovementGenerationError(status, body.error)
        }
        throw new ImprovementGenerationError(status, error.message)
      }
      throw new Error(error.message)
    }

    if (!data || typeof data !== 'object' || !('project' in data)) {
      throw new Error('Project improvement did not return a saved version.')
    }
    const project = parseProjectOrThrow(data.project)
    if (project.idea_id !== ideaId) {
      throw new Error('Project improvement returned a version for a different idea.')
    }
    return project
  },

  async getVersion(ideaId: string, projectId: string): Promise<ImprovedProject> {
    const { data, error } = await getSupabaseClient()
      .from('improved_projects')
      .select('*')
      .eq('idea_id', ideaId)
      .eq('id', projectId)
      .maybeSingle()
    if (error) throw error
    if (!data) throw new Error('Improved project version not found.')
    return parseProjectOrThrow(data)
  },

  async listVersions(ideaId: string): Promise<ImprovedProject[]> {
    const { data, error } = await getSupabaseClient()
      .from('improved_projects')
      .select('*')
      .eq('idea_id', ideaId)
      .order('version', { ascending: false })
    if (error) throw error
    return data.map(parseProjectOrThrow)
  },

  async saveVersion(projectId: string): Promise<ImprovedProject> {
    const { data, error } = await getSupabaseClient()
      .from('improved_projects')
      .update({ is_saved: true })
      .eq('id', projectId)
      .select('*')
      .single()
    if (error) throw error
    return parseProjectOrThrow(data)
  },
}
