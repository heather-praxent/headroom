import type { ReactNode, RefObject } from 'react'
import houseUrl from '../assets/house.svg'
import houseRaw from '../assets/house.svg?raw'
import { fmt } from '../lib/format'
import type { SceneGeometry } from '../lib/sceneGeometry'

const HOUSE_RATIO = 1027 / 1000

interface SceneArtProps {
  rootRef: RefObject<HTMLDivElement | null>
  geo: SceneGeometry | null
  sceneHeight: number
  cardHeight: number
  stacked: boolean
  lenderPrice: number
  buffer: number
  comfortOpen: boolean
  popoverId: string
  onComfortClick: () => void
  children?: ReactNode
}

function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#1C1B19" strokeWidth="1.4" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="6.8" />
      <path d="M8 7.2v4M8 4.6v.1" strokeLinecap="round" />
    </svg>
  )
}

export function SceneArt({
  rootRef, geo, sceneHeight, cardHeight, stacked, lenderPrice, buffer,
  comfortOpen, popoverId, onComfortClick, children,
}: SceneArtProps) {

  let comfortAbove = true
  let linesClose = false
  if (geo) {
    const comfortY = sceneHeight - geo.groundOffset - geo.comfortHeight
    const lenderY = sceneHeight - geo.groundOffset - geo.lenderHeight
    const cardTop = sceneHeight - cardHeight
    comfortAbove = comfortY - 7 <= cardTop
    // When the two lines are close, their labels would overlap: the lender label moves aside.
    linesClose = comfortY - lenderY < 105
  }

  return (
    <div className="scene-art" ref={rootRef}>
      {children}
      {geo && (
        <>
          <div
            className="line line--lender"
            style={{ bottom: geo.groundOffset + geo.lenderHeight }}
          >
            <div className={`line__label line__label--lender${stacked ? ' is-above' : ''}${linesClose ? ' is-close' : ''}`}>
              <span className="line__title">A lender might approve*</span>
              <span className="line__sub">{fmt(lenderPrice)}</span>
            </div>
          </div>

          <div
            className="line line--comfort"
            style={{ bottom: geo.groundOffset + geo.comfortHeight }}
          >
            <button
              type="button"
              className={`line__label line__label--comfort${comfortAbove ? ' is-above' : ' is-chip'}${comfortOpen ? ' is-open' : ''}`}
              aria-expanded={comfortOpen}
              aria-controls={popoverId}
              onClick={onComfortClick}
            >
              <span className="line__title">Comfort line <InfoIcon /></span>
              {comfortAbove && <span className="line__sub">Keep {fmt(buffer)} a month free</span>}
            </button>
          </div>

          <div
            className="house"
            aria-hidden="true"
            style={{
              bottom: geo.groundOffset,
              height: geo.houseHeight,
              width: geo.houseHeight * HOUSE_RATIO,
            }}
          >
            <img
              className="house__solid"
              src={houseUrl}
              alt=""
              style={{ clipPath: `inset(${geo.aboveFrac * 100}% 0 0 0)` }}
            />
            <div
              className="house__ghost house__ghost--ink"
              style={{ opacity: 1 - geo.blend, clipPath: `inset(0 0 ${100 - geo.aboveFrac * 100}% 0)` }}
              dangerouslySetInnerHTML={{ __html: houseRaw }}
            />
            <div
              className="house__ghost house__ghost--rust"
              style={{ opacity: geo.blend, clipPath: `inset(0 0 ${100 - geo.aboveFrac * 100}% 0)` }}
              dangerouslySetInnerHTML={{ __html: houseRaw }}
            />
          </div>
        </>
      )}
    </div>
  )
}
