import { useState, useEffect, useCallback, useId, useRef } from 'react'
import { Header } from './components/Header'
import { Hatch } from './components/Hatch'
import { RateCard } from './components/RateCard'
import { HeroBlock } from './components/HeroBlock'
import { SceneArt } from './components/SceneArt'
import { HomePriceCard } from './components/HomePriceCard'
import { ComfortPopover } from './components/ComfortPopover'
import { InputForm } from './components/InputForm'
import { LifeEvents } from './components/LifeEvents'
import { RightPanel } from './components/RightPanel'
import { Breakdown } from './components/Breakdown'
import { calcBreakdown } from './lib/breakdown'
import { formatRate, isLive, type RateSource } from './components/RateStatus'
import { getStateData, STATE_OPTIONS } from './data/stateLookup'
import {
  calcComfort, calcLenderMax, evaluatePrice,
  type LifeEventFlags, type ComfortZone,
} from './lib/calculator'
import { fmt, parseMoney } from './lib/format'
import { useElementHeight, useMediaQuery } from './lib/hooks'
import { sceneGeometry, DESKTOP_SCENE, STACK_SCENE } from './lib/sceneGeometry'
import type { AppInputs } from './types'
import './App.css'

const EXAMPLE_INPUTS: AppInputs = {
  takeHome: '$6,400',
  annualIncome: '$98,000',
  debt: '$320',
  downPayment: '$40,000',
  expenses: '$2,700',
  stateCode: 'TX',
}

const EMPTY_INPUTS: AppInputs = {
  takeHome: '',
  annualIncome: '',
  debt: '',
  downPayment: '',
  expenses: '',
  stateCode: '',
}

const NO_EVENTS: LifeEventFlags = {
  taxInsuranceIncrease: false,
  homeRepair: false,
  carRepair: false,
  fewerHours: false,
}

const FALLBACK_RATE = 7.0
const CARD_HEIGHT_DESKTOP = 310
const CARD_HEIGHT_STACK = 300

export default function App() {
  const [inputs, setInputs] = useState<AppInputs>(EXAMPLE_INPUTS)
  const [events, setEvents] = useState<LifeEventFlags>(NO_EVENTS)
  const [priceText, setPriceText] = useState('')   // '' = follow the comfortable price
  const [comfortOpen, setComfortOpen] = useState(false)
  const [rate, setRate] = useState(FALLBACK_RATE)
  const [rateSource, setRateSource] = useState<RateSource>('fallback')

  const popoverId = useId()
  const sceneRef = useRef<HTMLDivElement>(null)
  const comfortBtnFocus = useRef(false)
  const sceneHeight = useElementHeight(sceneRef)
  const isDesktop = useMediaQuery('(min-width: 1100px)')
  const isPhone = useMediaQuery('(max-width: 599px)')

  useEffect(() => {
    fetch('/api/rate')
      .then(r => r.json())
      .then(data => {
        if (typeof data.rate === 'number') {
          setRate(data.rate)
          setRateSource(data.source)
        }
      })
      .catch(() => {/* keep fallback */})
  }, [])

  const handleInputChange = useCallback((field: keyof AppInputs, value: string) => {
    setInputs(prev => ({ ...prev, [field]: value }))
  }, [])

  const handleEventToggle = useCallback((event: keyof LifeEventFlags) => {
    setEvents(prev => ({ ...prev, [event]: !prev[event] }))
  }, [])

  const parsed = {
    takeHome: parseMoney(inputs.takeHome),
    debt: parseMoney(inputs.debt),
    downPayment: parseMoney(inputs.downPayment),
    expenses: parseMoney(inputs.expenses),
    annualRate: rate / 100,
    stateCode: inputs.stateCode || 'DEFAULT',
  }

  const hasRequiredInputs = parsed.takeHome > 0 && inputs.stateCode !== ''
  const comfort = hasRequiredInputs ? calcComfort(parsed, events) : null
  const baseline = hasRequiredInputs ? calcComfort(parsed, NO_EVENTS) : null
  const lender = hasRequiredInputs ? calcLenderMax(parsed, events) : null

  // The price being considered follows the no-events comfortable price until the user edits it.
  const defaultPrice = baseline?.comfortPrice ?? 0
  const edited = priceText.trim() !== ''
  const price = edited ? parseMoney(priceText) : defaultPrice
  const priceDisplay = edited ? priceText : fmt(defaultPrice)

  const handlePriceText = useCallback((v: string) => {
    // Focusing or blurring the untouched field re-sends the same number: ignore it.
    if (priceText === '' && parseMoney(v) === defaultPrice) return
    setPriceText(v)
  }, [priceText, defaultPrice])

  const sliderMax = lender ? Math.max(1000, Math.round((lender.lenderPrice * 1.3) / 1000) * 1000) : 0
  const check = evaluatePrice(price, parsed, events)
  const breakdown = comfort && lender ? calcBreakdown(price, parsed, events) : null

  let zone: ComfortZone = 'comfortable'
  if (comfort && lender) {
    if (price > lender.lenderPrice) zone = 'toomuch'
    else if (price > comfort.comfortPrice) zone = 'tight'
  }

  const stacked = !isDesktop
  const frac = stacked ? STACK_SCENE : DESKTOP_SCENE
  const geo = comfort && lender
    ? sceneGeometry({
        price,
        comfort: comfort.comfortPrice,
        lender: lender.lenderPrice,
        sceneHeight,
        ...frac,
      })
    : null

  const eventCount = Object.values(events).filter(Boolean).length
  const live = isLive(rateSource)
  const stateData = getStateData(inputs.stateCode || 'DEFAULT')
  const stateName = STATE_OPTIONS.find(o => o.value === inputs.stateCode)?.label

  function closeComfort() {
    setComfortOpen(false)
    comfortBtnFocus.current = true
  }

  useEffect(() => {
    if (!comfortOpen && comfortBtnFocus.current) {
      comfortBtnFocus.current = false
      document.querySelector<HTMLButtonElement>('.line__label--comfort')?.focus()
    }
  }, [comfortOpen])

  return (
    <div className="app">
      <Header rate={rate} rateSource={rateSource} />
      <Hatch />

      <main className="main">
        <div className="scene-slot">
          <SceneArt
            rootRef={sceneRef}
            geo={geo}
            sceneHeight={sceneHeight}
            cardHeight={stacked ? CARD_HEIGHT_STACK : CARD_HEIGHT_DESKTOP}
            stacked={stacked}
            lenderPrice={lender?.lenderPrice ?? 0}
            buffer={check.buffer}
            comfortOpen={comfortOpen}
            popoverId={popoverId}
            onComfortClick={() => setComfortOpen(o => !o)}
          >
            {!isPhone && (
              <div className="rate-slot">
                <RateCard rate={rate} rateSource={rateSource} stateCode={inputs.stateCode} />
              </div>
            )}
          </SceneArt>
        </div>

        <div className="stage">
          <HeroBlock
            comfortPrice={comfort ? comfort.comfortPrice : null}
            lenderPrice={lender ? lender.lenderPrice : null}
          />
          {comfort && lender && (
            comfortOpen ? (
              <ComfortPopover id={popoverId} buffer={check.buffer} onClose={closeComfort} />
            ) : (
              <HomePriceCard
                priceText={priceDisplay}
                edited={edited}
                price={price}
                comfortPrice={comfort.comfortPrice}
                sliderMax={sliderMax}
                check={check}
                zone={zone}
                onPriceText={handlePriceText}
                onSlider={n => setPriceText(fmt(n))}
                onReset={() => setPriceText('')}
              />
            )
          )}
        </div>

        <RightPanel
          eventCount={eventCount}
          budget={
            <InputForm
              inputs={inputs}
              onChange={handleInputChange}
              onClear={() => { setInputs(EMPTY_INPUTS); setPriceText(''); setComfortOpen(false) }}
            />
          }
          life={
            <LifeEvents
              events={events}
              onToggle={handleEventToggle}
              onClear={() => setEvents(NO_EVENTS)}
              comfortPrice={comfort ? comfort.comfortPrice : null}
              baselinePrice={baseline ? baseline.comfortPrice : null}
            />
          }
          note={
            isPhone ? (
              <p className="phone-note">
                Using {live ? 'the current' : 'an estimated'} {formatRate(rate)} rate for a 30-year
                fixed loan, {(stateData.taxRate * 100).toFixed(2)}% property tax and{' '}
                {fmt(stateData.monthlyInsurance)} a month for home insurance
                {stateName ? ` (${stateName} averages)` : ' (national averages)'}.
              </p>
            ) : null
          }
        />

        {breakdown && <Breakdown result={breakdown} downPayment={parsed.downPayment} />}
      </main>

      <Hatch />
      <footer className="footer" role="contentinfo">
        <p id="lender-note">
          * The lender estimate assumes your home costs and debts take up no more than 43% of your
          take-home pay. Real lenders use gross income, so their actual approval may differ.
        </p>
        <p>This tool is for educational purposes only and does not constitute financial advice.
        Estimates use simplified assumptions. Consult a licensed financial advisor before
        making housing decisions.</p>
        <p>This product uses the FRED® API but is not endorsed or certified by the Federal Reserve Bank of St. Louis. By using Headroom, you agree to the <a href="https://fred.stlouisfed.org/docs/api/terms_of_use.html" target="_blank" rel="noopener noreferrer">FRED® API Terms of Use</a>.</p>
      </footer>
    </div>
  )
}
