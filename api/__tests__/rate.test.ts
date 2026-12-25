/**
 * /api/rate tests (spec Task 13). The handler keeps a module-level cache, so
 * every test loads a fresh copy of the module.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

type Json = { rate: number; source: 'live' | 'cached' | 'fallback' }

function fakeRes() {
  const out: { status?: number; body?: Json } = {}
  const res = {
    status(code: number) { out.status = code; return res },
    json(body: Json) { out.body = body },
  }
  return { res: res as never, out }
}

async function callHandler() {
  vi.resetModules()
  const mod = await import('../rate')
  return mod.default
}

function mockFred(value: unknown, ok = true) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    status: ok ? 200 : 500,
    json: async () => ({ observations: [{ value }] }),
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  process.env.FRED_API_KEY = 'test-key'
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.FRED_API_KEY
})

describe('/api/rate', () => {
  it('returns the live rate from FRED', async () => {
    mockFred('6.85')
    const handler = await callHandler()
    const { res, out } = fakeRes()
    await handler({} as never, res)
    expect(out.status).toBe(200)
    expect(out.body).toEqual({ rate: 6.85, source: 'live' })
  })

  it('asks FRED for the 30-year series using the server key', async () => {
    const fetchMock = mockFred('6.85')
    const handler = await callHandler()
    await handler({} as never, fakeRes().res)
    const url = String(fetchMock.mock.calls[0][0])
    expect(url).toContain('series_id=MORTGAGE30US')
    expect(url).toContain('api_key=test-key')
  })

  it('falls back to 7.0 on a network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    const handler = await callHandler()
    const { res, out } = fakeRes()
    await handler({} as never, res)
    expect(out.body).toEqual({ rate: 7.0, source: 'fallback' })
  })

  it('falls back to 7.0 when FRED answers with an error status', async () => {
    mockFred('6.85', false)
    const handler = await callHandler()
    const { res, out } = fakeRes()
    await handler({} as never, res)
    expect(out.body).toEqual({ rate: 7.0, source: 'fallback' })
  })

  it('falls back to 7.0 on a non-numeric value', async () => {
    mockFred('.')
    const handler = await callHandler()
    const { res, out } = fakeRes()
    await handler({} as never, res)
    expect(out.body).toEqual({ rate: 7.0, source: 'fallback' })
  })

  it('falls back to 7.0 on an out-of-range value', async () => {
    mockFred('45')
    const handler = await callHandler()
    const { res, out } = fakeRes()
    await handler({} as never, res)
    expect(out.body).toEqual({ rate: 7.0, source: 'fallback' })
  })

  it('falls back to 7.0 without calling FRED when the key is missing', async () => {
    delete process.env.FRED_API_KEY
    const fetchMock = mockFred('6.85')
    const handler = await callHandler()
    const { res, out } = fakeRes()
    await handler({} as never, res)
    expect(out.body).toEqual({ rate: 7.0, source: 'fallback' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('serves the second call from the cache without calling FRED again', async () => {
    const fetchMock = mockFred('6.85')
    const handler = await callHandler()
    await handler({} as never, fakeRes().res)
    const { res, out } = fakeRes()
    await handler({} as never, res)
    expect(out.body).toEqual({ rate: 6.85, source: 'cached' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not cache a fallback, so the next call tries FRED again', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new Error('offline')))
    const handler = await callHandler()
    await handler({} as never, fakeRes().res)
    mockFred('6.5')
    const { res, out } = fakeRes()
    await handler({} as never, res)
    expect(out.body).toEqual({ rate: 6.5, source: 'live' })
  })
})
