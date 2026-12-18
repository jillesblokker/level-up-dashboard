# Thrivehaven — Open To-Do List

> Grounded in current codebase state (`main`). Completed core systems (see `.agents/AGENTS.md`) and shipped fixes are checked off below.

## 1. Live Verification & Automated Testing
- [ ] Run the Playwright smoke suite against a live dev/preview server:
  `PLAYWRIGHT_BASE_URL=http://localhost:3005 npx playwright test e2e/core-habit-loop.spec.ts`
- [ ] Expand `e2e/core-habit-loop.spec.ts` with authenticated E2E flows covering:
  - Completing a daily quest in both full mode and `🕯️ 2m` kindling mode
  - Strict local-midnight daily quest reset (verifying yesterday's quests do not stay checked)
  - Dragon Hatchery unlocking immediately after 1 logged habit + `2×` breed warmth
  - Opening the Kingdom Properties drawer on desktop & mobile (`390×844`) while keeping the map visible
- [ ] Manual Safari/mobile smoke check of recent UI updates:
  - Realm Campers & Royal Pot displaying real players + Clerk avatars (or clean monogram fallbacks, zero broken `?` icons)
  - Active Timers card hierarchy and single `Manage kingdom` CTA
  - All 4 automatic background seasons (`winter`, `spring`, `summer`, `autumn`) including `desert-tileSnow.webp`, `oasis-tileSnow.webp`, and Spring/Autumn landmarks

## 2. Backend Streak & API Consistency
- [x] Honor `last_honest_rest_day` (`user_preferences`) server-side in `app/api/streaks/recovery/route.ts` alongside both quest and challenge completions.
- [x] Align `app/api/quests/completion/route.ts` with `getToday(requestTz)` (`x-timezone`) and `calculateKindlingRewards` from `lib/quest-completion-helpers.ts` (removing hardcoded Amsterdam timezone).
- [x] Set `metadataBase` in `app/layout.tsx` to clear the Next.js OpenGraph/Twitter image build warning.

## 3. Codebase Modularization & Bundle Size
- [x] Extract the Companion + Morning Focus widget out of `app/daily-hub/daily-hub-client.tsx` into `components/daily-hub/MorningFocusCard.tsx`.
- [ ] Further split `app/quests/page.tsx` (~3,968 lines, `456 kB` First Load JS) into focused hooks and lazy-loaded tab components to reduce mobile bundle weight.
- [ ] Further extract placement/move logic, modal host, and timer persistence hooks out of `components/kingdom-grid-with-timers.tsx` and `app/kingdom/kingdom-client.tsx` while keeping `/kingdom` and `/realm` as two separate maps.

## 4. Seasonal Art & Copy Polish
- [x] Generate native Spring & Autumn artwork for hero landmark buildings (`Castle`, `Inn`, `Library`, `Blacksmith`) and register them in `lib/kingdom-seasons.ts`.
- [x] Complete sentence-case copy pass on Kingdom grid tooltips and toast titles in `components/kingdom-grid-with-timers.tsx`.

## 5. Build & Test Tooling Hygiene
- [x] Add `<rootDir>/.next/` to `modulePathIgnorePatterns` and `<rootDir>/e2e/` to `testPathIgnorePatterns` in `jest.config.js` to eliminate `jest-haste-map` collisions.
- [ ] Update `caniuse-lite` once `pnpm` is available in PATH (`pnpm up caniuse-lite` or `npx update-browserslist-db@latest`).
