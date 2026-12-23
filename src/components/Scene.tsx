import { useEffect, useRef } from 'react'
import { zoneToY, type ComfortResult } from '../lib/calculator'
import type { LenderResult } from '../lib/calculator'
import { GapTooltip } from './GapTooltip'

interface SceneProps {
  comfort: ComfortResult | null
  lender: LenderResult | null
  takeHome: number
  rate: number
  rateSource: 'live' | 'cached' | 'fallback'
}

function fmt(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US')
}

export function Scene({ comfort, lender, takeHome, rate, rateSource }: SceneProps) {
  const balloonRef = useRef<SVGGElement>(null)
  const balloonY = useRef(110)
  const targetY = useRef(110)
  const rafRef = useRef<number>(0)
  const reduce = useRef(false)

  // Track reduced-motion preference
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    reduce.current = mq.matches
    const handler = (e: MediaQueryListEvent) => { reduce.current = e.matches }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  // Update target when comfort zone changes
  useEffect(() => {
    const newTarget = comfort ? zoneToY(comfort.zone) : 110
    targetY.current = newTarget
    if (reduce.current) {
      balloonY.current = newTarget
      balloonRef.current?.setAttribute('transform', `translate(620, ${newTarget})`)
      return
    }
    if (rafRef.current) return
    function step() {
      const diff = targetY.current - balloonY.current
      if (Math.abs(diff) < 0.5) {
        balloonY.current = targetY.current
        balloonRef.current?.setAttribute('transform', `translate(620, ${balloonY.current})`)
        rafRef.current = 0
        return
      }
      balloonY.current += diff * (1 - Math.exp(-1 / (0.35 * 60)))
      balloonRef.current?.setAttribute('transform', `translate(620, ${balloonY.current})`)
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(rafRef.current); rafRef.current = 0 }
  }, [comfort?.zone])

  const bufferAmount = takeHome > 0 ? takeHome * 0.20 : 0
  const comfortLineY = 185

  return (
    <div className="scene-wrap">
      <svg
        className="scene-svg"
        viewBox="0 0 800 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        {/* Sky */}
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c8b8e8" />
            <stop offset="45%" stopColor="#d4a8c0" />
            <stop offset="80%" stopColor="#e8c090" />
            <stop offset="100%" stopColor="#d4a870" />
          </linearGradient>
        </defs>
        <rect width="800" height="300" fill="url(#sky)" />

        {/* Sun */}
        <circle cx="540" cy="210" r="38" fill="#f0c060" opacity="0.7" />

        {/* Hills — back */}
        <path
          d="M-10 220 Q100 160 200 200 Q320 240 420 185 Q520 130 620 190 Q720 240 820 200 L820 310 L-10 310 Z"
          fill="#8878a8" opacity="0.5"
        />
        {/* Hills — mid */}
        <path
          d="M-10 250 Q80 210 180 240 Q300 270 400 230 Q500 195 580 235 Q680 265 820 230 L820 310 L-10 310 Z"
          fill="#6a5e88" opacity="0.7"
        />
        {/* Hills — front */}
        <path
          d="M-10 275 Q60 255 150 265 Q250 275 320 265 Q400 255 480 268 Q560 278 650 265 Q730 255 820 268 L820 310 L-10 310 Z"
          fill="#3e3458" opacity="0.9"
        />

        {/* Trees */}
        <polygon points="680,270 690,245 700,270" fill="#2a2040" />
        <polygon points="698,268 710,238 722,268" fill="#2a2040" />
        <polygon points="718,270 728,248 738,270" fill="#2a2040" />

        {/* House */}
        <rect x="490" y="258" width="34" height="22" fill="#2a2040" />
        <polygon points="484,258 507,242 530,258" fill="#342a50" />
        <rect x="496" y="263" width="8" height="7" fill="#f0c060" opacity="0.8" />
        <rect x="510" y="263" width="8" height="7" fill="#f0c060" opacity="0.4" />

        {/* Comfort line */}
        <line
          x1="0" y1={comfortLineY} x2="800" y2={comfortLineY}
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="1.2"
          strokeDasharray="6 5"
        />

        {/* Balloon */}
        <g ref={balloonRef} transform="translate(620, 110)">
          <ellipse cx="0" cy="-28" rx="22" ry="28" fill="#4466cc" />
          <ellipse cx="0" cy="-28" rx="8" ry="28" fill="#ffffff" opacity="0.6" />
          <ellipse cx="-13" cy="-28" rx="5" ry="27" fill="#2244aa" opacity="0.4" />
          <ellipse cx="13" cy="-28" rx="5" ry="27" fill="#2244aa" opacity="0.4" />
          <path d="M-22,-28 Q-22,-2 0,4 Q22,-2 22,-28" fill="#4466cc" />
          <line x1="-10" y1="4" x2="-8" y2="16" stroke="#c09050" strokeWidth="1" />
          <line x1="10" y1="4" x2="8" y2="16" stroke="#c09050" strokeWidth="1" />
          <line x1="-4" y1="5" x2="-4" y2="16" stroke="#c09050" strokeWidth="1" />
          <line x1="4" y1="5" x2="4" y2="16" stroke="#c09050" strokeWidth="1" />
          <rect x="-10" y="16" width="20" height="13" rx="2" fill="#c09050" />
          <line x1="-5" y1="16" x2="-5" y2="29" stroke="#a07040" strokeWidth="1" />
          <line x1="5" y1="16" x2="5" y2="29" stroke="#a07040" strokeWidth="1" />
        </g>
      </svg>

      {/* Comfort line label */}
      {bufferAmount > 0 && (
        <div className="comfort-label" style={{ top: comfortLineY - 22 }}>
          Comfort line · keep {fmt(bufferAmount)}/mo for life
        </div>
      )}

      {/* Numbers overlay */}
      <div className="scene-overlay" aria-live="polite" aria-atomic="true">
        {comfort ? (
          <>
            <p className="scene-label">You can comfortably buy a home up to</p>
            <p className="scene-price">{fmt(comfort.comfortPrice)}</p>
            {lender && (
              <GapTooltip
                comfortPrice={comfort.comfortPrice}
                lenderPrice={lender.lenderPrice}
              />
            )}
          </>
        ) : (
          <>
            <p className="scene-label">Enter your details below</p>
            <p className="scene-price scene-price--empty">—</p>
          </>
        )}
      </div>

      {/* Breathe card */}
      {comfort && takeHome > 0 && (
        <div className="breathe-card">
          <strong>Room to breathe</strong>
          <span>
            {fmt(comfort.monthlyHousing)}/mo leaves{' '}
            <strong>{fmt(comfort.leftover)}</strong> for everything else.
          </span>
        </div>
      )}

      {/* Rate label */}
      <div className="rate-label">
        {rateSource === 'fallback'
          ? `Using estimated rate · ${rate}% (30-yr fixed)`
          : `Current 30-yr rate: ${rate}% via FRED`}
      </div>
    </div>
  )
}
