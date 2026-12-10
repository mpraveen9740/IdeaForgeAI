import {
  Blocks,
  BrainCircuit,
  BriefcaseBusiness,
  Building2,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Leaf,
  MoreHorizontal,
  Sprout,
  type LucideIcon,
} from 'lucide-react'
import type { ProjectDomain } from '../../types/project'

const domainIcons: Record<ProjectDomain, LucideIcon> = {
  'Artificial Intelligence': BrainCircuit,
  Healthcare: HeartPulse,
  Agriculture: Sprout,
  Education: GraduationCap,
  Environment: Leaf,
  'Internet of Things': Blocks,
  Blockchain: Blocks,
  Business: BriefcaseBusiness,
  'Smart Cities': Building2,
  'Social Impact': HandHeart,
  Other: MoreHorizontal,
}

type DomainSelectorProps = {
  value: ProjectDomain[]
  otherDomain: string
  error?: string
  onChange: (domains: ProjectDomain[]) => void
  onOtherDomainChange: (value: string) => void
}

function DomainSelector({
  value,
  otherDomain,
  error,
  onChange,
  onOtherDomainChange,
}: DomainSelectorProps) {
  function toggleDomain(domain: ProjectDomain) {
    onChange(
      value.includes(domain)
        ? value.filter((selected) => selected !== domain)
        : [...value, domain],
    )
  }

  return (
    <div className="discovery-field">
      <div className="field-heading">
        <div>
          <span className="field-label">
            Choose your domains <span className="required-mark">*</span>
          </span>
          <span className="field-hint">Select all that interest you.</span>
        </div>
        <span className="field-count">{value.length} selected</span>
      </div>
      <div aria-label="Project domains" className="domain-options">
        {(Object.keys(domainIcons) as ProjectDomain[]).map((domain) => {
          const Icon = domainIcons[domain]
          const selected = value.includes(domain)

          return (
            <button
              aria-pressed={selected}
              className={`choice-card domain-choice${selected ? ' is-selected' : ''}`}
              key={domain}
              onClick={() => toggleDomain(domain)}
              type="button"
            >
              <span className="choice-icon">
                <Icon aria-hidden="true" />
              </span>
              <span>{domain}</span>
              <span aria-hidden="true" className="choice-check" />
            </button>
          )
        })}
      </div>
      {value.includes('Other') && (
        <label className="discovery-label other-domain-field" htmlFor="other-domain">
          What domain did you have in mind?
          <input
            aria-required="true"
            autoComplete="off"
            id="other-domain"
            maxLength={80}
            onChange={(event) => onOtherDomainChange(event.target.value)}
            placeholder="e.g. space exploration"
            value={otherDomain}
          />
        </label>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  )
}

export default DomainSelector
