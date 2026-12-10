import { getSupabaseClient } from '../lib/supabase'
import { ideaService, type GeneratedIdea } from './ideaService'
import type { Tables } from '../types/database'

export type SavedIdea = {
  id: string
  created_at: string
  idea: GeneratedIdea
}

export const savedIdeaService = {
  async listSavedIdeas(): Promise<SavedIdea[]> {
    const { data, error } = await getSupabaseClient()
      .from('saved_ideas')
      .select('id, idea_id, created_at')
      .order('created_at', { ascending: false })

    if (error) throw error
    const ideas = await ideaService.getIdeasByIds(data.map((saved) => saved.idea_id))
    const ideasById = new Map(ideas.map((idea) => [idea.id, idea]))

    return data.flatMap((saved) => {
      const idea = ideasById.get(saved.idea_id)
      return idea ? [{ id: saved.id, created_at: saved.created_at, idea }] : []
    })
  },

  async saveIdea(ideaId: string, userId: string): Promise<Tables<'saved_ideas'>> {
    const { data, error } = await getSupabaseClient()
      .from('saved_ideas')
      .upsert(
        { idea_id: ideaId, user_id: userId },
        { onConflict: 'user_id,idea_id', ignoreDuplicates: true },
      )
      .select()
      .maybeSingle()

    if (error) throw error
    if (data) return data

    const { data: existing, error: lookupError } = await getSupabaseClient()
      .from('saved_ideas')
      .select('*')
      .eq('idea_id', ideaId)
      .eq('user_id', userId)
      .single()

    if (lookupError) throw lookupError
    return existing
  },

  async listSavedIdeaIds(): Promise<string[]> {
    const { data, error } = await getSupabaseClient()
      .from('saved_ideas')
      .select('idea_id')

    if (error) throw error
    return data.map((saved) => saved.idea_id)
  },

  async removeSavedIdea(savedIdeaId: string): Promise<void> {
    const { error } = await getSupabaseClient()
      .from('saved_ideas')
      .delete()
      .eq('id', savedIdeaId)

    if (error) throw error
  },

  async getSavedIdeaCount(): Promise<number> {
    const { count, error } = await getSupabaseClient()
      .from('saved_ideas')
      .select('id', { count: 'exact', head: true })

    if (error) throw error
    return count ?? 0
  },
}
