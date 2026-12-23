import { useId } from 'react'
import { CurrencyInput } from './CurrencyInput'
import { STATE_OPTIONS } from '../data/stateLookup'
import type { AppInputs } from '../types'

interface InputFormProps {
  inputs: AppInputs
  onChange: (field: keyof AppInputs, value: string) => void
}

export function InputForm({ inputs, onChange }: InputFormProps) {
  const stateId = useId()
  const stateErrorId = `${stateId}-error`

  return (
    <section className="inputs-section" aria-label="Your financial details">
      <div className="inputs-grid">
        <CurrencyInput
          label="Monthly take-home pay"
          value={inputs.takeHome}
          onChange={v => onChange('takeHome', v)}
          placeholder="$5,330"
          required
          hint="Your pay after taxes and deductions"
        />

        <div className={`field${inputs.stateCode === '' ? '' : ''}`}>
          <label htmlFor={stateId} className="field__label">
            State <span className="field__required" aria-hidden="true"> *</span>
          </label>
          <select
            id={stateId}
            className="field__input field__select"
            value={inputs.stateCode}
            onChange={e => onChange('stateCode', e.target.value)}
            aria-required="true"
            aria-describedby={inputs.stateCode === '' ? stateErrorId : undefined}
          >
            <option value="">Select a state…</option>
            {STATE_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <CurrencyInput
          label="Monthly debt payments"
          value={inputs.debt}
          onChange={v => onChange('debt', v)}
          placeholder="$320"
          hint="Car loan, student loan, credit cards…"
        />

        <CurrencyInput
          label="Down payment saved"
          value={inputs.downPayment}
          onChange={v => onChange('downPayment', v)}
          placeholder="$40,000"
        />

        <CurrencyInput
          label="Monthly non-housing expenses"
          value={inputs.expenses}
          onChange={v => onChange('expenses', v)}
          placeholder="$1,680"
          hint="Food, utilities, subscriptions…"
        />

        <CurrencyInput
          label="Annual income (before tax)"
          value={inputs.annualIncome}
          onChange={v => onChange('annualIncome', v)}
          placeholder="$85,000"
          hint="Optional — context only, not used in calculations"
        />
      </div>
    </section>
  )
}
