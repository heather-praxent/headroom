import { useState, useEffect, useCallback } from 'react'
import { Scene } from './components/Scene'
import { InputForm } from './components/InputForm'
import { LifeEventChips } from './components/LifeEventChips'
import { Breakdown } from './components/Breakdown'
import { calcComfort, calcLenderMax, type LifeEventFlags } from './lib/calculator'
import type { AppInputs } from './types'
import './App.css'

const DEFAULT_INPUTS: AppInputs = {
  takeHome: '',
  annualIncome: '',
  debt: '',
  downPayment: '',
  expenses: '',
  stateCode: '',
}

const DEFAULT_EVENTS: LifeEventFlags = {
  taxInsuranceIncrease: false,
  homeRepair: false,
  carRepair: false,
  fewerHours: false,
}

const FALLBACK_RATE = 7.0

export default function App() {
  const [inputs, setInputs] = useState<AppInputs>(DEFAULT_INPUTS)
  const [events, setEvents] = useState<LifeEventFlags>(DEFAULT_EVENTS)
  const [rate, setRate] = useState(FALLBACK_RATE)
  const [rateSource, setRateSource] = useState<'live' | 'cached' | 'fallback'>('fallback')

  // Fetch live rate on mount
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

  // Parse inputs to numbers for calculator
  const parsed = {
    takeHome: parseFloat(inputs.takeHome.replace(/[$,]/g, '')) || 0,
    debt: parseFloat(inputs.debt.replace(/[$,]/g, '')) || 0,
    downPayment: parseFloat(inputs.downPayment.replace(/[$,]/g, '')) || 0,
    expenses: parseFloat(inputs.expenses.replace(/[$,]/g, '')) || 0,
    annualRate: rate / 100,
    stateCode: inputs.stateCode || 'DEFAULT',
  }

  const hasRequiredInputs = parsed.takeHome > 0 && inputs.stateCode !== ''

  const comfort = hasRequiredInputs
    ? calcComfort(parsed, events)
    : null

  const lender = hasRequiredInputs
    ? calcLenderMax(parsed, events)
    : null

  return (
    <div className="app">
      <header className="page-header">
        <h1 className="page-header__title">Headroom</h1>
        <p className="page-header__sub">How much home can you comfortably afford?</p>
      </header>

      <Scene
        comfort={comfort}
        lender={lender}
        takeHome={parsed.takeHome}
        rate={rate}
        rateSource={rateSource}
      />

      <main className="main-content">
        <InputForm
          inputs={inputs}
          onChange={handleInputChange}
        />

        <LifeEventChips
          events={events}
          onToggle={handleEventToggle}
        />

        {comfort && lender && (
          <Breakdown
            comfort={comfort}
            debt={parsed.debt}
            expenses={parsed.expenses}
            takeHome={parsed.takeHome}
            events={events}
          />
        )}
      </main>

      <footer className="disclaimer" role="contentinfo">
        <p>This tool is for educational purposes only and does not constitute financial advice.
        Estimates use simplified assumptions. Consult a licensed financial advisor before
        making housing decisions.</p>
        <p>This product uses the FRED® API but is not endorsed or certified by the Federal Reserve Bank of St. Louis. By using Headroom, you agree to the <a href="https://fred.stlouisfed.org/docs/api/terms_of_use.html" target="_blank" rel="noopener noreferrer">FRED® API Terms of Use</a>.</p>
      </footer>
    </div>
  )
}
