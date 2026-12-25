import { useState, useRef, useId } from 'react'

interface GapTooltipProps {
  comfortPrice: number
  lenderPrice: number
}

function fmt(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US')
}

export function GapTooltip({ comfortPrice, lenderPrice }: GapTooltipProps) {
  const [open, setOpen] = useState(false)
  const btnRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const gap = lenderPrice - comfortPrice

  function toggle() { setOpen(o => !o) }

  function handleBlur(e: React.FocusEvent) {
    if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape' && open) {
      setOpen(false)
      btnRef.current?.focus()
    }
  }

  if (gap <= 0) {
    return (
      <p className="gap-text gap-text--positive">
        Your comfort level exceeds what a lender would typically approve.
        That's a solid position.
        <span className="gap-text__note"> (Lender estimate uses take-home as a DTI proxy — actual approval may differ.)</span>
      </p>
    )
  }

  return (
    <div className="gap-wrap" onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <p className="gap-text">
        A lender might approve {fmt(lenderPrice)}.
        <a href="#lender-note" className="gap-star" aria-label="Note about the lender estimate">*</a>{' '}
        That's {fmt(gap)} more than your month has room for.{' '}
        <button
          ref={btnRef}
          type="button"
          className="gap-trigger"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          Why the gap?
        </button>
      </p>
      {open && (
        <div
          id={panelId}
          className="gap-panel"
          role="region"
          aria-label="Gap explanation"
        >
          <p>
            Lenders look at your gross income and total debt payments — they don't
            see your expenses, your savings goals, or the unexpected costs of owning
            a home. The comfortable price is the number that leaves room for all of
            that.
          </p>
          <p className="gap-panel__note">
            Note: this estimate applies your 43% DTI limit to take-home pay as a
            proxy. Real lenders use gross income, so their actual approval may be
            higher than shown here.
          </p>
        </div>
      )}
    </div>
  )
}
