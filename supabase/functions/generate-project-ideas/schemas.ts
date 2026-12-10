import { z } from 'npm:zod@3.24.2'

export const projectIdeaSchema = z.object({
  title: z.string().trim().min(5).max(100),
  short_description: z.string().trim().min(20).max(500),
  problem_statement: z.string().trim().min(30).max(2500),
  proposed_solution: z.string().trim().min(30).max(2500),
  target_audience: z.string().trim().min(3).max(500),
  domain: z.string().trim().min(2).max(100),
  project_type: z.enum(['Software', 'Hardware', 'Hybrid']),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  estimated_hours: z.number().int().min(1).max(2000),
  required_skills: z.array(z.string().trim().min(1).max(80)).min(1).max(12),
  technologies: z.array(z.string().trim().min(1).max(80)).min(1).max(12),
  key_features: z.array(z.string().trim().min(3).max(300)).min(3).max(8),
  innovation_explanation: z.string().trim().min(20).max(1500),
  feasibility_explanation: z.string().trim().min(20).max(1500),
  implementation_approach: z.string().trim().min(30).max(3000),
  resource_requirements: z.string().trim().min(10).max(1500),
  evaluation_analysis: z.object({
    problem_relevance_score: z.number().min(0).max(100),
    problem_relevance_rationale: z.string().trim().min(20).max(1000),
    innovation_potential_score: z.number().min(0).max(100),
    innovation_potential_rationale: z.string().trim().min(20).max(1000),
  }).strict(),
}).strict()

export const projectIdeasSchema = z.array(projectIdeaSchema).length(5)

export type ProjectIdea = z.infer<typeof projectIdeaSchema>

export const projectRequestBodySchema = z.object({
  project_request_id: z.string().uuid(),
}).strict()
