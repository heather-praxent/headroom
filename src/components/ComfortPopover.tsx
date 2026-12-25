import { useEffect, useRef } from 'react'
import { fmt } from '../lib/format'

interface ComfortPopoverProps {
  id: string
  buffer: number
  onClose: () => void
}

export function ComfortPopover({ id, buffer, onClose }: ComfortPopoverProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => { closeRef.current?.focus() }, [])

  return (
    <div
      id={id}
      className="card card--popover"
      role="region"
      aria-labelledby={`${id}-title`}
      onKeyDown={e => { if (e.key === 'Escape') onClose() }}
    >
      <h2 className="popover__title" id={`${id}-title`}>What's the comfort line?</h2>
      <p className="popover__body">
        It's your safety margin: the {fmt(buffer)} you'd like left over each month after
        housing, debt and everything else. The line sits at the home price that uses up the
        rest of your month and no more. A home above the line starts to eat into that margin.
      </p>
      <button ref={closeRef} type="button" className="popover__close" onClick={onClose} aria-label="Close">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#5F5B53" strokeWidth="1.6" aria-hidden="true" focusable="false">
          <path d="M2 2l10 10M12 2L2 12" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
