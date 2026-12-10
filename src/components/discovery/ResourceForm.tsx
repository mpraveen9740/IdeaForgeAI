import type { ProjectBrief } from '../../types/project'

type ResourceFormProps = {
  value: ProjectBrief
  errors: {
    teamSize?: string
    developmentTime?: string
  }
  onChange: <K extends keyof ProjectBrief>(key: K, value: ProjectBrief[K]) => void
}

function ResourceForm({ value, errors, onChange }: ResourceFormProps) {
  return (
    <div className="discovery-field">
      <div className="field-heading">
        <div>
          <span className="field-label">What resources can you work with?</span>
          <span className="field-hint">
            These details help keep your project scope realistic.
          </span>
        </div>
      </div>
      <div className="resource-form-grid">
        <label className="discovery-label" htmlFor="team-size">
          Team size <span className="required-mark">*</span>
          <select
            aria-required="true"
            id="team-size"
            onChange={(event) => onChange('teamSize', event.target.value)}
            value={value.teamSize}
          >
            <option value="">Select team size</option>
            <option value="Just me">Just me</option>
            <option value="2–3 people">2–3 people</option>
            <option value="4–6 people">4–6 people</option>
            <option value="7+ people">7+ people</option>
          </select>
          {errors.teamSize && <span className="field-error">{errors.teamSize}</span>}
        </label>
        <label className="discovery-label" htmlFor="development-time">
          Available development time <span className="required-mark">*</span>
          <select
            aria-required="true"
            id="development-time"
            onChange={(event) => onChange('developmentTime', event.target.value)}
            value={value.developmentTime}
          >
            <option value="">Select a time frame</option>
            <option value="A few days">A few days</option>
            <option value="1–2 weeks">1–2 weeks</option>
            <option value="3–6 weeks">3–6 weeks</option>
            <option value="2–3 months">2–3 months</option>
            <option value="More than 3 months">More than 3 months</option>
          </select>
          {errors.developmentTime && (
            <span className="field-error">{errors.developmentTime}</span>
          )}
        </label>
        <label className="discovery-label" htmlFor="budget">
          Budget
          <select
            id="budget"
            onChange={(event) => onChange('budget', event.target.value)}
            value={value.budget}
          >
            <option value="">Select a budget range</option>
            <option value="No budget">No budget</option>
            <option value="Under $100">Under $100</option>
            <option value="$100–$500">$100–$500</option>
            <option value="$500–$2,000">$500–$2,000</option>
            <option value="Over $2,000">Over $2,000</option>
            <option value="Not sure yet">Not sure yet</option>
          </select>
        </label>
        <label className="discovery-label" htmlFor="hardware-resources">
          Available hardware and resources
          <textarea
            id="hardware-resources"
            maxLength={500}
            onChange={(event) => onChange('hardwareResources', event.target.value)}
            placeholder="List any devices, equipment, APIs or other resources you can use."
            rows={3}
            value={value.hardwareResources}
          />
        </label>
      </div>
    </div>
  )
}

export default ResourceForm
