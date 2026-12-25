---
inclusion: always
---

# Headroom: product rules

Headroom is a single-page US housing affordability calculator. It shows two numbers: the home price that fits the person's real monthly life (the comfortable price), and the higher price a lender might approve. The gap between them is the point of the tool.

The full requirements live in `.kiro/specs/headroom.md` (EARS requirements, Gherkin acceptance criteria, design, tasks, product decisions log). Read it before changing behaviour. Every decision made so far is in the decisions table there and in `docs/ai-collaboration/decisions.md`.

## Who it is for

Someone early in the home-buying process, not applying for a loan yet, trying to decide if buying is realistic. US only. Educational, not financial advice.

## Calculation rules (do not change without updating the spec first)

- Comfortable price: the highest price that still leaves 20% of take-home pay free after housing, debt, expenses and life events.
- Lender maximum: 43% debt-to-income applied to take-home pay. Gross income is optional, so take-home is the proxy. This is conservative on purpose and the UI says so.
- Loan: 30-year fixed, standard amortization. Rate comes from FRED (`MORTGAGE30US`) through `/api/rate`, falling back to a cached value and then 7.0%.
- Mortgage insurance (PMI): 0.85% of the loan per year, only when the down payment is under 20%.
- Property tax and home insurance come from the state table in `src/data/stateLookup.ts` (NCSL and Insurance Information Institute sources).
- Life events are four fixed presets: taxes and insurance rise (+$140 a month), home repair (+$200), car repair (+$180), fewer work hours (take-home down 20%). They are not custom inputs.
- Whole dollars everywhere. No cents.
- Annual income is optional and is context only. It is not used in any calculation.
- The calculator is the only source of dollar amounts. The UI must not keep its own copy of a rate, a threshold or a life-event cost.

## What the product does not do

- No readiness score. It would feel judgmental.
- No custom life events, no medical bills.
- No non-US support.
- No sliders without a paired text input.

## Voice

Warm and honest. Plain words, no jargon without a way to learn more ("Why the gap?"). Zone names are "Room to breathe", "Getting tight" and "Too far".

## Visual language

The design comes from the user's Figma frames: a house whose height is proportional to the home price, a solid part below the comfort line and a dotted outline above it, ink and rust colours, Figtree type, square corners, 1px ink borders and a hatch stripe between frames. Do not add a balloon, gradients on UI controls or rounded cards.
