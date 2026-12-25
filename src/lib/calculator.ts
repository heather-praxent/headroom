/**
 * Headroom calculator engine.
 *
 * All loan math lives here as pure TypeScript functions with no side effects.
 * Each function maps directly to a Gherkin scenario in .kiro/specs/headroom.md.
 */

import { getStateData } from '../data/stateLookup'

// ─── Types ────────────────────────────────────────────────────────────────────

export type ComfortZone = 'comfortable' | 'tight' | 'toomuch'

export interface CalculatorInputs {
  takeHome: number       // monthly take-home pay (required, > 0)
  debt: number           // monthly debt payments (optional, default 0)
  expenses: number       // monthly non-housing expenses (optional, default 0)
  downPayment: number    // down payment saved (optional, default 0)
  annualRate: number     // annual mortgage rate as decimal (e.g. 0.07 for 7%)
  stateCode: string      // two-letter US state code
}

export interface LifeEventFlags {
  taxInsuranceIncrease: boolean  // +$140/mo to housing cost
  homeRepair: boolean            // +$200/mo to housing cost
  carRepair: boolean             // +$180/mo to housing cost
  fewerHours: boolean            // reduces takeHome by 20%
}

export interface ComfortResult {
  comfortPrice: number      // maximum comfortable home price (floor: 0)
  monthlyHousing: number    // total monthly housing cost at comfort price
  monthlyPMI: number        // monthly PMI component (0 if not applicable)
  leftover: number          // monthly amount remaining after all costs
  zone: ComfortZone         // which altitude zone the balloon should show
  buffer: number            // the 20% take-home buffer amount in dollars
}

export interface LenderResult {
  lenderPrice: number       // maximum home price under 43% DTI
  lenderMonthly: number     // monthly housing cost at lender price
}

// ─── Constants ────────────────────────────────────────────────────────────────

const LOAN_TERM_MONTHS = 360         // 30-year fixed
const PMI_ANNUAL_RATE = 0.0085       // 0.85% of loan amount per year
const COMFORT_BUFFER_PCT = 0.20      // 20% of take-home reserved as buffer
const LENDER_DTI_LIMIT = 0.43        // 43% DTI threshold
const PMI_THRESHOLD = 0.20           // PMI required when LTV > 80%

// Life event flat monthly costs
export const LIFE_EVENT_COSTS = {
  taxInsuranceIncrease: 140,
  homeRepair: 200,
  carRepair: 180,
} as const

// ─── Core functions ───────────────────────────────────────────────────────────

/**
 * Standard amortization formula.
 * M = P × [r(1+r)^n] / [(1+r)^n − 1]
 *
 * Returns 0 when principal is 0 or rate is 0.
 */
export function calcMonthlyPayment(principal: number, annualRate: number): number {
  if (principal <= 0) return 0
  const r = annualRate / 12
  if (r === 0) return principal / LOAN_TERM_MONTHS
  const factor = Math.pow(1 + r, LOAN_TERM_MONTHS)
  return principal * (r * factor) / (factor - 1)
}

/**
 * Monthly PMI cost.
 * Applies when down payment is less than 20% of home price.
 * PMI = loan amount × 0.0085 / 12
 */
export function calcPMI(downPayment: number, homePrice: number): number {
  if (homePrice <= 0) return 0
  const ltv = (homePrice - downPayment) / homePrice
  if (ltv <= (1 - PMI_THRESHOLD)) return 0
  const loanAmount = homePrice - downPayment
  return (loanAmount * PMI_ANNUAL_RATE) / 12
}

/**
 * Total monthly housing cost for a given home price.
 * Includes P&I + property tax + insurance + PMI if applicable.
 */
export function calcTotalMonthly(
  homePrice: number,
  inputs: Pick<CalculatorInputs, 'downPayment' | 'annualRate' | 'stateCode'>
): number {
  if (homePrice <= 0) return 0
  const { taxRate, monthlyInsurance } = getStateData(inputs.stateCode)
  const principal = Math.max(0, homePrice - inputs.downPayment)
  const pi = calcMonthlyPayment(principal, inputs.annualRate)
  const tax = (homePrice * taxRate) / 12
  const pmi = calcPMI(inputs.downPayment, homePrice)
  return pi + tax + monthlyInsurance + pmi
}

/**
 * Binary search to find the maximum home price that fits within a monthly budget.
 * Accounts for P&I, property tax, insurance, and PMI.
 *
 * Returns 0 when budget is 0 or negative.
 */
export function solveHomePrice(
  monthlyBudget: number,
  inputs: Pick<CalculatorInputs, 'downPayment' | 'annualRate' | 'stateCode'>
): number {
  if (monthlyBudget <= 0) return 0

  let lo = 0
  let hi = 5_000_000  // $5M upper bound is sufficient for any realistic scenario
  const TOLERANCE = 0.5  // stop when bracket is within $0.50

  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    const cost = calcTotalMonthly(mid, inputs)
    if (cost <= monthlyBudget) {
      lo = mid
    } else {
      hi = mid
    }
    if (hi - lo < TOLERANCE) break
  }

  return Math.floor(lo)
}

/**
 * Applies active life event flags to inputs before calculation.
 *
 * "Fewer work hours" reduces takeHome by 20% — it is not a flat cost.
 * All other presets are summed into lifeEventCost and subtracted from
 * the available housing budget inside calcComfort.
 */
export function applyLifeEvents(
  inputs: CalculatorInputs,
  events: LifeEventFlags
): CalculatorInputs & { lifeEventCost: number } {
  const adjustedTakeHome = events.fewerHours
    ? inputs.takeHome * 0.80
    : inputs.takeHome

  const lifeEventCost =
    (events.taxInsuranceIncrease ? LIFE_EVENT_COSTS.taxInsuranceIncrease : 0) +
    (events.homeRepair ? LIFE_EVENT_COSTS.homeRepair : 0) +
    (events.carRepair ? LIFE_EVENT_COSTS.carRepair : 0)

  return {
    ...inputs,
    takeHome: adjustedTakeHome,
    lifeEventCost,
  }
}

/**
 * Calculates the comfortable home price — the maximum home price that leaves
 * a 20% take-home buffer after all fixed monthly costs.
 */
export function calcComfort(
  inputs: CalculatorInputs,
  events: LifeEventFlags = {
    taxInsuranceIncrease: false,
    homeRepair: false,
    carRepair: false,
    fewerHours: false,
  }
): ComfortResult {
  const adjusted = applyLifeEvents(inputs, events)
  const { takeHome, debt, expenses, lifeEventCost } = adjusted

  const buffer = takeHome * COMFORT_BUFFER_PCT
  const availForHousing = takeHome - debt - expenses - buffer - lifeEventCost

  const comfortPrice = solveHomePrice(availForHousing, adjusted)
  const monthlyHousing = comfortPrice > 0
    ? calcTotalMonthly(comfortPrice, adjusted)
    : 0
  const monthlyPMI = comfortPrice > 0
    ? calcPMI(adjusted.downPayment, comfortPrice)
    : 0
  const leftoverRaw = takeHome - monthlyHousing - debt - expenses - lifeEventCost
  const leftoverPct = takeHome > 0 ? leftoverRaw / takeHome : 0
  const zone: ComfortZone =
    leftoverPct >= 0.22 ? 'comfortable' :
    leftoverPct >= 0.10 ? 'tight' :
    'toomuch'

  return {
    comfortPrice,
    monthlyHousing,
    monthlyPMI,
    leftover: Math.max(0, leftoverRaw),
    zone,
    buffer,
  }
}

/**
 * Calculates the lender maximum — the highest home price a lender would
 * likely approve based on 43% DTI using gross/take-home pay.
 *
 * Note: lenders use gross income for DTI; we use take-home as the best
 * available proxy since gross is optional. This is documented in the README.
 */
export function calcLenderMax(
  inputs: CalculatorInputs,
  events: LifeEventFlags = {
    taxInsuranceIncrease: false,
    homeRepair: false,
    carRepair: false,
    fewerHours: false,
  }
): LenderResult {
  const adjusted = applyLifeEvents(inputs, events)
  const lenderMonthlyMax = adjusted.takeHome * LENDER_DTI_LIMIT - adjusted.debt
  const lenderPrice = solveHomePrice(lenderMonthlyMax, adjusted)
  const lenderMonthly = lenderPrice > 0
    ? calcTotalMonthly(lenderPrice, adjusted)
    : 0

  return {
    lenderPrice,
    lenderMonthly,
  }
}

// ─── Price check ─────────────────────────────────────────────────────────────

export interface PriceCheck {
  monthlyHousing: number   // total monthly housing cost at the given price
  leftover: number         // monthly amount left after housing, debt, expenses, life events (can be negative)
  buffer: number           // the 20% take-home buffer the user wants to keep free
  shortfall: number        // how far leftover falls short of the buffer (0 when buffer is met)
}

/**
 * Evaluates any home price (not only the comfortable one) against the same
 * rules calcComfort uses. Additive: does not change any existing function.
 */
export function evaluatePrice(
  price: number,
  inputs: CalculatorInputs,
  events: LifeEventFlags = {
    taxInsuranceIncrease: false,
    homeRepair: false,
    carRepair: false,
    fewerHours: false,
  }
): PriceCheck {
  const adjusted = applyLifeEvents(inputs, events)
  const monthlyHousing = price > 0 ? calcTotalMonthly(price, adjusted) : 0
  const leftover =
    adjusted.takeHome - monthlyHousing - adjusted.debt - adjusted.expenses - adjusted.lifeEventCost
  const buffer = adjusted.takeHome * COMFORT_BUFFER_PCT
  return { monthlyHousing, leftover, buffer, shortfall: Math.max(0, buffer - leftover) }
}

// ─── Zone helpers ─────────────────────────────────────────────────────────────

/** Maps a comfort zone to a balloon Y position (SVG units, 0 = top). */
export function zoneToY(zone: ComfortZone): number {
  switch (zone) {
    case 'comfortable': return 90
    case 'tight':       return 155
    case 'toomuch':     return 215
  }
}
