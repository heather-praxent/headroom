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

**HA-01** The system shall display a comfortable home price — the maximum home price the user can afford while maintaining a 20% monthly take-home buffer after all fixed costs.

**HA-02** The system shall display a lender maximum — the maximum home price a lender would likely approve using a 43% DTI (debt-to-income) threshold applied to monthly take-home pay. Because gross income is an optional field, the system uses take-home pay as a DTI proxy. This produces a conservative lender estimate — lower than a real lender's figure, which uses gross income. The system shall note this limitation where the lender maximum is displayed.

**HA-03** When the comfortable home price and lender maximum are both calculated, the system shall display the gap between them in plain language adjacent to the two numbers (e.g. "A lender might approve $338,000. That's $32,000 more than your month has room for.").

**HA-04** When the page loads, the system shall fetch the current 30-year fixed mortgage rate from the FRED API (series `MORTGAGE30US`). While the fetch is in progress, the system shall use a default rate of 7.0%. When the fetch fails or returns a non-numeric value, the system shall fall back to 7.0% and show a hollow dot with "Estimate. FRED is unavailable." When the fetch succeeds, the system shall show the percentage returned by the API with a filled dot and "Live from FRED."

**HA-05** The system shall provide a state selector. When a state is selected, the system shall apply that state's property tax rate and homeowners insurance average from the state lookup table to all calculations.

**HA-06** The system shall calculate the monthly mortgage payment using the standard amortization formula: `M = P × [r(1+r)^n] / [(1+r)^n − 1]`, where P = loan principal (home price minus down payment), r = monthly interest rate (annual rate ÷ 12), n = 360 months.

**HA-07** The system shall calculate monthly housing cost as: principal & interest (HA-06) + property tax (monthly) + homeowners insurance (monthly) + PMI where applicable (HA-07a).

**HA-07a** When the down payment is less than 20% of the calculated home price, the system shall add a PMI estimate to the monthly housing cost. The system shall calculate PMI as 0.85% of the loan amount per year divided by 12. The system shall show a note under the monthly breakdown reading "Mortgage insurance applies because $X is less than 20% of the home price. It drops off at 20% equity."

**HA-08** The system shall display a monthly breakdown for the home price being considered (HA-24), after any active life events: one stacked bar and a legend that split take-home pay into mortgage (principal and interest), property tax, home insurance, mortgage insurance (only when HA-07a applies), debt payments, living expenses, life-event costs (only when a preset is on), and what is left over. The heading shall read "Where your $X goes, with $Y left over". Each legend row shall show a dollar amount and a percentage of take-home pay. The parts shall add up to take-home pay.

**HA-09** The system shall display a house in a scene. The house's height above the ground shall be proportional to the home price being considered (HA-24). The part of the house below the comfort line shall be drawn solid. When the price is above the comfortable price, the part above the comfort line shall be drawn as a dotted outline that blends from ink to rust as the price moves from the comfortable price to the lender maximum, and stays fully rust above the lender maximum. The house shall stop growing when its roof reaches the top of the scene.

**HA-10** The system shall display a solid comfort line and a dashed lender line across the scene. The lender line sits at a fixed height and sets the scale for every height in the scene. The comfort line sits at the comfortable price. The system shall label the comfort line "Keep $X a month free", where $X is the 20% take-home buffer, and the lender line with the lender maximum. Each label shall be plain text with no box or background fill, sitting directly on top of its own line: the comfort label above the solid line, the lender label above the dashed line. At 1100px and wider the lender label is right-aligned at the right edge of the scene and the comfort label is left-aligned; below 1100px the lender label is on the left and the comfort label on the right. Both labels shall be drawn on top of the lines and the house, however large the house grows, and the rate card shall be drawn on top of the house. When the comfort label would run into the home price card, the system shall move it to the right of the house. When the two lines are less than 24px apart, the system shall put the comfort label under its line.

**HA-11** The system shall provide four life-event presets, shown as illustrated switch rows, with a count badge on their tab. When a preset is activated, the system shall apply its impact to the calculation immediately:
- Taxes & insurance increase: add $140/mo to monthly housing cost
- Unexpected home repair fund: add $200/mo to monthly housing cost
- Car repair reserve: add $180/mo to monthly housing cost
- Fewer work hours: reduce take-home pay by 20% before all other calculations (not a flat monthly cost)

**HA-12** When input values, life-event toggles or the home price change, the system shall move the house and the lines with a 200 ms ease. While `prefers-reduced-motion` is set, the system shall move them instantly with no animation.

**HA-13** When the user activates the "Why the gap?" control, the system shall expand an inline explanation below the gap sentence. When the user activates it again or focus leaves the region, the system shall collapse the explanation.

**HA-14** The system shall display a disclaimer at the bottom of the page: "This tool is for educational purposes only and does not constitute financial advice. Estimates use simplified assumptions. Consult a licensed financial advisor before making housing decisions."

---

### Input fields

**HA-15** The system shall require the following fields. When a required field is empty or contains a non-numeric value on blur, the system shall display an inline error message below the field:
- Monthly take-home pay — used in all calculations; error: "This field is required" / "Enter a valid dollar amount"
- State — rendered as a `<select>` dropdown of all 50 states + DC; error: "Please select a state"

**HA-16** The system shall treat the following fields as optional. When an optional field is left blank, the system shall use a default value of $0 and display no error:
- Annual income (before tax) — displayed as context only; not used in calculations
- Monthly debt payments
- Down payment saved
- Monthly non-housing expenses

**HA-17** When a currency input loses focus, the system shall format the value as a dollar sign prefix with comma-separated thousands and no decimal places (e.g. `$5,330`). The system shall round all entered values to the nearest whole dollar. While a currency input has focus, the system shall accept raw numeric characters without reformatting.

**HA-18** Every slider shall have a paired text input that holds the same value.

---

### Non-functional

**HA-19** The system shall be built with Vite + React + TypeScript. All loan calculation logic shall live in typed TypeScript modules under `src/lib/`. The system shall not depend on an external UI component library; all components shall use plain CSS and React state.

**HA-20** The system shall use three layouts: three zones side by side at 1100px and wider; a stack (scene, tab panel, breakdown, footer) below 1100px; and phone sizes below 600px, where the rate moves into the header, the scene is about 800px tall, and inputs fill the width.

**HA-21** The system shall store the FRED API key as a Vercel environment variable (`FRED_API_KEY`) and never commit it to source. A Vercel serverless function at `/api/rate` shall fetch and return the current rate. The client shall never call FRED directly.

**HA-22** The system shall be deployable to Vercel. The `/api/rate` serverless function shall implement the fallback chain: live FRED fetch → in-memory cached result → hardcoded default of 7.0%. The function shall return `{ rate: number, source: "live" | "cached" | "fallback" }`.

**HA-23** The system shall be keyboard-navigable. All interactive elements (inputs, state dropdown, life-event rows, tooltip trigger) shall be reachable and operable via keyboard. All interactive elements shall display a visible `:focus-visible` outline. The system shall meet WCAG 2.1 AA colour contrast requirements: all text colours shall achieve a minimum contrast ratio of 4.5:1 against their background (3:1 for large text and UI components). The zone colours (ink and rust), the slider fill and the placeholder text shall also meet their minimums (4.5:1 for text, 3:1 for UI parts). Tabs shall support arrow keys, life-event rows shall be switches, the slider shall expose its value as text, and the comfort popover shall close on Escape and return focus to the button that opened it.

### User interface (Task 14)

**HA-24** The system shall show a "Home price you're considering" field and slider. The default is the comfortable price without any life events. The slider shall run from $0 to 1.3 times the lender maximum, and a tick shall mark the comfortable price. When the user edits the price, the system shall show a "Back to my comfortable price" link that restores the default.

**HA-25** The system shall show a zone for the price being considered: "Room to breathe" at or below the comfortable price; "Getting tight" above it, up to the lender maximum, in rust; "Too far" above the lender maximum, in rust. Each zone shall show the monthly housing cost and what is left. Above the comfortable price it shall also show how far that falls short of the buffer.

**HA-26** The system shall provide two tabs, "Example budget" and "What if life happens?". The second shall show a count badge when one or more events are on. It shall show a summary of the comfortable price, "Down from $X" when an event is on, and a "Turn all off" button.

**HA-27** The system shall show the 30-year rate with its live or estimate state, the state's property tax rate and the state's home insurance, each with its source. Below 600px the rate shall move into the header and the tax and insurance detail into a footnote under the form.

**HA-28** When the user activates the comfort line label, the system shall replace the home price card with an explanation of the comfort line and a close button. The explanation shall close on Escape or the close button and return focus to the label.

**HA-29** The form shall start with an example budget (Texas, $6,400 take-home, $40,000 down payment, $320 debt, $2,700 expenses, $98,000 annual income). "Clear all" shall empty every field.

**HA-30** Every dollar amount on screen shall come from the calculator. The UI shall not keep its own copies of life-event costs, rates or thresholds.


---

## Acceptance Criteria

### Feature: Comfort price calculation

```gherkin
Feature: Comfortable home price

  Scenario: Standard inputs produce a comfort price
    Given the user has entered a monthly take-home pay of $5,330
    And the user has entered monthly debt payments of $320
    And the user has entered monthly expenses of $1,680
    And the user has entered a down payment of $40,000
    And the user has selected the state "TX"
    And the current mortgage rate is 7.0%
    When the calculator runs
    Then the comfortable home price shall be greater than $0
    And the comfortable home price shall reflect a monthly housing cost
      that leaves at least 20% of take-home pay after all fixed costs

  Scenario: Take-home too low to cover fixed costs plus buffer
    Given the user has entered a monthly take-home pay of $2,000
    And the user has entered monthly debt payments of $800
    And the user has entered monthly expenses of $1,000
    And the user has selected the state "CA"
    When the calculator runs
    Then the comfortable home price shall be $0
    And the house shall have zero height

  Scenario: All optional fields left blank
    Given the user has entered a monthly take-home pay of $4,000
    And all optional fields are empty
    And the user has selected the state "TX"
    When the calculator runs
    Then the calculator shall treat all optional fields as $0
    And the comfortable home price shall be greater than $0
```

### Feature: Lender maximum and gap

```gherkin
Feature: Lender maximum

  Scenario: Lender max exceeds comfort price
    Given the user has entered a monthly take-home pay of $5,330
    And the user has entered monthly debt payments of $320
    And the user has entered monthly expenses of $1,680
    And the user has selected the state "TX"
    And the current mortgage rate is 7.0%
    When the calculator runs
    Then the lender maximum shall be greater than the comfortable home price
    And the gap text shall read "A lender might approve [lender max]. That's [gap amount] more than your month has room for."

  Scenario: Comfort price exceeds lender maximum
    Given the user has entered a monthly take-home pay of $10,000
    And the user has entered monthly debt payments of $0
    And the user has entered monthly expenses of $0
    And the user has selected the state "TX"
    When the calculator runs
    Then the gap text shall read "Your comfort level exceeds what a lender would typically approve. That's a solid position."
    And no negative gap amount shall be displayed

  Scenario: Lender maximum uses take-home as DTI proxy
    Given the user has not entered an annual income
    When the lender maximum is calculated
    Then the system shall apply 43% DTI to monthly take-home pay
    And the displayed lender maximum shall carry a note that actual lender approval uses gross income
```

### Feature: Mortgage payment calculation

```gherkin
Feature: Amortization formula

  Scenario: Standard 30-year calculation
    Given a loan principal of $300,000
    And an annual interest rate of 7.0%
    When calcMonthlyPayment is called
    Then the monthly payment shall be approximately $1,996
    And the result shall be within $1 of the expected value

  Scenario: Zero principal
    Given a loan principal of $0
    And an annual interest rate of 7.0%
    When calcMonthlyPayment is called
    Then the monthly payment shall be $0
```

### Feature: PMI

```gherkin
Feature: Private mortgage insurance

  Scenario: Down payment below 20% triggers PMI
    Given a home price of $300,000
    And a down payment of $40,000 (13.3% of home price)
    When the monthly housing cost is calculated
    Then a monthly PMI charge shall be added to the housing cost
    And the PMI shall equal (($300,000 - $40,000) × 0.0085) ÷ 12
    And the breakdown note shall read "Mortgage insurance applies because $X is less than 20% of the home price. It drops off at 20% equity."

  Scenario: Down payment at exactly 20% triggers no PMI
    Given a home price of $300,000
    And a down payment of $60,000 (20% of home price)
    When the monthly housing cost is calculated
    Then no PMI charge shall be added
    And the PMI label shall not be displayed

  Scenario: Down payment above 20% triggers no PMI
    Given a home price of $300,000
    And a down payment of $80,000 (26.7% of home price)
    When the monthly housing cost is calculated
    Then no PMI charge shall be added
```

### Feature: State-level tax and insurance

```gherkin
Feature: State data lookup

  Scenario: Valid state code returns state data
    Given the user has selected the state "TX"
    When the state lookup is called
    Then the result shall include a property tax rate greater than 0
    And the result shall include a monthly insurance average greater than 0

  Scenario: State data applied to monthly housing cost
    Given the user has selected the state "TX"
    And the Texas property tax rate is 1.60%
    And the Texas monthly insurance average is $155
    And a home price of $300,000
    When the monthly housing cost is calculated
    Then the monthly tax portion shall equal ($300,000 × 0.016) ÷ 12
    And the monthly insurance portion shall equal $155
```

### Feature: Life event presets

```gherkin
Feature: Life event toggles

  Scenario: Flat-cost preset increases monthly cost
    Given the user has activated "Taxes & insurance increase"
    When the calculator runs
    Then the monthly housing cost shall increase by $140
    And the comfortable home price shall decrease accordingly

  Scenario: Multiple flat-cost presets stack
    Given the user has activated "Taxes & insurance increase"
    And the user has activated "Unexpected home repair fund"
    And the user has activated "Car repair reserve"
    When the calculator runs
    Then the total additional monthly cost shall be $520
    And the comfortable home price shall reflect the combined impact

  Scenario: Fewer work hours reduces take-home, not adds flat cost
    Given a monthly take-home pay of $5,330
    And the user has activated "Fewer work hours"
    When the calculator runs
    Then the effective take-home used in calculations shall be $4,264
    And no flat monthly cost shall be added for this event

  Scenario: Deactivating a preset removes its impact
    Given the user has activated "Car repair reserve"
    And the comfortable home price has been calculated
    When the user deactivates "Car repair reserve"
    Then the comfortable home price shall return to its value before the preset was activated
```

### Feature: FRED API and rate fallback

```gherkin
Feature: Mortgage rate fetch

  Scenario: Successful FRED fetch displays live rate
    Given the FRED API is reachable
    And the API returns a valid rate value
    When the page loads
    Then the mortgage rate used in calculations shall be the value from FRED
    And the rate card shall show that percentage with a filled dot and "Live from FRED."

  Scenario: FRED fetch fails falls back to default
    Given the FRED API is unreachable
    When the page loads
    Then the mortgage rate used in calculations shall be 7.0%
    And the rate card shall read "Estimate. FRED is unavailable."

  Scenario: FRED returns non-numeric value falls back to default
    Given the FRED API returns a non-numeric observation value
    When the page loads
    Then the mortgage rate used in calculations shall be 7.0%
    And the rate card shall read "Estimate. FRED is unavailable."

  Scenario: Cached rate returned on second call
    Given a live rate was successfully fetched on the first call
    When a second request is made to /api/rate within the same function instance
    Then the response shall return source "cached"
    And the FRED API shall not be called again
```

### Feature: Input validation and formatting

```gherkin
Feature: Currency input formatting

  Scenario: Valid input formatted on blur
    Given the user has typed "5330" into the take-home pay field
    When the field loses focus
    Then the displayed value shall be "$5,330"

  Scenario: Decimal input rounded on blur
    Given the user has typed "5330.75" into the take-home pay field
    When the field loses focus
    Then the displayed value shall be "$5,331"

  Scenario: Required field empty shows error
    Given the take-home pay field is empty
    When the field loses focus
    Then an inline error shall display "This field is required"

  Scenario: Required field with non-numeric value shows error
    Given the user has typed "abc" into the take-home pay field
    When the field loses focus
    Then an inline error shall display "Enter a valid dollar amount"

  Scenario: State left empty shows error
    Given the state field is empty
    When the field loses focus
    Then an inline error shall display "Please select a state"

  Scenario: Optional field empty shows no error
    Given the monthly debt payments field is empty
    When the field loses focus
    Then no error message shall be displayed
    And the calculator shall use $0 for that field
```

### Feature: House scene

```gherkin
Feature: House scene

  Scenario: House is solid at the comfortable price
    Given the home price equals the comfortable price
    When the scene renders
    Then the whole house shall be solid
    And the roof shall sit on the comfort line

  Scenario: House grows with the price
    Given the home price is raised from $200,000 to $250,000
    When the scene renders
    Then the house shall be taller in proportion to the price

  Scenario: Part above the comfort line is a dotted outline
    Given the home price is above the comfortable price
    When the scene renders
    Then the part of the house above the comfort line shall be a dotted outline
    And the outline colour shall blend from ink toward rust as the price nears the lender maximum

  Scenario: Past the lender maximum the outline is fully rust
    Given the home price is above the lender maximum
    When the scene renders
    Then the dotted outline shall be fully rust

  Scenario: Life events move the comfort line, not the house
    Given the home price is $257,000
    When the user turns on "The house needs a repair"
    Then the comfort line shall move down
    And the house shall keep its size
    And a dotted outline shall appear above the new comfort line

  Scenario: House stops at the top of the scene
    Given the home price is large enough that the roof would pass the top of the scene
    When the scene renders
    Then the roof shall stop at the top of the scene

  Scenario: Labels are plain text on top of their lines
    When the scene renders
    Then the comfort label shall sit directly above the solid comfort line
    And the lender label shall sit directly above the dashed lender line
    And neither label shall have a box or background fill

  Scenario: Labels stay on top as the house grows
    Given the home price is raised until the house reaches the lender line
    When the scene renders
    Then the comfort label and the lender label shall be drawn on top of the house and the lines

  Scenario: Labels stay on opposite sides
    Given the comfort line and the lender line are close together
    When the scene renders
    Then the lender label shall be on one side of the scene and the comfort label on the other
    And no labels shall overlap

  Scenario: Lines that almost touch
    Given the two lines are less than 24px apart
    When the scene renders
    Then the comfort label shall sit under the solid line

  Scenario: Reduced motion skips animation
    Given the user has prefers-reduced-motion enabled
    When the home price changes
    Then the house and lines shall move instantly with no animation
```

### Feature: Responsive layout

```gherkin
Feature: Layouts

  Scenario: Wide viewport shows three zones
    Given the viewport width is 1280px
    When the page renders
    Then the hero and home price card shall sit on the left
    And the scene shall fill the centre
    And the tab panel shall sit on the right

  Scenario: Narrow viewport stacks
    Given the viewport width is 800px
    When the page renders
    Then the scene, the tab panel, the breakdown and the footer shall stack in that order
    And nothing shall scroll sideways

  Scenario: Phone moves the rate into the header
    Given the viewport width is 390px
    When the page renders
    Then the header shall show "30-year rate" with the live or estimate state
    And the rate card shall not be in the scene
    And a footnote under the form shall show tax and insurance detail
```

### Feature: "Why the gap?" tooltip

```gherkin
Feature: Gap explanation tooltip

  Scenario: Tooltip expands on activation
    Given the gap text is visible
    When the user clicks or taps "Why the gap?"
    Then the explanation text shall appear inline below the gap sentence

  Scenario: Tooltip collapses on second activation
    Given the tooltip explanation is visible
    When the user clicks or taps "Why the gap?" again
    Then the explanation text shall collapse

  Scenario: Tooltip collapses on focus loss
    Given the tooltip explanation is visible
    When focus moves outside the tooltip region
    Then the explanation text shall collapse

  Scenario: Tooltip keyboard accessible
    Given the "Why the gap?" control has keyboard focus
    When the user presses Enter or Space
    Then the tooltip shall toggle between expanded and collapsed
    When the tooltip is expanded and the user presses Escape
    Then the tooltip shall collapse
```

### Feature: Home price and zones

```gherkin
Feature: Home price you're considering

  Scenario: Default is the comfortable price
    Given the example budget is loaded
    Then the home price field shall show the comfortable price
    And the helper shall read "Slide, type, or drag the roof."

  Scenario: Life events do not change the default price
    Given the home price has not been edited
    When the user turns on a life event
    Then the home price shall not change
    And the zone may become "Getting tight"

  Scenario: Editing shows the reset link
    When the user types $343,000 into the home price field
    Then the helper shall become "Back to my comfortable price"
    When the user activates it
    Then the home price shall return to the default

  Scenario: Slider range
    Then the slider shall run from $0 to 1.3 times the lender maximum
    And a tick shall mark the comfortable price

  Scenario: Slider is paired with the input
    When the user moves the slider
    Then the input shall show the same value

  Scenario: Zones
    Given the home price is at or below the comfortable price
    Then the zone shall read "Room to breathe" in ink
    Given the home price is above the comfortable price and at or below the lender maximum
    Then the zone shall read "Getting tight" in rust
    Given the home price is above the lender maximum
    Then the zone shall read "Too far" in rust
```

### Feature: Tabs, life events and defaults

```gherkin
Feature: Right panel

  Scenario: Tabs switch with arrow keys
    Given the "Example budget" tab has focus
    When the user presses the right arrow
    Then "What if life happens?" shall be selected and focused

  Scenario: Count badge
    When the user turns on two life events
    Then the "What if life happens?" tab shall show a badge reading 2

  Scenario: Summary
    Given one or more life events are on
    Then the summary shall show the comfortable price and "Down from" the price without events

  Scenario: Turn all off
    When the user activates "Turn all off"
    Then every life event shall be off and the badge shall disappear

  Scenario: Example values and Clear all
    Given the page has just loaded
    Then the form shall hold the example budget
    When the user activates "Clear all"
    Then every field shall be empty and no result shall show
```

### Feature: Rate card and comfort popover

```gherkin
Feature: Rate card and comfort popover

  Scenario: Live rate
    Given /api/rate returns source "live"
    Then the rate card shall show the returned percentage with a filled dot and "Live from FRED."

  Scenario: Estimated rate
    Given /api/rate fails
    Then the rate card shall show 7.00% with a hollow dot and "Estimate. FRED is unavailable."

  Scenario: Comfort popover opens and closes
    When the user activates the comfort line label
    Then the home price card shall be replaced by the comfort line explanation
    When the user presses Escape
    Then the card shall return and focus shall return to the label
```

### Feature: Monthly breakdown

```gherkin
Feature: Monthly breakdown

  Scenario: Parts add up
    Given a home price and the example budget
    Then the bar segments and legend amounts shall add up to take-home pay

  Scenario: Heading
    Then the heading shall read "Where your $X goes, with $Y left over"

  Scenario: Mortgage insurance row and note
    Given the down payment is less than 20% of the home price
    Then a "Mortgage insurance" row shall appear
    And a note shall read "Mortgage insurance applies because $X is less than 20% of the home price. It drops off at 20% equity."

  Scenario: No mortgage insurance at 20% down
    Given the down payment is at least 20% of the home price
    Then no "Mortgage insurance" row and no note shall appear

  Scenario: Life events add a row
    When the user turns on a life event with a flat cost
    Then an "If life happens" row shall appear with the combined cost

  Scenario: Fewer work hours lowers take-home
    When the user turns on "Fewer hours at work"
    Then the heading shall show 80% of take-home pay
```

---

## Design

### Architecture

```
App  (state: inputs, life events, rate, price edit, popover)
 ├─ Header            logo, tagline, phone rate
 ├─ Scene             SceneArt (lines, labels, house) + RateCard
 ├─ Stage             HeroBlock (+ GapTooltip) · HomePriceCard | ComfortPopover
 ├─ RightPanel        tabs → InputForm | LifeEvents
 ├─ Breakdown         bar + legend + mortgage insurance note
 └─ Footer
        │ read from
 lib/calculator   calcComfort · calcLenderMax · evaluatePrice · applyLifeEvents
 lib/breakdown    calcBreakdown        lib/sceneGeometry   sceneGeometry
 data/stateLookup                      /api/rate (FRED, cached, fallback)
```

### Data flow

1. Page loads → example budget in state → fetch `/api/rate` → store rate and source → calculate and render
2. User changes any input → re-run calculator → update numbers, zone, breakdown, house and lines
3. User toggles a life event → re-run calculator with the event flags → comfortable price, lender maximum and zone update; the default home price (no events) does not
4. User edits the home price or slider → only the zone, breakdown and house change
5. State selection changes → look up tax and insurance from the table → re-run

### Calculation logic

```
// Core inputs
takeHome          = monthly take-home pay (required)
debt              = monthly debt payments (optional, default 0)
expenses          = monthly non-housing expenses (optional, default 0)
downPayment       = down payment saved (optional, default 0)
rate              = annual rate from /api/rate ÷ 12 (monthly)
propertyTaxRate   = from state lookup (annual %, applied to home price)
avgInsurance      = from state lookup (monthly flat average)
lifeEventCost     = sum of active flat-cost preset impacts

// Comfort calculation
buffer            = takeHome × 0.20
availForHousing   = takeHome − debt − expenses − buffer − lifeEventCost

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

When active, reduces `takeHome` by 20% before all other calculations run. Does not add a flat monthly cost. Chip label: "Fewer work hours (−20% income)".

### FRED API — `/api/rate` serverless function

- Fetches: `https://api.stlouisfed.org/fred/series/observations?series_id=MORTGAGE30US&api_key=KEY&sort_order=desc&limit=1&file_type=json`
- Parses: `observations[0].value` as a float
- Fallback chain: live fetch → module-level cached value → 7.0
- Returns: `{ rate: number, source: "live" | "cached" | "fallback" }`
- Client displays the rate with a filled dot and "Live from FRED." or a hollow dot and "Estimate. FRED is unavailable."

### State lookup table

Stored as a TypeScript object, keyed by two-letter state code:
```ts
{ taxRate: 0.0160, monthlyInsurance: 155 }
// taxRate: annual property tax as decimal (1.60% = 0.016)
// monthlyInsurance: average monthly homeowners insurance in dollars
```
Sources: NCSL property tax data, Insurance Information Institute state averages.
All 50 states + DC. National average as `DEFAULT` fallback.

### Error states

| Condition | Behaviour |
|---|---|
| Required field empty on blur | Inline error: "This field is required" |
| Required field non-numeric on blur | Inline error: "Enter a valid dollar amount" |
| State empty on blur | Inline error: "Please select a state" |
| FRED fetch fails | Fallback to 7.0%; hollow dot and "Estimate. FRED is unavailable." |
| Comfort price ≤ 0 | House at zero height; copy: "With your current expenses, buying may not be affordable right now." |
| Lender max < comfort price | Copy: "Your comfort level exceeds what a lender would typically approve. That's a solid position." No negative gap displayed. |
| Down payment < 20% of home price | PMI added; breakdown row and note "Mortgage insurance applies because $X is less than 20% of the home price. It drops off at 20% equity." |

### "Why the gap?" tooltip

Expands inline on click/tap or Enter/Space. Collapses on second activation, focus loss, or Escape.

> "Lenders look at your gross income and total debt payments — they don't see your expenses, your savings goals, or the unexpected costs of owning a home. The comfortable price is the number that leaves room for all of that."

### Responsive layout

- 1100px and wider: left zone (hero, home price card), centre scene, right tab panel; breakdown spans the full width underneath
- Below 1100px: stack of scene, tab panel, breakdown, footer; rate card top-right in the scene; hero uses the smaller type size
- Below 600px: rate moves into the header; scene about 800px tall; breakdown legend in two columns; footnote under the form carries rate, tax and insurance detail

---

## Tasks

### Task 1 — Project scaffold
- [x] Initialise Vite + React + TypeScript project inside the repo root
- [x] Set up folder structure: `src/`, `src/lib/`, `src/data/`, `src/components/`, `api/`, `src/lib/__tests__/`
- [x] Install Vitest and configure it in `vite.config.ts`
- [x] Create `.env.local.example` with `FRED_API_KEY=your_key_here`
- [x] Add `.env.local` to `.gitignore`
- [x] Create `vercel.json` routing config
- [x] Create `README.md` stub with setup instructions placeholder

### Task 2 — State lookup table
- [x] Build `src/data/stateLookup.ts` with all 50 states + DC
- [x] Include property tax rate and monthly insurance average per state
- [x] Include national average as `DEFAULT` fallback
- [x] Export `getStateData(stateCode: string)` function
- [x] Export state dropdown array `{ value: string, label: string }[]` for `<select>` rendering

### Task 3 — Calculator engine
- [x] Implement `calcMonthlyPayment(principal, annualRate)` using amortization formula
- [x] Implement `calcPMI(downPayment, homePrice)` — returns monthly PMI if down payment < 20%, else 0
- [x] Implement `solveHomePrice(monthlyBudget, inputs)` using binary search (includes PMI in monthly cost)
- [x] Implement `calcComfort(inputs, events)` returning `{ comfortPrice, monthlyHousing, monthlyPMI, leftover, zone, buffer }`
- [x] Implement `calcLenderMax(inputs)` returning `{ lenderPrice }`
- [x] Implement `applyLifeEvents(inputs, events)` returning adjusted inputs plus the flat life-event cost

### Task 4 — FRED API serverless function
- [x] Create `api/rate.ts` as a Vercel serverless function
- [x] Fetch `MORTGAGE30US` from FRED using `FRED_API_KEY` env variable
- [x] Cache result in module-level variable (per function instance lifetime)
- [x] Implement fallback chain: live → cached → 7.0%
- [x] Return `{ rate: number, source: "live" | "cached" | "fallback" }`
- [x] Client fetches `/api/rate` on page load; displays source label near scene

### Task 5 — Input form
- [x] Build all six input fields (HA-15, HA-16)
- [x] Implement currency formatting on blur (HA-17)
- [x] Implement inline validation for required fields (HA-15)
- [x] Wire all inputs to calculator engine — recalculate on every valid change
- [x] State field: `<select>` dropdown populated from state data array (Task 2)

### Task 6 — Life event chips
> Superseded by Task 14 (switch rows with illustrations).
- ~~Build four toggleable chips (HA-11)~~
- ~~Implement "fewer work hours" as a take-home reduction, not a flat cost~~
- ~~Wire active chips to calculator engine~~

### Task 7 — Scene and balloon
> Superseded by Task 14 (house scene; no balloon).
- ~~Build SVG scene: sky gradient, layered hills, house, trees, dashed comfort line~~
- ~~Implement balloon SVG group with `transform` driven by React state~~
- ~~Implement smooth altitude animation (exponential follow, tau ≈ 0.35s)~~
- ~~Map leftover percentage to balloon Y target (three zones per HA-09)~~
- ~~Respect `prefers-reduced-motion` (HA-12)~~
- ~~Overlay: comfortable price, lender max, gap sentence, "Why the gap?" trigger~~
- ~~Comfort line label showing buffer dollar amount (HA-10)~~
- ~~"Room to breathe" card, bottom-left, showing leftover amount~~

### Task 8 — "Why the gap?" tooltip
- [x] Implement inline expand/collapse on click/tap (HA-13)
- [x] Keyboard accessible: Enter/Space toggles, Escape closes

### Task 9 — Monthly breakdown
> Rebuilt in Task 14 in the Figma style (single bar, legend, mortgage insurance note).
- ~~Build stacked bar (mortgage, debt, expenses, remaining) using percentage widths~~
- ~~Add PMI as a sub-line under the mortgage row when applicable~~
- ~~Build row list with dot, label, dollar amount, percentage~~
- ~~Animate bar segment widths on change (CSS transition)~~
- ~~Colour "left for life" row: green ≥ 22%, amber 10–21%, red < 10%~~

### Task 10 — Error and edge case handling
- [x] Comfort price ≤ 0: house at zero height, adjusted copy
- [x] Lender max < comfort price: adjusted copy, no negative gap shown
- [x] FRED fetch failure: "Estimate. FRED is unavailable." with a hollow dot
- [x] All optional fields blank: app calculates using $0 defaults

### Task 11 — Responsive layout
> Superseded by Task 14 (1100px and 600px breakpoints).
- ~~Scene height 200px on viewports < 520px~~
- ~~Single-column inputs on mobile~~
- ~~Scene above inputs, no overlap (HA-20)~~
- ~~Test at 390px and 768px~~

### Task 12 — Polish and deploy
- [x] Disclaimer at bottom (HA-14)
- [x] Rate source label near scene
- [x] Keyboard navigation audit (HA-23)
- [x] `README.md`: what it is, API setup, how to run locally, product decisions, what's next
- [x] Deploy to Vercel; add live URL to README

### Task 13 — Tests
- [x] Configure Vitest in `vite.config.ts` (node by default, jsdom for component tests); add `"test"` script to `package.json`
- [x] Write tests derived from Gherkin acceptance criteria in `src/lib/__tests__/`, `src/__tests__/` and `api/__tests__/`

**Calculator engine** (`src/lib/__tests__/calculator.test.ts`):
- `calcMonthlyPayment`: $300,000 at 7% → ~$1,996/mo (within $1)
- `calcMonthlyPayment`: principal = 0 → $0
- `calcPMI`: down payment ≥ 20% → $0
- `calcPMI`: down payment < 20% → positive monthly amount matching formula
- `solveHomePrice`: known budget + rate + state → within ±$500 of expected
- `solveHomePrice`: budget ≤ 0 → $0
- `calcComfort`: full inputs → price > 0, leftover ≥ 0, zone ∈ { comfortable, tight, toomuch }
- `calcComfort`: take-home too low → price = 0, zone = toomuch
- `calcLenderMax`: typical inputs → lender price ≥ comfort price
- `applyLifeEvents`: no events → inputs unchanged
- `applyLifeEvents`: flat-cost events → lifeEventCost = sum of active impacts
- `applyLifeEvents`: fewer work hours → takeHome reduced by 20%, no flat cost added
- `applyLifeEvents`: all four events → correct combined effect
- Edge: all optional fields zero → valid result returned

**API route** (`api/__tests__/rate.test.ts`):
- Successful fetch → `{ rate: number in 2–15, source: "live" }`
- Network error → `{ rate: 7.0, source: "fallback" }`
- Non-numeric value → `{ rate: 7.0, source: "fallback" }`
- Second call within instance → `{ source: "cached" }`, FRED not called again

**Added with Task 14:**
- [x] `sceneGeometry` (6): comfortable price matches the Figma frame; ghost above comfort; no ghost below; fully rust past lender; cap at top; null without a lender price
- [x] `evaluatePrice` (2): agrees with `calcComfort` at the comfortable price; reports a shortfall above it
- [x] `calcBreakdown` (7): parts add up; housing matches `evaluatePrice`; buffer left at the comfortable price; mortgage insurance only below 20% down; life-event row; fewer work hours; zero price
- [x] Contrast (18): every text and UI colour pair meets AA (HA-23)
- [x] API route (9, `api/__tests__/rate.test.ts`): live rate and the FRED URL and key; fallback on network error, error status, non-numeric value, out-of-range value and missing key (FRED not called); second call cached; a fallback is not cached
- [x] Component tests (16, `src/__tests__/App.test.tsx`, `@testing-library/react` with jsdom, `/api/rate` mocked): home price default, edit and reset, life events leave the default alone; slider range, pairing and value text; the three zones; count badge, "Down from" and Turn all off; tab arrow keys; example values and Clear all; live and estimate rate card and the phone layout; comfort popover open, Escape and focus return; breakdown heading, mortgage insurance row and note, life-event row
- [x] Zone text moved from `HomePriceCard` into `src/lib/zoneText.ts` and unit tested (8)
- [x] Component tests for the validation, formatting and tooltip Gherkin (12, `src/__tests__/forms.test.tsx`): format on blur, rounding, required and non-numeric errors, optional field, state error; tooltip expand, collapse, focus loss, Enter and Escape; lender-below-comfort copy; zero comfortable price copy; disclaimer and FRED attribution
- [ ] Manual check: screenshots at 1280, 800 and 390 wide for comfortable, over-comfort and over-lender states (done once at build time; repeat before a release)

---

## Product decisions log

| Decision | Rationale |
|---|---|
| Single comfort number, not a range | Ranges create decision paralysis; one clear number is more actionable for an early-stage user |
| 20% buffer as "comfort" threshold | Conservative rule-of-thumb; labelled as such, not presented as financial advice |
| 43% DTI for lender max | Standard conventional loan threshold; well-documented and widely understood |
| FRED API for rate | Free, authoritative, updated weekly; single meaningful API integration within scope |
| FRED fetch via Vercel serverless function | API key stays server-side; client never exposes credentials; fallback chain (live → cached → default) keeps the app working if FRED is unreachable |
| State lookup table (not API) for tax/insurance | No free public API provides clean per-state property tax and insurance data; hardcoded table with cited sources is accurate enough and keeps scope honest |
| Vite + React + TypeScript | React state management is cleaner than manual DOM wiring for this many interdependent inputs; TypeScript keeps the calculator logic verifiable |
| No external UI component library | UI is bespoke enough that a library adds more overhead than value; a reusable `CurrencyInput` component covers the shared input behavior in ~30 lines |
| Vitest for testing | Native to the Vite ecosystem; zero config overhead; runs alongside the build toolchain |
| Requirements in EARS format | Unambiguous, testable phrasing; each requirement maps directly to a Gherkin scenario and a Vitest assertion |
| Acceptance criteria in Gherkin | Bridges product intent and test implementation; each scenario is a direct source for a Vitest test case |
| No sliders | Precision matters for financial inputs; sliders are imprecise and less accessible |
| No readiness score | Avoids judgment tone for a user who is exploring, not being evaluated |
| "Fewer work hours" as income reduction, not flat cost | More realistic model; a 20% income cut affects the entire budget, not just one line item |
| Balloon altitude as comfort signal (superseded by the house scene, Task 14) | Intuitive, non-numerical, warm — communicates financial headroom without clinical guidance |
| PMI included at < 20% down payment | A real, meaningful cost that affects affordability for most first-time buyers; omitting it would make the comfort price optimistic |
| Whole dollars only, no cents | Planning tool, not a transaction form; sub-dollar precision does not affect the calculation and adds input friction |
| Annual income optional | Field is contextual only; requiring it adds friction without contributing to the calculation |
| State as dropdown | Eliminates invalid input, removes validation logic, faster on mobile |
| DTI proxy: take-home instead of gross income | Gross income is optional; take-home is required and always available. Using take-home makes the lender estimate conservative (lower than a real lender's figure). This is the safer direction for a planning tool — it never overstates borrowing capacity. The limitation is disclosed in the UI and README. |
| UI redesign: house illustration replaces balloon (Task 14) | User-supplied house SVG assets provide a stronger visual metaphor and clearer focal point. House scales with price; part above the comfort line is a dotted outline. Three-column desktop layout with tabbed right panel improves hierarchy. No calculator logic changes. |
| Slider added to "home price you're considering" (Task 14) | Paired with a currency input per HA-18. Range: $0 to lender price × 1.3. Allows scrubbing to explore; input retains precision. |
| Breakdown kept and restyled (Task 14) | The Figma design adds a single stacked bar and legend under the scene. Keeps HA-07a and HA-08 met. Uses the home price being considered and active life events. |
| Home price default is the no-events comfortable price (Task 14) | Lets the life-event toggles show "what if this happened to the home I'm considering". The price changes only when the user edits it or the budget inputs change. |
| Slider range 0 to 1.3 times lender maximum (Task 14) | Matches the Figma slider, which tops out near $500k for a $385k lender maximum. |
| House height proportional to price, lender line fixed (Task 14) | Fixes one scale for the whole scene. Comfort line, house and tick all follow from it. |
| Over the lender maximum keeps the dotted outline, fully rust (Task 14) | User decision. Text "Too far" comes from the earlier design. |
| Rate shown as live number or estimate (Task 14) | User decision: live state shows the percentage returned by the API with a filled dot. |
| Example values prefilled on load (Task 14) | Implements the earlier backlog item using the Figma example. "Clear all" empties the form. |
| Figma lender estimate differs from the code (Task 14) | Figma shows $385,000, computed from gross income. The code uses take-home pay as the DTI proxy. User decision: always follow the code. The income hint reads "Context only, not used in the estimate." |
| Line labels are plain text on top of their lines (Task 14) | User feedback after the live check: boxes with background fills sat too far from their lines and the house covered them. Labels now have no fill, sit directly on their line, and have the top layer in the scene; the rate card is above the house. |
| Calculator logic unchanged (Task 14) | Only additions: `evaluatePrice`, `calcBreakdown`, `sceneGeometry`. User decision: always follow the code for dollar amounts. |
| Steering files added in `.kiro/steering/` (wrap-up) | Product rules, technical rules and file map so any later session starts with the same context. Drafted from this decisions table and the spec. |
| Spec and tests aligned with the build (wrap-up) | Audit found three gaps in the code, now fixed: state required error, "Why the gap?" closing on focus loss, and the "may not be affordable" copy at a $0 comfortable price. Each has a test. |
| Breakpoints 1100px and 600px (Task 14) | Stack below 1100px; phone sizes below 600px. |
| WCAG AA fixes (2026-12-24) | Warn, ok and placeholder colours darkened after an audit; colour pairs now checked by a test. |
| Yard illustration left out (Task 14) | User decision. |
| Hourly health check on the live site (wrap-up) | Kiro schedule script job, no model. Checks the home page and `/api/rate` every hour, notifies on status change (running, degraded, down) and every 6 hours while not running. Script in `ops/headroom_health.py`. |
| Stopping point and roadmap (wrap-up) | User time-boxed this version. What is left, and what comes next, is in `docs/ai-collaboration/decisions.md` under "Where I stopped". |
| Life events redesigned as illustrated cards with checkboxes (Task 14) | User-supplied SVG illustrations per event. Checkboxes replace chip-style toggles for clearer on/off state. Active rows highlighted. |

---

### Task 14 — UI redesign (visual pass, Figma-based)

**Goal:** Match the user's Figma frames (desktop 1280, phone 390). A house replaces the balloon. No change to existing calculator functions; only new pure helpers (`evaluatePrice`, `calcBreakdown`, `sceneGeometry`). Every dollar amount on screen comes from the calculator. WCAG 2.1 AA still applies (HA-23).

**Layout rule:** CSS grid and flex. The scene is the only place that positions things by number (lines, house).

**Breakpoints:** ≥ 1100px three columns. < 1100px stacked (scene, tab panel, footer). < 600px phone sizes (390 design). 600–1099px uses the stack at desktop sizes, main frame up to 720px wide, rate card top-center in the scene.

**Tokens:**
| Token | Value | Use |
|---|---|---|
| `--bg` | `#F1EEE8` | Page, scene, line labels |
| `--panel` | `#F7F5F0` | Panels, rate card, active tab |
| `--field` | `#FFFEFB` | Inputs, thumb, open popover |
| `--tab-off` | `#E3DFD5` | Inactive tab |
| `--ink` | `#1C1B19` | Text, borders, lines |
| `--text-2` | `#5F5B53` | Body text |
| `--text-3` | `#6B675E` | Hints, default values |
| `--text-sel` | `#45433E` | Subtext on selected event |
| `--field-border` | `#7F7A6F` | Input border, unchecked box |
| `--rule` | `#D5D0C5` | Dividers, slider track |
| `--rust` | `#A5371F` | Tight and over-lender zones |
| `--sel` | `#DCDEEA` | Selected life event |

Font: Figtree 400/500/600, self-hosted. Corners square except thumb (24px), estimate dot (8px), count badge (20px). Borders 1px ink on header, main, panels, footer. Green `--ok` and amber `--warn` are retired for zones. Focus ring: 2px ink outline, 2px offset.

**Type scale (px, size/line):** hero price 76/84 (phone 46/51) 600; home price input 27/32; events-footer price 24/30; popover heading 22/25; zone headline 21/26; intro 16/24 (phone 15/22); body 15/22; zone detail 14.5/21; field label 14.5/19 600; tab 15/17 600; event title 15/20 600; event subtext 14/20; line label and rate-card term 14/18 600; helper 13/17; footer 14/21.

**Assets:** `house.svg`, `ground.svg`, `taxes.svg`, `repair.svg`, `car.svg`, `clock.svg` in `src/assets/`. `yard.svg`, `draft.svg`, `draft-over.svg` are not used. Hatch strip: tile from the user's SVG, repeats every 16px (one 1.5px and two 0.6px 45° lines, 18px tall), cropped to 14px on phone.

**Scene model:**
- [x] Lender line fixed at 34% of scene height from top on desktop (y 232 of 684), 36% on phone (285 of 799). Ground at about 87% desktop, 60% phone.
- [x] Scale (px per dollar) = (ground − lender line) ÷ lender price. Matches Figma: 0.94 px per $1k desktop, 0.50 phone.
- [x] Comfort line height above ground = comfortable price × scale.
- [x] House is one SVG scaled evenly so its roof reaches the home price; ground strip scales with it, both centered.
- [x] House stops at the very top of the scene if the price would push it higher (typed prices above slider max). Rate card sits in front of the house.
- [x] Below the comfort line the house is solid. Above it, the same house is a dotted outline with `rgba(241,238,232,.6)` fill.
- [x] Dotted outline blends ink to rust: t = clamp((price − comfort) ÷ (lender − comfort), 0, 1); ink opacity 1 − t, rust opacity t. Past the lender price it is fully rust and still dotted. At or under comfort there is no dotted part.
- [x] Lender line: dashed 1px ink, full width. Plain text label directly on top of it, one line ("A lender might approve\*" and the lender price), drawn on top of the house and lines.
- [x] Comfort line: solid 1px ink, full width. Plain text label button directly on top of it, one line (info icon, "Comfort line", "Keep $X a month free"), drawn on top of the house and lines, with a 44px tap area. If it would overlap the home price card or the house, it moves right of the house as a 32px bordered chip. `--field` fill while its popover is open.
- [x] Pure helper `sceneGeometry(price, comfort, lender, sceneHeight)` returns line heights, house scale, cap flag, blend amount. Unit tested. Calculator untouched.

**Desktop frame (≥ 1100px):**
- [x] Page padding 20px. Header 60px: house icon and "Headroom" (18px, 500) left, tagline right.
- [x] Main: grid `minmax(348px, 400px) 1fr 392px`, min height 540, 1px ink border. Hatch strips above main and above footer. Footer 1px ink border, 24px padding, text capped near 720px.
- [x] Rate card top-center, 254 wide, `--panel`. Rows: 30-year rate, property tax, home insurance, each with a note. Estimate: hollow dot and "Estimate. FRED is unavailable." Live: filled dot, the percentage from the API, and "Live from FRED".
- [x] Left hero block: intro, hero price (comfortable price after life events), then one inline paragraph: "A lender might approve $X.\* That's $Y more than your month has room for. Why the gap?" The asterisk links to the footnote. "Why the gap?" is an underlined button opening the existing tooltip.
- [x] Home price card (bottom-left, 348 wide, top and right border): label, 52px input (`--text-3` until edited, then ink), slider (4px `--rule` track, ink fill to comfort and rust above, 2×18 ink tick at comfort, 24px thumb), helper "Slide, type, or drag the roof." which becomes an underlined "Back to my comfortable price" link after the user edits the price.
- [x] Slider range: $0 to lender price × 1.3. Paired with the input (HA-18).
- [x] Zone block: comfortable "Room to breathe" (ink) with "$P a month leaves $L for everything else."; tight "Getting tight" (rust) with "$P a month leaves $L. That's $D less than the $K you wanted to keep free."; over lender is rust, headline and text from existing code.
- [x] Comfort popover replaces the home price card slot: `--field` fill, heading "What's the comfort line?", body from existing tooltip copy, 44px close button. Escape closes and returns focus to the comfort button.

**Right panel:**
- [x] Tablist, arrow keys move between tabs. Tabs 46px, overlap panel top border. Active `--panel` with ink text, inactive `--tab-off` with `--text-2`. Ink count badge on "What if life happens?" only when above 0.
- [x] Tab 1 "Example budget": "Change any number to make it yours." and "Clear all" (44px). Fields in order: take-home pay, State and Down payment side by side (14px gap), debt payments, non-housing expenses, annual income (value in `--text-3`). Label 14.5px, input 42px (46px phone), helper 13px. State is a native select.
- [x] Tab 2 "What if life happens?": intro line from existing copy. Four rows (118px, 95px phone): 92×82 illustration, title, subtext, 24px checkbox. Each row is one `role="switch"`. Selected: `--sel` fill, ink checkbox with white check, subtext `--text-sel`. Event amounts and text come from the calculator.
- [x] Summary row: "Comfortable price", amount at 24px, "Down from $X" (only when an event is on), and "Turn all off" (44px, underlined).

**Phone (< 600px):**
- [x] Page padding 10px. Header 52px with "30-year rate N.NN%" and dot with "Estimate" or "Live" on the right. Rate card is removed.
- [x] Order: scene (800px, max 820), tab section, footer. Hero block top-left, line labels right-aligned, home price card full width at the bottom of the scene.
- [x] Tab section: tabs 8px from left, panel padding 14/16. State and Down payment 161 wide each. A footnote under the form carries rate, property tax and insurance detail.
- [x] Footer padding 20/16.

**Breakdown (restored, Figma style):**
- [x] Section under the scene and panel, 1px ink top border, padding 22/24
- [x] Heading "Where your $X goes, with $Y left over" (19/25, 500)
- [x] 64px bar with `--field` fill and 1px ink border; segments separated by 1px ink lines; widths proportional
- [x] Legend: 4 columns (2 on narrower screens), swatch, label, amount (18, 600) and percentage (13.5)
- [x] Segment colours: mortgage `#1C1B19`, tax `#4D5A86`, insurance `#8A98C9`, mortgage insurance `#C5CBE2`, debt `#8A8377`, living expenses `#CBC5B8`, left over `#FFFEFB`, life events `#A5371F` (my addition)
- [x] Mortgage insurance row and note only when the down payment is under 20%
- [x] Amounts from `calcBreakdown`, which reuses the calculator's own functions

**Behavior and accessibility:**
- [x] House scale and line moves animate 200ms, off under `prefers-reduced-motion`.
- [x] Hero price and zone text in `aria-live="polite"`. Slider has `aria-valuetext` like "$343,000". Scene SVG is `aria-hidden`.
- [ ] 44px minimum targets on buttons (inputs are 42px on desktop, as in Figma). Layout reflows at 200% zoom with no sideways scroll. Not yet verified.
- [x] Contrast of every pair re-checked by script at build time.

**Open items (user will supply; defaults until then):**
- Scene texture image: plain `--bg`.
- Cut-off copy (life events intro, comfort popover body, phone footnote, full "Getting tight" line): existing app copy.
- Phone comfort popover and "Why the gap?" tooltip frames: use the desktop card style.

**Build order (one commit per step, new branch off `dev`):**
1. Tokens, Figtree, hatch tile
2. `sceneGeometry` and tests
3. Header, rate card, footer
4. Scene: lines, labels, house, dotted overlay
5. Left hero block and home price card (slider, zone block, popover)
6. Right panel: tabs, budget form, life events
7. Phone and 600–1099px layouts
8. Contrast re-check, keyboard pass, screenshots at 1280, 800 and 390

---

## Roadmap

The user time-boxed this version. What was left undone and what comes next is in `docs/ai-collaboration/decisions.md` under "Where I stopped and what comes next".
