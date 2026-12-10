import { X } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'

type TagInputProps = {
  id: string
  label: string
  hint?: string
  placeholder: string
  value: string[]
  suggestions?: string[]
  onChange: (value: string[]) => void
}

function TagInput({
  id,
  label,
  hint,
  placeholder,
  value,
  suggestions = [],
  onChange,
}: TagInputProps) {
  const [draft, setDraft] = useState('')
  const [activeSuggestion, setActiveSuggestion] = useState(0)
  const matchingSuggestions = draft.trim()
    ? suggestions
      .filter((suggestion) =>
        suggestion.toLocaleLowerCase().includes(draft.trim().toLocaleLowerCase()),
      )
      .filter((suggestion) =>
        !value.some((tag) => tag.toLocaleLowerCase() === suggestion.toLocaleLowerCase()),
      )
    : []

  function addTag(rawValue: string) {
    const tag = rawValue.trim().replace(/,$/, '')
    if (!tag || value.some((existing) => existing.toLocaleLowerCase() === tag.toLocaleLowerCase())) {
      setDraft('')
      return
    }

    onChange([...value, tag])
    setDraft('')
    setActiveSuggestion(0)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && matchingSuggestions.length > 0) {
      event.preventDefault()
      setActiveSuggestion((current) => (current + 1) % matchingSuggestions.length)
      return
    }

    if (event.key === 'ArrowUp' && matchingSuggestions.length > 0) {
      event.preventDefault()
      setActiveSuggestion(
        (current) => (current - 1 + matchingSuggestions.length) % matchingSuggestions.length,
      )
      return
    }

    if (event.key === 'Escape') {
      setDraft('')
      return
    }

    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addTag(event.key === 'Enter' && matchingSuggestions.length > 0
        ? matchingSuggestions[activeSuggestion]
        : draft)
    }

    if (event.key === 'Backspace' && !draft && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div className="discovery-label tag-field">
      <label htmlFor={id}>{label}</label>
      {hint && <span className="field-hint">{hint}</span>}
      <div className="tag-autocomplete">
        <div className="tag-input-shell">
          <div className="tag-list">
            {value.map((tag) => (
              <span className="input-tag" key={tag}>
                {tag}
                <button
                  aria-label={`Remove ${tag}`}
                  onClick={() => onChange(value.filter((item) => item !== tag))}
                  type="button"
                >
                  <X aria-hidden="true" />
                </button>
              </span>
            ))}
            <input
              aria-activedescendant={matchingSuggestions.length > 0
                ? `${id}-suggestion-${activeSuggestion}`
                : undefined}
              aria-autocomplete="list"
              aria-controls={`${id}-suggestions`}
              aria-expanded={matchingSuggestions.length > 0}
              autoComplete="off"
              id={id}
              onBlur={() => draft.trim() && addTag(draft)}
              onChange={(event) => {
                setDraft(event.target.value)
                setActiveSuggestion(0)
              }}
              onKeyDown={handleKeyDown}
              placeholder={value.length ? 'Add another…' : placeholder}
              role="combobox"
              value={draft}
            />
          </div>
        </div>
        {matchingSuggestions.length > 0 && (
          <ul className="tag-suggestions" id={`${id}-suggestions`} role="listbox">
            {matchingSuggestions.map((suggestion, index) => (
              <li key={suggestion} role="presentation">
                <button
                  aria-selected={index === activeSuggestion}
                  className={index === activeSuggestion ? 'is-active' : ''}
                  id={`${id}-suggestion-${index}`}
                  onClick={() => addTag(suggestion)}
                  onMouseDown={(event) => event.preventDefault()}
                  role="option"
                  type="button"
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default TagInput
