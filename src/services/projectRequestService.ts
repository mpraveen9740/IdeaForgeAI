import { getSupabaseClient } from '../lib/supabase'
import type { ProjectBrief } from '../types/project'
import type { Tables, TablesInsert } from '../types/database'

export type ProjectRequest = Tables<'project_requests'>
export type ProjectRequestInsert = TablesInsert<'project_requests'>
export type ProjectRequestUpdate = Partial<
  Omit<ProjectRequestInsert, 'id' | 'user_id'>
>

const durationHours: Record<string, number> = {
  'A few days': 24,
  '1–2 weeks': 80,
  '3–6 weeks': 160,
  '2–3 months': 320,
  'More than 3 months': 480,
}

export function toProjectRequestInsert(
  brief: ProjectBrief,
  userId: string,
): ProjectRequestInsert {
  if (!brief.domains.length) {
    throw new Error('Choose at least one project domain.')
  }
  if (brief.domains.includes('Other') && !brief.otherDomain.trim()) {
    throw new Error('Enter the other project domain you have in mind.')
  }
  if (!brief.projectType || !brief.experienceLevel) {
    throw new Error('Complete the project type and experience level fields.')
  }
  if (!brief.teamSize || !brief.developmentTime) {
    throw new Error('Complete the team size and available time fields.')
  }

  const domains = brief.domains.map((domain) =>
    domain === 'Other' ? brief.otherDomain.trim() : domain,
  ).filter(Boolean)

  if (!domains.length) throw new Error('Enter a valid project domain.')

  const hours = durationHours[brief.developmentTime]
  if (!hours) throw new Error('Select a valid available development time.')

  return {
    user_id: userId,
    domains,
    project_type: brief.projectType,
    programming_languages: brief.programmingLanguages.map((value) => value.trim()).filter(Boolean),
    technical_skills: brief.technicalSkills.map((value) => value.trim()).filter(Boolean),
    experience_level: brief.experienceLevel,
    technologies: brief.preferredTechnologies.map((value) => value.trim()).filter(Boolean),
    interests: brief.areasOfInterest.map((value) => value.trim()).filter(Boolean),
    team_size: brief.teamSize,
    duration_hours: hours,
    duration_label: brief.developmentTime,
    budget: brief.budget || null,
    available_resources: brief.hardwareResources.trim()
      ? [brief.hardwareResources.trim()]
      : [],
    additional_requirements: brief.additionalRequirements.trim(),
  }
}

export const projectRequestService = {
  async createProjectRequest(
    brief: ProjectBrief,
    userId: string,
  ): Promise<ProjectRequest> {
    const payload = toProjectRequestInsert(brief, userId)
    const { data, error } = await getSupabaseClient()
      .from('project_requests')
      .insert(payload)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async listProjectRequests(limit?: number): Promise<ProjectRequest[]> {
    let query = getSupabaseClient()
      .from('project_requests')
      .select('*')
      .order('created_at', { ascending: false })

    if (limit !== undefined) query = query.limit(limit)

    const { data, error } = await query
    if (error) throw error
    return data
  },

  async getProjectRequest(requestId: string): Promise<ProjectRequest> {
    const { data, error } = await getSupabaseClient()
      .from('project_requests')
      .select('*')
      .eq('id', requestId)
      .maybeSingle()

    if (error) throw error
    if (!data) throw new Error('Project request not found.')
    return data
  },

  async updateProjectRequest(
    requestId: string,
    updates: ProjectRequestUpdate,
  ): Promise<ProjectRequest> {
    const { data, error } = await getSupabaseClient()
      .from('project_requests')
      .update(updates)
      .eq('id', requestId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async deleteProjectRequest(requestId: string): Promise<void> {
    const { data, error } = await getSupabaseClient()
      .from('project_requests')
      .delete()
      .eq('id', requestId)
      .select('id')
      .maybeSingle()

    if (error) throw error
    if (!data) throw new Error('Project request not found or could not be deleted.')
  },

  async getProjectRequestCount(): Promise<number> {
    const { count, error } = await getSupabaseClient()
      .from('project_requests')
      .select('id', { count: 'exact', head: true })

    if (error) throw error
    return count ?? 0
  },
}
