import { getSupabaseClient } from '../lib/supabase'
import {
  parseDevelopmentBlueprintRecord,
  type DevelopmentBlueprintRecord,
} from '../types/developmentBlueprint'

export class BlueprintGenerationError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function parseBlueprintOrThrow(value: unknown): DevelopmentBlueprintRecord {
  const blueprint = parseDevelopmentBlueprintRecord(value)
  if (!blueprint) throw new Error('The saved development blueprint has an invalid format.')
  return blueprint
}

export const developmentBlueprintService = {
  async generate(
    improvedProjectId: string,
    generationKey: string,
  ): Promise<DevelopmentBlueprintRecord> {
    const { data, error } = await getSupabaseClient().functions.invoke<unknown>(
      'generate-development-blueprint',
      { body: { improved_project_id: improvedProjectId, generation_key: generationKey } },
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
          throw new BlueprintGenerationError(status, body.error)
        }
        throw new BlueprintGenerationError(status, error.message)
      }
      throw new Error(error.message)
    }

    if (!data || typeof data !== 'object' || !('blueprint' in data)) {
      throw new Error('Blueprint generation did not return a saved version.')
    }
    const blueprint = parseBlueprintOrThrow(data.blueprint)
    if (blueprint.improved_project_id !== improvedProjectId) {
      throw new Error('Blueprint generation returned a version for a different improved project.')
    }
    return blueprint
  },

  async getVersion(
    improvedProjectId: string,
    blueprintId: string,
  ): Promise<DevelopmentBlueprintRecord> {
    const { data, error } = await getSupabaseClient()
      .from('development_blueprints')
      .select('*')
      .eq('improved_project_id', improvedProjectId)
      .eq('id', blueprintId)
      .maybeSingle()
    if (error) throw error
    if (!data) throw new Error('Development blueprint version not found.')
    return parseBlueprintOrThrow(data)
  },

  async listVersions(improvedProjectId: string): Promise<DevelopmentBlueprintRecord[]> {
    const { data, error } = await getSupabaseClient()
      .from('development_blueprints')
      .select('*')
      .eq('improved_project_id', improvedProjectId)
      .order('version', { ascending: false })
    if (error) throw error
    return data.map(parseBlueprintOrThrow)
  },

  async finalize(blueprintId: string): Promise<DevelopmentBlueprintRecord> {
    const { data: finalizedId, error } = await getSupabaseClient()
      .rpc('finalize_development_blueprint', { p_blueprint_id: blueprintId })
    if (error) throw error
    if (!finalizedId) throw new Error('The selected development blueprint was not finalized.')

    const { data, error: readError } = await getSupabaseClient()
      .from('development_blueprints')
      .select('*')
      .eq('id', finalizedId)
      .single()
    if (readError) throw readError
    return parseBlueprintOrThrow(data)
  },
}
