import { formatRate, isLive, type RateSource } from './RateStatus'

interface HeaderProps {
  rate: number
  rateSource: RateSource
}

function Logo() {
  return (
    <svg className="logo" width="26" height="30" viewBox="0 0 26 30" aria-hidden="true" focusable="false">
      <path d="M13 1.5 24.5 11v18.5h-23V11z" fill="#1C1B19" stroke="#1C1B19" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="10" y="19" width="6" height="10.5" fill="#F1EEE8" />
    </svg>
  )
}

export function Header({ rate, rateSource }: HeaderProps) {
  const live = isLive(rateSource)
  return (
    <header className="site-header">
      <div className="site-header__brand">
        <Logo />
        <h1 className="site-header__title">Headroom</h1>
      </div>
      <p className="site-header__tagline">How much home can you comfortably afford?</p>
      <p className="site-header__rate">
        <span>30-year rate {formatRate(rate)}</span>
        <span className="rate-dot-line">
          <span className={`rate-dot${live ? ' rate-dot--live' : ''}`} aria-hidden="true" />
          {live ? 'Live' : 'Estimate'}
        </span>
      </p>
    </header>
  )
}
