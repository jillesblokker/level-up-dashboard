# Thrivehaven — Product vision, architecture & rules

> Updated: December 2026

## Core promise & audience

**"Grow with persistency."** Thrivehaven is a medieval-fantasy metaphor for real life: building real-world habits makes the player stronger, smarter, and calmer IRL, and the game world reflects that growth visually and mechanically. First impression should be **a sense of possibility** ("I can finally start building habits"), fun and low-barrier ("laagdrempelig") — never a dry to-do list.

## Quest / Challenge / Milestone & Mastery structure

| Type | Cadence | Purpose | Where |
|---|---|---|---|
| **Quest** | Daily repeating habit | Resets at **local timezone midnight**; undoable; 5/day = Great, 10 = Awesome, 15+ = Super, 20+ = Amazing | `/quests` (Quests tab) |
| **Challenge** | Weekly / intensive | Multi-day focus goals for larger rewards | `/quests` (Challenges tab) |
| **Milestone** | Lifetime cumulative | Permanent life/game accomplishments — **never reset, never merge into Mastery** | `/quests` (Milestones tab) |
| **Mastery (0–100 + Tiers)** | Custom real-world tracks | Measurable sub-stats under the 8 core attributes (`Might`, `Knowledge`, `Honor`, `Castle`, `Craft`, `Vitality`, `Wellness`, `Exploration`) with Tier I, II, III... ascensions. Cosmetic/personal rewards only (do not inflate RPG combat stats). | `/character` (Sovereign Hero Sheet) & `/achievements?tab=mastery` |

- **Strict Reset Anti-Regression Rule:** Daily quest resets MUST use strict local calendar date matching (`getLocalDateKey` / `cDate === today || cDateUtc === todayUtc`). **NEVER use rolling 24-hour windows (`< 24h`)**, which auto-check yesterday's habits after midnight.
- **Categories affect gameplay:** Daily habits grant Dungeon combat multipliers (`Might` = ATK, `Knowledge` = Spell, `Wellness` = HP, `Honor` = DEF, `Castle` = trap disarm), House Cup hourglass energy, Airship Ether fuel, and Alchemy reagents.

## Feature → File map (jump straight here)

| Area | Key files |
|---|---|
| **Daily hub** | `app/daily-hub/daily-hub-client.tsx`, `components/daily-hub/MorningFocusCard.tsx` |
| **Quests, Insights & Year Grid** | `app/quests/page.tsx`, `components/category-quest-section.tsx`, `components/quests/QuestsNoticeBoardScene.tsx`, `app/api/quests/` |
| **Character & Sovereign Hero Sheet** | `app/character/page.tsx`, `components/character/SovereignHeroSheet.tsx`, `components/character/AscensionPrestigeCard.tsx` |
| **Mastery (0–100 Tiers & Trophies)** | `lib/mastery-engine.ts`, `lib/mastery-service.ts`, `components/mastery/MasteryTrophyShelf.tsx` |
| **Castle of Valoreth (6 rooms)** | `app/castle/page.tsx`, `public/images/castle/*.webp` (Courtyard, Throne room, secret Hidden reading room, Astronomy tower, Wine cellar, Kitchen; unlocked via Main Story Ch. 1–4; 6 once-per-day invisible Easter eggs) |
| **Kingdom & Citizens** | `app/kingdom/kingdom-client.tsx`, `components/kingdom/citizens-tab.tsx`, `components/kingdom/airship-harbor-tab.tsx`, `components/kingdom/apotheca-modal.tsx`, `stores/citizensStore.ts` |
| **Realm Sandbox & Roaming** | `app/realm/page.tsx`, `components/kingdom-grid-with-timers.tsx`, `components/creature-layer.tsx`, `lib/kingdom-tiles.ts` |
| **Dungeon Crawl & Battles** | `app/dungeon/page.tsx`, `components/monster-battle.tsx`, `components/dungeon/BossLootChestModal.tsx` |
| **Achievements & Hall of Deeds** | `app/achievements/page.tsx`, `components/achievements/AchievementsInteractiveScene.tsx`, `components/achievements/CollectorCard.tsx`, `stores/creatureStore.ts`, `lib/creature-mapping.ts`, `lib/creature-discovery-hints.ts` |
| **House Cup & Fellowship** | `app/house-cup/page.tsx`, `components/house-cup/house-cup-recap-modal.tsx`, `components/titan-raid-card.tsx`, `components/social/FriendDareModal.tsx` |
| **Market & Bazaar** | `app/market/page.tsx`, `lib/pack-generator.ts` |
| **Chronicle & Main Story** | `app/chronicle/page.tsx`, `lib/chronicles-data.ts`, `components/storybook/stories-data.ts`, `components/storybook/stories-daily.ts`, `components/storybook/stories-weekly.ts`, `components/storybook/stories-monthly.ts` |

## Creature & Achievement IDs

- **`001`–`019`**: Core collectible creatures (`019` = Crypto).
- **`020`**: **Queen Valandriel** (unlocked at Level 50; card at `public/images/achievements/020.webp`).
- **`021`**: **King Valoreth** (Platinum achievement auto-unlocked when all other fixed achievements across all decks are unlocked; Mastery trophies are excluded so players aren't forced to create custom tracks in all 8 categories).
- **`022`–`029`**: **8 Mastery Tier Creatures** (`Mighty`, `Knowl`, `Honory`, `Castelo`, `Crafty`, `Vitality`, `Wenessy`, `Exploro`). Unlocked as Citizens, Realm roamers, and Dungeon fighters upon ascending Tier I+ in their attribute. Cards at `public/images/achievements/mastery-*.webp` + `public/images/creatures/022.webp`–`029.webp`; transparent cutouts at `public/images/creatures/<Name>.png` & `.webp`.
- **`107`–`112`**: Alliance achievements. **`201`–`222`**: Monster & Titan Raid achievements. **`301`–`312`**: Progress & Wealth achievements.

## Design, UX & Copywriting rules

- **Sentence case everywhere:** Only the first word of a sentence or a proper name is capitalized. No ALL CAPS or Title Case in UI text, badges, headers, toasts, or loading screens.
  - Potions: `"Gold potion"`, `"Exp potion"`, `"Health potion"`, `"Mana potion"`, `"Water"`.
  - Mythics: `"Green minotaur"`, `"Red cyclops"` (color and creature lowercase).
- **Minimalistic screens (Anti-Pollution Principle):** Avoid unnecessary subtitles, flavor-tag pills (e.g. `Heart · Vitality`, `Sanctuary dormant`, `2 sockets`), duplicate banners/explainer cards, and truncated labels. Keep layouts clean, scannable, and practical — no jokey error messages.
- **Design-system buttons only:** Strictly use `<Button variant="default" | "secondary" | "outline" | "ghost">` from `components/ui/button.tsx` (or `.btn-primary-cta` / `.btn-secondary-cta` in `app/globals.css`). Never invent ad-hoc green/yellow gradient or purple-text buttons.
- **Interactive page headers:** All interactive scene headers MUST share uncropped `aspect-[16/9] rounded-2xl sm:rounded-3xl` framing.
- **Notification Center:** High-value actionable events only (Friend Dares, Titan Chests, Level/Achievement unlocks, Streak Freeze/Rest Day). Suppress noisy routine XP/gold toasts; auto-archive read items after 24h.

## Engineering & Anti-Regression rules

- **React child safety:** Never render raw objects or un-invoked components as React children. Guard `ReactNode`/`icon` props with `renderSafeNode(icon)` or `isValidElement(icon)` to prevent React Error #31.
- **Universal API unwrapping:** Always parse client API payloads with `unwrapApiResponse(res)` from `@/lib/api-response-unwrapper`.
- **Mobile viewport safety:**
  - Side-by-side buttons: `flex flex-col sm:flex-row w-full` on `< 640px`.
  - Scrollable logs/feeds: `min-h-[72px]` / `min-h-[76px]` (at least 3 full lines visible).
  - Fullscreen modals/celebrations: `min-h-dvh flex flex-col justify-center overflow-y-auto p-4 sm:p-8 pb-safe pt-safe` with responsive titles (`text-3xl sm:text-5xl`).
  - Multi-stat badges: `min-w-[170px] gap-3`.
  - Bottom sheets with drag handles: support touch drag-to-dismiss (`onTouchStart`/`onTouchMove`/`onTouchEnd`).

## Local environment & TypeScript gotchas

- **Node / npm PATH:** Always prefix shell commands with `export PATH="/Users/jilles/Thrivehaven/.node-dist/node-v22.11.0-darwin-arm64/bin:$PATH"`.
- **Search tool:** `rg` is not installed; use `grep -rn`.
- **TypeScript verification:** Run `npm run typecheck:app` (filters out pre-existing `.next/types/` and `__tests__/` noise and verifies `app/`, `components/`, `lib/`, `hooks/`, `types/` with zero errors).
- **Strict TS flags active:** `exactOptionalPropertyTypes: true` (optional props passed `undefined` must be typed `prop?: T | undefined`) and `noPropertyAccessFromIndexSignature: true` (use bracket notation `obj['key']` on index signatures).
- **Common API names:** `addToCharacterStat('experience', ...)` (NOT `'xp'`); `setUserPreference` from `@/lib/user-preferences-manager` (NOT `saveUserPreference`).
- **Workspace skills:** See `.agents/skills/thrivehaven-art-assets/SKILL.md` for image/card/sprite pipelines and `.agents/skills/thrivehaven-add-creature/SKILL.md` when adding new creatures/citizens/fighters.
