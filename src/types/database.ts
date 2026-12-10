export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: '12'
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          email: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string
          email?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          email?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_requests: {
        Row: {
          id: string
          user_id: string
          domains: string[]
          project_type: string
          programming_languages: string[]
          technical_skills: string[]
          experience_level: string
          technologies: string[]
          interests: string[]
          team_size: string
          duration_hours: number
          duration_label: string
          budget: string | null
          available_resources: string[]
          additional_requirements: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          domains: string[]
          project_type: string
          programming_languages?: string[]
          technical_skills?: string[]
          experience_level: string
          technologies?: string[]
          interests?: string[]
          team_size: string
          duration_hours: number
          duration_label: string
          budget?: string | null
          available_resources?: string[]
          additional_requirements?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          domains?: string[]
          project_type?: string
          programming_languages?: string[]
          technical_skills?: string[]
          experience_level?: string
          technologies?: string[]
          interests?: string[]
          team_size?: string
          duration_hours?: number
          duration_label?: string
          budget?: string | null
          available_resources?: string[]
          additional_requirements?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'project_requests_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      generated_ideas: {
        Row: {
          id: string
          user_id: string
          request_id: string
          generation_model: string | null
          title: string
          description: string
          domain: string
          project_type: string
          difficulty: string
          feasibility_score: number
          innovation_score: number
          skill_match_score: number
          estimated_hours: number
          technologies: string[]
          features: Json
          details: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          request_id: string
          generation_model?: string | null
          title: string
          description: string
          domain: string
          project_type: string
          difficulty: string
          feasibility_score: number
          innovation_score: number
          skill_match_score: number
          estimated_hours: number
          technologies?: string[]
          features?: Json
          details?: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          request_id?: string
          generation_model?: string | null
          title?: string
          description?: string
          domain?: string
          project_type?: string
          difficulty?: string
          feasibility_score?: number
          innovation_score?: number
          skill_match_score?: number
          estimated_hours?: number
          technologies?: string[]
          features?: Json
          details?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'generated_ideas_request_id_user_id_fkey'
            columns: ['request_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'project_requests'
            referencedColumns: ['id', 'user_id']
          },
        ]
      }
      saved_ideas: {
        Row: {
          id: string
          user_id: string
          idea_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          idea_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          idea_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'saved_ideas_idea_id_user_id_fkey'
            columns: ['idea_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'generated_ideas'
            referencedColumns: ['id', 'user_id']
          },
        ]
      }
      idea_evaluations: {
        Row: {
          id: string
          idea_id: string
          user_id: string
          feasibility_score: number
          innovation_score: number
          skill_match_score: number
          time_suitability_score: number
          problem_relevance_score: number
          resource_compatibility_score: number
          final_score: number
          created_at: string
        }
        Insert: {
          id?: string
          idea_id: string
          user_id: string
          feasibility_score: number
          innovation_score: number
          skill_match_score: number
          time_suitability_score: number
          problem_relevance_score?: number
          resource_compatibility_score: number
          final_score: number
          created_at?: string
        }
        Update: {
          id?: string
          idea_id?: string
          user_id?: string
          feasibility_score?: number
          innovation_score?: number
          skill_match_score?: number
          time_suitability_score?: number
          problem_relevance_score?: number
          resource_compatibility_score?: number
          final_score?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'idea_evaluations_idea_id_user_id_fkey'
            columns: ['idea_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'generated_ideas'
            referencedColumns: ['id', 'user_id']
          },
        ]
      }
      project_roadmaps: {
        Row: {
          id: string
          idea_id: string
          user_id: string
          roadmap: Json
          created_at: string
        }
        Insert: {
          id?: string
          idea_id: string
          user_id: string
          roadmap: Json
          created_at?: string
        }
        Update: {
          id?: string
          idea_id?: string
          user_id?: string
          roadmap?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'project_roadmaps_idea_id_user_id_fkey'
            columns: ['idea_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'generated_ideas'
            referencedColumns: ['id', 'user_id']
          },
        ]
      }
      originality_reports: {
        Row: {
          id: string
          user_id: string
          idea_id: string
          similarity_level: string
          evidence_confidence: string
          executive_summary: string
          closest_matches: Json
          common_patterns: Json
          differentiation_opportunities: Json
          validation_questions: Json
          sources: Json
          search_queries: string[]
          limitations: string
          searched_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          idea_id: string
          similarity_level: string
          evidence_confidence: string
          executive_summary: string
          closest_matches?: Json
          common_patterns?: Json
          differentiation_opportunities?: Json
          validation_questions?: Json
          sources?: Json
          search_queries?: string[]
          limitations: string
          searched_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          idea_id?: string
          similarity_level?: string
          evidence_confidence?: string
          executive_summary?: string
          closest_matches?: Json
          common_patterns?: Json
          differentiation_opportunities?: Json
          validation_questions?: Json
          sources?: Json
          search_queries?: string[]
          limitations?: string
          searched_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'originality_reports_idea_owner_fkey'
            columns: ['idea_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'generated_ideas'
            referencedColumns: ['id', 'user_id']
          },
        ]
      }
      improved_projects: {
        Row: {
          id: string
          user_id: string
          idea_id: string
          originality_report_id: string
          generation_key: string
          version: number
          is_saved: boolean
          improved_title: string
          improved_description: string
          problem_statement: string
          proposed_solution: string
          target_audience: string
          domain: string
          project_type: string
          key_features: Json
          differentiators: Json
          innovation_strategy: string
          technologies: string[]
          required_skills: string[]
          mvp_features: Json
          roadmap: Json
          technical_challenges: Json
          evidence_references: Json
          improvement_summary: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          idea_id: string
          originality_report_id: string
          generation_key: string
          version: number
          is_saved?: boolean
          improved_title: string
          improved_description: string
          problem_statement: string
          proposed_solution: string
          target_audience: string
          domain: string
          project_type: string
          key_features: Json
          differentiators: Json
          innovation_strategy: string
          technologies: string[]
          required_skills: string[]
          mvp_features: Json
          roadmap: Json
          technical_challenges: Json
          evidence_references: Json
          improvement_summary: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          idea_id?: string
          originality_report_id?: string
          generation_key?: string
          version?: number
          is_saved?: boolean
          improved_title?: string
          improved_description?: string
          problem_statement?: string
          proposed_solution?: string
          target_audience?: string
          domain?: string
          project_type?: string
          key_features?: Json
          differentiators?: Json
          innovation_strategy?: string
          technologies?: string[]
          required_skills?: string[]
          mvp_features?: Json
          roadmap?: Json
          technical_challenges?: Json
          evidence_references?: Json
          improvement_summary?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'improved_projects_idea_owner_fkey'
            columns: ['idea_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'generated_ideas'
            referencedColumns: ['id', 'user_id']
          },
          {
            foreignKeyName: 'improved_projects_report_owner_fkey'
            columns: ['originality_report_id', 'idea_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'originality_reports'
            referencedColumns: ['id', 'idea_id', 'user_id']
          },
        ]
      }
      development_blueprints: {
        Row: {
          id: string
          user_id: string
          idea_id: string
          improved_project_id: string
          generation_key: string
          version: number
          blueprint: Json
          status: 'draft' | 'finalized'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          idea_id: string
          improved_project_id: string
          generation_key: string
          version: number
          blueprint: Json
          status?: 'draft' | 'finalized'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          idea_id?: string
          improved_project_id?: string
          generation_key?: string
          version?: number
          blueprint?: Json
          status?: 'draft' | 'finalized'
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'development_blueprints_idea_owner_fkey'
            columns: ['idea_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'generated_ideas'
            referencedColumns: ['id', 'user_id']
          },
          {
            foreignKeyName: 'development_blueprints_improved_project_owner_fkey'
            columns: ['improved_project_id', 'idea_id', 'user_id']
            isOneToOne: false
            referencedRelation: 'improved_projects'
            referencedColumns: ['id', 'idea_id', 'user_id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      persist_generated_ideas: {
        Args: {
          p_request_id: string
          p_ideas: Json
        }
        Returns: Json
      }
      finalize_development_blueprint: {
        Args: {
          p_blueprint_id: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert']
