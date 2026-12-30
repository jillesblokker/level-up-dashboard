# Thrivehaven — Animation & Hover Timing Registry

> Single source of truth for all timed animations, hover transitions, rotations, and scale values.
> **Rule:** Whenever any new timed animation or hover motion is added to Thrivehaven, log its exact parameters here so tuning stays centralized and consistent.

## 1. Button Hover, Press & Disabled Standards (`components/ui/button.tsx`)

| Tier | Variant | Hover Motion | Press (`active`) | Disabled State (Readable ≥ 4.5:1) | Duration | Easing |
|---|---|---|---|---|---|---|
| **Primary** | `default` | Warm amber lift (`brightness` + brighter amber border + subtle warm glow) | `scale(0.97)` + `brightness(0.92)` | Muted charcoal (`zinc-900/90`), crisp readable `zinc-300` text, `zinc-700/80` border (no `opacity-50` / `grayscale`) | `150ms` | `ease-out` |
| **Secondary** | `secondary` | Surface step (`zinc-900` → `zinc-800`) + amber border hint (`amber-500/50`) | `scale(0.97)` | Muted charcoal (`zinc-900/90`), crisp readable `zinc-300` text, `zinc-700/80` border | `150ms` | `ease-out` |
| **Tertiary** | `outline` / `ghost` | Soft warm tint (`amber-950/35`) + brighter text (`amber-100`) — no scale jump | `scale(0.98)` | `outline`: `zinc-900/70` + `zinc-300` text; `ghost`: transparent + `zinc-400` text | `150ms` | `ease-out` |
| **Destructive** | `destructive` | Deep crimson brighten + `#ef4444` border | `scale(0.97)` | Muted charcoal (`zinc-900/90`), readable `zinc-300` text, `zinc-700/80` border | `150ms` | `ease-out` |

## 2. Interactive Artwork & Creature Animations (`app/globals.css`)

| Class / Keyframe | Where Used | Trigger | Duration | Easing | Transform / Rotation / Scale | Transform Origin | Container Rule |
|---|---|---|---|---|---|---|---|
| `.hover-egg-wobble` (`@keyframes egg-wobble`) | Dragon Hatchery egg (`DragonHatcheryCard`) | `:hover` | `650ms` | `ease-in-out` | `0deg → -3.5deg → +3.2deg → -2deg → +1.2deg → 0deg` | `50% 78%` | Parent must have `overflow-hidden` + `p-3` breathing room so egg never clips |
| `.hover-chest-wobble` (`@keyframes egg-wobble`) | Daily Chest (`DailyChestStatusWidget`) & Guardian Bounty (`HabitGuardian`) | `:hover` | `650ms` | `ease-in-out` | `0deg → -3.5deg → +3.2deg → -2deg → +1.2deg → 0deg` | `50% 78%` | Parent must have `overflow-hidden` + `p-2` breathing room |
| `.hover-whelp-scale` | Hatched dragon whelp (`DragonHatcheryCard`) & companion avatars | `:hover` | `240ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | `scale(1.05)` | `50% 60%` | Parent must have `overflow-hidden` + `p-3` breathing room |
| Interactive card hover | Clickable cards (Quests, Challenges, Potions, etc.) | `:hover` | `200ms` | `ease-out` | `translateY(-2px)` + warm amber border/glow (`rgba(245,158,11,0.12)`) | — | Never shift layout or clip neighboring cards |
| `particle-burst-fly` | Quest completion wax seal (`QuestCard`) | Click | `400ms` | `cubic-bezier(0.25, 1, 0.5, 1)` | Radial burst `20px` | `50% 50%` | Contained inside checkbox slot |
| Quest reward drift | Quest completion floating `+gold / +XP` (`QuestCard`) | Click | `750ms` | `ease-out` | Slide up from bottom | — | `pointer-events-none` |

## 3. Roaming Being Movement (`components/creature-layer.tsx` & `components/creature-sprite.tsx`)

| Motion | Where Used | Trigger | Duration / Interval | Easing | Transform / Offset | Notes |
|---|---|---|---|---|---|---|
| Tile-to-tile glide | Kingdom & Realm beings (`CreatureLayer`) | Independent staggered timer (`2.8s–8.5s` Kingdom, `3.2s–8.5s` Realm; `1.8s–2.8s` quick step off action tiles) | `2400ms` | `ease-in-out` | `top` / `left` grid interpolation | Occupancy-aware, anti-ping-pong momentum, paused when tab hidden |
| Indoors fade-out / emerge | Entering/exiting Kingdom houses/taverns or Realm settlements | 16% chance next to shelter (if no `!` quest or pending harvest) | `600ms` fade; `12s–26s` indoors | `ease-in-out` | `opacity: 0`, `scale(0.75)` | `pointer-events-none` while indoors so buildings stay 100% clickable |
| Action-tile corner offset | Being transiting an interactive building/landmark tile | Automatic while on interactive tile | `500ms` | `ease-out` | `translate(-22%, 18%) scale(0.82)` | Hitbox tightened to `36% × 36%` over sprite (vs `48% × 48%` on open tiles) |
| Walking waddle (`@keyframes waddle`) | `CreatureSprite` while `isWalking` | Active during `2400ms` glide | `900ms` | `ease-in-out` | `translateY(-2px) translateX(±1.5px) rotate(±2.5deg)` | Disabled under `prefers-reduced-motion` |
| Idle breathe (`@keyframes idle-breathe`) | `CreatureSprite` while `idle` | Resting between steps | `3400ms` | `ease-in-out` | `translateY(-1px) scaleY(1.03)` | Disabled under `prefers-reduced-motion` |
| Facing flip | `CreatureSprite` | Horizontal direction change | `300ms` | `ease` | `scaleX(-1)` / `scaleX(1)` | Applied only to sprite wrapper (never flips speech bubbles) |

## 4. Accessibility

- All decorative hover animations (`.hover-egg-wobble`, `.hover-whelp-scale`, etc.) are automatically disabled under `@media (prefers-reduced-motion: reduce)`.
