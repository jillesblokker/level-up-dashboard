# Thrivehaven — Master Item Economy & Availability Catalog

> Auto-audited from `app/lib/comprehensive-items.ts`, `lib/shop-items.ts`, `app/market/page.tsx`, `app/city/`, and `lib/kingdom-tiles.ts`.

## Economy Snapshot

- **Total catalog items:** 139
- **By type:** `weapon` (10) · `shield` (7) · `armor` (8) · `mount` (5) · `potion` (14) · `material` (23) · `scroll` (7) · `artifact` (19) · `robe` (6) · `consumable` (15) · `building` (5) · `siege_engine` (10) · `footwear` (7) · `food` (3)
- **By rarity:** `common` (19) · `uncommon` (22) · `rare` (42) · `epic` (31) · `legendary` (25)
- **Critical exploit found:** `sword-sunspire` (**Sunspire**, 1/1,000 Sword in the Stone exclusive) is currently listed in Settlement Blacksmiths for **0 gold**.
- **Unbuyable equipment & goods:** All **6 robes/cloaks** (`type: 'robe'`), all **7 boots** (`type: 'footwear'`), **3 rations** (`type: 'food'`), and **15 rare crafting materials/reagents** are not sold in any shop.
- **Settlement shop variety:** Every settlement currently renders the exact same static list instead of per-settlement rotating/seeded stock.

## Complete Item Table (139 Items)

| Item | ID | Type | Rarity | Price (Gold) | Where to Buy | Where Rewarded / Dropped |
|---|---|---|---|---:|---|---|
| Normalo Armor | `armor-normalo` | armor | common | 100 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith, jousting; Starter equipment |
| Darko Armor | `armor-darko` | armor | uncommon | 1,500 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith, jousting |
| Shadow cowl | `armor-cowl` | armor | rare | 280 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith, jousting |
| Archer gauntlets | `gauntlets-archer` | armor | rare | 8,500 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith, jousting |
| Blanko Armor | `armor-blanko` | armor | rare | 10,000 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith, jousting |
| Crusader helm | `armor-helm-crusader` | armor | epic | 45,000 | Settlement Blacksmith & General Shop | — |
| Silvo Armor | `armor-silvo` | armor | epic | 55,000 | Settlement Blacksmith & General Shop | — |
| Goldo Armor | `armor-goldo` | armor | legendary | 280,000 | Settlement Blacksmith & General Shop | — |
| Scribe quill | `tool-quill` | artifact | uncommon | 150 | Settlement Market (Artifacts) | — |
| Memento mori | `curio-skull` | artifact | rare | 380 | Global Market (`/market`); Settlement Market (Artifacts) | — |
| Emerald loop | `ring-emerald` | artifact | rare | 420 | Settlement Market (Artifacts) | — |
| Ruby signet ring | `ring-ruby` | artifact | rare | 420 | Settlement Market (Artifacts) | — |
| Sapphire band | `ring-sapphire` | artifact | rare | 420 | Settlement Market (Artifacts) | Kingdom tiles: castle, mansion, mayor, inn (+2 more) |
| Brass lantern | `tool-lantern` | artifact | rare | 8,500 | Settlement Market (Artifacts) | — |
| Ring of Power | `artifact-ringo` | artifact | rare | 12,000 | Settlement Market (Artifacts) | Kingdom tiles: castle, mansion, mayor, inn (+2 more) |
| Skeleton key | `key-skeleton` | artifact | epic | 400 | Settlement Market (Artifacts) | — |
| Amethyst amulet | `pendant-amethyst` | artifact | epic | 680 | Settlement Market (Artifacts) | — |
| Moon talisman | `talisman-moon` | artifact | epic | 750 | Global Market (`/market`); Settlement Market (Artifacts) | — |
| Sunburst medallion | `medallion-sun` | artifact | epic | 750 | Global Market (`/market`); Settlement Market (Artifacts) | — |
| Tome of arcana | `book-grimoire` | artifact | epic | 880 | Settlement Market (Artifacts) | — |
| Equine statuette | `relic-horse` | artifact | epic | 900 | Settlement Market (Artifacts) | — |
| Ceremonial chalice | `artifact-chalice` | artifact | epic | 950 | Settlement Market (Artifacts) | — |
| Staff of Wisdom | `artifact-staffy` | artifact | epic | 65,000 | Settlement Market (Artifacts) | Kingdom tiles: castle, mansion, mayor, inn (+1 more) |
| Royal Crown | `artifact-crowny` | artifact | epic | 80,000 | Settlement Market (Artifacts) | Kingdom tiles: castle, mansion, mayor, inn (+1 more) |
| Monarch crown | `artifact-imperial-crown` | artifact | legendary | 2,200 | Settlement Market (Artifacts) | Kingdom tiles: castle, mansion, mayor, inn (+1 more) |
| Titan wyrm fang | `trophy-wyrm-fang` | artifact | legendary | 25,000 | Global Market (`/market`); Settlement Market (Artifacts) | — |
| Throne of Authority | `artifact-throny` | artifact | legendary | 350,000 | Settlement Market (Artifacts) | — |
| Serene Lake | `serene_lake` | building | common | 25 | Kingdom Properties Shop (`/kingdom`) | Starter equipment |
| Grand Apotheca | `apotheca` | building | rare | 500 | Kingdom Properties Shop (`/kingdom`) | Apotheca crafting |
| Iron Citadel Prison | `prison` | building | rare | 500 | Kingdom Properties Shop (`/kingdom`) | — |
| Waterway canal | `waterway_canal` | building | epic | 750 | Kingdom Properties Shop (`/kingdom`) | — |
| Astral Citadel Monument | `astral_citadel_monument` | building | legendary | 1,500 | Kingdom Properties Shop (`/kingdom`) | — |
| Water | `material-water` | consumable | common | 5 | Global Market (`/market`) | Kingdom tiles: well, Floating island, Tavern, Serene Lake; Apotheca crafting; Airship expeditions |
| Pine torch | `tool-torch` | consumable | common | 20 | Settlement Market (Provisions) | — |
| Red Fish | `fish-red` | consumable | common | 25 | Settlement Market (Provisions) | Kingdom tiles: fisherman, grocery, foodcourt, vegetables (+7 more) |
| Burlap grain sack | `food-grain-sack` | consumable | common | 40 | Global Market (`/market`); Settlement Market (Provisions) | — |
| Coin pouch | `currency-pouch` | consumable | common | 45 | Settlement Market (Provisions) | — |
| Blue Fish | `fish-blue` | consumable | uncommon | 40 | Settlement Market (Provisions) | Kingdom tiles: fisherman, grocery, foodcourt, vegetables (+6 more) |
| Traveler bedroll | `bedroll-traveler` | consumable | uncommon | 80 | Settlement Market (Provisions) | — |
| Stack of sovereigns | `currency-gold-pile` | consumable | uncommon | 100 | Settlement Market (Provisions) | — |
| Spiced mead | `drink-honeyed-mead` | consumable | uncommon | 160 | Settlement Market (Provisions) | — |
| Silver Fish | `fish-silver` | consumable | rare | 60 | Global Market (`/market`); Settlement Market (Provisions) | Kingdom tiles: fisherman, grocery, foodcourt, vegetables (+5 more); Airship expeditions |
| Ancient lockbox | `chest-lockbox` | consumable | rare | 180 | Settlement Market (Provisions) | — |
| Weathered treasure map | `map-treasure` | consumable | rare | 200 | Settlement Market (Provisions) | — |
| Traveler tent | `shelter-tent` | consumable | rare | 250 | Settlement Market (Provisions) | — |
| Golden Fish | `fish-golden` | consumable | epic | 100 | Global Market (`/market`); Settlement Market (Provisions) | Kingdom tiles: fisherman |
| Rainbow Fish | `fish-rainbow` | consumable | legendary | 200 | Global Market (`/market`); Settlement Market (Provisions) | Kingdom tiles: fisherman; Airship expeditions |
| Hardtack ration | `food-hardtack` | food | common | 25 | **Not sold anywhere** | — |
| Salted beef | `food-salted-beef` | food | uncommon | 120 | **Not sold anywhere** | — |
| Gourmet pastry | `food-royal-pastry` | food | rare | 450 | **Not sold anywhere** | — |
| Hunter boots | `boots-hunter` | footwear | uncommon | 850 | **Not sold anywhere** | — |
| Traveler boots | `boots-traveler` | footwear | uncommon | 1,200 | **Not sold anywhere** | — |
| Iron greaves | `boots-iron-greaves` | footwear | rare | 5,500 | **Not sold anywhere** | — |
| Shadow walkers | `boots-shadow-walkers` | footwear | rare | 9,200 | **Not sold anywhere** | — |
| Steel sabatons | `boots-steel-sabatons` | footwear | rare | 12,500 | **Not sold anywhere** | — |
| Spellstrider boots | `boots-spellstrider` | footwear | epic | 38,000 | **Not sold anywhere** | — |
| Dragonscale sabatons | `boots-dragonscale` | footwear | legendary | 180,000 | **Not sold anywhere** | — |
| Cobblestone | `material-stone` | material | common | 5 | Global Market (`/market`) | Kingdom tiles: Stone Quarry, Gold Mine, Iron Mine, Trebuchet |
| Wooden Logs | `material-logs` | material | common | 10 | Global Market (`/market`) | Kingdom tiles: sawmill, harvest-barn, market-stalls, stable (+5 more); Airship expeditions |
| Feverfew sprig | `reagent-feverfew` | material | common | 15 | **Not sold anywhere** | — |
| Wooden Planks | `material-planks` | material | uncommon | 25 | Global Market (`/market`) | Kingdom tiles: sawmill, harvest-barn, market-stalls |
| Spotted toadstool | `reagent-toadstool` | material | uncommon | 35 | **Not sold anywhere** | — |
| Cargo crate | `storage-crate` | material | uncommon | 60 | **Not sold anywhere** | — |
| Oak storage barrel | `storage-barrel` | material | uncommon | 75 | **Not sold anywhere** | — |
| Steel Ingots | `material-steel` | material | rare | 100 | Global Market (`/market`) | Kingdom tiles: blacksmith, royal-forge, Iron Mine, Dungeon (+4 more); Airship expeditions |
| Silver starflower | `reagent-starflower` | material | rare | 120 | **Not sold anywhere** | Kingdom tiles: blacksmith, crystal_cavern, Floating island, Hall of fame (+6 more) |
| Essence Crystal | `material-crystal` | material | rare | 150 | Global Market (`/market`) | Kingdom tiles: blacksmith, crystal_cavern, Floating island, Hall of fame (+6 more); Apotheca crafting; Airship expeditions |
| Golden apple | `golden_apple` | material | rare | 150 | Global Market (`/market`) | — |
| Emerald crystal | `crystal-emerald` | material | rare | 160 | **Not sold anywhere** | Kingdom tiles: blacksmith, crystal_cavern, Floating island, Hall of fame (+6 more) |
| Ruby crystal | `crystal-ruby` | material | rare | 160 | **Not sold anywhere** | Kingdom tiles: blacksmith, crystal_cavern, Floating island, Hall of fame (+6 more) |
| Sapphire crystal | `crystal-sapphire` | material | rare | 160 | **Not sold anywhere** | Kingdom tiles: blacksmith, crystal_cavern, Floating island, Hall of fame (+6 more) |
| Deeproot moss | `material-deeproot` | material | rare | 200 | **Not sold anywhere** | Apotheca crafting |
| Astral shard | `material-astral-shard` | material | rare | 250 | **Not sold anywhere** | Kingdom tiles: blacksmith, crystal_cavern, Floating island, Hall of fame (+6 more); Apotheca crafting |
| Damascus steel | `material-damascus-steel` | material | rare | 2,500 | **Not sold anywhere** | — |
| Gold bullion | `material-gold-bullion` | material | epic | 250 | **Not sold anywhere** | Kingdom tiles: Hall of fame, Market |
| Silver Bars | `material-silver` | material | epic | 250 | Global Market (`/market`) | Kingdom tiles: Market; Airship expeditions |
| Amethyst crystal | `crystal-amethyst` | material | epic | 280 | **Not sold anywhere** | Kingdom tiles: blacksmith, crystal_cavern, Floating island, Hall of fame (+6 more) |
| Abyssal pearl | `material-abyssal-pearl` | material | epic | 400 | **Not sold anywhere** | Apotheca crafting |
| Gold Bars | `material-gold` | material | legendary | 500 | Global Market (`/market`) | Kingdom tiles: Hall of fame, Market |
| Dragon scale | `material-dragon-scale` | material | legendary | 800 | **Not sold anywhere** | Apotheca crafting |
| Stelony | `horse-stelony` | mount | common | 150 | Settlement Stables & General Shop | Starter equipment |
| Perony | `horse-perony` | mount | uncommon | 2,500 | Settlement Stables & General Shop | — |
| Felony | `horse-felony` | mount | rare | 15,000 | Settlement Stables & General Shop | — |
| Goldy | `horse-goldy` | mount | epic | 75,000 | Settlement Stables & General Shop | — |
| Silvy | `horse-silvy` | mount | legendary | 350,000 | Settlement Stables & General Shop | — |
| Health potion | `potion-health` | potion | common | 25 | Global Market (`/market`); Settlement Market (Potions) | Kingdom tiles: temple, fountain, winter-fountain, ice-sculpture (+3 more) |
| Mana potion | `potion-mana` | potion | common | 30 | Global Market (`/market`); Settlement Market (Potions) | Kingdom tiles: Dungeon |
| Stamina potion | `potion-stamina` | potion | uncommon | 40 | Settlement Market (Potions) | — |
| Double Harvest Draught | `potion-double-harvest` | potion | uncommon | 100 | Settlement Market (Potions) | — |
| Stormbreaker Tonic | `potion-stormbreaker` | potion | uncommon | 120 | Settlement Market (Potions) | — |
| Exp potion | `potion-exp` | potion | rare | 100 | Global Market (`/market`); Settlement Market (Potions) | Kingdom tiles: temple, Zen Garden, fountain, winter-fountain (+4 more) |
| Forge luck elixir | `potion-forge-luck` | potion | rare | 150 | Settlement Market (Potions) | — |
| Greek Fire Oil | `potion-greek-fire` | potion | rare | 150 | Settlement Market (Potions) | — |
| Dragonblood Tincture | `potion-dragonblood` | potion | rare | 175 | Settlement Market (Potions) | — |
| Elixir of vigor | `potion-elixir-vigor` | potion | rare | 450 | Settlement Market (Potions) | — |
| Elixir of Honor | `potion-honor-elixir` | potion | epic | 150 | Settlement Market (Potions) | — |
| Gold potion | `potion-gold` | potion | epic | 150 | Global Market (`/market`); Settlement Market (Potions) | Kingdom tiles: temple, fountain, winter-fountain, ice-sculpture (+2 more) |
| Golden Nectar Treat | `potion-golden-nectar` | potion | epic | 150 | Settlement Market (Potions) | — |
| Protection | `potion-combat-protection` | potion | epic | 200 | Settlement Market (Potions) | — |
| Apprentice robe | `robe-apprentice` | robe | common | 150 | **Not sold anywhere** | — |
| Ranger cloak | `robe-ranger-cloak` | robe | uncommon | 1,400 | **Not sold anywhere** | — |
| Shadow mantle | `robe-shadow-cowl` | robe | rare | 9,500 | **Not sold anywhere** | — |
| Archmage vestment | `robe-archmage` | robe | epic | 55,000 | **Not sold anywhere** | — |
| Robe of the archmage | `artifact-ropy` | robe | epic | 65,000 | **Not sold anywhere** | — |
| Celestial mantle | `robe-celestial` | robe | legendary | 220,000 | **Not sold anywhere** | — |
| Scroll of Scrolly | `scroll-scrolly` | scroll | common | 50 | Global Market (`/market`); Settlement Market (Scrolls) | Kingdom tiles: wizard, Zen Garden, fireworks-stand, library (+1 more) |
| Scroll of Memory | `scroll-memento` | scroll | uncommon | 100 | Settlement Market (Scrolls) | Kingdom tiles: wizard, fireworks-stand, library |
| Scroll of Perkament | `scroll-perkamento` | scroll | rare | 200 | Global Market (`/market`); Settlement Market (Scrolls) | Kingdom tiles: wizard, fireworks-stand, library, crystal_cavern |
| Royal decree | `scroll-decree` | scroll | rare | 300 | Settlement Market (Scrolls) | Kingdom tiles: wizard, fireworks-stand, library |
| Runic parchment | `scroll-runic` | scroll | rare | 350 | Settlement Market (Scrolls) | Kingdom tiles: wizard, fireworks-stand, library |
| Scroll of Diamono | `scroll-diamono` | scroll | epic | 400 | Settlement Market (Scrolls) | — |
| Scroll of Observio | `scroll-observio` | scroll | legendary | 800 | Settlement Market (Scrolls) | — |
| Reflecto Shield | `shield-reflecto` | shield | common | 75 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith; Starter equipment |
| Defecto Shield | `shield-defecto` | shield | uncommon | 1,200 | Settlement Blacksmith & General Shop | — |
| Leather quiver | `quiver-fletched` | shield | uncommon | 1,200 | Settlement Blacksmith & General Shop | — |
| Blockado Shield | `shield-blockado` | shield | rare | 8,500 | Settlement Blacksmith & General Shop | — |
| Lionheart shield | `shield-lionheart` | shield | epic | 450 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith |
| Shellow Shield | `shield-shellow` | shield | epic | 45,000 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith |
| Shielow Shield | `shield-shielow` | shield | legendary | 200,000 | Settlement Blacksmith & General Shop | — |
| Balista | `siege_flame_ballista` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | — |
| Battering ram | `siege_battering_ram` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | — |
| Canon | `siege_spring_cannon` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | — |
| Catapult | `siege_catapult` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | — |
| Flaming catapult | `siege_ether_mortar` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | — |
| Scorpion | `siege_scorpion` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | — |
| Siegetower | `siege_tower` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | — |
| Flaming scorpion | `siege_dragon_mortar` | siege_engine | legendary | 600 | Siege Workshop (Habit-unlocked) | — |
| Flaming trebuchet | `siege_astral_projector` | siege_engine | legendary | 600 | Siege Workshop (Habit-unlocked) | — |
| Trebuchet | `siege_trebuchet` | siege_engine | legendary | 600 | Siege Workshop (Habit-unlocked) | — |
| Bowie | `bow-bowie` | weapon | common | 35 | Settlement Blacksmith & General Shop | — |
| Twig Sword | `sword-twig` | weapon | common | 75 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith, jousting, archery, training-grounds; Starter equipment |
| Iron Sword | `sword-irony` | weapon | uncommon | 1,200 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith, jousting, archery, training-grounds |
| Knight broadsword | `sword-knightly` | weapon | rare | 260 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith, jousting, archery, training-grounds |
| Morningstar | `sword-morningstar` | weapon | rare | 8,500 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith |
| Bearded battleaxe | `axe-bearded` | weapon | epic | 550 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith |
| Heavy war flail | `flail-heavy` | weapon | epic | 50,000 | Settlement Blacksmith & General Shop | — |
| Sunblade | `sword-sunblade` | weapon | epic | 50,000 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith, jousting, archery, training-grounds |
| Sunspire | `sword-sunspire` | weapon | legendary | 0 | Settlement Blacksmith & General Shop | Sword in the stone (1/1,000 daily pull) |
| Solar Axe | `sword-solaraxe` | weapon | legendary | 250,000 | Settlement Blacksmith & General Shop | Kingdom tiles: blacksmith |
