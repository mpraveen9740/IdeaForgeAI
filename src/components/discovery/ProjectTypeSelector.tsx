import { Cpu, Layers3, Monitor } from 'lucide-react'
import type { ProjectType } from '../../types/project'

const projectTypes: {
  value: ProjectType
  title: string
  description: string
  icon: typeof Monitor
}[] = [
  {
    value: 'Software',
    title: 'Software',
    description: 'Web, mobile, data or other digital experiences.',
    icon: Monitor,
  },
  {
    value: 'Hardware',
    title: 'Hardware',
    description: 'Physical devices, electronics or embedded systems.',
    icon: Cpu,
  },
  {
    value: 'Hybrid',
    title: 'Hybrid',
    description: 'A connected combination of software and hardware.',
    icon: Layers3,
  },
]

type ProjectTypeSelectorProps = {
  value: ProjectType | ''
  error?: string
  onChange: (value: ProjectType) => void
}

function ProjectTypeSelector({
  value,
  error,
  onChange,
}: ProjectTypeSelectorProps) {
  return (
    <div className="discovery-field">
      <div className="field-heading">
        <div>
          <span className="field-label">
            What would you like to build? <span className="required-mark">*</span>
          </span>
          <span className="field-hint">Choose the format that best fits your idea.</span>
        </div>
      </div>
      <div aria-label="Project type" className="project-type-options">
        {projectTypes.map(({ value: option, title, description, icon: Icon }) => {
          const selected = value === option
          return (
            <button
              aria-pressed={selected}
              className={`choice-card project-type-card${selected ? ' is-selected' : ''}`}
              key={option}
              onClick={() => onChange(option)}
              type="button"
            >
              <span className="choice-icon">
                <Icon aria-hidden="true" />
              </span>
              <span className="project-type-copy">
                <strong>{title}</strong>
                <span>{description}</span>
              </span>
              <span aria-hidden="true" className="choice-check" />
            </button>
          )
        })}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  )
}

export default ProjectTypeSelector
