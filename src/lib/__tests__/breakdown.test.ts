import { describe, it, expect } from 'vitest'
import { calcBreakdown } from '../breakdown'
import { calcComfort, evaluatePrice, type CalculatorInputs, type LifeEventFlags } from '../calculator'

const inputs: CalculatorInputs = {
  takeHome: 6400, debt: 320, expenses: 2700, downPayment: 40000, annualRate: 0.07, stateCode: 'TX',
}
const none: LifeEventFlags = { taxInsuranceIncrease: false, homeRepair: false, carRepair: false, fewerHours: false }

const amount = (r: ReturnType<typeof calcBreakdown>, key: string) =>
  r.items.find(i => i.key === key)?.amount ?? 0

describe('calcBreakdown', () => {
  it('adds up to take-home pay', () => {
    const price = calcComfort(inputs).comfortPrice
    const r = calcBreakdown(price, inputs)
    const sum = r.items.reduce((s, i) => s + i.amount, 0)
    expect(sum).toBeCloseTo(r.takeHome, 5)
  })

  it('housing parts match evaluatePrice', () => {
    const price = 300000
    const r = calcBreakdown(price, inputs)
    const housing = amount(r, 'mortgage') + amount(r, 'tax') + amount(r, 'insurance') + amount(r, 'pmi')
    expect(housing).toBeCloseTo(evaluatePrice(price, inputs).monthlyHousing, 5)
  })

  it('leaves about the 20% buffer at the comfortable price', () => {
    const r = calcBreakdown(calcComfort(inputs).comfortPrice, inputs)
    expect(r.leftover).toBeGreaterThanOrEqual(1280 - 1)
    expect(r.leftover).toBeLessThan(1280 + 20)
  })

  it('includes mortgage insurance only below 20% down', () => {
    expect(calcBreakdown(300000, inputs).pmiApplies).toBe(true)
    expect(calcBreakdown(300000, { ...inputs, downPayment: 80000 }).pmiApplies).toBe(false)
  })

  it('adds a life-event row and keeps leftover non-negative', () => {
    const r = calcBreakdown(450000, inputs, { ...none, homeRepair: true, carRepair: true })
    expect(amount(r, 'events')).toBe(380)
    expect(r.leftover).toBe(0)
  })

  it('uses reduced take-home for fewer work hours', () => {
    const r = calcBreakdown(200000, inputs, { ...none, fewerHours: true })
    expect(r.takeHome).toBeCloseTo(5120, 5)
  })

  it('returns only leftover and fixed costs for a zero price', () => {
    const r = calcBreakdown(0, inputs)
    expect(amount(r, 'mortgage')).toBe(0)
    expect(r.items.some(i => i.key === 'mortgage')).toBe(false)
  })
})
