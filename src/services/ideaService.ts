import { getSupabaseClient } from '../lib/supabase'
import type { Tables, TablesInsert } from '../types/database'

export type GeneratedIdea = Tables<'generated_ideas'>
export type GeneratedIdeaInsert = TablesInsert<'generated_ideas'>
export type IdeaEvaluation = Tables<'idea_evaluations'>

export const ideaService = {
  async createIdea(idea: GeneratedIdeaInsert): Promise<GeneratedIdea> {
    const { data, error } = await getSupabaseClient()
      .from('generated_ideas')
      .insert(idea)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async listIdeas(): Promise<GeneratedIdea[]> {
    const { data, error } = await getSupabaseClient()
      .from('generated_ideas')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  async getIdea(ideaId: string): Promise<GeneratedIdea> {
    const { data, error } = await getSupabaseClient()
      .from('generated_ideas')
      .select('*')
      .eq('id', ideaId)
      .single()

    if (error) throw error
    return data
  },

  async listIdeasForRequest(requestId: string): Promise<GeneratedIdea[]> {
    const { data, error } = await getSupabaseClient()
      .from('generated_ideas')
      .select('*')
      .eq('request_id', requestId)
      .order('created_at', { ascending: true })

    if (error) throw error
    return data
  },

  async listEvaluations(ideaIds: string[]): Promise<IdeaEvaluation[]> {
    if (!ideaIds.length) return []

    const { data, error } = await getSupabaseClient()
      .from('idea_evaluations')
      .select('*')
      .in('idea_id', ideaIds)

    if (error) throw error
    return data
  },

  async getEvaluation(ideaId: string): Promise<IdeaEvaluation | null> {
    const { data, error } = await getSupabaseClient()
      .from('idea_evaluations')
      .select('*')
      .eq('idea_id', ideaId)
      .maybeSingle()

    if (error) throw error
    return data
  },

  async getIdeasByIds(ideaIds: string[]): Promise<GeneratedIdea[]> {
    if (!ideaIds.length) return []

    const { data, error } = await getSupabaseClient()
      .from('generated_ideas')
      .select('*')
      .in('id', ideaIds)

    if (error) throw error
    return data
  },

  async getIdeaCount(): Promise<number> {
    const { count, error } = await getSupabaseClient()
      .from('generated_ideas')
      .select('id', { count: 'exact', head: true })

    if (error) throw error
    return count ?? 0
  },

  async updateIdea(
    ideaId: string,
    updates: Partial<Omit<GeneratedIdeaInsert, 'id' | 'user_id' | 'request_id'>>,
  ): Promise<GeneratedIdea> {
    const { data, error } = await getSupabaseClient()
      .from('generated_ideas')
      .update(updates)
      .eq('id', ideaId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async deleteIdea(ideaId: string): Promise<void> {
    const { error } = await getSupabaseClient()
      .from('generated_ideas')
      .delete()
      .eq('id', ideaId)

    if (error) throw error
  },
}
