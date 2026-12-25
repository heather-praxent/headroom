import { describe, it, expect } from 'vitest'
import { zoneDetail, zoneFor, ZONE_TITLE } from '../zoneText'
import type { PriceCheck } from '../calculator'

const base: PriceCheck = { monthlyHousing: 2100, leftover: 1280, buffer: 1280, shortfall: 0 }

describe('zoneFor', () => {
  it('is comfortable at or below the comfortable price', () => {
    expect(zoneFor(200000, 257000, 385000)).toBe('comfortable')
    expect(zoneFor(257000, 257000, 385000)).toBe('comfortable')
  })
  it('is tight above comfortable, up to the lender maximum', () => {
    expect(zoneFor(257001, 257000, 385000)).toBe('tight')
    expect(zoneFor(385000, 257000, 385000)).toBe('tight')
  })
  it('is too far above the lender maximum', () => {
    expect(zoneFor(385001, 257000, 385000)).toBe('toomuch')
  })
})

describe('zone titles', () => {
  it('uses the Figma wording', () => {
    expect(ZONE_TITLE.comfortable).toBe('Room to breathe')
    expect(ZONE_TITLE.tight).toBe('Getting tight')
    expect(ZONE_TITLE.toomuch).toBe('Too far')
  })
})

describe('zoneDetail', () => {
  it('comfortable: monthly cost and what is left', () => {
    expect(zoneDetail('comfortable', base)).toBe('$2,100 a month leaves $1,280 for everything else.')
  })

  it('tight: shows the shortfall against the buffer', () => {
    const c: PriceCheck = { monthlyHousing: 2843, leftover: 537, buffer: 1280, shortfall: 743 }
    expect(zoneDetail('tight', c)).toBe(
      "$2,843 a month leaves $537. That's $743 less than the $1,280 you wanted to keep free.",
    )
  })

  it('over budget: says how much more than the month has room for', () => {
    const c: PriceCheck = { monthlyHousing: 3500, leftover: -200, buffer: 1280, shortfall: 1480 }
    expect(zoneDetail('toomuch', c)).toBe('$3,500 a month is $200 more than your month has room for.')
  })

  it('comfortable never shows a negative amount', () => {
    expect(zoneDetail('comfortable', { ...base, leftover: -5 })).toContain('leaves $0')
  })
})
