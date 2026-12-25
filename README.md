# Headroom

**How much home can you comfortably afford — not just what a lender might approve.**

A single-page US housing affordability calculator that shows you two numbers: the home price that fits your actual monthly life, and the higher number a lender would technically approve. It explains the gap in plain language and lets you stress-test your budget with real life events.

---

## What it does

- **Two numbers, one gap.** Your comfortable price vs. the lender's max, with a plain explanation of why they differ.
- **House that grows with the price.** Height is proportional to the home price you are considering. Below the comfort line the house is solid. Above it, a dotted outline shows how far past comfortable you are, shading from ink to rust toward the lender maximum.
- **Home price slider.** Type, slide, or drag the roof. The zone text says "Room to breathe", "Getting tight" or "Too far", with the monthly cost and what is left.
- **Life event toggles.** Four illustrated switches. See what happens to your comfortable price if taxes go up, a repair bill lands, the car breaks down, or you work fewer hours.
- **Monthly breakdown.** A stacked bar and legend showing where your take-home pay goes: mortgage, property tax, home insurance, mortgage insurance, debt, living expenses, life events, and what is left over.
- **Mortgage insurance (PMI) included.** If your down payment is below 20% of the home price, PMI is calculated and shown as a row in the breakdown, with a note that it drops off at 20% equity.
- **Live mortgage rate.** Fetched weekly from the FRED API (St. Louis Fed). The rate card shows the number with a filled dot and "Live from FRED." Falls back to a cached value, then a hardcoded 7% shown as "Estimate. FRED is unavailable."
- **Example budget.** The form starts filled with an example (Texas, $6,400 take-home). "Clear all" empties it.

---

## Stack

- **Vite + React + TypeScript**
- **Plain CSS** — no UI library. Figtree font via `@fontsource/figtree`.
- **Vercel** — static site + one serverless function (`/api/rate`) for the FRED fetch
- **Vitest** + React Testing Library + jsdom — unit and component tests

---

## Project structure

```
headroom/
├── api/
│   ├── rate.ts               # Vercel serverless function — FRED rate fetch
│   └── __tests__/rate.test.ts# Rate function tests
├── src/
│   ├── components/
│   │   ├── Header.tsx        # Logo, tagline, phone rate
│   │   ├── Hatch.tsx         # Hatch stripe between frames
│   │   ├── RateCard.tsx      # Rate, property tax, insurance (live or estimate)
│   │   ├── SceneArt.tsx      # Lines, labels, solid and dotted house
│   │   ├── HeroBlock.tsx     # Comfortable price and gap sentence
│   │   ├── GapTooltip.tsx    # "Why the gap?" expandable explanation
│   │   ├── HomePriceCard.tsx # Price input, slider, zone text
│   │   ├── ComfortPopover.tsx# "What's the comfort line?" card
│   │   ├── RightPanel.tsx    # Tabs
│   │   ├── InputForm.tsx     # Example budget form
│   │   ├── CurrencyInput.tsx # Reusable currency field (whole dollars, aria)
│   │   ├── LifeEvents.tsx    # Four illustrated life event switches
│   │   └── Breakdown.tsx     # Stacked bar, legend, mortgage insurance note
│   ├── lib/
│   │   ├── calculator.ts     # All loan math (pure functions)
│   │   ├── breakdown.ts      # Monthly split of take-home pay
│   │   ├── sceneGeometry.ts  # Price to height mapping for the scene
│   │   ├── zoneText.ts       # Zone titles, sentences and selection
│   │   ├── format.ts, hooks.ts
│   │   └── __tests__/        # calculator, sceneGeometry, breakdown, zoneText, contrast
│   ├── __tests__/            # Component tests (App.test.tsx, forms.test.tsx)
│   ├── test/setup.ts         # jsdom setup for component tests
│   ├── data/
│   │   └── stateLookup.ts    # State property tax + insurance averages
│   ├── assets/               # House, ground, event illustrations, hatch tile
│   ├── types.ts
│   ├── App.tsx
│   └── App.css
├── ops/
│   └── headroom_health.py    # Hourly health check script for Kiro's schedule
├── .kiro/
│   ├── specs/headroom.md     # Full product spec (EARS requirements, Gherkin AC)
│   ├── steering/             # Project rules for Kiro: product, technical, file map
│   └── hooks/                # Hooks that log prompts and responses
└── docs/
    └── ai-collaboration/     # Session log of prompts and decisions
```

---

## Running locally

**Live site:** https://headroom-jade-one.vercel.app

### What you need

- [Node.js](https://nodejs.org/) 20.19 or newer (22.12 or newer also works). Check with `node -v`.
- npm, which comes with Node.
- Git.

### Steps

```bash
git clone https://github.com/heather-praxent/headroom.git
cd headroom
npm install
npm run dev        # open http://localhost:5173
```

The app works straight away. Until you add a FRED key, the page shows a 7.00% rate with "Estimate. FRED is unavailable." Every calculation still runs.

`main` is the deployed branch. `dev` is the working branch and may be ahead of `main`. Use `git checkout dev` if you want the latest work.

### Other commands

```bash
npm test           # all tests once (unit, component and API tests)
npm run test:watch # tests again on every save
npm run lint       # oxlint
npm run build      # type check and production build into dist/
npm run preview    # serve the production build locally
```

### Trying the live rate locally (optional)

`npm run dev` does not run the `/api/rate` function, because that is a Vercel serverless function. To run it:

1. Get a free key at [fred.stlouisfed.org/docs/api/api_key.html](https://fred.stlouisfed.org/docs/api/api_key.html).
2. Copy `.env.local.example` to `.env.local` and put your key in it: `FRED_API_KEY=your_key_here`. This file is ignored by git.
3. Run `npx vercel dev` instead of `npm run dev`. It asks you to log in to Vercel and link the project the first time.

Never put the key in the source or in the browser code. The browser only ever calls `/api/rate`.

### If something goes wrong

- `npm install` fails or the build complains about the Node version: update Node to 20.19 or newer.
- Port 5173 is busy: Vite picks the next free port and prints it.
- The rate shows 7.00%: the API is not running locally. That is expected with `npm run dev`.

---

## Deploying to Vercel

1. Push the `main` branch to GitHub (already connected).
2. Import the repo in [Vercel](https://vercel.com/new).
3. Set the root directory to `headroom/` if importing the monorepo root.
4. Add an environment variable: `FRED_API_KEY` = your key from [fred.stlouisfed.org/docs/api/fred/](https://fred.stlouisfed.org/docs/api/fred/) (free, instant).
5. Deploy. The serverless function will fetch and cache the live 30-year fixed rate.

---

## Monitoring

An hourly health check watches the deployed site. It loads the home page and calls `/api/rate`, then raises a notification only when the status changes: running, degraded (the page is up but the rate is the 7% fallback, so FRED or its key is failing) or down. While the app is not fully running, it reminds you every 6 hours.

It runs as a script job in Kiro Crew's schedule and does not use a model. The script is in [`ops/headroom_health.py`](ops/headroom_health.py). To set it up on another machine, copy it to `~/.kiro/crew/crons/` and run:

```bash
kirocrew cron add "Headroom health check" "https://headroom-jade-one.vercel.app" \
  --every 3600 --script ~/.kiro/crew/crons/headroom_health.py:run \
  --no-persistent-session --minimal-context
```

The job message is the address to check. Test it first with `kirocrew cron preview ~/.kiro/crew/crons/headroom_health.py:run -m https://headroom-jade-one.vercel.app`.

---

## Calculation notes

### Comfort price
Solves for the home price where the full monthly housing cost (P&I + property tax + homeowners insurance + PMI if applicable) equals your available housing budget:

```
available = takeHome - debt - expenses - (takeHome × 0.20 buffer)
```

Binary search finds the home price whose total monthly payment equals `available`.

### Lender max
Applies a standard 43% DTI limit to take-home pay as a proxy for gross income:

```
lenderMonthly = takeHome × 0.43 - debt
```

> **Note:** Real lenders apply DTI to gross income, which is higher than take-home. This tool uses take-home as a conservative proxy because gross income is optional. The lender estimate may be lower than a real pre-approval — this is intentional, not a bug. The app shows this note in the "Why the gap?" tooltip.

### PMI
Applies when down payment < 20% of home price. Rate: 0.85% of loan amount per year, divided by 12.

### Life event presets
| Event | Impact |
|---|---|
| Taxes & insurance increase | +$140/mo to housing cost |
| The house needs a repair | +$200/mo to expenses |
| The car breaks down | +$180/mo to expenses |
| Fewer work hours (−20%) | Take-home reduced by 20% |

### State data
Property tax rates and homeowners insurance averages are sourced from:
- [National Conference of State Legislatures (NCSL)](https://www.ncsl.org/)
- [Insurance Information Institute (III)](https://www.iii.org/)

Stored as a static lookup table in `src/data/stateLookup.ts`. National averages are used as the default when no state is selected.

---

## Spec and test coverage

The full product spec lives in `.kiro/specs/headroom.md` and includes:
- 30 requirements in EARS format
- Gherkin acceptance criteria for all major behaviors
- Product decisions log documenting every significant call made during design

The Vitest suite (`src/lib/__tests__/`, `src/__tests__/` and `api/__tests__/`, 115 tests) covers:
- Monthly payment calculation
- Home price solver (binary search)
- PMI threshold (above and below 20%)
- Comfort price calculation with and without life events
- Lender max calculation
- All four life event types individually and combined
- Edge cases: zero inputs, negative leftover, comfort > lender
- Price check at any home price (`evaluatePrice`)
- Scene geometry: house height, comfort line, dotted part, top cap
- Breakdown: parts add up, mortgage insurance only under 20% down, life event row
- WCAG AA contrast for every colour pair the UI uses

- The `/api/rate` route: live, cached and every fallback path
- The app as a user sees it (React Testing Library): home price and reset, slider, the three zones, life events and badge, tabs, popover, rate card, breakdown
- Form behaviour: formatting and rounding on blur, required and non-numeric errors, the state error, optional fields
- The "Why the gap?" tooltip: expand, collapse, focus loss, keyboard
- Error copy: lender below comfortable, $0 comfortable price; the disclaimer and FRED attribution
- Zone text and zone selection

Not covered: real layout and visual checks. Those are manual (screenshots at 1280, 800 and 390 wide).

---

## Where I stopped and what comes next

This version was time-boxed. The decision log lists every decision, what is unfinished, and what I would do with more time: a draggable house, user-editable Census data that defaults to the Census API, and the remaining UI fixes. The hourly API health check is already running (see Monitoring above). See [`docs/ai-collaboration/decisions.md`](docs/ai-collaboration/decisions.md).

## For anyone working on this with Kiro

The project rules for Kiro are in [`.kiro/steering/`](.kiro/steering/) (product, technical and file-map rules). The requirements, acceptance criteria and test plan are in [`.kiro/specs/headroom.md`](.kiro/specs/headroom.md).

---

## Disclaimer

This tool is for educational purposes only and does not constitute financial advice. Estimates use simplified assumptions and national/state averages. Consult a licensed financial advisor before making housing decisions.
