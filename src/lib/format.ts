/** Whole-dollar currency formatting and parsing shared by the UI. */

export function fmt(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US')
}

export function parseMoney(raw: string): number {
  return parseFloat(raw.replace(/[$,]/g, '')) || 0
}
