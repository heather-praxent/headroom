// @vitest-environment jsdom
/**
 * Component tests for the Gherkin features "Currency input formatting",
 * "Gap explanation tooltip" and the error states in the spec.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

beforeEach(() => {
  ;(window as unknown as { __desktop?: boolean }).__desktop = true
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => ({ rate: 7, source: 'fallback' }) }))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const takeHome = () => screen.getByLabelText(/monthly take-home pay/i) as HTMLInputElement
const debt = () => screen.getByLabelText(/monthly debt payments/i) as HTMLInputElement
const expenses = () => screen.getByLabelText(/monthly non-housing expenses/i) as HTMLInputElement
const stateSelect = () => screen.getByLabelText(/^state/i) as HTMLSelectElement

describe('currency input formatting', () => {
  it('formats a valid value on blur', async () => {
    render(<App />)
    await userEvent.clear(takeHome())
    await userEvent.type(takeHome(), '5330')
    await userEvent.tab()
    expect(takeHome().value).toBe('$5,330')
  })

  it('rounds decimals to the nearest whole dollar on blur', async () => {
    render(<App />)
    await userEvent.clear(takeHome())
    await userEvent.type(takeHome(), '5330.75')
    await userEvent.tab()
    expect(takeHome().value).toBe('$5,331')
  })

  it('shows "This field is required" for an empty required field', async () => {
    render(<App />)
    await userEvent.clear(takeHome())
    await userEvent.tab()
    expect(screen.getByRole('alert').textContent).toBe('This field is required')
    expect(takeHome().getAttribute('aria-invalid')).toBe('true')
  })

  it('shows "Enter a valid dollar amount" for a non-numeric value', async () => {
    render(<App />)
    await userEvent.clear(takeHome())
    await userEvent.type(takeHome(), 'abc')
    await userEvent.tab()
    expect(screen.getByRole('alert').textContent).toBe('Enter a valid dollar amount')
  })

  it('shows no error for an empty optional field and still calculates', async () => {
    render(<App />)
    await userEvent.clear(debt())
    await userEvent.tab()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(document.querySelector('.hero__price')!.textContent).toMatch(/^\$\d/)
  })

  it('shows "Please select a state" when the state is left empty', async () => {
    render(<App />)
    fireEvent.change(stateSelect(), { target: { value: '' } })
    fireEvent.blur(stateSelect())
    expect(screen.getByRole('alert').textContent).toBe('Please select a state')
    expect(stateSelect().getAttribute('aria-invalid')).toBe('true')
    fireEvent.change(stateSelect(), { target: { value: 'CA' } })
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('"Why the gap?" tooltip', () => {
  const trigger = () => screen.getByRole('button', { name: /why the gap/i })

  it('expands on activation and collapses on the second activation', async () => {
    render(<App />)
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    await userEvent.click(trigger())
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('region', { name: /gap explanation/i })).toBeTruthy()
    await userEvent.click(trigger())
    expect(screen.queryByRole('region', { name: /gap explanation/i })).toBeNull()
  })

  it('collapses when focus leaves the region', async () => {
    render(<App />)
    await userEvent.click(trigger())
    expect(screen.getByRole('region', { name: /gap explanation/i })).toBeTruthy()
    await userEvent.tab()
    await userEvent.tab()
    expect(screen.queryByRole('region', { name: /gap explanation/i })).toBeNull()
  })

  it('toggles with Enter and closes with Escape, returning focus to the trigger', async () => {
    render(<App />)
    trigger().focus()
    await userEvent.keyboard('{Enter}')
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    await userEvent.keyboard('{Escape}')
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger())
  })
})

describe('error states and disclaimer', () => {
  it('shows the "exceeds a lender" copy and no negative gap when the lender maximum is lower', async () => {
    render(<App />)
    await userEvent.clear(debt())
    await userEvent.clear(expenses())
    await userEvent.tab()
    expect(screen.getByText(/your comfort level exceeds what a lender would typically approve/i)).toBeTruthy()
    expect(screen.queryByText(/more than your month has room for/i)).toBeNull()
  })

  it('shows the "may not be affordable" copy when the comfortable price is $0', async () => {
    render(<App />)
    await userEvent.clear(takeHome())
    await userEvent.type(takeHome(), '2000')
    await userEvent.clear(debt())
    await userEvent.type(debt(), '800')
    await userEvent.clear(expenses())
    await userEvent.type(expenses(), '1000')
    await userEvent.selectOptions(stateSelect(), 'CA')
    expect(document.querySelector('.hero__price')!.textContent).toBe('$0')
    expect(screen.getByText('With your current expenses, buying may not be affordable right now.')).toBeTruthy()
  })

  it('shows the educational disclaimer and the FRED attribution', () => {
    render(<App />)
    expect(screen.getByText(/this tool is for educational purposes only and does not constitute financial advice/i)).toBeTruthy()
    expect(screen.getByRole('link', { name: /fred® api terms of use/i })).toBeTruthy()
  })
})
