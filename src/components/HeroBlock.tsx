import { fmt } from '../lib/format'
import { GapTooltip } from './GapTooltip'

interface HeroBlockProps {
  comfortPrice: number | null
  lenderPrice: number | null
}

export function HeroBlock({ comfortPrice, lenderPrice }: HeroBlockProps) {
  return (
    <div className="hero" aria-live="polite" aria-atomic="true">
      {comfortPrice !== null ? (
        <>
          <p className="hero__intro">In this example, you could comfortably buy up to</p>
          <p className="hero__price">{fmt(comfortPrice)}</p>
          {comfortPrice === 0 && (
            <p className="hero__note">With your current expenses, buying may not be affordable right now.</p>
          )}
          {lenderPrice !== null && (
            <GapTooltip comfortPrice={comfortPrice} lenderPrice={lenderPrice} />
          )}
        </>
      ) : (
        <>
          <p className="hero__intro">Enter your take-home pay and state to begin</p>
          <p className="hero__price hero__price--empty">&mdash;</p>
        </>
      )}
    </div>
  )
}
