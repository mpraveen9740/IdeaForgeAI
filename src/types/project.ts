export const projectDomains = [
  'Artificial Intelligence',
  'Healthcare',
  'Agriculture',
  'Education',
  'Environment',
  'Internet of Things',
  'Blockchain',
  'Business',
  'Smart Cities',
  'Social Impact',
  'Other',
] as const

export type ProjectDomain = (typeof projectDomains)[number]
export type ProjectType = 'Software' | 'Hardware' | 'Hybrid'
export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced'

export interface ProjectBrief {
  domains: ProjectDomain[]
  otherDomain: string
  projectType: ProjectType | ''
  programmingLanguages: string[]
  technicalSkills: string[]
  experienceLevel: ExperienceLevel | ''
  preferredTechnologies: string[]
  areasOfInterest: string[]
  teamSize: string
  developmentTime: string
  budget: string
  hardwareResources: string
  additionalRequirements: string
}

export function createEmptyProjectBrief(): ProjectBrief {
  return {
    domains: [],
    otherDomain: '',
    projectType: '',
    programmingLanguages: [],
    technicalSkills: [],
    experienceLevel: '',
    preferredTechnologies: [],
    areasOfInterest: [],
    teamSize: '',
    developmentTime: '',
    budget: '',
    hardwareResources: '',
    additionalRequirements: '',
  }
}
