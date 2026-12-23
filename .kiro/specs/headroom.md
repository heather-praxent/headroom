# Headroom — Housing Affordability Calculator
## Kiro Spec

---

## Overview

**Product name:** Headroom  
**Tagline:** Know your number before you talk to a bank.  
**Problem:** Most housing affordability calculators return a lender's maximum — a number based on what a bank will approve, not what a person can actually sustain. Headroom shows two numbers: the home price that fits your real life, and the higher number a lender would technically approve. The gap between them is the point.  
**User:** Someone early in the homeownership process — not applying for a loan yet, trying to figure out if buying is realistic and what range to target. US only.  
**Format:** Single-page web app, responsive to mobile. Educational, not financial advice.

---

## Requirements

### Functional

**HA-01** The app shall display a "comfortable home price" — the maximum home price the user can afford while maintaining a 20% monthly take-home buffer after all fixed costs.

**HA-02** The app shall display a "lender maximum" — the maximum home price a lender would likely approve using a 43% DTI (debt-to-income) threshold.

**HA-03** The app shall display the gap between HA-01 and HA-02 in plain language adjacent to the two numbers, e.g. "A lender might approve $338,000. That's $32,000 more than your month has room for."

**HA-04** The app shall fetch the current 30-year fixed mortgage rate from the FRED API (series `MORTGAGE30US`) on page load. If the fetch fails, it shall fall back to a hardcoded default rate (displayed with a "using estimated rate" notice).

**HA-05** The app shall accept a US state selection. Property tax rate and homeowners insurance average shall be drawn from a hardcoded state lookup table (sourced from NCSL and Insurance Information Institute data). The state field is required.

**HA-06** Monthly mortgage payment shall be calculated using the standard amortization formula: `M = P × [r(1+r)^n] / [(1+r)^n − 1]`, where P = loan principal (home price minus down payment), r = monthly interest rate, n = 360 months.

**HA-07** Monthly housing cost shall include: principal & interest (HA-06) + property tax (monthly) + homeowners insurance (monthly) + PMI if applicable (HA-07a).

**HA-07a** If the down payment is less than 20% of the calculated home price, the app shall add a PMI estimate to the monthly housing cost. PMI shall be calculated as 0.85% of the loan amount per year (÷ 12 for monthly). A small label shall note "Includes PMI — drops off at 20% equity."

**HA-08** The app shall display a monthly budget breakdown showing: estimated mortgage (P&I + tax + insurance), existing debt payments, monthly expenses, and the amount remaining. Each row shows a dollar amount and a percentage of take-home pay.

**HA-09** The app shall display a visual scene (balloon over a landscape) where balloon altitude maps to financial comfort zone:
- **Comfortable** (≥22% of take-home remaining after all costs): balloon flies high, above the comfort line
- **Tight** (10–21% remaining): balloon near the comfort line
- **Too much** (<10% remaining): balloon near the treeline

**HA-10** A dashed horizontal "comfort line" shall be visible in the scene, labelled with the dollar amount that represents the 20% buffer threshold.

**HA-11** The app shall provide four toggleable life-event presets. When active, each increases the monthly cost estimate by its fixed impact amount, reducing the comfortable home price accordingly:
- Taxes & insurance increase: +$140/mo
- Unexpected home repair fund: +$200/mo
- Car repair reserve: +$180/mo
- Fewer work hours (−20% income): reduces take-home by 20% rather than adding a flat cost

**HA-12** The balloon altitude shall animate smoothly when inputs or life-event toggles change (exponential follow, tau ≈ 0.35s). Animation shall respect `prefers-reduced-motion` — values jump to target instantly when set.

**HA-13** A "Why the gap?" inline tooltip shall be available adjacent to the gap explanation (HA-03). On click/tap it expands a brief plain-language explanation of DTI vs. comfort buffer.

**HA-14** A disclaimer shall appear at the bottom of the page: "This tool is for educational purposes only and does not constitute financial advice. Estimates use simplified assumptions. Consult a licensed financial advisor before making housing decisions."

---

### Input fields

**HA-15** Required fields (must show inline error if submitted empty or invalid):
- Monthly take-home pay — used in all calculations
- State — drives property tax and insurance lookup; rendered as a dropdown (`<select>`) of all 50 states + DC

**HA-16** Optional fields (no error if blank; excluded from calculation when empty):
- Annual income (before tax) — not used in calculations; shown as context only
- Monthly debt payments (defaults to $0)
- Down payment saved (defaults to $0)
- Monthly non-housing expenses (defaults to $0)

**HA-17** All currency inputs shall format consistently on blur: dollar sign prefix, comma-separated thousands, no decimals (e.g. `$5,330`). Raw numeric typing is accepted while the field is focused.

**HA-18** No sliders. All inputs are text fields. If a range-style visual is added in a future iteration, a paired text input is mandatory alongside it.

---

### Non-functional

**HA-19** The app shall be a single HTML/CSS/JS page or a lightweight framework build (React or vanilla — builder's choice). No backend required.

**HA-20** The app shall be responsive. On viewports below 520px: inputs stack to a single column, the scene reduces to 200px height, the balloon scene remains visible above the input form (not behind it).

**HA-21** The FRED API key shall be stored in an environment variable (`VITE_FRED_API_KEY` or equivalent) and never hardcoded in source. The README shall document how to obtain a free key.

**HA-22** The app shall be deployable as a static site (Vercel, Netlify, or equivalent) with no server-side runtime required.

**HA-23** The app shall be keyboard-navigable. All interactive elements (inputs, chips, tooltip) shall be reachable and operable via keyboard.

---

## Design

### Architecture

```
┌─────────────────────────────────┐
│         index.html / App        │
│                                 │
│  ┌──────────┐  ┌─────────────┐  │
│  │  Scene   │  │   Inputs    │  │
│  │(SVG/CSS) │  │  + Chips    │  │
│  └────┬─────┘  └──────┬──────┘  │
│       │               │         │
│  ┌────▼───────────────▼──────┐  │
│  │      Calculator Engine    │  │
│  │  - calcComfort()          │  │
│  │  - calcLenderMax()        │  │
│  │  - calcMonthlyPayment()   │  │
│  │  - applyLifeEvents()      │  │
│  └────────────┬──────────────┘  │
│               │                 │
│  ┌────────────▼──────────────┐  │
│  │       Data Layer          │  │
│  │  - FRED API (rate fetch)  │  │
│  │  - stateLookup table      │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

### Data flow

1. Page loads → fetch FRED `MORTGAGE30US` → store rate in app state → calculate and render
2. User changes any input → re-run calculator → update numbers + balloon target → animate
3. User toggles a life event chip → adjust monthly costs → re-run calculator → update
4. State selection changes → look up `{ propertyTaxRate, avgInsuranceMonthly }` from table → re-run

### Calculation logic

```
// Core inputs
takeHome          = monthly take-home pay (required)
debt              = monthly debt payments (optional, default 0)
expenses          = monthly non-housing expenses (optional, default 0)
downPayment       = down payment saved (optional, default 0)
rate              = annual rate from FRED ÷ 12 (monthly)
propertyTaxRate   = from state lookup (annual %, applied to home price)
avgInsurance      = from state lookup (monthly flat average)
lifeEventCost     = sum of active preset impacts (see HA-11)

// Comfort calculation
buffer            = takeHome × 0.20
availForHousing   = takeHome − debt − expenses − buffer − lifeEventCost
// availForHousing is the max affordable total monthly housing cost

// Solve for home price from monthly housing cost:
// totalMonthly = M(P) + (homePrice × taxRate / 12) + insurance + PMI
// PMI = (homePrice − downPayment) × 0.0085 / 12 if downPayment < homePrice × 0.20, else 0
// where M(P) = P × [r(1+r)^360] / [(1+r)^360 − 1], P = homePrice − downPayment
// Solve iteratively (binary search) for homePrice such that totalMonthly ≤ availForHousing

comfortPrice      = solved homePrice (floor: 0)

// Lender maximum (43% DTI)
lenderMonthlyMax  = takeHome × 0.43 − debt
lenderPrice       = solved homePrice where totalMonthly ≤ lenderMonthlyMax

gap               = lenderPrice − comfortPrice
```

### "Fewer work hours" life event

This event is different from the flat-cost presets. When active it reduces `takeHome` by 20% before all other calculations run. It does not add a flat monthly cost. The chip label reflects this: "Fewer work hours (−20% income)".

### FRED API

- Endpoint: `https://api.stlouisfed.org/fred/series/observations?series_id=MORTGAGE30US&api_key=KEY&sort_order=desc&limit=1&file_type=json`
- Parse: `observations[0].value` as a float (e.g. `6.95`)
- Fallback: `7.0` if fetch fails or value is non-numeric
- Display: show current rate in a small label near the scene ("Current 30-yr rate: 6.95% via FRED")
- Cache: store in `sessionStorage` to avoid re-fetching on input changes

### State lookup table

Stored as a JS object, keyed by two-letter state code. Each entry:
```js
{ taxRate: 0.0120, monthlyInsurance: 110 }
// taxRate: annual property tax as decimal (e.g. 1.20%)
// monthlyInsurance: average monthly homeowners insurance in dollars
```
Sources: NCSL property tax data, Insurance Information Institute state averages.  
All 50 states + DC included. National average used as fallback for unrecognised input.

### Error states

| Condition | Behaviour |
|---|---|
| Required field empty on blur | Inline error below field: "This field is required" |
| Required field contains non-numeric value | Inline error: "Enter a valid dollar amount" |
| FRED fetch fails | Silent fallback to 7.0%; "Using estimated rate" label shown |
| Comfort price calculates to ≤ 0 | Scene shows balloon at ground; gap text: "With your current expenses, buying may not be affordable right now." |
| Lender max < comfort price | Gap text: "Your comfort level exceeds what a lender would typically approve. That's a solid position." (no gap shown as negative) |
| Down payment < 20% of home price | PMI added to monthly cost; "Includes PMI" label shown in breakdown |

### "Why the gap?" tooltip

On click/tap, expands inline below the gap sentence:

> "Lenders look at your gross income and total debt payments — they don't see your expenses, your savings goals, or the unexpected costs of owning a home. The comfortable price is the number that leaves room for all of that."

Collapses on a second tap or when focus leaves.

### Mobile layout (< 520px)

- Scene: 200px tall, balloon scene remains visible and scrolls with page
- Inputs: single column
- Life event chips: wrap to multiple rows
- Breakdown bar: retained, slightly smaller text
- Scene overlay numbers: smaller (28px price, 11px labels)

---

## Tasks

### Task 1 — Project scaffold
- [ ] Initialise project (Vite + vanilla JS, or React — builder's choice)
- [ ] Set up folder structure: `src/`, `src/data/`, `src/components/` (if React), `public/`
- [ ] Create `.env.example` with `VITE_FRED_API_KEY=your_key_here`
- [ ] Create `README.md` stub with setup instructions placeholder

### Task 2 — State lookup table
- [ ] Build `src/data/stateLookup.js` with all 50 states + DC
- [ ] Include property tax rate and monthly insurance average per state
- [ ] Include national average as `DEFAULT` fallback
- [ ] Export a `getStateData(stateCode)` function
- [ ] Build state dropdown data array (value = two-letter code, label = full state name) for `<select>` rendering

### Task 3 — Calculator engine
- [ ] Implement `calcMonthlyPayment(principal, annualRate)` using amortization formula
- [ ] Implement `calcPMI(loanAmount, downPayment, homePrice)` — returns monthly PMI if down payment < 20%, else 0
- [ ] Implement `solveHomePrice(monthlyBudget, annualRate, downPayment, stateCode)` using binary search (includes PMI in monthly cost)
- [ ] Implement `calcComfort(inputs)` returning `{ comfortPrice, monthlyMortgage, monthlyPMI, leftover }`
- [ ] Implement `calcLenderMax(inputs)` returning `{ lenderPrice }`
- [ ] Implement `applyLifeEvents(inputs, activeEvents)` returning adjusted inputs
- [ ] Unit test each function with known inputs and expected outputs

### Task 4 — FRED API integration
- [ ] Implement `fetchMortgageRate()` — fetch, parse, cache in sessionStorage, return rate
- [ ] Implement fallback to `7.0` on any error
- [ ] Expose current rate and source label (`"via FRED"` or `"estimated"`) to UI

### Task 5 — Input form
- [ ] Build all six input fields (HA-15, HA-16)
- [ ] Implement currency formatting on blur (HA-17)
- [ ] Implement inline validation for required fields (HA-15)
- [ ] Wire all inputs to calculator engine — recalculate on every valid change
- [ ] State field: `<select>` dropdown populated from state data array (Task 2)

### Task 6 — Life event chips
- [ ] Build four toggleable chips (HA-11)
- [ ] Implement "fewer work hours" as a take-home reduction, not a flat cost
- [ ] Wire active chips to calculator engine

### Task 7 — Scene and balloon
- [ ] Build SVG scene: sky gradient, layered hills, house, trees, dashed comfort line
- [ ] Implement balloon SVG group with `transform` driven by JS
- [ ] Implement `LivingUI.loop` and `LivingUI.follow` for smooth altitude animation
- [ ] Map leftover percentage to balloon Y target (three zones per HA-09)
- [ ] Respect `prefers-reduced-motion` (HA-12)
- [ ] Overlay: comfortable price, lender max, gap sentence, "Why the gap?" trigger
- [ ] Comfort line label showing buffer dollar amount (HA-10)
- [ ] "Room to breathe" card, bottom-left, showing leftover amount

### Task 8 — "Why the gap?" tooltip
- [ ] Implement inline expand/collapse on click or tap (HA-13)
- [ ] Keyboard accessible (Enter/Space to toggle, Escape to close)

### Task 9 — Monthly breakdown
- [ ] Build stacked bar (mortgage, debt, expenses, remaining) using percentage widths
- [ ] Add PMI as a sub-line under the mortgage row when applicable; label "Includes PMI · drops off at 20% equity"
- [ ] Build row list with dot, label, dollar amount, percentage
- [ ] Animate bar segment widths on change (CSS transition)
- [ ] Highlight "left for life" row in green when ≥ 22%, amber 10–21%, red < 10%

### Task 10 — Error and edge case handling
- [ ] Comfort price ≤ 0: balloon at ground, adjusted copy (HA error states)
- [ ] Lender max < comfort price: adjusted copy, no negative gap shown
- [ ] FRED fetch failure: "Using estimated rate" label
- [ ] All optional fields blank: app still calculates using defaults

### Task 11 — Responsive layout
- [ ] Scene height 200px on < 520px viewport
- [ ] Single-column inputs on mobile
- [ ] Scene sits above inputs, not behind (HA-20)
- [ ] Test at 390px (iPhone SE) and 768px (tablet)

### Task 12 — Polish and deploy
- [ ] Disclaimer at bottom (HA-14)
- [ ] Rate source label near scene
- [ ] Keyboard navigation audit (HA-23)
- [ ] `README.md`: what it is, API setup, how to run locally, product decisions, what's next
- [ ] Deploy to Vercel or Netlify; add live URL to README

---

## Product decisions log

| Decision | Rationale |
|---|---|
| Single comfort number, not a range | Ranges create decision paralysis; one clear number is more actionable for an early-stage user |
| 20% buffer as "comfort" threshold | Conservative rule-of-thumb; labelled as such, not presented as financial advice |
| 43% DTI for lender max | Standard conventional loan threshold; well-documented and widely understood |
| FRED API for rate | Free, authoritative, updated weekly; single meaningful API integration within scope |
| State lookup table (not API) for tax/insurance | No free public API provides clean per-state property tax and insurance data; hardcoded table with cited sources is accurate enough and keeps scope honest |
| No sliders | Precision matters for financial inputs; sliders are imprecise and less accessible |
| No readiness score | Avoids judgment tone for a user who is exploring, not being evaluated |
| "Fewer work hours" as income reduction, not flat cost | More realistic model; a 20% income cut affects the entire budget, not just one line item |
| Balloon altitude as comfort signal | Intuitive, non-numerical, warm — communicates financial headroom without clinical language |
| US only | Tax rates, insurance averages, DTI conventions, and rate data are all US-specific; global support would require a different data model |
| Annual income optional | Field is contextual only; requiring it adds friction without contributing to the calculation |
| PMI included at < 20% down payment | A real, meaningful cost that affects affordability for most first-time buyers; omitting it would make the comfort price optimistic |
| State as dropdown | Eliminates invalid input, removes validation logic, faster on mobile |
