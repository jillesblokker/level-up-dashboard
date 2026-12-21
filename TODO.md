# Thrivehaven — Open To-Do List

> Grounded in current codebase state (`main`). Completed core systems (see `.agents/AGENTS.md`) and shipped fixes are checked off below.

## 1. Live Verification & Automated Testing
- [x] Run the Playwright smoke suite against a live dev/preview server (`e2e/core-habit-loop.spec.ts`).
- [x] Expand `e2e/core-habit-loop.spec.ts` with regression checks for `/api/quests/history` (no 405), malformed quest payloads (no `name.toLowerCase` crash), iPhone `390x844` overflow checks, and the 404 recovery page.
- [ ] Optional manual Safari/iPhone smoke check after deploying to production (real Clerk auth session).

## 2. Backend Streak & API Consistency
- [x] Honor `last_honest_rest_day` (`user_preferences`) server-side in `app/api/streaks/recovery/route.ts` alongside both quest and challenge completions.
- [x] Align `app/api/quests/completion/route.ts` with `getToday(requestTz)` (`x-timezone`) and `calculateKindlingRewards` from `lib/quest-completion-helpers.ts`.
- [x] Add `GET /api/quests/history` route to eliminate `405 Method Not Allowed` from Daily Hub.
- [x] Set `metadataBase` in `app/layout.tsx` to clear the Next.js OpenGraph/Twitter image build warning.

## 3. Codebase Modularization & Bundle Size
- [x] Extract the Companion + Morning Focus widget out of `app/daily-hub/daily-hub-client.tsx` into `components/daily-hub/MorningFocusCard.tsx`.
- [x] Convert heavy modals, sheets, and secondary tabs in `app/quests/page.tsx`, `app/realm/page.tsx`, `app/kingdom/kingdom-client.tsx`, and `components/kingdom-grid-with-timers.tsx` to `next/dynamic` lazy imports.

## 4. Seasonal Art, UX & Copy Polish
- [x] Generate native Spring & Autumn artwork for hero landmark buildings and register them in `lib/kingdom-seasons.ts`.
- [x] Complete sentence-case copy pass and remove raw OS emojis across UI and error pages (`medieval-error-boundary.tsx`, `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx`, `components/quest-organization.tsx`).

## 5. Build & Test Tooling Hygiene
- [x] Add `<rootDir>/.next/` to `modulePathIgnorePatterns` and `<rootDir>/e2e/` to `testPathIgnorePatterns` in `jest.config.js`.
- [x] Update `caniuse-lite` via `npx update-browserslist-db@latest`.
