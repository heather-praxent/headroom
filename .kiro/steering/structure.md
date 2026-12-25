---
inclusion: always
---

# Headroom: where things live

```
api/rate.ts                 FRED rate function (live, cached, fallback)
api/__tests__/              Tests for the rate function
ops/headroom_health.py      Hourly health check script run by Kiro's schedule (job "Headroom health check")
src/App.tsx                 State and layout. Wires inputs to the calculator.
src/App.css                 All styles and design tokens
src/components/             One file per UI part (Header, RateCard, SceneArt, HeroBlock,
                            GapTooltip, HomePriceCard, ComfortPopover, RightPanel, InputForm,
                            CurrencyInput, LifeEvents, Breakdown, Hatch)
src/lib/calculator.ts       Loan math: calcComfort, calcLenderMax, evaluatePrice, applyLifeEvents
src/lib/breakdown.ts        Monthly split of take-home pay for a price
src/lib/sceneGeometry.ts    Price to height mapping for the house scene
src/lib/zoneText.ts         Zone titles, sentences and zone choice
src/lib/format.ts, hooks.ts Small shared helpers
src/data/stateLookup.ts     State property tax and insurance averages
src/assets/                 House, ground, life event illustrations, hatch tile
src/__tests__/              Component tests (App, forms)
src/test/setup.ts           jsdom setup for component tests
.kiro/specs/headroom.md     Requirements, acceptance criteria, design, tasks, decisions
.kiro/steering/             These steering files
.kiro/hooks/                Hooks that log prompts and responses
docs/ai-collaboration/      decisions.md (decision log) and session-log.md (automatic prompt log)
```

## Where a change goes

- A new rule or number: spec first, then `src/lib/`, then a test.
- A new screen part: a new file in `src/components/`, styles in `src/App.css`, a component test.
- A new colour or size: a token in `:root`, then update the contrast test.
- A new decision: one row in the decisions table in the spec and one in `docs/ai-collaboration/decisions.md`.

## Do not edit by hand

- `docs/ai-collaboration/session-log.md` is written by the hooks. Leave it out of commits.
- `dist/` and `node_modules/` are build output.
