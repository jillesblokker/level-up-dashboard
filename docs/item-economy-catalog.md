# Thrivehaven — Master Item Economy & Availability Catalog

> Auto-generated from `app/lib/comprehensive-items.ts`, `lib/shop-items.ts`, `app/market/page.tsx`, `app/city/`, `app/dungeon/page.tsx`, and `lib/kingdom-tiles.ts`.

## Economy Snapshot

- **Total catalog items:** 143
- **By type:** `weapon` (10) · `shield` (6) · `armor` (8) · `mount` (5) · `potion` (14) · `food` (5) · `scroll` (8) · `artifact` (20) · `robe` (6) · `material` (24) · `consumable` (15) · `building` (5) · `siege_engine` (10) · `footwear` (7)
- **By rarity:** `common` (19) · `uncommon` (25) · `rare` (43) · `epic` (31) · `legendary` (25)
- **Per-settlement stock rotation:** Common staples are always stocked; Uncommon (72%), Rare (45%), Epic (28%), and Legendary (16%) rotate daily per settlement (`cityName + localDateKey`), so visiting multiple settlements improves your odds of finding rare items like **Tactical scroll**.
- **Exclusives:** `sword-sunspire` (**Sunspire**) is excluded from all shops and dungeon loot — strictly 1/1,000 from the Sword in the Stone.
- **Long-term pricing:** Legendary equipment & relics remain intentionally steep (`180,000g–350,000g`) for long-term progression.

## Complete Item Table (143 Items)

| Item | ID | Type | Rarity | Price (Gold) | Where to Buy | Where Rewarded / Dropped |
|---|---|---|---|---:|---|---|
| Normalo Armor | `armor-normalo` | armor | common | 100 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot; Starter equipment |
| Darko Armor | `armor-darko` | armor | uncommon | 1,500 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Nightwatch hood | `armor-cowl` | armor | rare | 7,200 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Archer gauntlets | `gauntlets-archer` | armor | rare | 8,500 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Blanko Armor | `armor-blanko` | armor | rare | 10,000 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Crusader helm | `armor-helm-crusader` | armor | epic | 45,000 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Silvo Armor | `armor-silvo` | armor | epic | 55,000 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Goldo Armor | `armor-goldo` | armor | legendary | 280,000 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Scribe quill | `tool-quill` | artifact | uncommon | 150 | Settlement Market (Artifacts, *rotating*) | — |
| Leather quiver | `quiver-fletched` | artifact | uncommon | 1,200 | Settlement Market (Artifacts, *rotating*) | — |
| Memento mori | `curio-skull` | artifact | rare | 4,800 | Global Market (`/market`); Settlement Market (Artifacts, *rotating*) | — |
| Emerald loop | `ring-emerald` | artifact | rare | 6,500 | Settlement Market (Artifacts, *rotating*) | — |
| Ruby signet ring | `ring-ruby` | artifact | rare | 6,500 | Settlement Market (Artifacts, *rotating*) | — |
| Sapphire band | `ring-sapphire` | artifact | rare | 6,500 | Settlement Market (Artifacts, *rotating*) | — |
| Brass lantern | `tool-lantern` | artifact | rare | 8,500 | Settlement Market (Artifacts, *rotating*) | — |
| Ring of Power | `artifact-ringo` | artifact | rare | 12,000 | Settlement Market (Artifacts, *rotating*) | — |
| Skeleton key | `key-skeleton` | artifact | epic | 28,000 | Settlement Market (Artifacts, *rotating*) | — |
| Amethyst amulet | `pendant-amethyst` | artifact | epic | 36,000 | Settlement Market (Artifacts, *rotating*) | — |
| Moon talisman | `talisman-moon` | artifact | epic | 42,000 | Global Market (`/market`); Settlement Market (Artifacts, *rotating*) | — |
| Sunburst medallion | `medallion-sun` | artifact | epic | 42,000 | Global Market (`/market`); Settlement Market (Artifacts, *rotating*) | — |
| Tome of arcana | `book-grimoire` | artifact | epic | 48,000 | Settlement Market (Artifacts, *rotating*) | — |
| Equine statuette | `relic-horse` | artifact | epic | 52,000 | Settlement Market (Artifacts, *rotating*) | — |
| Ceremonial chalice | `artifact-chalice` | artifact | epic | 55,000 | Settlement Market (Artifacts, *rotating*) | — |
| Staff of Wisdom | `artifact-staffy` | artifact | epic | 65,000 | Settlement Market (Artifacts, *rotating*) | — |
| Royal Crown | `artifact-crowny` | artifact | epic | 80,000 | Settlement Market (Artifacts, *rotating*) | — |
| Titan wyrm fang | `trophy-wyrm-fang` | artifact | legendary | 190,000 | Global Market (`/market`); Settlement Market (Artifacts, *rotating*) | — |
| Monarch crown | `artifact-imperial-crown` | artifact | legendary | 300,000 | Settlement Market (Artifacts, *rotating*) | — |
| Throne of Authority | `artifact-throny` | artifact | legendary | 350,000 | Settlement Market (Artifacts, *rotating*) | — |
| Serene Lake | `serene_lake` | building | common | 25 | Kingdom Properties Shop (`/kingdom`) | Kingdom tiles: Serene Lake; Starter equipment |
| Grand Apotheca | `apotheca` | building | rare | 500 | Kingdom Properties Shop (`/kingdom`) | Kingdom tiles: Grand Apotheca; Apotheca crafting |
| Iron Citadel Prison | `prison` | building | rare | 500 | Kingdom Properties Shop (`/kingdom`) | Kingdom tiles: Iron Citadel Prison |
| Waterway canal | `waterway_canal` | building | epic | 750 | Kingdom Properties Shop (`/kingdom`) | Kingdom tiles: Waterway canal, Waterway Trade Canal |
| Astral Citadel Monument | `astral_citadel_monument` | building | legendary | 1,500 | Kingdom Properties Shop (`/kingdom`) | Kingdom tiles: Astral citadel monument |
| Water | `material-water` | consumable | common | 5 | Global Market (`/market`) | Kingdom tiles: Kraken Sea Cove, Serene Lake, Waterway Trade Canal; Apotheca crafting; Airship expeditions |
| Pine torch | `tool-torch` | consumable | common | 20 | Settlement Market (Supplies, *rotating*) | — |
| Red Fish | `fish-red` | consumable | common | 25 | Settlement Market (Food, *rotating*) | — |
| Burlap grain sack | `food-grain-sack` | consumable | common | 40 | Global Market (`/market`); Settlement Market (Food, *rotating*) | Kingdom tiles: Granary |
| Coin pouch | `currency-pouch` | consumable | common | 45 | Settlement Market (Supplies, *rotating*) | — |
| Blue Fish | `fish-blue` | consumable | uncommon | 40 | Settlement Market (Food, *rotating*) | — |
| Traveler bedroll | `bedroll-traveler` | consumable | uncommon | 80 | Settlement Market (Supplies, *rotating*) | — |
| Stack of sovereigns | `currency-gold-pile` | consumable | uncommon | 100 | Settlement Market (Supplies, *rotating*) | — |
| Spiced mead | `drink-honeyed-mead` | consumable | uncommon | 160 | Settlement Market (Food, *rotating*) | Kingdom tiles: Jester stage |
| Silver Fish | `fish-silver` | consumable | rare | 60 | Global Market (`/market`); Settlement Market (Food, *rotating*) | Kingdom tiles: Serene Lake; Airship expeditions |
| Ancient lockbox | `chest-lockbox` | consumable | rare | 180 | Settlement Market (Supplies, *rotating*) | — |
| Weathered treasure map | `map-treasure` | consumable | rare | 200 | Settlement Market (Supplies, *rotating*) | — |
| Traveler tent | `shelter-tent` | consumable | rare | 250 | Settlement Market (Supplies, *rotating*) | — |
| Golden Fish | `fish-golden` | consumable | epic | 100 | Global Market (`/market`); Settlement Market (Food, *rotating*) | Kingdom tiles: Waterway Trade Canal |
| Rainbow Fish | `fish-rainbow` | consumable | legendary | 200 | Global Market (`/market`); Settlement Market (Food, *rotating*) | Airship expeditions |
| Hardtack ration | `food-hardtack` | food | common | 25 | Settlement Market (Food, *rotating*) | Kingdom tiles: Granary |
| Honeyed berries | `honeyed_berries` | food | uncommon | 120 | Global Market (`/market`); Settlement Market (Food, *rotating*) | — |
| Salted beef | `food-salted-beef` | food | uncommon | 120 | Settlement Market (Food, *rotating*) | Kingdom tiles: Falconer |
| Golden apple | `golden_apple` | food | rare | 150 | Global Market (`/market`); Settlement Market (Food, *rotating*) | — |
| Gourmet pastry | `food-royal-pastry` | food | rare | 450 | Settlement Market (Food, *rotating*) | Kingdom tiles: Jester stage |
| Hunter boots | `boots-hunter` | footwear | uncommon | 850 | Settlement Blacksmith & Shop *(rotating)* | — |
| Traveler boots | `boots-traveler` | footwear | uncommon | 1,200 | Settlement Blacksmith & Shop *(rotating)* | — |
| Iron greaves | `boots-iron-greaves` | footwear | rare | 5,500 | Settlement Blacksmith & Shop *(rotating)* | — |
| Shadow walkers | `boots-shadow-walkers` | footwear | rare | 9,200 | Settlement Blacksmith & Shop *(rotating)* | — |
| Steel sabatons | `boots-steel-sabatons` | footwear | rare | 12,500 | Settlement Blacksmith & Shop *(rotating)* | — |
| Spellstrider boots | `boots-spellstrider` | footwear | epic | 38,000 | Settlement Blacksmith & Shop *(rotating)* | — |
| Dragonscale sabatons | `boots-dragonscale` | footwear | legendary | 180,000 | Settlement Blacksmith & Shop *(rotating)* | — |
| Cobblestone | `material-stone` | material | common | 5 | Global Market (`/market`) | Dungeon loot; Kingdom tiles: dragon-hatchery, well, blacksmith, Zen Garden (+1 more) |
| Wooden Logs | `material-logs` | material | common | 10 | Global Market (`/market`) | Dungeon loot; Kingdom tiles: traveler-camp, blacksmith, Zen Garden, fountain (+7 more); Airship expeditions |
| Feverfew sprig | `reagent-feverfew` | material | common | 15 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Wooden Planks | `material-planks` | material | uncommon | 25 | Global Market (`/market`) | Dungeon loot; Kingdom tiles: foodcourt, temple, mansion, mayor (+4 more) |
| Spotted toadstool | `reagent-toadstool` | material | uncommon | 35 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Cargo crate | `storage-crate` | material | uncommon | 60 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Oak storage barrel | `storage-barrel` | material | uncommon | 75 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Stone blocks | `material-stone-block` | material | uncommon | 160 | Global Market (`/market`) | Dungeon loot; Kingdom tiles: wizard, castle, mansion, mayor (+1 more) |
| Iron ore | `material-iron` | material | uncommon | 200 | Global Market (`/market`) | Dungeon loot |
| Steel Ingots | `material-steel` | material | rare | 100 | Global Market (`/market`) | Dungeon loot; Kingdom tiles: castle, Mythic Dragon Den, Crystal Cascades; Airship expeditions |
| Silver starflower | `reagent-starflower` | material | rare | 120 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Essence Crystal | `material-crystal` | material | rare | 150 | Global Market (`/market`) | Dungeon loot; Kingdom tiles: wizard, Mythic Dragon Den, Kraken Sea Cove, Serene Lake (+3 more); Apotheca crafting; Airship expeditions |
| Emerald crystal | `crystal-emerald` | material | rare | 160 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Ruby crystal | `crystal-ruby` | material | rare | 160 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Sapphire crystal | `crystal-sapphire` | material | rare | 160 | Settlement Market (Reagents, *rotating*) | Dungeon loot; Kingdom tiles: Scriptorium |
| Deeproot moss | `material-deeproot` | material | rare | 200 | Settlement Market (Reagents, *rotating*) | Dungeon loot; Kingdom tiles: Zen Stone Garden; Apotheca crafting |
| Astral shard | `material-astral-shard` | material | rare | 250 | Settlement Market (Reagents, *rotating*) | Dungeon loot; Kingdom tiles: Waterway Trade Canal, Astral Citadel; Apotheca crafting |
| Damascus steel | `material-damascus-steel` | material | rare | 2,500 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Gold bullion | `material-gold-bullion` | material | epic | 250 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Silver Bars | `material-silver` | material | epic | 250 | Global Market (`/market`) | Dungeon loot; Airship expeditions |
| Amethyst crystal | `crystal-amethyst` | material | epic | 280 | Settlement Market (Reagents, *rotating*) | Dungeon loot |
| Abyssal pearl | `material-abyssal-pearl` | material | epic | 400 | Settlement Market (Reagents, *rotating*) | Dungeon loot; Kingdom tiles: Crystal Cascades; Apotheca crafting |
| Gold Bars | `material-gold` | material | legendary | 500 | Global Market (`/market`) | Dungeon loot |
| Dragon scale | `material-dragon-scale` | material | legendary | 8,500 | Settlement Market (Reagents, *rotating*) | Dungeon loot; Kingdom tiles: Astral Citadel; Apotheca crafting |
| Stelony | `horse-stelony` | mount | common | 150 | Settlement Stables & Shop *(rotating)* | Starter equipment |
| Perony | `horse-perony` | mount | uncommon | 2,500 | Settlement Stables & Shop *(rotating)* | — |
| Felony | `horse-felony` | mount | rare | 15,000 | Settlement Stables & Shop *(rotating)* | — |
| Goldy | `horse-goldy` | mount | epic | 75,000 | Settlement Stables & Shop *(rotating)* | — |
| Silvy | `horse-silvy` | mount | legendary | 350,000 | Settlement Stables & Shop *(rotating)* | — |
| Health potion | `potion-health` | potion | common | 25 | Global Market (`/market`); Settlement Market (Potions, *rotating*) | Dungeon loot |
| Mana potion | `potion-mana` | potion | common | 30 | Global Market (`/market`); Settlement Market (Potions, *rotating*) | Dungeon loot |
| Stamina potion | `potion-stamina` | potion | uncommon | 40 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Double Harvest Draught | `potion-double-harvest` | potion | uncommon | 100 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Stormbreaker Tonic | `potion-stormbreaker` | potion | uncommon | 120 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Exp potion | `potion-exp` | potion | rare | 100 | Global Market (`/market`); Settlement Market (Potions, *rotating*) | Dungeon loot |
| Forge luck elixir | `potion-forge-luck` | potion | rare | 150 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Greek Fire Oil | `potion-greek-fire` | potion | rare | 150 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Dragonblood Tincture | `potion-dragonblood` | potion | rare | 175 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Elixir of vigor | `potion-elixir-vigor` | potion | rare | 450 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Elixir of Honor | `potion-honor-elixir` | potion | epic | 150 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Gold potion | `potion-gold` | potion | epic | 150 | Global Market (`/market`); Settlement Market (Potions, *rotating*) | Dungeon loot |
| Golden Nectar Treat | `potion-golden-nectar` | potion | epic | 150 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Protection | `potion-combat-protection` | potion | epic | 200 | Settlement Market (Potions, *rotating*) | Dungeon loot |
| Apprentice robe | `robe-apprentice` | robe | common | 150 | Settlement Market & Shop *(rotating)* | — |
| Ranger cloak | `robe-ranger-cloak` | robe | uncommon | 1,400 | Settlement Market & Shop *(rotating)* | — |
| Shadow mantle | `robe-shadow-cowl` | robe | rare | 9,500 | Settlement Market & Shop *(rotating)* | — |
| Starweaver vestment | `robe-archmage` | robe | epic | 55,000 | Settlement Market & Shop *(rotating)* | — |
| Robe of the archmage | `artifact-ropy` | robe | epic | 65,000 | Settlement Market & Shop *(rotating)* | — |
| Celestial mantle | `robe-celestial` | robe | legendary | 220,000 | Settlement Market & Shop *(rotating)* | — |
| Scroll of Scrolly | `scroll-scrolly` | scroll | common | 50 | Global Market (`/market`); Settlement Market (Scrolls, *rotating*) | Dungeon loot |
| Scroll of Memory | `scroll-memento` | scroll | uncommon | 100 | Settlement Market (Scrolls, *rotating*) | Dungeon loot; Kingdom tiles: Scriptorium |
| Scroll of Perkament | `scroll-perkamento` | scroll | rare | 200 | Global Market (`/market`); Settlement Market (Scrolls, *rotating*) | Dungeon loot |
| Royal decree | `scroll-decree` | scroll | rare | 300 | Settlement Market (Scrolls, *rotating*) | Dungeon loot |
| Tactical scroll | `scroll-tactical` | scroll | rare | 320 | Settlement Market (Scrolls, *rotating*) | Dungeon loot (rare drop, Room 2+) |
| Runic parchment | `scroll-runic` | scroll | rare | 350 | Settlement Market (Scrolls, *rotating*) | Dungeon loot |
| Scroll of Diamono | `scroll-diamono` | scroll | epic | 400 | Settlement Market (Scrolls, *rotating*) | Dungeon loot |
| Scroll of Observio | `scroll-observio` | scroll | legendary | 12,000 | Settlement Market (Scrolls, *rotating*) | Dungeon loot; Kingdom tiles: Scriptorium |
| Reflecto Shield | `shield-reflecto` | shield | common | 75 | Settlement Blacksmith & Shop *(rotating)* | Starter equipment |
| Defecto Shield | `shield-defecto` | shield | uncommon | 1,200 | Settlement Blacksmith & Shop *(rotating)* | — |
| Blockado Shield | `shield-blockado` | shield | rare | 8,500 | Settlement Blacksmith & Shop *(rotating)* | — |
| Lionheart shield | `shield-lionheart` | shield | epic | 42,000 | Settlement Blacksmith & Shop *(rotating)* | — |
| Shellow Shield | `shield-shellow` | shield | epic | 45,000 | Settlement Blacksmith & Shop *(rotating)* | — |
| Shielow Shield | `shield-shielow` | shield | legendary | 200,000 | Settlement Blacksmith & Shop *(rotating)* | — |
| Balista | `siege_flame_ballista` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Balista |
| Battering ram | `siege_battering_ram` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Battering ram |
| Canon | `siege_spring_cannon` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Canon |
| Catapult | `siege_catapult` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Catapult |
| Flaming catapult | `siege_ether_mortar` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Flaming catapult |
| Scorpion | `siege_scorpion` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Scorpion |
| Siegetower | `siege_tower` | siege_engine | legendary | 500 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Siegetower |
| Flaming scorpion | `siege_dragon_mortar` | siege_engine | legendary | 600 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Flaming scorpion |
| Flaming trebuchet | `siege_astral_projector` | siege_engine | legendary | 600 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Flaming trebuchet |
| Trebuchet | `siege_trebuchet` | siege_engine | legendary | 600 | Siege Workshop (Habit-unlocked) | Kingdom tiles: Trebuchet |
| Bowie | `bow-bowie` | weapon | common | 35 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Twig Sword | `sword-twig` | weapon | common | 75 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot; Starter equipment |
| Iron Sword | `sword-irony` | weapon | uncommon | 1,200 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Knight broadsword | `sword-knightly` | weapon | rare | 6,500 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Morningstar | `sword-morningstar` | weapon | rare | 8,500 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Bearded battleaxe | `axe-bearded` | weapon | epic | 48,000 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Heavy war flail | `flail-heavy` | weapon | epic | 50,000 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Sunblade | `sword-sunblade` | weapon | epic | 50,000 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
| Sunspire | `sword-sunspire` | weapon | legendary | 0 | **Not buyable (1/1,000 exclusive)** | Sword in the stone (1/1,000 daily pull) |
| Solar Axe | `sword-solaraxe` | weapon | legendary | 250,000 | Settlement Blacksmith & Shop *(rotating)* | Dungeon loot |
