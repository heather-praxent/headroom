import { describe, it, expect } from 'vitest'
import { sceneGeometry, DESKTOP_SCENE } from '../sceneGeometry'

const base = { sceneHeight: 684, ...DESKTOP_SCENE }

describe('sceneGeometry', () => {
  it('matches the Figma desktop frame at the comfortable price', () => {
    const g = sceneGeometry({ ...base, price: 257000, comfort: 257000, lender: 385000 })!
    expect(g.lenderHeight).toBeCloseTo(362.5, 0)
    expect(g.comfortHeight).toBeCloseTo(242, 0)
    expect(g.houseHeight).toBeCloseTo(g.comfortHeight, 5)
    expect(g.aboveFrac).toBe(0)
  })

  it('moves the comfort line down when comfort falls and shows a ghost above it', () => {
    const g = sceneGeometry({ ...base, price: 257000, comfort: 213000, lender: 385000 })!
    expect(g.comfortHeight).toBeLessThan(g.houseHeight)
    expect(g.aboveFrac).toBeGreaterThan(0)
    expect(g.blend).toBeCloseTo(44000 / 172000, 3)
  })

  it('has no ghost when the price is below comfort', () => {
    const g = sceneGeometry({ ...base, price: 150000, comfort: 257000, lender: 385000 })!
    expect(g.aboveFrac).toBe(0)
    expect(g.blend).toBe(0)
  })

  it('is fully rust past the lender price', () => {
    const g = sceneGeometry({ ...base, price: 450000, comfort: 257000, lender: 385000 })!
    expect(g.blend).toBe(1)
    expect(g.houseHeight).toBeGreaterThan(g.lenderHeight)
  })

  it('caps the house at the top of the scene', () => {
    const g = sceneGeometry({ ...base, price: 5_000_000, comfort: 257000, lender: 385000 })!
    expect(g.capped).toBe(true)
    expect(g.houseHeight).toBeCloseTo(0.869 * 684, 5)
  })

  it('returns null without a lender price', () => {
    expect(sceneGeometry({ ...base, price: 1, comfort: 0, lender: 0 })).toBeNull()
  })
})
