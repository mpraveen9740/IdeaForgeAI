type AdditionalRequirementsProps = {
  value: string
  onChange: (value: string) => void
}

function AdditionalRequirements({
  value,
  onChange,
}: AdditionalRequirementsProps) {
  return (
    <div className="discovery-field">
      <label className="field-label" htmlFor="additional-requirements">
        What would make this project meaningful to you?
      </label>
      <p className="field-hint requirements-hint">
        Describe problems you care about, preferred outcomes, constraints or
        anything else you would want considered.
      </p>
      <textarea
        className="requirements-textarea"
        id="additional-requirements"
        maxLength={2000}
        onChange={(event) => onChange(event.target.value)}
        placeholder="I’m interested in… I’d like the project to…"
        rows={8}
        value={value}
      />
      <div className="requirements-footer">
        <span>This step is optional. You can add detail later.</span>
        <span>{value.length}/2000</span>
      </div>
    </div>
  )
}

export default AdditionalRequirements
