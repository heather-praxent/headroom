// @vitest-environment jsdom
/**
 * Component tests for the Task 14 UI. They render the whole App and mock
 * /api/rate. Expected numbers come from the calculator, never typed in, so
 * these tests check the UI wiring and not the loan math.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import { calcComfort, calcLenderMax } from '../lib/calculator'
import { fmt } from '../lib/format'

const NO_EVENTS = { taxInsuranceIncrease: false, homeRepair: false, carRepair: false, fewerHours: false }
const EXAMPLE = { takeHome: 6400, debt: 320, expenses: 2700, downPayment: 40000, stateCode: 'TX' }

function expected(rate = 7, events = NO_EVENTS) {
  const inputs = { ...EXAMPLE, annualRate: rate / 100 }
  return { comfort: calcComfort(inputs, events), lender: calcLenderMax(inputs, events) }
}

function mockRate(body: unknown, ok = true) {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(() =>
    ok ? Promise.resolve({ json: async () => body }) : Promise.reject(new Error('offline')),
  ))
}

const priceInput = () => screen.getByRole('textbox', { name: /home price you're considering/i }) as HTMLInputElement
const slider = () => screen.getByRole('slider', { name: /home price you're considering/i }) as HTMLInputElement
const heroPrice = () => document.querySelector('.hero__price')!.textContent
const zoneTitle = () => document.querySelector('.zone__title')!.textContent
const eventSwitches = () => screen.getAllByRole('switch')

async function openLifeTab() {
  await userEvent.click(screen.getByRole('tab', { name: /what if life happens/i }))
}

function setPrice(value: string) {
  fireEvent.change(priceInput(), { target: { value } })
}

beforeEach(() => {
  ;(window as unknown as { __desktop?: boolean }).__desktop = true
  mockRate({ rate: 7, source: 'fallback' })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('home price', () => {
  it('defaults to the comfortable price', () => {
    render(<App />)
    const { comfort } = expected()
    expect(priceInput().value).toBe(fmt(comfort.comfortPrice))
    expect(heroPrice()).toBe(fmt(comfort.comfortPrice))
    expect(screen.getByText('Slide, type, or drag the roof.')).toBeTruthy()
    expect(zoneTitle()).toBe('Room to breathe')
  })

  it('does not change when a life event is turned on, but the zone gets tighter', async () => {
    render(<App />)
    const before = priceInput().value
    await openLifeTab()
    await userEvent.click(eventSwitches()[1])
    await userEvent.click(eventSwitches()[2])
    expect(priceInput().value).toBe(before)
    expect(heroPrice()).toBe(fmt(expected(7, { ...NO_EVENTS, homeRepair: true, carRepair: true }).comfort.comfortPrice))
    expect(zoneTitle()).toBe('Getting tight')
  })

  it('shows a reset link after an edit and restores the default', async () => {
    render(<App />)
    const original = priceInput().value
    setPrice('$300,000')
    const reset = screen.getByRole('button', { name: /back to my comfortable price/i })
    expect(priceInput().value).toBe('$300,000')
    await userEvent.click(reset)
    expect(priceInput().value).toBe(original)
    expect(screen.queryByRole('button', { name: /back to my comfortable price/i })).toBeNull()
  })
})

describe('slider', () => {
  it('runs from $0 to 1.3 times the lender maximum', () => {
    render(<App />)
    const { lender } = expected()
    expect(slider().min).toBe('0')
    expect(Number(slider().max)).toBe(Math.round((lender.lenderPrice * 1.3) / 1000) * 1000)
  })

  it('is paired with the price input and exposes its value as text', () => {
    render(<App />)
    fireEvent.change(slider(), { target: { value: '150000' } })
    expect(priceInput().value).toBe('$150,000')
    expect(slider().getAttribute('aria-valuetext')).toBe('$150,000')
  })
})

describe('zones', () => {
  it('moves through the three zones as the price rises', () => {
    render(<App />)
    const { comfort, lender } = expected()

    setPrice(fmt(comfort.comfortPrice - 20000))
    expect(zoneTitle()).toBe('Room to breathe')

    setPrice(fmt(comfort.comfortPrice + 10000))
    expect(zoneTitle()).toBe('Getting tight')
    expect(document.querySelector('.zone__detail')!.textContent).toMatch(/less than the \$1,280 you wanted to keep free/)

    setPrice(fmt(lender.lenderPrice + 10000))
    expect(zoneTitle()).toBe('Too far')
  })
})

describe('life events and tabs', () => {
  it('shows a count badge and a "Down from" summary, and Turn all off clears them', async () => {
    render(<App />)
    await openLifeTab()
    expect(screen.queryByLabelText(/\d+ on/)).toBeNull()

    await userEvent.click(eventSwitches()[0])
    await userEvent.click(eventSwitches()[3])
    expect(screen.getByLabelText('2 on')).toBeTruthy()
    expect(eventSwitches()[0].getAttribute('aria-checked')).toBe('true')
    expect(screen.getByText(/^Down from /)).toBeTruthy()

    await userEvent.click(screen.getByRole('button', { name: /turn all off/i }))
    expect(screen.queryByLabelText(/\d+ on/)).toBeNull()
    expect(screen.queryByText(/^Down from /)).toBeNull()
    expect(eventSwitches().every(s => s.getAttribute('aria-checked') === 'false')).toBe(true)
  })

  it('moves between tabs with the arrow keys', async () => {
    render(<App />)
    const budget = screen.getByRole('tab', { name: /example budget/i })
    budget.focus()
    await userEvent.keyboard('{ArrowRight}')
    const life = screen.getByRole('tab', { name: /what if life happens/i })
    expect(life.getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(life)
    await userEvent.keyboard('{ArrowLeft}')
    expect(budget.getAttribute('aria-selected')).toBe('true')
  })
})

describe('form', () => {
  it('starts with the example budget and Clear all empties it', async () => {
    render(<App />)
    expect((screen.getByLabelText(/monthly take-home pay/i) as HTMLInputElement).value).toBe('$6,400')
    await userEvent.click(screen.getByRole('button', { name: /clear all/i }))
    expect((screen.getByLabelText(/monthly take-home pay/i) as HTMLInputElement).value).toBe('')
    expect(screen.getByText(/enter your take-home pay and state to begin/i)).toBeTruthy()
    expect(document.querySelector('.breakdown')).toBeNull()
  })
})

describe('rate card', () => {
  it('shows the live number with "Live from FRED."', async () => {
    mockRate({ rate: 6.85, source: 'live' })
    render(<App />)
    await waitFor(() => expect(screen.getByText('Live from FRED.')).toBeTruthy())
    const card = screen.getByText('30-year mortgage rate', { selector: 'dt' }).closest('.rate-card__row') as HTMLElement
    expect(within(card).getByText('6.85%')).toBeTruthy()
  })

  it('shows the estimate when FRED is unavailable', async () => {
    mockRate(null, false)
    render(<App />)
    expect(await screen.findByText('Estimate. FRED is unavailable.')).toBeTruthy()
    expect(screen.getAllByText('7.00%').length).toBeGreaterThan(0)
  })

  it('moves the rate into the header on a phone and drops the card', () => {
    ;(window as unknown as { __desktop?: boolean }).__desktop = false
    const mm = window.matchMedia
    window.matchMedia = ((q: string) => ({ ...mm(q), matches: q.includes('max-width: 599px') })) as typeof window.matchMedia
    render(<App />)
    expect(document.querySelector('.rate-card')).toBeNull()
    expect(document.querySelector('.phone-note')).not.toBeNull()
    window.matchMedia = mm
  })
})

describe('comfort line popover', () => {
  function withSceneHeight() {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const h = this.classList.contains('scene-art') ? 700 : 0
      return { width: 800, height: h, top: 0, left: 0, right: 800, bottom: h, x: 0, y: 0, toJSON: () => ({}) }
    })
  }

  it('opens in place of the price card, closes on Escape and returns focus', async () => {
    withSceneHeight()
    render(<App />)
    const label = await screen.findByRole('button', { name: /comfort line/i })
    expect(label.getAttribute('aria-expanded')).toBe('false')

    await userEvent.click(label)
    expect(screen.getByRole('heading', { name: /what's the comfort line/i })).toBeTruthy()
    expect(screen.queryByRole('slider')).toBeNull()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('heading', { name: /what's the comfort line/i })).toBeNull()
    expect(screen.getByRole('slider')).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /comfort line/i }))
    vi.restoreAllMocks()
  })
})

describe('breakdown', () => {
  it('has the heading, parts that add up, and the mortgage insurance note under 20% down', () => {
    render(<App />)
    const { comfort } = expected()
    const heading = screen.getByRole('heading', { name: /where your \$6,400 goes/i })
    expect(heading.textContent).toContain(`with ${fmt(comfort.leftover)} left over`)
    expect(screen.getByText(/mortgage insurance applies because \$40,000 is less than 20%/i)).toBeTruthy()
    expect(screen.getByText('Mortgage insurance')).toBeTruthy()
  })

  it('drops the mortgage insurance row at 20% down or more', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText(/down payment/i), { target: { value: '$200,000' } })
    expect(screen.queryByText('Mortgage insurance')).toBeNull()
    expect(screen.queryByText(/mortgage insurance applies/i)).toBeNull()
  })

  it('adds an "If life happens" row when a flat-cost event is on', async () => {
    render(<App />)
    expect(screen.queryByText('If life happens')).toBeNull()
    await openLifeTab()
    await userEvent.click(eventSwitches()[0])
    expect(screen.getByText('If life happens')).toBeTruthy()
  })
})
