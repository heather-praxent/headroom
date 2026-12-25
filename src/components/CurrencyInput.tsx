import { useState, useId } from 'react'

interface CurrencyInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  hint?: string
  className?: string
  muted?: boolean
}

function formatDollar(raw: string): string {
  const num = parseFloat(raw.replace(/[$,]/g, ''))
  if (isNaN(num)) return raw
  return '$' + Math.round(num).toLocaleString('en-US')
}

function validate(value: string, required: boolean): string | null {
  const stripped = value.replace(/[$,]/g, '').trim()
  if (required && stripped === '') return 'This field is required'
  if (stripped !== '' && isNaN(parseFloat(stripped))) return 'Enter a valid dollar amount'
  return null
}

export function CurrencyInput({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  hint,
  className,
  muted = false,
}: CurrencyInputProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const [touched, setTouched] = useState(false)
  const [focused, setFocused] = useState(false)

  const error = touched ? validate(value, required) : null

  function handleFocus() {
    setFocused(true)
    // Strip formatting while editing
    const num = parseFloat(value.replace(/[$,]/g, ''))
    if (!isNaN(num)) onChange(String(Math.round(num)))
  }

  function handleBlur() {
    setFocused(false)
    setTouched(true)
    if (value.trim() !== '') {
      onChange(formatDollar(value))
    }
  }

  return (
    <div className={`field${error ? ' field--error' : ''}${className ? ' ' + className : ''}`}>
      <label htmlFor={id} className="field__label">
        {label}
        {required && <span className="field__required" aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        className={`field__input${muted ? ' field__input--muted' : ''}`}
        value={focused ? value.replace(/[$,]/g, '') : value}
        placeholder={placeholder}
        required={required}
        aria-required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={[error ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined}
        onChange={e => onChange(e.target.value)}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
      {hint && !error && (
        <span id={hintId} className="field__hint">{hint}</span>
      )}
      {error && (
        <span id={errorId} className="field__error" role="alert">{error}</span>
      )}
    </div>
  )
}
