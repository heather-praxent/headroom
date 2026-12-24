# Decision Log

All substantive product, design, and architecture decisions made during this project are documented in the **Product Decisions** section of the spec:

📄 [`.kiro/specs/headroom.md` → Product Decisions table](../../.kiro/specs/headroom.md)

That table covers 20+ decisions including: comfort buffer threshold, DTI proxy rationale, FRED API choice, state lookup approach, stack selection, no sliders, no readiness score, PMI inclusion, whole-dollar formatting, balloon visual metaphor, and more — each with a rationale column.

---

## User decisions made during the session

These were explicit calls made by the user during spec review, visual design, and build.

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-23 | Show two numbers: comfortable price + lender max with gap explanation | Most calculators show only the lender number; the gap is the point of the tool |
| 2026-12-23 | No readiness score | Would feel judgmental for a casual early-stage user |
| 2026-12-23 | Life events as preset toggles, not custom inputs | Custom configuration would require its own spec and exceed time scope |
| 2026-12-23 | Life event presets: taxes/insurance increase, home repair, car repair, fewer work hours | Most common financial shocks for a homeowner; medical bills excluded as too variable for a preset |
| 2026-12-23 | Warm and honest tone — no jargon without drill-down | Approachable tool for someone early in the process, not a clinical calculator |
| 2026-12-23 | Hot air balloon visual — altitude maps to comfort zone | Intuitive non-numerical metaphor; comfort line as dashed horizon; static scene, only balloon moves |
| 2026-12-23 | No sliders; text inputs only (or slider + paired input if added later) | Sliders are imprecise for financial amounts and less accessible |
| 2026-12-23 | US only | Interest rates, insurance, and tax rules vary too much internationally to generalise |
| 2026-12-23 | Single-page web app, responsive to mobile | Time-boxed exercise; mobile is a real use case for early homebuying research |
| 2026-12-23 | Educational disclaimer at the bottom | Required; tool is not financial advice |
| 2026-12-23 | State-aware tax and insurance calculation is important | Rates vary significantly by state; national average would be misleading |
| 2026-12-23 | FRED API for live mortgage rate; state data as hardcoded lookup table (Option A) | One real API integration within scope; state tax/insurance data has no clean free public API |
| 2026-12-23 | Annual income field made optional | Was listed as required but unused in calculations; removing the requirement reduces friction |
| 2026-12-23 | PMI added to spec and calculations | Real, meaningful cost for most first-time buyers with < 20% down; omitting it would make comfort price optimistic |
| 2026-12-23 | State as `<select>` dropdown | Eliminates invalid input, removes validation logic, faster on mobile |
| 2026-12-23 | Whole dollars only, no cents | Planning tool not a transaction form; sub-dollar precision adds friction without accuracy |
| 2026-12-23 | Vite + React + TypeScript, no component library | React handles interdependent inputs cleanly; TypeScript keeps loan math verifiable; no library needed for this UI |
| 2026-12-23 | FRED key as Vercel environment variable; `/api/rate` serverless function | Key never in source; client never calls FRED directly |
| 2026-12-23 | Requirements in EARS format, acceptance criteria in Gherkin | User-requested; improves spec quality and traceability to tests |
| 2026-12-23 | Vitest for tests, derived from Gherkin scenarios | User confirmed; natural fit with Vite toolchain |
| 2026-12-23 | FRED API attribution disclaimer added to footer | Required by FRED API Terms of Use |
| 2026-12-23 | Responsive breakpoint at 600px | Broader than original 520px spec; correct behaviour confirmed |

---

## Backlog / Design Ideas

**Pre-filled default values on load** *(logged 2026-12-23, not yet implemented)*
Pre-populate the input form with realistic median US values so users see a working result immediately rather than a blank form. Reduces first-load overwhelm — it's easier to adjust a number than to face an empty field. Suggested defaults: take-home ~$5,000, state TX, debt $300, down payment $40,000, expenses $1,500.

**Closing costs reduce effective down payment (Option A)** *(logged 2026-12-23, not yet implemented)*
Before passing down payment to the solver, subtract estimated closing costs: `effectiveDownPayment = downPayment × (1 - closingCostRate)`. Default rate 3%, editable by user. Show "Est. closing costs: $X (3% of home price)" as a line in the breakdown. Requires a percentage input variant (% suffix, 0–10 range), one calc change in `calcComfort`/`calcLenderMax`, and two new tests. ~1 hour scope.
