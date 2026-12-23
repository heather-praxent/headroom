# Headroom

**How much home can you comfortably afford — not just what a lender might approve.**

A single-page US housing affordability calculator that shows you two numbers: the home price that fits your actual monthly life, and the higher number a lender would technically approve. It explains the gap in plain language and lets you stress-test your budget with real life events.

---

## What it does

- **Two numbers, one gap.** Your comfortable price vs. the lender's max, with a plain explanation of why they differ.
- **Hot air balloon visual.** Balloon altitude maps to your financial comfort zone — flying high when you have room, sinking toward the treeline as your budget tightens.
- **Life event toggles.** See what happens to your budget if taxes go up, a repair bill lands, or you work fewer hours.
- **Monthly breakdown.** A stacked bar showing exactly where your take-home pay goes: mortgage, debt, expenses, life events, and what's left.
- **PMI included.** If your down payment is below 20% of the home price, PMI is calculated and shown as a line item, with a note that it drops off at 20% equity.
- **Live mortgage rate.** Fetched weekly from the FRED API (St. Louis Fed). Falls back to a cached value, then a hardcoded fallback if the API is unreachable.

---

## Stack

- **Vite + React + TypeScript**
- **Plain CSS** — no UI library
- **Vercel** — static site + one serverless function (`/api/rate`) for the FRED fetch
- **Vitest** — unit tests for all calculator logic

---

## Project structure

```
headroom/
├── api/
│   └── rate.ts              # Vercel serverless function — FRED rate fetch
├── src/
│   ├── components/
│   │   ├── Scene.tsx         # Hot air balloon visual with animated zones
│   │   ├── GapTooltip.tsx    # "Why the gap?" expandable explanation
│   │   ├── InputForm.tsx     # Financial inputs with currency formatting
│   │   ├── CurrencyInput.tsx # Reusable currency field (whole dollars, aria)
│   │   ├── LifeEventChips.tsx# Toggleable life event scenario chips
│   │   └── Breakdown.tsx     # Monthly budget stacked bar + row list
│   ├── lib/
│   │   ├── calculator.ts     # All loan math (pure functions)
│   │   └── __tests__/
│   │       └── calculator.test.ts  # 25 unit tests
│   ├── data/
│   │   └── stateLookup.ts    # State property tax + insurance averages
│   ├── types.ts
│   ├── App.tsx
│   └── App.css
├── .kiro/
│   └── specs/headroom.md     # Full product spec (EARS requirements, Gherkin AC)
└── docs/
    └── ai-collaboration/     # Session log of prompts and decisions
```

---

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # Vitest unit tests
npm run build      # Production build to dist/
```

The FRED rate fetch (`/api/rate`) is a Vercel serverless function and won't run with `npm run dev`. The app falls back to a hardcoded 7% rate automatically — all functionality works without it.

---

## Deploying to Vercel

1. Push the `main` branch to GitHub (already connected).
2. Import the repo in [Vercel](https://vercel.com/new).
3. Set the root directory to `headroom/` if importing the monorepo root.
4. Add an environment variable: `FRED_API_KEY` = your key from [fred.stlouisfed.org/docs/api/fred/](https://fred.stlouisfed.org/docs/api/fred/) (free, instant).
5. Deploy. The serverless function will fetch and cache the live 30-year fixed rate.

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
| Unexpected home repair | +$200/mo to expenses |
| Car repair bill | +$180/mo to expenses |
| Fewer work hours (−20%) | Take-home reduced by 20% |

### State data
Property tax rates and homeowners insurance averages are sourced from:
- [National Conference of State Legislatures (NCSL)](https://www.ncsl.org/)
- [Insurance Information Institute (III)](https://www.iii.org/)

Stored as a static lookup table in `src/data/stateLookup.ts`. National averages are used as the default when no state is selected.

---

## Spec and test coverage

The full product spec lives in `.kiro/specs/headroom.md` and includes:
- 23 requirements in EARS format
- Gherkin acceptance criteria for all major behaviors
- Product decisions log documenting every significant call made during design

The Vitest suite (`src/lib/__tests__/calculator.test.ts`) covers:
- Monthly payment calculation
- Home price solver (binary search)
- PMI threshold (above and below 20%)
- Comfort price calculation with and without life events
- Lender max calculation
- All four life event types individually and combined
- Edge cases: zero inputs, negative leftover, comfort > lender

---

## Disclaimer

This tool is for educational purposes only and does not constitute financial advice. Estimates use simplified assumptions and national/state averages. Consult a licensed financial advisor before making housing decisions.
