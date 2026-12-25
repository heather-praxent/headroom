/**
 * WCAG 2.1 AA contrast check for the colour pairs the UI actually uses (HA-23).
 * Token values mirror :root in src/App.css.
 */
import { describe, it, expect } from 'vitest'

const T = {
  bg: '#F1EEE8', panel: '#F7F5F0', field: '#FFFEFB', tabOff: '#E3DFD5',
  ink: '#1C1B19', text2: '#5F5B53', text3: '#6B675E', textSel: '#45433E',
  fieldBorder: '#7F7A6F', rule: '#D5D0C5', rust: '#A5371F', sel: '#DCDEEA',
  placeholder: '#766858',
}

function lum(hex: string): number {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
function ratio(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const TEXT_PAIRS: [string, string, string][] = [
  ['text-2 on bg', T.text2, T.bg],
  ['text-2 on panel', T.text2, T.panel],
  ['text-2 on field', T.text2, T.field],
  ['text-2 on inactive tab', T.text2, T.tabOff],
  ['text-2 on selected event', T.text2, T.sel],
  ['text-sel on selected event', T.textSel, T.sel],
  ['text-3 on bg', T.text3, T.bg],
  ['text-3 on panel', T.text3, T.panel],
  ['text-3 on field', T.text3, T.field],
  ['rust on bg', T.rust, T.bg],
  ['rust on panel', T.rust, T.panel],
  ['ink on selected event', T.ink, T.sel],
  ['placeholder on field', T.placeholder, T.field],
  ['field on ink (badge, check)', T.field, T.ink],
]

const UI_PAIRS: [string, string, string][] = [
  ['input border on field', T.fieldBorder, T.field],
  ['input border on panel', T.fieldBorder, T.panel],
  ['rust slider fill on track', T.rust, T.rule],
  ['ink slider fill on track', T.ink, T.rule],
]

describe('WCAG AA contrast', () => {
  it.each(TEXT_PAIRS)('%s is at least 4.5:1', (_n, fg, bg) => {
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5)
  })
  it.each(UI_PAIRS)('%s is at least 3:1', (_n, fg, bg) => {
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(3)
  })
})
