import { getStateData, STATE_OPTIONS } from '../data/stateLookup'
import { fmt } from '../lib/format'
import { formatRate, isLive, type RateSource } from './RateStatus'

interface RateCardProps {
  rate: number
  rateSource: RateSource
  stateCode: string
}

export function RateCard({ rate, rateSource, stateCode }: RateCardProps) {
  const live = isLive(rateSource)
  const data = getStateData(stateCode || 'DEFAULT')
  const stateName = STATE_OPTIONS.find(o => o.value === stateCode)?.label
  const area = stateName ? `${stateName} average` : 'National average'

  return (
    <dl className="rate-card" aria-label="Rate and cost assumptions">
      <div className="rate-card__row">
        <dt>30-year mortgage rate</dt>
        <dd className="rate-card__value">{formatRate(rate)}</dd>
        <dd className="rate-card__note">
          <span className={`rate-dot${live ? ' rate-dot--live' : ''}`} aria-hidden="true" />
          {live ? 'Live from FRED.' : 'Estimate. FRED is unavailable.'}
        </dd>
      </div>
      <div className="rate-card__row">
        <dt>Property tax</dt>
        <dd className="rate-card__value">{(data.taxRate * 100).toFixed(2)}%</dd>
        <dd className="rate-card__note">{area}, per year</dd>
      </div>
      <div className="rate-card__row">
        <dt>Home insurance</dt>
        <dd className="rate-card__value">{fmt(data.monthlyInsurance)}</dd>
        <dd className="rate-card__note">{area}, per month</dd>
      </div>
    </dl>
  )
}
