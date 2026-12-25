import { fmt } from '../lib/format'
import type { BreakdownKey, BreakdownResult } from '../lib/breakdown'

interface BreakdownProps {
  result: BreakdownResult
  downPayment: number
}

const COLOR: Record<BreakdownKey, string> = {
  mortgage: '#1C1B19',
  tax: '#4D5A86',
  insurance: '#8A98C9',
  pmi: '#C5CBE2',
  debt: '#8A8377',
  expenses: '#CBC5B8',
  events: '#A5371F',
  leftover: '#FFFEFB',
}

function pct(amount: number, total: number): string {
  return total > 0 ? `${Math.round((amount / total) * 100)}%` : '0%'
}

export function Breakdown({ result, downPayment }: BreakdownProps) {
  const { items, takeHome, leftover, pmiApplies } = result
  const total = items.reduce((s, i) => s + i.amount, 0)
  const headingId = 'breakdown-heading'

  return (
    <section className="breakdown" aria-labelledby={headingId}>
      <h2 className="breakdown__title" id={headingId}>
        Where your {fmt(takeHome)} goes, with {fmt(leftover)} left over
      </h2>

      <div className="breakdown__bar" aria-hidden="true">
        {items.map(i => (
          <div
            key={i.key}
            className="breakdown__seg"
            style={{ width: `${total > 0 ? (i.amount / total) * 100 : 0}%`, background: COLOR[i.key] }}
          />
        ))}
      </div>

      <dl className="breakdown__legend">
        {items.map(i => (
          <div key={i.key} className="breakdown__item">
            <dt>
              <span className="breakdown__swatch" style={{ background: COLOR[i.key] }} aria-hidden="true" />
              {i.label}
            </dt>
            <dd>
              <span className="breakdown__amount">{fmt(i.amount)}</span>
              <span className="breakdown__pct">{pct(i.amount, takeHome)}</span>
            </dd>
          </div>
        ))}
      </dl>

      {pmiApplies && (
        <p className="breakdown__note">
          Mortgage insurance applies because {fmt(downPayment)} is less than 20% of the home
          price. It drops off at 20% equity.
        </p>
      )}
    </section>
  )
}
