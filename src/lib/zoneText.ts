import { fmt } from './format'
import type { ComfortZone, PriceCheck } from './calculator'

export const ZONE_TITLE: Record<ComfortZone, string> = {
  comfortable: 'Room to breathe',
  tight: 'Getting tight',
  toomuch: 'Too far',
}

/** The sentence under the zone headline for the price being considered. */
export function zoneDetail(zone: ComfortZone, c: PriceCheck): string {
  if (zone === 'comfortable') {
    return `${fmt(c.monthlyHousing)} a month leaves ${fmt(Math.max(0, c.leftover))} for everything else.`
  }
  if (c.leftover < 0) {
    return `${fmt(c.monthlyHousing)} a month is ${fmt(-c.leftover)} more than your month has room for.`
  }
  return `${fmt(c.monthlyHousing)} a month leaves ${fmt(c.leftover)}. That's ${fmt(c.shortfall)} less than the ${fmt(c.buffer)} you wanted to keep free.`
}

/** Which zone a price falls in, given the comfortable price and lender maximum. */
export function zoneFor(price: number, comfortPrice: number, lenderPrice: number): ComfortZone {
  if (price > lenderPrice) return 'toomuch'
  if (price > comfortPrice) return 'tight'
  return 'comfortable'
}
