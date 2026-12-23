import type { LifeEventFlags } from '../lib/calculator'

interface ChipDef {
  key: keyof LifeEventFlags
  label: string
  detail: string
}

const CHIPS: ChipDef[] = [
  { key: 'taxInsuranceIncrease', label: '🏠 Taxes & insurance increase', detail: '+$140/mo' },
  { key: 'homeRepair',           label: '🔧 Unexpected home repair',      detail: '+$200/mo' },
  { key: 'carRepair',            label: '🚗 Car repair bill',             detail: '+$180/mo' },
  { key: 'fewerHours',           label: '⏳ Fewer work hours',            detail: '−20% income' },
]

interface LifeEventChipsProps {
  events: LifeEventFlags
  onToggle: (key: keyof LifeEventFlags) => void
}

export function LifeEventChips({ events, onToggle }: LifeEventChipsProps) {
  return (
    <section className="life-section" aria-label="What if something changes?">
      <div className="life-title">What if something changes?</div>
      <div className="life-chips" role="group" aria-label="Life event scenarios">
        {CHIPS.map(chip => {
          const active = events[chip.key]
          return (
            <button
              key={chip.key}
              type="button"
              role="switch"
              aria-checked={active}
              className={`chip${active ? ' chip--active' : ''}`}
              onClick={() => onToggle(chip.key)}
            >
              {chip.label}
              <span className="chip__detail">{chip.detail}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
