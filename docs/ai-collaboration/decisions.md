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
| 2026-12-24 | WCAG AA fixes: warn, ok and placeholder colours darkened | Three pairs failed AA; fixed and merged in PR #7. Colour pairs now checked by a Vitest test |
| 2026-12-24 | Task 14: house replaces balloon, built from Figma frames | Housing imagery fits the product; height proportional to price, lender line fixed, dotted outline above the comfort line, rust past the lender maximum |
| 2026-12-24 | Slider 0 to 1.3 times lender maximum | Matches the Figma slider range |
| 2026-12-24 | Breakpoints 1100px and 600px | Stack below 1100px; phone sizes below 600px |
| 2026-12-24 | Home price default is the no-events comfortable price | Life events then show what happens to the home being considered |
| 2026-12-24 | Breakdown restored in Figma style | Keeps HA-07a and HA-08 met |
| 2026-12-24 | Always follow the code for dollar amounts | Figma example showed a $385,000 lender price from gross income; the code uses take-home. Income hint now reads "Context only, not used in the estimate." |
| 2026-12-24 | Calculator logic unchanged | Only new pure helpers added: `evaluatePrice`, `calcBreakdown`, `sceneGeometry` |
| 2026-12-24 | Over the lender maximum keeps the dotted outline, fully rust, zone text "Too far" | User decision |
| 2026-12-24 | Rate card live state shows the API percentage with a filled dot | User decision |
| 2026-12-24 | Yard illustration left out | User decision |
| 2026-12-24 | Line labels are plain text on top of their lines, above the house | User feedback after the live check: boxes with fills sat too far from their lines and the house covered them. No fill; one line each |

---

## Backlog / Design Ideas

**Pre-filled default values on load** *(logged 2026-12-23, implemented 2026-12-24 in Task 14 with the Figma example: Texas, $6,400 take-home, $40,000 down, $320 debt, $2,700 expenses, $98,000 income)*
Pre-populate the input form with realistic median US values so users see a working result immediately rather than a blank form. Reduces first-load overwhelm — it's easier to adjust a number than to face an empty field. Suggested defaults: take-home ~$5,000, state TX, debt $300, down payment $40,000, expenses $1,500.

**Closing costs reduce effective down payment (Option A)** *(logged 2026-12-23, not yet implemented)*
Before passing down payment to the solver, subtract estimated closing costs: `effectiveDownPayment = downPayment × (1 - closingCostRate)`. Default rate 3%, editable by user. Show "Est. closing costs: $X (3% of home price)" as a line in the breakdown. Requires a percentage input variant (% suffix, 0–10 range), one calc change in `calcComfort`/`calcLenderMax`, and two new tests. ~1 hour scope.
