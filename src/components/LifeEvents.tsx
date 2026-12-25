import taxesImg from '../assets/taxes.svg'
import repairImg from '../assets/repair.svg'
import carImg from '../assets/car.svg'
import clockImg from '../assets/clock.svg'
import { LIFE_EVENT_COSTS, type LifeEventFlags } from '../lib/calculator'
import { fmt } from '../lib/format'

interface EventDef {
  key: keyof LifeEventFlags
  title: string
  detail: string
  img: string
}

const EVENTS: EventDef[] = [
  { key: 'taxInsuranceIncrease', title: 'Taxes and insurance rise', detail: `${fmt(LIFE_EVENT_COSTS.taxInsuranceIncrease)} more a month`, img: taxesImg },
  { key: 'homeRepair', title: 'The house needs a repair', detail: `${fmt(LIFE_EVENT_COSTS.homeRepair)} more a month`, img: repairImg },
  { key: 'carRepair', title: 'The car breaks down', detail: `${fmt(LIFE_EVENT_COSTS.carRepair)} more a month`, img: carImg },
  { key: 'fewerHours', title: 'Fewer hours at work', detail: 'Pay drops 20%', img: clockImg },
]

interface LifeEventsProps {
  events: LifeEventFlags
  onToggle: (key: keyof LifeEventFlags) => void
  onClear: () => void
  comfortPrice: number | null
  baselinePrice: number | null
}

export function LifeEvents({ events, onToggle, onClear, comfortPrice, baselinePrice }: LifeEventsProps) {
  const anyOn = Object.values(events).some(Boolean)

  return (
    <section className="events" aria-label="What if life happens?">
      <p className="events__intro">
        A home you can afford should survive a bad month. Turn on what could happen and see
        how your comfortable price changes.
      </p>

      <div className="events__list" role="group" aria-label="Life event scenarios">
        {EVENTS.map(ev => {
          const on = events[ev.key]
          return (
            <button
              key={ev.key}
              type="button"
              role="switch"
              aria-checked={on}
              className={`event${on ? ' event--on' : ''}`}
              onClick={() => onToggle(ev.key)}
            >
              <img className="event__img" src={ev.img} alt="" />
              <span className="event__text">
                <span className="event__title">{ev.title}</span>
                <span className="event__detail">{ev.detail}</span>
              </span>
              <span className="event__box" aria-hidden="true" />
            </button>
          )
        })}
      </div>

      <div className="events__summary">
        <div aria-live="polite" aria-atomic="true">
          <p className="events__label">Comfortable price</p>
          <p className="events__price">{comfortPrice !== null ? fmt(comfortPrice) : '\u2014'}</p>
          {anyOn && baselinePrice !== null && (
            <p className="events__label">Down from {fmt(baselinePrice)}</p>
          )}
        </div>
        <button type="button" className="link-button link-button--lg" onClick={onClear}>
          Turn all off
        </button>
      </div>
    </section>
  )
}
