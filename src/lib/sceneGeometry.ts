/**
 * Scene geometry for the house chart.
 *
 * Height above the ground is proportional to price. The lender line sits at a
 * fixed fraction of the scene height, and that fixes the scale for everything
 * else. All heights are in pixels, measured up from the ground line.
 */

export interface SceneGeometryInput {
  price: number
  comfort: number
  lender: number
  sceneHeight: number
  groundFrac: number   // ground line, as a fraction of scene height from the top
  lenderFrac: number   // lender line, as a fraction of scene height from the top
}

export interface SceneGeometry {
  groundOffset: number    // px from the bottom of the scene to the ground line
  scale: number           // px per dollar
  lenderHeight: number
  comfortHeight: number
  houseHeight: number     // roof height; capped at the top of the scene
  capped: boolean
  aboveFrac: number       // share of the house above the comfort line (0 to 1)
  blend: number           // 0 = ink outline, 1 = rust outline
}

export const DESKTOP_SCENE = { groundFrac: 0.869, lenderFrac: 0.339 }
export const STACK_SCENE = { groundFrac: 0.597, lenderFrac: 0.357 }

export function sceneGeometry(i: SceneGeometryInput): SceneGeometry | null {
  const { price, comfort, lender, sceneHeight, groundFrac, lenderFrac } = i
  if (lender <= 0 || sceneHeight <= 0) return null

  const groundOffset = (1 - groundFrac) * sceneHeight
  const maxHeight = groundFrac * sceneHeight
  const lenderHeight = (groundFrac - lenderFrac) * sceneHeight
  const scale = lenderHeight / lender

  const wanted = Math.max(0, price) * scale
  const houseHeight = Math.min(wanted, maxHeight)
  const comfortHeight = Math.min(Math.max(0, comfort) * scale, maxHeight)

  const aboveFrac = houseHeight > comfortHeight && houseHeight > 0
    ? (houseHeight - comfortHeight) / houseHeight
    : 0

  const span = lender - comfort
  const blend = span > 0
    ? Math.min(1, Math.max(0, (price - comfort) / span))
    : price > comfort ? 1 : 0

  return {
    groundOffset,
    scale,
    lenderHeight,
    comfortHeight,
    houseHeight,
    capped: wanted > maxHeight,
    aboveFrac,
    blend,
  }
}
