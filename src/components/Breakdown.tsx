import type { ComfortResult, LifeEventFlags } from '../lib/calculator'
import { LIFE_EVENT_COSTS } from '../lib/calculator'

interface BreakdownProps {
  comfort: ComfortResult
  debt: number
  expenses: number
  takeHome: number
  events: LifeEventFlags
}

function fmt(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US')
}

function pct(n: number, total: number): string {
  if (total <= 0) return '0%'
  return Math.round((n / total) * 100) + '%'
}

export function Breakdown({ comfort, debt, expenses, takeHome, events }: BreakdownProps) {
  const lifeEventCost =
    (events.taxInsuranceIncrease ? LIFE_EVENT_COSTS.taxInsuranceIncrease : 0) +
    (events.homeRepair ? LIFE_EVENT_COSTS.homeRepair : 0) +
    (events.carRepair ? LIFE_EVENT_COSTS.carRepair : 0)

  const housing = comfort.monthlyHousing
  const left = comfort.leftover

  const leftPct = takeHome > 0 ? left / takeHome : 0
  const leftColor =
    leftPct >= 0.22 ? 'var(--ok, #3a7048)' :
    leftPct >= 0.10 ? 'var(--warn, #8a5f1a)' :
    'var(--danger, #b03030)'

  // Bar widths
  const hPct = Math.round((housing / takeHome) * 100)
  const dPct = Math.round((debt / takeHome) * 100)
  const ePct = Math.round((expenses / takeHome) * 100)
  const lePct = Math.round((lifeEventCost / takeHome) * 100)
  const lPct = Math.max(0, 100 - hPct - dPct - ePct - lePct)

  return (
    <section className="breakdown-section" aria-label="Monthly budget breakdown">
      <h2 className="breakdown-title">Where your monthly pay goes</h2>

      {/* Stacked bar */}
      <div className="breakdown-bar" role="presentation" aria-hidden="true">
        <div className="bar-seg" style={{ width: `${hPct}%`, background: '#4466cc' }} />
        <div className="bar-seg" style={{ width: `${dPct}%`, background: '#aa6644' }} />
        <div className="bar-seg" style={{ width: `${ePct}%`, background: '#aa8844' }} />
        {lifeEventCost > 0 && (
          <div className="bar-seg" style={{ width: `${lePct}%`, background: '#8844aa' }} />
        )}
        <div className="bar-seg" style={{ width: `${lPct}%`, background: leftColor }} />
      </div>

      {/* Row list */}
      <div className="breakdown-rows">
        <div className="breakdown-row">
          <span className="dot" style={{ background: '#4466cc' }} aria-hidden="true" />
          <span className="row-label">
            Est. mortgage (P&I + taxes + insurance
            {comfort.monthlyPMI > 0 ? ' + PMI' : ''})
          </span>
          <span className="row-amt">{fmt(housing)}</span>
          <span className="row-pct">{pct(housing, takeHome)}</span>
        </div>

        {comfort.monthlyPMI > 0 && (
          <div className="breakdown-row breakdown-row--sub">
            <span className="dot dot--empty" aria-hidden="true" />
            <span className="row-label row-label--sub">
              Includes PMI · drops off at 20% equity
            </span>
            <span className="row-amt row-amt--sub">{fmt(comfort.monthlyPMI)}</span>
            <span className="row-pct" />
          </div>
        )}

        {debt > 0 && (
          <div className="breakdown-row">
            <span className="dot" style={{ background: '#aa6644' }} aria-hidden="true" />
            <span className="row-label">Existing debt payments</span>
            <span className="row-amt">{fmt(debt)}</span>
            <span className="row-pct">{pct(debt, takeHome)}</span>
          </div>
        )}

        {expenses > 0 && (
          <div className="breakdown-row">
            <span className="dot" style={{ background: '#aa8844' }} aria-hidden="true" />
            <span className="row-label">Monthly expenses</span>
            <span className="row-amt">{fmt(expenses)}</span>
            <span className="row-pct">{pct(expenses, takeHome)}</span>
          </div>
        )}

        {lifeEventCost > 0 && (
          <div className="breakdown-row">
            <span className="dot" style={{ background: '#8844aa' }} aria-hidden="true" />
            <span className="row-label">Life event reserves</span>
            <span className="row-amt">{fmt(lifeEventCost)}</span>
            <span className="row-pct">{pct(lifeEventCost, takeHome)}</span>
          </div>
        )}

        <div className="breakdown-row breakdown-row--remaining">
          <span className="dot" style={{ background: leftColor }} aria-hidden="true" />
          <span className="row-label row-label--remaining">Left for life</span>
          <span className="row-amt" style={{ color: leftColor }}>{fmt(left)}</span>
          <span className="row-pct">{pct(left, takeHome)}</span>
        </div>
      </div>
    </section>
  )
}
