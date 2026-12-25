import { useId, useState } from 'react'
import { CurrencyInput } from './CurrencyInput'
import { STATE_OPTIONS } from '../data/stateLookup'
import type { AppInputs } from '../types'

interface InputFormProps {
  inputs: AppInputs
  onChange: (field: keyof AppInputs, value: string) => void
  onClear: () => void
}

export function InputForm({ inputs, onChange, onClear }: InputFormProps) {
  const stateId = useId()
  const stateErrorId = `${stateId}-error`
  const [stateTouched, setStateTouched] = useState(false)
  const stateError = stateTouched && inputs.stateCode === ''

  return (
    <section className="budget" aria-label="Your financial details">
      <div className="budget__top">
        <p className="budget__intro">Change any number to make it yours.</p>
        <button type="button" className="link-button link-button--lg" onClick={onClear}>
          Clear all
        </button>
      </div>

      <div className="budget__fields">
        <CurrencyInput
          label="Monthly take-home pay"
          value={inputs.takeHome}
          onChange={v => onChange('takeHome', v)}
          placeholder="$6,400"
          required
          hint="After taxes and deductions"
        />

        <div className="budget__pair">
          <div className={`field${stateError ? ' field--error' : ''}`}>
            <label htmlFor={stateId} className="field__label">
              State <span className="field__required" aria-hidden="true"> *</span>
            </label>
            <select
              id={stateId}
              className="field__input field__select"
              value={inputs.stateCode}
              onChange={e => onChange('stateCode', e.target.value)}
              aria-required="true"
              aria-invalid={stateError ? 'true' : undefined}
              aria-describedby={stateError ? stateErrorId : undefined}
              onBlur={() => setStateTouched(true)}
            >
              <option value="">Select…</option>
              {STATE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {stateError && (
              <span id={stateErrorId} className="field__error" role="alert">Please select a state</span>
            )}
          </div>

          <CurrencyInput
            label="Down payment"
            value={inputs.downPayment}
            onChange={v => onChange('downPayment', v)}
            placeholder="$40,000"
          />
        </div>

        <CurrencyInput
          label="Monthly debt payments"
          value={inputs.debt}
          onChange={v => onChange('debt', v)}
          placeholder="$320"
          hint="Car, student loans, credit cards"
        />

        <CurrencyInput
          label="Monthly non-housing expenses"
          value={inputs.expenses}
          onChange={v => onChange('expenses', v)}
          placeholder="$2,700"
          hint="Food, utilities, subscriptions"
        />

        <CurrencyInput
          label="Annual income (before tax)"
          value={inputs.annualIncome}
          onChange={v => onChange('annualIncome', v)}
          placeholder="$98,000"
          hint="Optional. Context only, not used in the estimate."
          muted
        />
      </div>
    </section>
  )
}
