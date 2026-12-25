/**
 * Shared setup for component tests. Runs for every test file, so it only does
 * work when a browser-like environment (jsdom) is present.
 */
import { afterEach } from 'vitest'

if (typeof window !== 'undefined') {
  const { cleanup } = await import('@testing-library/react')
  afterEach(() => cleanup())

  // jsdom has no matchMedia or ResizeObserver. Tests read `window.__desktop`
  // (default true) to pick the layout.
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query.includes('min-width: 1100px')
        ? (window as unknown as { __desktop?: boolean }).__desktop !== false
        : false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  })

  class FakeResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  ;(window as unknown as { ResizeObserver: unknown }).ResizeObserver = FakeResizeObserver
}
