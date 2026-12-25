import { fmt } from '../lib/format'
import type { PriceCheck, ComfortZone } from '../lib/calculator'
import { CurrencyInput } from './CurrencyInput'

interface HomePriceCardProps {
  priceText: string
  edited: boolean
  price: number
  comfortPrice: number
  sliderMax: number
  check: PriceCheck
  zone: ComfortZone
  onPriceText: (v: string) => void
  onSlider: (n: number) => void
  onReset: () => void
}

const ZONE_TITLE: Record<ComfortZone, string> = {
  comfortable: 'Room to breathe',
  tight: 'Getting tight',
  toomuch: 'Too far',
}

function zoneDetail(zone: ComfortZone, c: PriceCheck): string {
  if (zone === 'comfortable') {
    return `${fmt(c.monthlyHousing)} a month leaves ${fmt(Math.max(0, c.leftover))} for everything else.`
  }
  if (c.leftover < 0) {
    return `${fmt(c.monthlyHousing)} a month is ${fmt(-c.leftover)} more than your month has room for.`
  }
  return `${fmt(c.monthlyHousing)} a month leaves ${fmt(c.leftover)}. That's ${fmt(c.shortfall)} less than the ${fmt(c.buffer)} you wanted to keep free.`
}

export function HomePriceCard({
  priceText, edited, price, comfortPrice, sliderMax, check, zone,
  onPriceText, onSlider, onReset,
}: HomePriceCardProps) {
  const clamped = Math.min(Math.max(price, 0), sliderMax)
  const pct = sliderMax > 0 ? (clamped / sliderMax) * 100 : 0
  const comfortPct = sliderMax > 0 ? Math.min(100, (comfortPrice / sliderMax) * 100) : 0
  const over = price > comfortPrice

  return (
    <div className="card">
      <CurrencyInput
        label="Home price you're considering"
        value={priceText}
        onChange={onPriceText}
        className="field--price"
        muted={!edited}
      />

      <div className="slider" style={{ ['--pct' as string]: `${pct}%`, ['--fill' as string]: over ? 'var(--rust)' : 'var(--ink)' }}>
        <input
          type="range"
          className="slider__input"
          min={0}
          max={sliderMax}
          step={1000}
          value={clamped}
          aria-label="Home price you're considering"
          aria-valuetext={fmt(clamped)}
          onChange={e => onSlider(Number(e.target.value))}
        />
        <span className="slider__tick" style={{ left: `${comfortPct}%` }} aria-hidden="true" />
      </div>

      <p className="card__helper">
        {edited ? (
          <button type="button" className="link-button" onClick={onReset}>
            Back to my comfortable price
          </button>
        ) : (
          'Slide, type, or drag the roof.'
        )}
      </p>

      <div className="zone" aria-live="polite" aria-atomic="true">
        <p className={`zone__title${zone === 'comfortable' ? '' : ' zone__title--rust'}`}>{ZONE_TITLE[zone]}</p>
        <p className="zone__detail">{zoneDetail(zone, check)}</p>
      </div>
    </div>
  )
}
