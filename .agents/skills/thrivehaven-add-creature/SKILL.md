---
name: thrivehaven-add-creature
description: 5-file integration checklist for adding a new collectible creature, citizen, Realm map roamer, and Dungeon fighter in Thrivehaven.
---

# Thrivehaven: Add a Creature / Citizen / Fighter Checklist

Whenever adding a new creature (or Mastery/Achievement companion), wire all 5 integration points so it works seamlessly across Achievements, Citizens, Kingdom Districts, Airship Harbor, Realm Roaming, and Dungeon Battles:

## 1. Visual assets
- **Collector card:** `public/images/achievements/<id>.webp` (or `mastery-<attr>.webp`) AND copy/link to `public/images/creatures/<id>.webp` so Dungeon battle cards resolve `/images/creatures/<id>.webp`.
- **Transparent sprite:** `public/images/creatures/<Name>.webp` (and `.png` if requested) for Realm map roaming, Citizens tab, Airship crew, and Dungeon squad avatars.

## 2. Creature definition (`lib/creature-mapping.ts`)
- Add entry to `CREATURE_DEFINITIONS['<id>']` with:
  - `id`, `name`, `filename: '<Name>.webp'`
  - `type`: `'fire' | 'water' | 'earth' | 'nature' | 'ice' | 'special'`
  - `loreTitle`, `defaultClass`: `'Tank' | 'Mage' | 'Alchemist' | 'Scout'`
  - `greetings`: 3 short, charming Thrivehaven lines (sentence case)
  - `scale`: `0.85`–`1.12`

## 3. Citizen unlock & lore (`stores/citizensStore.ts`)
- Add idle/work lines in `NAMED_CITIZEN_LORE_LINES['<lowercaseName>']`.
- In `initializeCitizens`, ensure the unlock condition adds `'<id>'` to `unlockedAchievementIds` (either via DB achievement, `creatureStore.discoveredCreatures`, or user preference such as `mastery_sub_stats_v1`).
- If unlocked dynamically during gameplay (e.g. ascending a tier), call `useCitizensStore.getState().addCitizenById('<id>')` so the citizen appears immediately without a reload.

## 4. Achievements deck (`stores/creatureStore.ts` & `lib/creature-discovery-hints.ts`)
- For standard Creature Deck entries (`001`–`021`), register in `initialCreatures` in `stores/creatureStore.ts` (persisted state auto-merges new entries with zero DB migration) and add hint/progress logic in `lib/creature-discovery-hints.ts` + `app/achievements/page.tsx`.
- For Mastery creatures (`022`–`029`), wire via `MASTERY_CREATURES` in `lib/mastery-engine.ts` and `components/mastery/MasteryTrophyShelf.tsx`.

## 5. Dungeon battle & squad avatars (`app/dungeon/page.tsx`)
- Add `'<Name>'` to `NAMED_CREATURE_CUTOUTS` so `getCreatureAvatarImage()` uses the transparent cutout for the squad avatar strip.
- Verify `getCreatureImage()` returns `/images/creatures/<id>.webp` (the full collector card) for battle display.

## 6. Verify
- Run `npm run typecheck:app` and confirm `ZERO APP TS ERRORS`.
