import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

type TabKey = 'budget' | 'life'

interface RightPanelProps {
  eventCount: number
  budget: ReactNode
  life: ReactNode
  note: ReactNode
}

export function RightPanel({ eventCount, budget, life, note }: RightPanelProps) {
  const [tab, setTab] = useState<TabKey>('budget')
  const refs = useRef<Record<TabKey, HTMLButtonElement | null>>({ budget: null, life: null })
  const order: TabKey[] = ['budget', 'life']

  function onKeyDown(e: KeyboardEvent) {
    const i = order.indexOf(tab)
    let next: TabKey | null = null
    if (e.key === 'ArrowRight') next = order[(i + 1) % order.length]
    if (e.key === 'ArrowLeft') next = order[(i - 1 + order.length) % order.length]
    if (e.key === 'Home') next = order[0]
    if (e.key === 'End') next = order[order.length - 1]
    if (next) {
      e.preventDefault()
      setTab(next)
      refs.current[next]?.focus()
    }
  }

  return (
    <aside className="panel">
      <div className="tabs" role="tablist" aria-label="Your numbers" onKeyDown={onKeyDown}>
        <button
          ref={el => { refs.current.budget = el }}
          id="tab-budget"
          type="button"
          role="tab"
          className="tab"
          aria-selected={tab === 'budget'}
          aria-controls="tabpanel-budget"
          tabIndex={tab === 'budget' ? 0 : -1}
          onClick={() => setTab('budget')}
        >
          Example budget
        </button>
        <button
          ref={el => { refs.current.life = el }}
          id="tab-life"
          type="button"
          role="tab"
          className="tab"
          aria-selected={tab === 'life'}
          aria-controls="tabpanel-life"
          tabIndex={tab === 'life' ? 0 : -1}
          onClick={() => setTab('life')}
        >
          What if life happens?
          {eventCount > 0 && (
            <span className="tab__badge" aria-label={`${eventCount} on`}>{eventCount}</span>
          )}
        </button>
      </div>

      <div className="panel__body">
        <div id="tabpanel-budget" role="tabpanel" aria-labelledby="tab-budget" hidden={tab !== 'budget'}>
          {budget}
        </div>
        <div id="tabpanel-life" role="tabpanel" aria-labelledby="tab-life" hidden={tab !== 'life'}>
          {life}
        </div>
        {note}
      </div>
    </aside>
  )
}
