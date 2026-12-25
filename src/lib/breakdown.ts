/**
 * Monthly breakdown of take-home pay for a given home price.
 *
 * Reuses the calculator's own building blocks, so the parts always add up to
 * the same monthly housing cost calcTotalMonthly reports.
 */

import { getStateData } from '../data/stateLookup'
import {
  applyLifeEvents,
  calcMonthlyPayment,
  calcPMI,
  type CalculatorInputs,
  type LifeEventFlags,
} from './calculator'

export type BreakdownKey =
  | 'mortgage' | 'tax' | 'insurance' | 'pmi'
  | 'debt' | 'expenses' | 'events' | 'leftover'

export interface BreakdownItem {
  key: BreakdownKey
  label: string
  amount: number
}

export interface BreakdownResult {
  items: BreakdownItem[]
  takeHome: number     // take-home after any "fewer work hours" event
  leftover: number     // never negative
  pmiApplies: boolean
}

const NO_EVENTS: LifeEventFlags = {
  taxInsuranceIncrease: false,
  homeRepair: false,
  carRepair: false,
  fewerHours: false,
}

export function calcBreakdown(
  price: number,
  inputs: CalculatorInputs,
  events: LifeEventFlags = NO_EVENTS
): BreakdownResult {
  const adjusted = applyLifeEvents(inputs, events)
  const { taxRate, monthlyInsurance } = getStateData(adjusted.stateCode)
  const hasPrice = price > 0

  const mortgage = hasPrice
    ? calcMonthlyPayment(Math.max(0, price - adjusted.downPayment), adjusted.annualRate)
    : 0
  const tax = hasPrice ? (price * taxRate) / 12 : 0
  const insurance = hasPrice ? monthlyInsurance : 0
  const pmi = hasPrice ? calcPMI(adjusted.downPayment, price) : 0

  const spent = mortgage + tax + insurance + pmi + adjusted.debt + adjusted.expenses + adjusted.lifeEventCost
  const leftover = Math.max(0, adjusted.takeHome - spent)

  const all: BreakdownItem[] = [
    { key: 'mortgage', label: 'Mortgage', amount: mortgage },
    { key: 'tax', label: 'Property tax', amount: tax },
    { key: 'insurance', label: 'Home insurance', amount: insurance },
    { key: 'pmi', label: 'Mortgage insurance', amount: pmi },
    { key: 'debt', label: 'Debt payments', amount: adjusted.debt },
    { key: 'expenses', label: 'Living expenses', amount: adjusted.expenses },
    { key: 'events', label: 'If life happens', amount: adjusted.lifeEventCost },
    { key: 'leftover', label: 'Left over', amount: leftover },
  ]

  return {
    items: all.filter(i => i.key === 'leftover' || i.amount > 0),
    takeHome: adjusted.takeHome,
    leftover,
    pmiApplies: pmi > 0,
  }
}
