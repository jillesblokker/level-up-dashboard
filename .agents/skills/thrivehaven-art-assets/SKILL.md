---
name: thrivehaven-art-assets
description: Standard pipeline for generating, chroma-keying, optimizing, and verifying Thrivehaven collector cards, 16:9 interactive headers, and transparent creature sprites.
---

# Thrivehaven Art & Sprite Pipeline

Follow these standards whenever generating or editing visual assets for Thrivehaven:

## 1. Aspect ratios & reference styles
- **Collector cards (Achievements / Creatures / Masteries):** `2:3` vertical (`768×1106`), matching `public/images/achievements/021.webp` (carved gray stone arched frame, scrollwork corners, clean top arch keystone for optional UI overlays like Roman numeral crests, bottom stone plaque with light serif lettering).
- **Interactive page headers:** `16:9` widescreen (`1600px` wide `.webp`), matching `public/images/locations/achievements-hall-interior.webp` and `public/images/castle/*.webp`. Never crop or change height — all interactive headers use `aspect-[16/9] rounded-2xl sm:rounded-3xl`.
- **Transparent creature / citizen sprites:** Generate standalone full-body character with generous margin, crisp dark ink outlines, NO shadow/floor/border/text, on a flat solid `#FF00FF` bright magenta chroma-key background.

## 2. Image generation pacing
- Generate **1–2 images at a time** (avoid firing 4+ concurrent `image-generator` subagents to prevent HTTP 503 capacity spikes on `gemini-nano-banana-3`).

## 3. Transparent sprite chroma-key & verification
- Use `sharp` (from `/Users/jilles/Thrivehaven/node_modules/sharp`) to flood-fill magenta (`min(r,b) > 140 && g < 120 && min(r,b)-g > 65`) from all 4 image edges **plus** enclosed pure `#FF00FF` pockets (`r > 200 && b > 200 && g < 65 && |r-b| < 45`).
- De-fringe 2px border pixels adjacent to transparency to eliminate pink halos.
- Tight-trim visible pixels (`alpha >= 24`) and center cleanly with uniform padding (`512px` inside for creatures, `768×768` with `28px` padding for Mythics).
- Save `.webp` (`quality: 86–90`) and `.png` when requested.
- **Mandatory Visual QC:** Always inspect transparent sprites composited onto a **high-contrast checkerboard** (e.g. magenta/pink 16px squares) — never rely solely on a dark charcoal preview, which hides semi-transparent holes and faded limbs.

## 4. Cache busting
- When replacing existing Mythic sprites in `public/images/Mythics/`, bump the `?v=N` query param across all references (`grep -rn "/images/Mythics/" app/ components/ stores/`).
