/**
 * Vercel serverless function: GET /api/rate
 *
 * Fetches the current 30-year fixed mortgage rate from the FRED API
 * (series MORTGAGE30US). Caches the result in module memory for the
 * lifetime of the function instance. Falls back to 7.0% on any error.
 *
 * Returns: { rate: number, source: "live" | "cached" | "fallback" }
 */

import type { VercelRequest, VercelResponse } from '@vercel/node'

const FRED_SERIES = 'MORTGAGE30US'
const FALLBACK_RATE = 7.0
const FRED_URL = `https://api.stlouisfed.org/fred/series/observations?series_id=${FRED_SERIES}&sort_order=desc&limit=1&file_type=json`

// Module-level cache — survives multiple calls within one function instance.
let cachedRate: number | null = null

export interface RateResponse {
  rate: number
  source: 'live' | 'cached' | 'fallback'
}

export default async function handler(
  _req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  // Return cached value if available
  if (cachedRate !== null) {
    res.status(200).json({ rate: cachedRate, source: 'cached' } satisfies RateResponse)
    return
  }

  const apiKey = process.env.FRED_API_KEY
  if (!apiKey) {
    res.status(200).json({ rate: FALLBACK_RATE, source: 'fallback' } satisfies RateResponse)
    return
  }

  try {
    const response = await fetch(`${FRED_URL}&api_key=${apiKey}`)
    if (!response.ok) throw new Error(`FRED responded ${response.status}`)

    const data = await response.json() as {
      observations?: { value: string }[]
    }

    const raw = data?.observations?.[0]?.value
    const rate = parseFloat(raw ?? '')

    if (!isFinite(rate) || rate < 1 || rate > 20) {
      throw new Error(`Unexpected rate value: ${raw}`)
    }

    cachedRate = rate
    res.status(200).json({ rate, source: 'live' } satisfies RateResponse)
  } catch {
    res.status(200).json({ rate: FALLBACK_RATE, source: 'fallback' } satisfies RateResponse)
  }
}
