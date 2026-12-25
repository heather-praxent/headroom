export type RateSource = 'live' | 'cached' | 'fallback'

export function isLive(source: RateSource): boolean {
  return source !== 'fallback'
}

export function formatRate(rate: number): string {
  return rate.toFixed(2) + '%'
}
