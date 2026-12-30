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

## Design system, UX & collaboration rules (MUST read before building anything new)

1. **Clarify before planning:** For any non-trivial feature, redesign, or creative addition, ask concise clarifying questions first whenever scope, mechanics, art style, or UX trade-offs could go multiple ways — so the plan and first implementation hit the mark cleanly.
2. **Tie everything to worldbuilding, stories & real-world habits:** Every feature, room, creature, minigame, or reward must connect to Thrivehaven's medieval fantasy world (Castle of Valoreth, the Seven Keys, its characters & stories) AND reinforce building real-world daily habits — never isolated fluff.
3. **Design system first:** Before creating any page, card, or modal, use the existing primitives in `components/ui/` (`Button`, `Card`, `InteractiveSceneFrame`, `CollectorCard`) and surface tokens in `app/globals.css` (`.surface-canvas`, `.surface-card`, `.surface-well`) — never invent custom navy hexes (`#161D33`, `#111728`), custom gradients, or new button colors.
4. **Strict 4-tier button hierarchy:** Strictly use `<Button variant="default" | "secondary" | "outline" | "ghost" | "destructive">` (or `.btn-primary-cta` / `.btn-secondary-cta`). Never invent ad-hoc green, yellow, cyan, or purple-text buttons.
5. **Avoid pill/label clutter:** Do not wrap every stat, category, or status in a pill/badge/box. Plain icon + text is preferred; reserve pills only for genuinely distinct tags or interactive filters.
6. **No stacked multiplier or explainer banners:** Never add standalone "Active multipliers" or "How this works" banner cards above a feature. Fold bonuses directly into the relevant card or stat row.
7. **Self-explanatory UI (no inline manuals):** Good UX doesn't need instructional subtitles or helper paragraphs (e.g., *"Tap any slot to inspect..."*). If a feature is complex, put the explanation inside the page's `?` help modal (`PageGuide`), never on the main screen.
8. **Zero text overflow or lazy truncation:** Text must never bleed outside a container or get awkwardly truncated (`...`) from cramped fixed widths. Always use `min-w-0`, responsive grids, and breathing room so labels read cleanly on desktop and mobile.
9. **Use space optimally (fluid, not cramped fixed boxes):** Fill available width and height naturally (`w-full`, `flex-1`, `h-full`, balanced desktop grids like 2×2 or 3-col that stack cleanly on mobile) instead of leaving dead voids or narrow single columns on desktop.
10. **Engaging, actionable empty states:** Every empty state must look visually pleasing and intentional (clean icon/illustration + 1 short line explaining what will appear here + 1 clear primary CTA button to activate/create it immediately).
11. **Never duplicate visible information:** Do not repeat a title, level, equipment list, or raid summary if it is already visible right above or on the card itself.
12. **Sentence case everywhere & no UI emojis:** Only capitalize the first word of a sentence and proper names (zero `uppercase` classes or Title Case; e.g., `"Gold potion"`, `"Exp potion"`, `"Health potion"`, `"Mana potion"`, `"Water"`, `"Green minotaur"`). Use Lucide icons or bespoke art rather than raw emojis in RPG UI and combat screens.
13. **Consistent framing & mobile ergonomics:** All interactive scene headers use uncropped `aspect-[16/9] rounded-2xl sm:rounded-3xl` (`InteractiveSceneFrame`). Long card rows on mobile (months, casks, rooms) use snap-swipe carousels; side-by-side buttons stack on `< 640px`; all interactive targets are at least `44×44px`.
14. **Visual & art QC before shipping:** Always verify transparent sprites on a high-contrast checkerboard (never dark charcoal alone), and review dense layouts for alignment, spacing, and container fit before committing.
15. **Redraw broken art cleanly (no fragile stitching):** If an illustration or sprite has broken anatomy, missing limbs/wings/tails, or bad cutouts, redraw it cleanly from scratch instead of stitching pieces from another image. If the image model hits a quota limit, stop and report the reset time immediately instead of shipping a workaround.
16. **Zero-regression guarantee on player progress:** Never break daily quest check-offs, streaks, XP, gold, or Milestones. New systems must layer cleanly alongside existing data with backward-compatible storage and zero forced wipes.
17. **Subtle discovery & replayable fun (don't spoil secrets):** Secret latches (e.g., Throne Room fireplace), daily Easter eggs, and seasonal hunts (e.g., Yule Fountain Square) should reward exploration — keep triggers subtle, offer paid hints instead of giving away answers for free, make seasonal events replayable each year, and celebrate big completions properly (never a dry raw-ID toast).
18. **Full cross-game integration for new creatures:** Don't isolate new creatures on one page — wire their collector card, transparent sprite, Citizen profile, Realm roaming, and Dungeon fighter/avatar together via `.agents/skills/thrivehaven-add-creature/SKILL.md`.
19. **Ranked, scannable options for audits & reviews:** When auditing a screen, story, or system, return a short numbered list ranked in recommended priority order (with the top recommendation highlighted) so the user can approve items by number.
20. **Never spin in a loop on errors:** If a tool, API, or image generator fails repeatedly (429 quota, 503 outage, or stuck state), stop immediately, report the exact failure clearly, and wait for direction.
21. **Ultra-short, functional button copy (1–2 words):** Keep button text as short as possible — ideally **1 word**, 2 words if needed, and 3 words only when strictly necessary so buttons fit cleanly on mobile. Favor clear functional actions over fantasy prose or repeating the item name (e.g., `"Use"` instead of `"Apply potion of strength"` when the potion's title is already shown; `"Pull sword"` / `"Return tomorrow"` instead of long sentences).
22. **Central animation & hover registry:** Whenever you add or change any timed animation, hover wobble, scale, rotation, or transition duration, record its exact numbers in `docs/animation-tokens.md` so all motion stays tunable from one file.
23. **Accessible high-contrast states & readable typography (never muddy `opacity-50`):** Every interactive state (default, hover, active, focus, **disabled**) must remain clearly legible (`≥ 4.5:1` contrast). Disabled buttons use an explicit muted charcoal surface (`zinc-900/90`) + crisp `zinc-300` text (never washed-out `opacity-50` + `grayscale`). Keep readable body/label text at a **`12px` (`text-xs`) minimum** (no `9px`/`10px` micro-labels), and include a visible warm amber keyboard focus ring (`focus-visible:ring-2 focus-visible:ring-amber-400`) on all interactive buttons, cards, and modal controls.
24. **Predictable button hovers, subtle card lift + glow & contained artwork micro-motion:** Buttons strictly follow the 3-tier hover/press standard (`150ms ease-out`, zero ad-hoc `hover:scale-105` or off-palette color swaps). Interactive clickable cards use a subtle `2px` lift + warm amber border glow (`hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-[0_6px_20px_rgba(245,158,11,0.12)]`, `200ms ease-out`). Magical/collectible art (eggs, chests, creatures) gets playful hover motion (`.hover-egg-wobble`, `.hover-chest-wobble`, `.hover-whelp-scale`) inside padded `overflow-hidden` frames so nothing ever crops, respecting `prefers-reduced-motion`.
25. **Aligned card rhythm & self-evident meters:** Multi-column cards must stretch to equal height (`h-full flex flex-col`) with top/artwork sections filling space (`flex-1`) and primary CTAs anchored cleanly to the bottom (`mt-auto`). Skip redundant `"Progress"` labels above obvious progress bars — place concise ratios (`1 / 1`) inline beside the bar.
26. **Single cohesive art language (reuse canonical assets):** Every icon, chest, tile, and minigame control must match Thrivehaven's warm hand-inked medieval storybook & dark stained-glass aesthetic — reuse canonical assets (e.g., golden `royal-pot-chest.webp`, Option 1 `Bakery.webp` 3/4 isometric buildings, dark stained-glass controls) rather than mixing off-style SVGs or bright toy colors.
27. **Verified, fair, non-repeating gameplay & honest live data:** Programmatically verify puzzles are solvable, serve daily minigames from persisted non-repeating surprise decks, enforce strict 1/day local-midnight limits (`getLocalDateKey()`), and always display real live rewards, stats, and timers (never `0` placeholders or hardcoded fake values).
28. **Priority-first action ordering, scannable density & single-toast hygiene:** Order action rows from most primary/frequent to least (`Enter kingdom` → `Enter realm` → `See quests` → `New quest`), keep notes to compact 1-line summaries, use 3-col desktop + mobile snap carousels for multi-card strips, and fire at most 1 clean toast per user action (suppress internal sub-toasts like `"Gold spent"` when a purchase confirmation toast already fires).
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
