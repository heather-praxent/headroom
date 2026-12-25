---
inclusion: always
---

# Headroom: technical rules

## Stack

- Vite, React 19 and TypeScript. Plain CSS in `src/App.css` with design tokens in `:root`. No UI component library.
- Figtree font, self-hosted through `@fontsource/figtree`.
- Vercel for hosting. One serverless function, `api/rate.ts`, fetches the mortgage rate from FRED. The key is `FRED_API_KEY` in Vercel environment variables. Never commit it and never call FRED from the browser.
- Node 20.19 or newer (or 22.12 or newer).

## Code rules

- All loan math lives in `src/lib/` as pure, typed functions with no side effects. UI components call them and never re-implement them.
- New behaviour is added as new functions. Do not change an existing calculator function unless the spec changes first.
- Colours come from the tokens in `:root`. Do not add one-off hex values in components.
- Sizes use rem for text. Layout is CSS grid and flex. Only the scene (lines, labels, house) uses numeric positioning.
- Accessibility is a requirement, not polish. Meet WCAG 2.1 AA: 4.5:1 for text, 3:1 for UI parts, visible focus on every control, real roles for tabs and switches, keyboard operation, `prefers-reduced-motion` respected.

## Tests

- Run everything with `npm test`. Run lint with `npm run lint` and the production build with `npm run build`. All three must pass before a pull request.
- Unit tests sit next to the code in `__tests__` folders. Component tests use React Testing Library with jsdom (`// @vitest-environment jsdom` at the top of the file).
- In tests, take expected dollar amounts from the calculator. Do not type numbers that the calculator produces, so tests check the wiring and not the loan math.
- Every Gherkin scenario in the spec should have a test, or be listed as manual in the spec's Task 13.
- The colour contrast pairs are tested in `src/lib/__tests__/contrast.test.ts`. Update it when a token changes.

## Workflow

- Spec first: change `.kiro/specs/headroom.md` (requirement, Gherkin, task) and `docs/ai-collaboration/decisions.md` in the same pull request as the code.
- Branches: `main` is what Vercel deploys. `dev` is the working branch. Feature branches merge into `dev` by pull request, and `dev` goes to `main` by pull request.
- Git commands: run `git add`, `git commit` (one-line message) and `git push` as three separate commands. Never chain them. Push a feature branch by naming it.
- Ask for the user's approval before merging a pull request into `main`.
