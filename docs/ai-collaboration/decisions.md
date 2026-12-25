# Decision Log

All substantive product, design, and architecture decisions made during this project are documented in the **Product Decisions** section of the spec:

📄 [`.kiro/specs/headroom.md` → Product Decisions table](../../.kiro/specs/headroom.md)

That table covers 20+ decisions including: comfort buffer threshold, DTI proxy rationale, FRED API choice, state lookup approach, stack selection, no sliders, no readiness score, PMI inclusion, whole-dollar formatting, the visual metaphor (balloon, later replaced by the house), and more — each with a rationale column.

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
| 2026-12-24 | Steering files added in `.kiro/steering/` (product, tech, structure) | Any later session starts with the same rules: calculation rules, tokens, test rules, branch and git rules, file map. Drafted from this log and the spec |
| 2026-12-24 | Spec, requirements and tests aligned with the final build | Audit found three gaps in the code, now fixed with tests: state required error, "Why the gap?" closing on focus loss, "may not be affordable" copy at a $0 comfortable price. Spec tasks ticked, old balloon-era tasks struck through |
| 2026-12-24 | README now explains running the project from a fresh clone | Prerequisites, clone, install, dev, test, lint, build, and how to try the live rate locally |
| 2026-12-24 | Version time-boxed and wrapped up | Remaining work and next steps are listed below |
| 2026-12-24 | Hourly health check set up with Kiro's schedule (job `abd558b5`, "Headroom health check") | Checks the live home page and `/api/rate` every hour with a script that needs no model. Notifies only when the status changes (running, degraded, down) and every 6 hours while it is not running. A "fallback" rate counts as degraded because it means FRED or the FRED key is failing. The script is kept in `ops/headroom_health.py` |

---

## Backlog / Design Ideas

**Pre-filled default values on load** *(logged 2026-12-23, implemented 2026-12-24 in Task 14 with the Figma example: Texas, $6,400 take-home, $40,000 down, $320 debt, $2,700 expenses, $98,000 income)*
Pre-populate the input form with realistic median US values so users see a working result immediately rather than a blank form. Reduces first-load overwhelm — it's easier to adjust a number than to face an empty field. Suggested defaults: take-home ~$5,000, state TX, debt $300, down payment $40,000, expenses $1,500.

**Closing costs reduce effective down payment (Option A)** *(logged 2026-12-23, not yet implemented)*
Before passing down payment to the solver, subtract estimated closing costs: `effectiveDownPayment = downPayment × (1 - closingCostRate)`. Default rate 3%, editable by user. Show "Est. closing costs: $X (3% of home price)" as a line in the breakdown. Requires a percentage input variant (% suffix, 0–10 range), one calc change in `calcComfort`/`calcLenderMax`, and two new tests. ~1 hour scope.

---

## Where I stopped and what comes next

This version was time-boxed. The app is deployed at https://headroom-jade-one.vercel.app, the live rate works there, and `main` and `dev` were in sync before this wrap-up.

### Where I stopped

**Built and checked**
- The Figma redesign: house scene, home price slider and zones, tabbed panel with life events, rate card, comfort popover, breakdown, three layouts.
- 115 automated tests (calculator, scene geometry, breakdown, zone text, colour contrast, `/api/rate`, component tests). Lint and build pass.
- WCAG 2.1 AA colour contrast, tested. Keyboard operation for tabs, switches, popover and tooltip, tested.

**Not finished**
- **UI bugs and tweaks.** A few are still open. I will attach a screenshot of the final goal for the next pass. Known ones: label spacing on very close lines, the lender label sitting over the dotted outline at the largest house, tablet width has no Figma frame.
- **Not verified yet:** 44px minimum size on every control (inputs are 42px on desktop, as in Figma) and 200% zoom without sideways scroll.
- **Missing from Figma, so I used defaults:** the scene texture image, the phone version of the comfort popover, the "Why the gap?" tooltip frames, and the end of four cut-off sentences (life events intro, comfort popover body, phone footnote, "Getting tight" line). I wrote those sentences myself.
- **Lender estimate.** The Figma example shows $385,000, which comes from gross income. The code uses take-home pay as the proxy, so the app shows about $296,000 for the same example. The income field says "Context only, not used in the estimate."
- **Visual and layout testing is manual.** There are screenshots from build time, but no automated browser test and no CI workflow.
- **Leftover code from the balloon:** `zoneToY` and the `zone` field on `ComfortResult` are no longer used by the UI. They still have tests.
- **Backlog items still open:** closing costs (Option A, above).

### What I would continue with more time

1. **Make the house draggable.** Drag the roof to set the home price. Same value as the input and slider (HA-18), steps of $1,000, works with touch and with the keyboard (arrow keys on the roof handle, with a slider role and value text). Needs a new requirement, Gherkin scenarios and component tests.
2. **Census Bureau data the user can change, defaulting to the Census API.** Today property tax and insurance come from a static table (NCSL and Insurance Information Institute). Plan: a serverless function that fetches the state figures from the Census Bureau, with the key kept on the server, cached, falling back to the static table if the API fails. The rate card values become editable fields. A user edit applies only to that visit and is labelled "Edited". "Reset to Census data" restores the default, and the source is always shown. What I found when I checked on 2026-12-24:
   - **Property tax: yes.** The Census Bureau's American Community Survey API has median real estate taxes paid by state (table B25103) and median home value by state (table B25077). Dividing one by the other gives an effective tax rate. The API needs a free key (it redirects to a "missing key" page without one), and I could not pull real numbers without it. The figure is a state median, so it is a typical rate, not what any one home pays.
   - **Home insurance: no clean source.** The ACS tables fold insurance into "selected monthly owner costs" and do not show it on its own. The record-level ACS survey file (PUMS) does have a yearly insurance amount (`INSP`), but it is household by household, top-coded at $10,000, and would need weighting and averaging by state. Other sources (NAIC, Insurance Information Institute) are published reports, not free APIs. FEMA's flood insurance data covers flood only.
   - **So the plan is:** take property tax from the Census API and keep insurance as an editable value that starts from the static table, unless the PUMS route proves worth the work. This keeps the original decision (state table for insurance) and changes only the tax source.
3. **Fix the remaining UI bugs.** Work from the final-goal screenshot. Finish the open verification items above.
4. **Hourly API health check with Kiro's schedule. Done on 2026-12-24.** The job "Headroom health check" runs every hour. It loads the home page and calls `/api/rate`, and checks for a 200 status and a numeric rate between 1 and 20. A "fallback" source counts as degraded, and "live" or "cached" as healthy. It notifies only when the status changes, including when it recovers, and every 6 hours while the app is not fully running. It retries once before reporting "down", so a blip does not raise an alarm. It needs no model, so it costs nothing to run. I tested the failure and recovery paths with a fake bad address. Still to do: add the Census function to the check when it exists.

### Smaller ideas

- Use gross income for the lender estimate when it is entered (changes calculator logic and the spec).
- Add a CI workflow that runs lint, tests and build on every pull request.
- Remove the unused balloon-era code.
