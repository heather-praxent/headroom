# AI Collaboration Log

This file is auto-written by Kiro hooks. Every user prompt and assistant reply
is appended here as the session runs — it is the live record of how this project
was built.

**Hook events captured:**
- `UserPromptSubmit` → logs each message I send
- `Stop` → logs each Kiro reply (truncated at 3,000 chars for readability)

**See also:** `decisions.md` for extracted decision points.

---


### 👤 User — 2026-12-23T20:33:05Z

test

### 🤖 Kiro — 2026-12-23T20:33:08Z

test

---


### 👤 User — 2026-12-23T20:33:56Z

Hooks are added. Please add that in the logs so that I can double check that they are working properly.


### 👤 User — 2026-12-23T20:30:00Z

Hooks are added. Please add that in the logs so that I can double check that they are working properly.

### 🤖 Kiro — 2026-12-23T20:30:05Z

Both hooks were created in the Hooks tab. This entry was written directly to test that the log file is writable and in the right place. When the hooks are firing correctly, the next exchange you have in this project session will appear below this line automatically — no manual writes needed.

---

### 🤖 Kiro — 2026-12-23T20:34:04Z

Done. I've written a test entry to `/Users/hpilkington/Desktop/Kiro/headroom-assignment/docs/ai-collaboration/session-log.md`.

Send your next message and check the file. If the hooks are firing, your message and my reply will appear automatically below the test entry. If nothing new shows up, one of the two commands didn't save correctly in the Hooks tab.

---


### 👤 User — 2026-12-23T20:40:30Z

Let's continue onto product ideas. I am initially drawn to a type of loan calculator that is approachable, educational, and customizable. I know the most common versions of that are car, student, and/or personal loan, but I think I would like to work on a common topic of housing affordability. How much can people reasonably afford, including unexpected life events that pop up. 

To me, that includes personal finance and balances budgeting, and while not technically a loan origination, can ultimately lead a user to move in that direction.

### 🤖 Kiro — 2026-12-23T20:40:37Z

This is a strong angle. Housing affordability is a real, emotionally loaded problem — most calculators just spit out a max loan number with no context, which is useless when someone's life is messier than a spreadsheet.

Let me reflect back what I'm hearing before we commit to anything:

**The core problem:** People don't know what they can *actually* afford — not the bank's number, but their own number, accounting for the full picture of their financial life including the stuff that breaks unexpectedly.

**Who this is for:** Someone earlier in the process — not applying for a loan yet, still figuring out if homeownership is even realistic right now.

**What makes it different from existing calculators:**
- It's educational, not just computational
- It accounts for life variability (job loss, medical, car repair, etc.)
- It connects budgeting to the housing decision, not just income-to-mortgage ratio

A few questions to sharpen the idea before writing a spec:

**1. What's the primary output?** A monthly budget view showing how a mortgage fits in, a "you can afford this range" verdict, or a readiness score?

**2. Life events — how do you imagine those working?** A set of preset scenarios ("what if I lost my job for 3 months?") the user can toggle, or something they configure themselves?

**3. What's the emotional tone?** Most finance tools feel clinical. You mentioned approachable — are you thinking warm and encouraging (like a Headspace-ish feel), or more grounded and honest ("here's the real picture")?

**4. Scope check:** Is this a single-screen calculator with depth, or a multi-step flow the user moves through?

Your answers will shape whether this is a focused, polished single-page tool or something with a bit more navigation.

[OPTIONS: Answer all four and let's write the spec | Let me think out loud and you help me decide | Skip the questions, propose a direction and I'll react to it]

---


### 👤 User — 2026-12-23T20:56:59Z

That is an accurate reflection of the problem. 

As for the questions, there are some items to add first. 

1. I think it should show one clear number of the home price you can comfortably afford. Near it should should up to what a lender might technically approve. The gap would need to be explained concisely. Nothing cluttered or too wordy. Probably also need a simple view of where your monthly pay goes...no readiness score, that makes it feel too judgemental for a casual budgeting and loan calculator for someone early on in the process. 
2. I think for the sake of scope, some preset scenarios that can be toggled on and off. Something they can configure in enough detail to be useful may take me outside the time limit as it requires it's own specs and requirements. I think a good place to start is likely; taxes/insurance go up, unexpected home repair, car repair, fewer work hours. Possibly medical bills but that may be too hard to calculate since it can vary too widely for a preset option so I might leave that out. 
3. Warm and honest for tone. Plain language, not too much jargon (unless you can drill down into an explanation through hierarchy). I like the idea of a scene that acts as a measure that can go up and down depending on your financial inputs... also probably need to account for a "comfort" line that shows when you would cross the line between a comfortable and reasonable amount of money, what a lender would technically give, and what becomes far too tight. 
4. For this exercise, single page is fine. Web format is best for the time limits of this exercise, but it should still be responsive down to mobile web. 

Also some side notes: 
1. As much as I think it makes sense overall to do multiple types of loans, let's just stick with the housing affordability for now. 
2. Only accounting for US only. Mentioning because of interest rates, insurance, etc. which can vary by state. 
3. I see a lot of calculators with sliders- very difficult to be precise. I'd prefer no sliders, but if they are there, there needs to also be an input that can be typed into. It is also more accessible. 
4. While this will be a public repo, I think it's important to have a disclaimer at the bottom that this is educational and not financial advice. 
5. I'm aiming for a few hours on this, so help me cut scope when I can.

### 🤖 Kiro — 2026-12-23T20:57:07Z

This is well-scoped and clear. Let me confirm my read before writing the spec.

**The product in one sentence:** A single-page US housing affordability tool that shows you your comfortable home price vs. what a lender would approve — with a visual "comfort zone" indicator and toggleable life-event scenarios — so you understand the gap before talking to a bank.

**Key design decisions I'm capturing:**

- Two numbers: *your* number + lender's max, with a plain explanation of the gap
- Monthly budget breakdown (simple, not cluttered)
- Visual scene/meter with three zones: comfortable / tight / too much
- Preset life-event toggles: taxes/insurance increase, home repair, car repair, reduced hours
- No sliders without a paired text input; prefer inputs only
- Warm, honest tone — no jargon without drill-down, no readiness scores
- US only, educational disclaimer, responsive to mobile web
- Single page, ship within the time constraint

**One scoping question before I write the spec:**

For the visual "scene" — you mentioned something that goes up and down with inputs. I'm picturing something like a house illustration where a waterline or a pressure gauge rises as your financial picture tightens. Is that the kind of thing you mean, or something more abstract like a dial or a colored bar? This affects how complex the visual component spec gets, and I want to make sure we scope it right.

[OPTIONS: Yes, something like a waterline or rising/falling visual tied to the zones | More like a simple dial or gauge — keep the visual lightweight | Write the spec now and propose a visual concept inside it]

---


### 👤 User — 2026-12-23T21:02:18Z

![image](/Users/hpilkington/.kiro/crew/uploads/01fce5d62a8146e58649696c13287ee1_pasted-image-20261223-160148575.png)

I would like to keep it visually interesting. I was mocking up some basic ideas to put the concept into perspective- hence the specific details. Claude will often give me the fastest mockups and with that visual cue, I can work down my refinement and spec list. Since in this instance, there is no code to compare or test against at the moment. It doesn't have to be this imagery per se, but I like the idea of an item moving up and down. 

Does that provide clarity?

### 🤖 Kiro — 2026-12-23T21:02:25Z

Yes, completely clear — and this is a great reference. The hot air balloon is a perfect metaphor: flying high when you're comfortable, sinking toward the treeline as you stretch your budget. The comfort line as a dashed horizon makes the zone boundary intuitive without any numbers cluttering the scene.

Capturing the visual spec:

- **Balloon altitude** = your financial comfort. Rises when you have room, drops as budget tightens.
- **Three zones** mapped to altitude: above the comfort line (good), crossing it (tight), near the treeline/ground (too much).
- **Comfort line** = dashed horizontal, with a small label — "Keep $X/month for everything else."
- **Scene elements**: layered hills, house, trees — all static. Only the balloon moves.
- The two numbers and gap explanation overlay the scene on the left, as in your mockup.
- "Room to breathe" summary card, bottom left.

This is well within scope for a single-page web app. The balloon animation is CSS/JS only — no canvas needed.

Ready to write the spec now. I'll produce a full Kiro-style spec file: requirements, design (data flow, calculation logic, API patterns, edge cases), and tasks.

Decision: Hot air balloon visual — altitude maps to financial comfort zone, comfort line is a dashed horizon, scene is static SVG with animated balloon position only.

[OPTIONS: Write the spec now | Adjust anything before the spec | Also show me a quick mockup widget before the spec]

---


### 👤 User — 2026-12-23T21:02:52Z

Also show me a quick mockup widget before the spec

### 🤖 Kiro — 2026-12-23T21:03:46Z

Good — I have everything I need. Building the mockup now.

<mcwidget title="Headroom — Housing Affordability Mockup">
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'Georgia', serif;
    background: var(--bg, #f5f0e8);
    color: var(--text, #2d2416);
    min-height: 100vh;
    overflow-x: hidden;
  }

  /* ── SCENE ── */
  .scene-wrap {
    position: relative;
    width: 100%;
    height: 300px;
    overflow: hidden;
    background: linear-gradient(180deg, #c8b8e8 0%, #d4a8c0 30%, #e8c090 70%, #d4a870 100%);
  }

  #scene-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  /* numbers overlay */
  .scene-overlay {
    position: absolute;
    top: 20px;
    left: 24px;
    color: #fff;
    text-shadow: 0 1px 4px rgba(0,0,0,0.3);
    max-width: 260px;
  }
  .scene-label {
    font-size: 13px;
    font-family: 'Arial', sans-serif;
    font-weight: 400;
    opacity: 0.9;
    margin-bottom: 2px;
  }
  .scene-price {
    font-size: 44px;
    font-weight: 700;
    line-height: 1;
    font-family: 'Arial', sans-serif;
    letter-spacing: -1px;
  }
  .scene-gap {
    font-size: 13px;
    font-family: 'Arial', sans-serif;
    margin-top: 6px;
    opacity: 0.88;
    line-height: 1.4;
  }
  .scene-gap span {
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }

  /* breathe card */
  .breathe-card {
    position: absolute;
    bottom: 16px;
    left: 16px;
    background: rgba(20, 16, 10, 0.82);
    color: #fff;
    border-radius: 8px;
    padding: 10px 14px;
    font-family: 'Arial', sans-serif;
    font-size: 13px;
    max-width: 200px;
    backdrop-filter: blur(4px);
  }
  .breathe-card strong { font-size: 14px; display: block; margin-bottom: 2px; }

  /* comfort line label */
  .comfort-label {
    position: absolute;
    right: 14px;
    font-family: 'Arial', sans-serif;
    font-size: 11px;
    color: rgba(255,255,255,0.9);
    text-align: right;
    background: rgba(0,0,0,0.35);
    border-radius: 4px;
    padding: 2px 6px;
  }

  /* ── INPUTS ── */
  .inputs-section {
    max-width: 760px;
    margin: 0 auto;
    padding: 24px 20px 8px;
  }
  .inputs-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px 24px;
  }
  @media (max-width: 520px) { .inputs-grid { grid-template-columns: 1fr; } }

  .field label {
    display: block;
    font-size: 11px;
    font-family: 'Arial', sans-serif;
    color: var(--muted, #7a6a52);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 4px;
  }
  .field input {
    width: 100%;
    font-size: 15px;
    font-family: 'Arial', sans-serif;
    color: var(--text, #2d2416);
    background: var(--card, #fff);
    border: 1px solid var(--border, #d8ccb8);
    border-radius: 6px;
    padding: 8px 12px;
    outline: none;
    transition: 

*(response truncated — 18967 chars total)*

---


### 👤 User — 2026-12-23T21:04:42Z

Before you write the spec, can you provide any follow up questions for items I may have missed? For example, do you need me to provide you with each input type or edge cases?

### 🤖 Kiro — 2026-12-23T21:04:50Z

Good instinct to check. Here's what I already have enough to spec without asking you:

- Input fields (income, take-home, debt, down payment, expenses, state)
- Calculation logic (comfort price, lender max, monthly breakdown)
- Life event presets and their impact values
- Visual zone mapping (balloon altitude)
- Disclaimer, US-only, no sliders without paired input, responsive

**Things worth a quick answer before I write:**

1. **Interest rate** — do you want a fixed default (e.g. 7%) with an optional override input, or just hardcode a current-ish rate and note it in the UI?

2. **State field** — your mockup has it, but state-level tax and insurance data would need either a lookup table or an external API. For scope, do you want rough national averages with a "rates vary by state" note, or is the state-aware calculation important to you?

3. **Empty/invalid inputs** — if someone clears a field or types letters, should the UI hold the last valid value silently, or show an inline error?

4. **"Why the gap?" tooltip** — in the mockup that's a tappable phrase. Should it expand inline (a small text block appears below), or is it enough to spec it as a future enhancement?

5. **Mobile layout** — inputs stacking is covered. Does the scene/balloon shrink to a shorter height on mobile, or does it scroll behind the inputs?

Those five are the only real decision points. Everything else I can make a reasonable call on and document it in the spec.

[OPTIONS: Answer all five and then write the spec | Make reasonable calls on all five and note them in the spec | Answer some — let me pick which ones matter]

---


### 👤 User — 2026-12-23T21:08:04Z

1. I'd like to use a public API for that so it's accurate 
2. The state aware calculation is important to me. 
3. It only needs to show an inline error if it's a required field. If it's optional, no error required. That also means that non required fields can be left blank. However, it is important to account for consistent formatting of money amounts. 
4. I don't mind the tooltip 
5. It would likely stack. Having the dragging of a feature behind input fields would cause conflicts with interactions.

### 🤖 Kiro — 2026-12-23T21:08:11Z

Perfect — all five answered. One follow-up on #1 and #2 together, since they're connected:

**API choice for interest rates and state-level data:**

There are a few public options:

| API | What it gives you | Free? |
|---|---|---|
| [FRED (St. Louis Fed)](https://fred.stlouisfed.org/docs/api/fred/) | Current 30-yr fixed mortgage rate, updated weekly | Yes, free key |
| [HUD USER](https://www.huduser.gov/portal/dataset/fmr-api.html) | Fair market rent by state/county | Yes, free |
| [Census Bureau](https://www.census.gov/data/developers.html) | State-level median home values and income data | Yes, free key |

For property tax and homeowners insurance by state, there's no single clean public API — those are typically scraped from state assessor data or licensed datasets. The practical options for scope are:

- **Option A:** Use FRED for the live interest rate + a hardcoded lookup table for state property tax rates and insurance averages (sourced from public data, cited in the README). One real API call, rest is static data.
- **Option B:** Use FRED for rates + Census API for state-level context. More API surface, more complexity, likely outside your time budget.

Option A is what I'd recommend for this exercise — it's one real, meaningful API integration, the data is defensible (cite NCSL and Insurance Information Institute as sources), and it keeps the scope honest.

Does Option A work, or do you want to explore Option B?

[OPTIONS: Option A works, write the spec | Option B — let's explore it briefly first | Use a different API I have in mind]

---


### 👤 User — 2026-12-23T21:12:58Z

Option A works, write the spec

### 🤖 Kiro — 2026-12-23T21:14:04Z

Spec written to `/Users/hpilkington/Desktop/Kiro/headroom-assignment/.kiro/specs/headroom.md`.

Here's what it covers:

- **12 tasks** in build order, each with checkboxes Kiro can execute against
- **23 requirements** (HA-01 through HA-23) — functional, input rules, non-functional
- **Full calculation logic** written out, including the binary search approach for solving home price from a monthly budget
- **All error states** defined (FRED failure, comfort ≤ 0, lender < comfort, invalid inputs)
- **State lookup table schema** with citation sources
- **Product decisions table** documenting every call we made and why — this directly serves the README and the AI collaboration story the evaluators want to see

Ready to start building.

[OPTIONS: Start building — Task 1 scaffold first | Review the spec before we build | Set up the GitHub repo first, then build]

---


### 👤 User — 2026-12-23T21:14:23Z

review first

### 🤖 Kiro — 2026-12-23T21:14:33Z

The spec is solid. A few things to flag before you approve it:

**One potential issue — Annual income field (HA-15)**

It's listed as required but "informational only, not used in core calculation." That's a problem: required fields need a reason to exist. If it's not in the calculation, it shouldn't be required — or we should use it. Two options:

- Use it to cross-check the take-home figure ("Does your income match your take-home pay?") and show a soft warning if the ratio looks off
- Make it optional and label it clearly as a future field

I'd recommend making it optional for now, or cutting it entirely to reduce user friction. It's the first field someone sees and it's doing nothing.

**One gap — PMI**

The spec doesn't mention private mortgage insurance. For down payments below 20% of the home price, PMI typically adds $50–$200/mo. It's a real cost that affects affordability and something the user might hit. Easy to add as a note in the calculation if the down payment is less than 20% of the comfort price.

**One ambiguity — State input UX**

The spec says "dropdown or validated text input." Those behave very differently on mobile. I'd recommend committing to a dropdown (`<select>`) — it's faster on mobile, eliminates invalid input entirely, and removes the need for state code validation logic.

Those are the only three. Everything else — calculations, error states, tasks, decisions table — looks complete and correct.

Do you want me to fix these before we build, or note them and move on?

[OPTIONS: Fix all three then build | Make annual income optional, add PMI note, commit to dropdown — then build | Note them as future improvements and build as-is]

---


### 👤 User — 2026-12-23T21:16:34Z

1. I am okay with it being optional 
2. Yes- add PMI. That's very relevant 
3. Dropdown- then you don't need to account for spelling errors, etc. it's all prepopulated. 
Update spec

### 🤖 Kiro — 2026-12-23T21:17:38Z

Three changes applied:

- **Annual income** → optional, labelled as context only, removed from required list
- **PMI** → added as HA-07a with 0.85% annual rate formula, wired into the binary search, surfaced in the breakdown as a sub-line with the "drops off at 20% equity" note, and added as an error/edge state
- **State** → committed to `<select>` dropdown across the spec, task list, and decisions table

Ready to build whenever you are.

[OPTIONS: Set up the GitHub repo first, then build | Start building — Task 1 scaffold now | One more spec review pass]

---


### 👤 User — 2026-12-23T21:18:16Z

I have created a github repo already- do you recommend setting that up here now or later?

### 🤖 Kiro — 2026-12-23T21:18:20Z

Set it up now — it takes two minutes and means every build step commits as you go, which also feeds the AI collaboration story the evaluators want to see.

All I need from you:

1. **The repo URL** (e.g. `https://github.com/hpilkington/headroom`)
2. **Confirm the repo is empty** (no README, no commits yet) — or let me know if it already has files so I initialize correctly

Once you share that, I'll clone it into the project folder, do the initial commit with the spec and hooks we already have, and we move straight into Task 1.

---


### 👤 User — 2026-12-23T21:20:34Z

This is the repo. Before doing anything, I always make sure there is a dev folder for creating and testing work. Are there any other branches you recommend for this particular exercise? Or because this is a first pass, the same copies can go into both main and dev? 

https://github.com/heather-praxent/headroom.git

