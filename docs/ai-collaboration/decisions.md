# Decision Log

All substantive product, design, and architecture decisions made during this project are documented in the **Product Decisions** section of the spec:

📄 [`.kiro/specs/headroom.md` → Product Decisions table](../../.kiro/specs/headroom.md)

That table covers 20+ decisions including: comfort buffer threshold, DTI proxy rationale, FRED API choice, state lookup approach, stack selection, no sliders, no readiness score, PMI inclusion, whole-dollar formatting, balloon visual metaphor, and more — each with a rationale column.

---

## Backlog / Design Ideas

**Pre-filled default values on load** *(logged 2026-12-23, not yet implemented)*
Pre-populate the input form with realistic median US values so users see a working result immediately rather than a blank form. Reduces first-load overwhelm — it's easier to adjust a number than to face an empty field. Suggested defaults: take-home ~$5,000, state TX, debt $300, down payment $40,000, expenses $1,500.

---

## Session decisions not in the spec table

| Date | Decision |
|---|---|
| 2026-12-23 | Hot air balloon visual — altitude maps to comfort zone, comfort line is a dashed horizon, static SVG with animated balloon only |
| 2026-12-23 | FRED attribution disclaimer added to footer per FRED API Terms of Use requirement |
| 2026-12-23 | Responsive breakpoint set at 600px (broader than the original 520px spec, not a regression) |
| 2026-12-23 | Solver precision test corrected to match `Math.floor(lo)` contract — cost ≤ budget, undershoot ≤ $20 |
