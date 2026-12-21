export interface KingdomTile {
  id: string
  name: string
  timerMinutes: number
  normalGoldRange: [number, number]
  luckyGoldAmount: number
  luckyChance: number
  clickMessage: string
  possibleItems: string[]
  itemType: 'weapon' | 'armor' | 'scroll' | 'potion' | 'food' | 'material' | 'artifact' | 'none' | 'metal' | 'wood' | 'fish' | 'stone'
  itemChance?: number
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  image: string
  materialCost?: { itemId: string; quantity: number }[]
  tokenCost?: number
  gemCost?: number
  cost?: number
  levelRequired?: number
  isBossBlueprint?: boolean
}

import { TEXT_CONTENT } from './text-content'

export const KINGDOM_TILES: KingdomTile[] = [
  // Crafting & Resource Tiles
  {
    id: 'crossroad',
    name: TEXT_CONTENT.kingdomTiles.crossroad.name,
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: TEXT_CONTENT.kingdomTiles.crossroad.clickMessage,
    possibleItems: [],
    itemType: 'none',
    rarity: 'common',
    image: '/images/kingdom-tiles/Crossroad.webp',
    cost: 10
  },
  {
    id: 'straightroad',
    name: TEXT_CONTENT.kingdomTiles.straightroad.name,
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: TEXT_CONTENT.kingdomTiles.straightroad.clickMessage,
    possibleItems: [],
    itemType: 'none',
    rarity: 'common',
    image: '/images/kingdom-tiles/Straightroad.webp',
    cost: 10
  },
  {
    id: 'cornerroad',
    name: TEXT_CONTENT.kingdomTiles.cornerroad.name,
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: TEXT_CONTENT.kingdomTiles.cornerroad.clickMessage,
    possibleItems: [],
    itemType: 'none',
    rarity: 'common',
    image: '/images/kingdom-tiles/Cornerroad.webp',
    cost: 10
  },
  {
    id: 'tsplitroad',
    name: TEXT_CONTENT.kingdomTiles.tsplitroad.name,
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: TEXT_CONTENT.kingdomTiles.tsplitroad.clickMessage,
    possibleItems: [],
    itemType: 'none',
    rarity: 'common',
    image: '/images/kingdom-tiles/Tsplitroad.webp',
    cost: 10
  },
  {
    id: 'traveler-camp',
    name: (TEXT_CONTENT.kingdomTiles as any)['traveler-camp']?.name || 'Traveler camp',
    timerMinutes: 30,
    normalGoldRange: [15, 30],
    luckyGoldAmount: 50,
    luckyChance: 0.1,
    clickMessage: (TEXT_CONTENT.kingdomTiles as any)['traveler-camp']?.clickMessage || 'Friendly travelers rest by the crackling campfire, sharing road tales and raising toasts.',
    possibleItems: [
      '/images/items/food/wooden-tankard.webp',
      '/images/ui/cheer-horn.webp'
    ],
    itemType: 'food',
    rarity: 'rare',
    image: '/images/kingdom-tiles/TravelerCamp.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 5 }],
    cost: 150
  },
  {
    id: 'dragon-hatchery',
    name: (TEXT_CONTENT.kingdomTiles as any)['dragon-hatchery']?.name || 'Dragon hatchery',
    timerMinutes: 60,
    normalGoldRange: [20, 40],
    luckyGoldAmount: 75,
    luckyChance: 0.12,
    clickMessage: (TEXT_CONTENT.kingdomTiles as any)['dragon-hatchery']?.clickMessage || 'Warm runic braziers glow around the sanctuary nest, nurturing your slumbering dragon egg.',
    possibleItems: [
      '/images/items/artifacts/nest-base.webp',
      '/images/items/artifacts/egg-stage1-shell.webp'
    ],
    itemType: 'artifact',
    rarity: 'epic',
    image: '/images/kingdom-tiles/DragonHatchery.webp',
    materialCost: [{ itemId: 'material-stone', quantity: 8 }],
    cost: 250
  },
  {
    id: 'well',
    name: TEXT_CONTENT.kingdomTiles.well.name,
    timerMinutes: 10,
    normalGoldRange: [5, 15],
    luckyGoldAmount: 50,
    luckyChance: 0.15,
    clickMessage: TEXT_CONTENT.kingdomTiles.well.clickMessage,
    possibleItems: [
      '/images/items/materials/material-water.webp'
    ],
    itemType: 'material',
    rarity: 'common',
    image: '/images/kingdom-tiles/Well.webp',
    materialCost: [{ itemId: 'material-stone', quantity: 3 }],
    tokenCost: 1,
    cost: 100
  },
  {
    id: 'blacksmith',
    name: TEXT_CONTENT.kingdomTiles.blacksmith.name,
    timerMinutes: 30,
    normalGoldRange: [10, 25],
    luckyGoldAmount: 75,
    luckyChance: 0.10,
    clickMessage: TEXT_CONTENT.kingdomTiles.blacksmith.clickMessage,
    possibleItems: [
      '/images/items/sword/sword-twig.webp',
      '/images/items/sword/sword-sunblade.webp',
      '/images/items/sword/sword-irony.webp',
      '/images/items/sword/sword-morningstar.webp',
      '/images/items/sword/sword-solaraxe.webp',
      '/images/items/shield/shield-reflecto.webp',
      '/images/items/shield/shield-shellow.webp',
      '/images/items/materials/material-steel.webp',
      '/images/items/materials/material-crystal.webp',
      '/images/items/armor/armor-normalo.webp',
      '/images/items/armor/armor-darko.webp',
      '/images/items/armor/armor-blanko.webp'
    ],
    itemType: 'weapon',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/Blacksmith.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 5 }, { itemId: 'material-stone', quantity: 5 }],
    tokenCost: 2,
    cost: 200
  },
  {
    id: 'sawmill',
    name: TEXT_CONTENT.kingdomTiles.sawmill.name,
    timerMinutes: 180, // Reduced from 240 to 180 minutes (3 hours)
    normalGoldRange: [15, 35], // Now produces gold alongside materials
    luckyGoldAmount: 100,
    luckyChance: 0.15,
    clickMessage: TEXT_CONTENT.kingdomTiles.sawmill.clickMessage,
    possibleItems: [
      '/images/items/materials/material-logs.webp',
      '/images/items/materials/material-planks.webp'
    ],
    itemType: 'material',
    rarity: 'common',
    image: '/images/kingdom-tiles/Sawmill.webp',
    cost: 120
  },
  {
    id: 'stone-quarry',
    name: 'Stone Quarry',
    timerMinutes: 240,
    normalGoldRange: [20, 45],
    luckyGoldAmount: 120,
    luckyChance: 0.15,
    clickMessage: 'You quarried stone!',
    possibleItems: [
      '/images/items/materials/material-stone.webp',
      '/images/items/materials/material-stone-block.webp'
    ],
    itemType: 'material',
    rarity: 'common',
    image: '/images/kingdom-tiles/StoneQuarry.webp',
    cost: 200
  },
  {
    id: 'fisherman',
    name: TEXT_CONTENT.kingdomTiles.fisherman.name,
    timerMinutes: 15,
    normalGoldRange: [5, 20],
    luckyGoldAmount: 60,
    luckyChance: 0.18,
    clickMessage: TEXT_CONTENT.kingdomTiles.fisherman.clickMessage,
    possibleItems: [
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-blue.webp',
      '/images/items/food/fish-silver.webp',
      '/images/items/food/fish-golden.webp',
      '/images/items/food/fish-rainbow.webp'
    ],
    itemType: 'food',
    rarity: 'common',
    image: '/images/kingdom-tiles/Fisherman.webp',
    cost: 120
  },
  {
    id: 'grocery',
    name: TEXT_CONTENT.kingdomTiles.grocery.name,
    timerMinutes: 5,
    normalGoldRange: [3, 15],
    luckyGoldAmount: 45,
    luckyChance: 0.20,
    clickMessage: TEXT_CONTENT.kingdomTiles.grocery.clickMessage,
    possibleItems: [
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-blue.webp',
      '/images/items/food/fish-silver.webp'
    ],
    itemType: 'food',
    rarity: 'common',
    image: '/images/kingdom-tiles/Grocery.webp',
    cost: 200
  },
  {
    id: 'foodcourt',
    name: TEXT_CONTENT.kingdomTiles.foodcourt.name,
    timerMinutes: 90,
    normalGoldRange: [8, 25],
    luckyGoldAmount: 70,
    luckyChance: 0.16,
    clickMessage: TEXT_CONTENT.kingdomTiles.foodcourt.clickMessage,
    possibleItems: [
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-blue.webp',
      '/images/items/food/fish-silver.webp'
    ],
    itemType: 'food',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/Foodcourt.webp',
    materialCost: [{ itemId: 'material-planks', quantity: 8 }],
    tokenCost: 2,
    cost: 250
  },
  {
    id: 'vegetables',
    name: TEXT_CONTENT.kingdomTiles.vegetables.name,
    timerMinutes: 120,
    normalGoldRange: [5, 20],
    luckyGoldAmount: 55,
    luckyChance: 0.14,
    clickMessage: TEXT_CONTENT.kingdomTiles.vegetables.clickMessage,
    possibleItems: [
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-blue.webp',
      '/images/items/food/fish-silver.webp'
    ],
    itemType: 'food',
    rarity: 'common',
    image: '/images/kingdom-tiles/Vegetables.webp',
    cost: 150
  },

  // Knowledge & Magic Tiles
  {
    id: 'wizard',
    name: TEXT_CONTENT.kingdomTiles.wizard.name,
    timerMinutes: 240, // Reduced from 360 to 240 minutes (4 hours)
    normalGoldRange: [60, 120], // Significantly increased (was 15-40)
    luckyGoldAmount: 300, // Increased (was 120)
    luckyChance: 0.12, // Increased (was 0.08)
    clickMessage: TEXT_CONTENT.kingdomTiles.wizard.clickMessage,
    possibleItems: [
      '/images/items/scroll/scroll-scrolly.webp',
      '/images/items/scroll/scroll-perkamento.webp',
      '/images/items/scroll/scroll-memento.webp'
    ],
    itemType: 'scroll',
    rarity: 'rare',
    image: '/images/kingdom-tiles/Wizard.webp',
    materialCost: [{ itemId: 'material-stone-block', quantity: 15 }, { itemId: 'material-crystal', quantity: 5 }],
    tokenCost: 3,
    cost: 2000
  },
  {
    id: 'temple',
    name: TEXT_CONTENT.kingdomTiles.temple.name,
    timerMinutes: 240,
    normalGoldRange: [10, 30],
    luckyGoldAmount: 100,
    luckyChance: 0.12,
    clickMessage: TEXT_CONTENT.kingdomTiles.temple.clickMessage,
    possibleItems: [
      '/images/items/potion/potion-health.webp',
      '/images/items/potion/potion-gold.webp',
      '/images/items/potion/potion-exp.webp'
    ],
    itemType: 'potion',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/Temple.webp',
    materialCost: [{ itemId: 'material-planks', quantity: 10 }],
    tokenCost: 2,
    cost: 300
  },
  {
    id: 'zen-garden',
    name: 'Zen Garden',
    timerMinutes: 0,
    normalGoldRange: [10, 25],
    luckyGoldAmount: 80,
    luckyChance: 0.20,
    clickMessage: 'You found peace in the garden.',
    possibleItems: [
      '/images/items/scroll/scroll-scrolly.webp',
      '/images/items/potion/potion-exp.webp'
    ],
    itemType: 'scroll',
    rarity: 'rare',
    image: '/images/kingdom-tiles/ZenGarden.webp',
    materialCost: [{ itemId: 'material-stone', quantity: 5 }, { itemId: 'material-logs', quantity: 5 }],
    tokenCost: 2,
    cost: 350
  },
  {
    id: 'castle',
    name: TEXT_CONTENT.kingdomTiles.castle.name,
    timerMinutes: 0, // Converted to Navigation Hub (Realm)
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: TEXT_CONTENT.kingdomTiles.castle.clickMessage,
    possibleItems: [
      '/images/items/artifact/crown/artifact-crowny.webp',
      '/images/items/artifact/ring/artifact-ringo.webp',
      '/images/items/artifact/scepter/artifact-staffy.webp'
    ],
    itemType: 'artifact',
    rarity: 'legendary',
    image: '/images/kingdom-tiles/Castle.webp',
    materialCost: [{ itemId: 'material-stone-block', quantity: 20 }, { itemId: 'material-steel', quantity: 10 }],
    tokenCost: 3,
    gemCost: 50,
    cost: 5000
  },
  {
    id: 'mansion',
    name: TEXT_CONTENT.kingdomTiles.mansion.name,
    timerMinutes: 300, // Reduced from 480 to 300 minutes (5 hours)
    normalGoldRange: [100, 200], // Significantly increased (was 20-50)
    luckyGoldAmount: 500, // Increased (was 200)
    luckyChance: 0.12, // Increased (was 0.10)
    clickMessage: TEXT_CONTENT.kingdomTiles.mansion.clickMessage,
    possibleItems: [
      '/images/items/artifact/crown/artifact-crowny.webp',
      '/images/items/artifact/ring/artifact-ringo.webp',
      '/images/items/artifact/scepter/artifact-staffy.webp'
    ],
    itemType: 'artifact',
    rarity: 'epic',
    image: '/images/kingdom-tiles/Mansion.webp',
    materialCost: [{ itemId: 'material-planks', quantity: 15 }, { itemId: 'material-stone-block', quantity: 8 }],
    tokenCost: 3,
    cost: 1500
  },
  {
    id: 'fountain',
    name: TEXT_CONTENT.kingdomTiles.fountain.name,
    timerMinutes: 180,
    normalGoldRange: [8, 25],
    luckyGoldAmount: 80,
    luckyChance: 0.15,
    clickMessage: TEXT_CONTENT.kingdomTiles.fountain.clickMessage,
    possibleItems: [
      '/images/items/potion/potion-health.webp',
      '/images/items/potion/potion-gold.webp',
      '/images/items/potion/potion-exp.webp'
    ],
    itemType: 'potion',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/Fountain.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 5 }],
    tokenCost: 1,
    cost: 100
  },
  {
    id: 'mayor',
    name: TEXT_CONTENT.kingdomTiles.mayor.name,
    timerMinutes: 360,
    normalGoldRange: [15, 40],
    luckyGoldAmount: 150,
    luckyChance: 0.08,
    clickMessage: TEXT_CONTENT.kingdomTiles.mayor.clickMessage,
    possibleItems: [
      '/images/items/artifact/crown/artifact-crowny.webp',
      '/images/items/artifact/ring/artifact-ringo.webp',
      '/images/items/artifact/scepter/artifact-staffy.webp'
    ],
    itemType: 'artifact',
    rarity: 'rare',
    image: '/images/kingdom-tiles/Mayor.webp',
    materialCost: [{ itemId: 'material-planks', quantity: 12 }, { itemId: 'material-stone-block', quantity: 5 }],
    tokenCost: 3,
    gemCost: 25,
    cost: 800
  },
  {
    id: 'inn',
    name: TEXT_CONTENT.kingdomTiles.inn.name,
    timerMinutes: 120,
    normalGoldRange: [15, 40],
    luckyGoldAmount: 150,
    luckyChance: 0.1,
    clickMessage: TEXT_CONTENT.kingdomTiles.inn.clickMessage,
    possibleItems: [
      '/images/items/artifact/crown/artifact-crowny.webp',
      '/images/items/artifact/ring/artifact-ringo.webp',
      '/images/items/artifact/scepter/artifact-staffy.webp'
    ],
    itemType: 'artifact',
    rarity: 'common',
    image: '/images/kingdom-tiles/Inn.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 40 }],
    tokenCost: 1,
    cost: 220
  },

  // Entertainment & Social Tiles
  {
    id: 'jousting',
    name: TEXT_CONTENT.kingdomTiles.jousting.name,
    timerMinutes: 480,
    normalGoldRange: [15, 35],
    luckyGoldAmount: 150,
    luckyChance: 0.10,
    clickMessage: TEXT_CONTENT.kingdomTiles.jousting.clickMessage,
    possibleItems: [
      '/images/items/sword/sword-twig.webp',
      '/images/items/sword/sword-sunblade.webp',
      '/images/items/sword/sword-irony.webp',
      '/images/items/armor/armor-normalo.webp',
      '/images/items/armor/armor-darko.webp',
      '/images/items/armor/armor-blanko.webp'
    ],
    itemType: 'weapon',
    rarity: 'rare',
    image: '/images/kingdom-tiles/Jousting.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 12 }],
    tokenCost: 2,
    cost: 400
  },
  {
    id: 'archery',
    name: TEXT_CONTENT.kingdomTiles.archery.name,
    timerMinutes: 180,
    normalGoldRange: [8, 25],
    luckyGoldAmount: 80,
    luckyChance: 0.15,
    clickMessage: TEXT_CONTENT.kingdomTiles.archery.clickMessage,
    possibleItems: [
      '/images/items/sword/sword-twig.webp',
      '/images/items/sword/sword-sunblade.webp',
      '/images/items/sword/sword-irony.webp'
    ],
    itemType: 'weapon',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/Archery.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 40 }],
    tokenCost: 2,
    cost: 150
  },
  {
    id: 'watchtower',
    name: TEXT_CONTENT.kingdomTiles.watchtower.name,
    timerMinutes: 360,
    normalGoldRange: [10, 30],
    luckyGoldAmount: 120,
    luckyChance: 0.12,
    clickMessage: TEXT_CONTENT.kingdomTiles.watchtower.clickMessage,
    possibleItems: [
      '/images/items/artifact/crown/artifact-crowny.webp',
      '/images/items/artifact/ring/artifact-ringo.webp',
      '/images/items/artifact/scepter/artifact-staffy.webp'
    ],
    itemType: 'artifact',
    rarity: 'rare',
    image: '/images/kingdom-tiles/Watchtower.webp',
    materialCost: [{ itemId: 'material-planks', quantity: 6 }],
    tokenCost: 2,
    cost: 300
  },
  {
    id: 'pond',
    name: TEXT_CONTENT.kingdomTiles.pond.name,
    timerMinutes: 60,
    normalGoldRange: [3, 15],
    luckyGoldAmount: 50,
    luckyChance: 0.20,
    clickMessage: TEXT_CONTENT.kingdomTiles.pond.clickMessage,
    possibleItems: [
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-blue.webp',
      '/images/items/food/fish-silver.webp'
    ],
    itemType: 'food',
    rarity: 'common',
    image: '/images/kingdom-tiles/Pond.webp',
    materialCost: [],
    tokenCost: 1,
    cost: 100
  },
  {
    id: 'windmill',
    name: TEXT_CONTENT.kingdomTiles.windmill.name,
    timerMinutes: 240,
    normalGoldRange: [8, 25],
    luckyGoldAmount: 80,
    luckyChance: 0.14,
    clickMessage: TEXT_CONTENT.kingdomTiles.windmill.clickMessage,
    possibleItems: [
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-blue.webp',
      '/images/items/food/fish-silver.webp'
    ],
    itemType: 'food',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/Windmill.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 6 }],
    tokenCost: 1,
    cost: 180
  },
  // --- Seasonal & Utility Tiles (new) ---
  {
    id: 'winter-fountain',
    name: TEXT_CONTENT.kingdomTiles['winter-fountain'].name,
    timerMinutes: 180,
    normalGoldRange: [10, 30],
    luckyGoldAmount: 120,
    luckyChance: 0.18,
    clickMessage: TEXT_CONTENT.kingdomTiles['winter-fountain'].clickMessage,
    possibleItems: [
      '/images/items/potion/potion-health.webp',
      '/images/items/potion/potion-gold.webp',
      '/images/items/potion/potion-exp.webp'
    ],
    itemType: 'potion',
    rarity: 'rare',
    image: '/images/kingdom-tiles/WinterFountain.webp',
    cost: 500
  },
  {
    id: 'snowy-inn',
    name: TEXT_CONTENT.kingdomTiles['snowy-inn'].name,
    timerMinutes: 120,
    normalGoldRange: [6, 22],
    luckyGoldAmount: 70,
    luckyChance: 0.18,
    clickMessage: TEXT_CONTENT.kingdomTiles['snowy-inn'].clickMessage,
    possibleItems: [
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-blue.webp',
      '/images/items/food/fish-silver.webp'
    ],
    itemType: 'food',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/SnowyInn.webp',
    cost: 400
  },
  {
    id: 'ice-sculpture',
    name: TEXT_CONTENT.kingdomTiles['ice-sculpture'].name,
    timerMinutes: 90,
    normalGoldRange: [5, 15],
    luckyGoldAmount: 60,
    luckyChance: 0.16,
    clickMessage: TEXT_CONTENT.kingdomTiles['ice-sculpture'].clickMessage,
    possibleItems: [
      '/images/items/potion/potion-health.webp',
      '/images/items/potion/potion-gold.webp',
      '/images/items/potion/potion-exp.webp'
    ],
    itemType: 'potion',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/IceSculpture.webp',
    cost: 300
  },
  {
    id: 'spring-park',
    name: TEXT_CONTENT.kingdomTiles['spring-park'].name,
    timerMinutes: 120,
    normalGoldRange: [8, 20],
    luckyGoldAmount: 80,
    luckyChance: 0.18,
    clickMessage: TEXT_CONTENT.kingdomTiles['spring-park'].clickMessage,
    possibleItems: [
      '/images/items/potion/potion-health.webp',
      '/images/items/food/fish-blue.webp'
    ],
    itemType: 'potion',
    rarity: 'rare',
    image: '/images/kingdom-tiles/SpringPark.webp',
    cost: 450
  },
  {
    id: 'solstice-altar',
    name: TEXT_CONTENT.kingdomTiles['solstice-altar'].name,
    timerMinutes: 150,
    normalGoldRange: [12, 35],
    luckyGoldAmount: 140,
    luckyChance: 0.20,
    clickMessage: TEXT_CONTENT.kingdomTiles['solstice-altar'].clickMessage,
    possibleItems: [
      '/images/items/potion/potion-gold.webp',
      '/images/items/potion/potion-exp.webp'
    ],
    itemType: 'potion',
    rarity: 'epic',
    image: '/images/kingdom-tiles/SolsticeAltar.webp',
    cost: 600
  },
  {
    id: 'royal-forge',
    name: TEXT_CONTENT.kingdomTiles['royal-forge'].name,
    timerMinutes: 180,
    normalGoldRange: [15, 40],
    luckyGoldAmount: 160,
    luckyChance: 0.22,
    clickMessage: TEXT_CONTENT.kingdomTiles['royal-forge'].clickMessage,
    possibleItems: [
      '/images/items/materials/material-steel.webp',
      '/images/items/potion/potion-health.webp'
    ],
    itemType: 'material',
    rarity: 'epic',
    image: '/images/kingdom-tiles/RoyalForge.webp',
    cost: 650
  },
  {
    id: 'fireworks-stand',
    name: TEXT_CONTENT.kingdomTiles['fireworks-stand'].name,
    timerMinutes: 60,
    normalGoldRange: [8, 20],
    luckyGoldAmount: 100,
    luckyChance: 0.20,
    clickMessage: TEXT_CONTENT.kingdomTiles['fireworks-stand'].clickMessage,
    possibleItems: [
      '/images/items/scroll/scroll-scrolly.webp',
      '/images/items/scroll/scroll-perkamento.webp',
      '/images/items/scroll/scroll-memento.webp'
    ],
    itemType: 'scroll',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/FireworksStand.webp',
    cost: 350
  },
  {
    id: 'pumpkin-patch',
    name: TEXT_CONTENT.kingdomTiles['pumpkin-patch'].name,
    timerMinutes: 120,
    normalGoldRange: [6, 18],
    luckyGoldAmount: 65,
    luckyChance: 0.15,
    clickMessage: TEXT_CONTENT.kingdomTiles['pumpkin-patch'].clickMessage,
    possibleItems: [
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-blue.webp'
    ],
    itemType: 'food',
    rarity: 'common',
    image: '/images/kingdom-tiles/PumpkinPatch.webp',
    cost: 200
  },
  {
    id: 'harvest-barn',
    name: TEXT_CONTENT.kingdomTiles['harvest-barn'].name,
    timerMinutes: 240,
    normalGoldRange: [10, 25],
    luckyGoldAmount: 90,
    luckyChance: 0.14,
    clickMessage: TEXT_CONTENT.kingdomTiles['harvest-barn'].clickMessage,
    possibleItems: [
      '/images/items/materials/material-logs.webp',
      '/images/items/materials/material-planks.webp'
    ],
    itemType: 'material',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/HarvestBarn.webp',
    cost: 400
  },
  {
    id: 'bakery',
    name: TEXT_CONTENT.kingdomTiles.bakery.name,
    timerMinutes: 90,
    normalGoldRange: [8, 20],
    luckyGoldAmount: 70,
    luckyChance: 0.16,
    clickMessage: TEXT_CONTENT.kingdomTiles.bakery.clickMessage,
    possibleItems: [
      '/images/items/food/fish-silver.webp',
      '/images/items/food/fish-red.webp'
    ],
    itemType: 'food',
    rarity: 'common',
    image: '/images/kingdom-tiles/Bakery.webp',
    cost: 250
  },
  {
    id: 'brewery',
    name: TEXT_CONTENT.kingdomTiles.brewery.name,
    timerMinutes: 150,
    normalGoldRange: [10, 22],
    luckyGoldAmount: 85,
    luckyChance: 0.15,
    clickMessage: TEXT_CONTENT.kingdomTiles.brewery.clickMessage,
    possibleItems: [
      '/images/items/potion/potion-gold.webp',
      '/images/items/potion/potion-exp.webp'
    ],
    itemType: 'potion',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/Brewery.webp',
    cost: 300
  },
  {
    id: 'market-stalls',
    name: TEXT_CONTENT.kingdomTiles['market-stalls'].name,
    timerMinutes: 0,
    normalGoldRange: [5, 15],
    luckyGoldAmount: 60,
    luckyChance: 0.20,
    clickMessage: TEXT_CONTENT.kingdomTiles['market-stalls'].clickMessage,
    possibleItems: [
      '/images/items/materials/material-logs.webp',
      '/images/items/materials/material-planks.webp'
    ],
    itemType: 'material',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/MarketStalls.webp',
    cost: 400
  },
  {
    id: 'library',
    name: TEXT_CONTENT.kingdomTiles.library.name,
    timerMinutes: 0, // Converted to Navigation Hub (Chronicle)
    normalGoldRange: [12, 30],
    luckyGoldAmount: 110,
    luckyChance: 0.12,
    clickMessage: TEXT_CONTENT.kingdomTiles.library.clickMessage,
    possibleItems: [
      '/images/items/scroll/scroll-scrolly.webp',
      '/images/items/scroll/scroll-perkamento.webp',
      '/images/items/scroll/scroll-memento.webp'
    ],
    itemType: 'scroll',
    rarity: 'rare',
    image: '/images/kingdom-tiles/Library.webp',
    materialCost: [{ itemId: 'material-planks', quantity: 12 }],
    tokenCost: 2,
    cost: 240
  },
  {
    id: 'training-grounds',
    name: TEXT_CONTENT.kingdomTiles['training-grounds'].name,
    timerMinutes: 0, // Converted to Navigation Hub (Character)
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: TEXT_CONTENT.kingdomTiles['training-grounds'].clickMessage,
    possibleItems: [
      '/images/items/sword/sword-twig.webp',
      '/images/items/sword/sword-sunblade.webp',
      '/images/items/sword/sword-irony.webp'
    ],
    itemType: 'weapon',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/TrainingGrounds.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 10 }],
    tokenCost: 2,
    cost: 200
  },
  {
    id: 'stable',
    name: TEXT_CONTENT.kingdomTiles.stable.name,
    timerMinutes: 120,
    normalGoldRange: [6, 18],
    luckyGoldAmount: 70,
    luckyChance: 0.16,
    clickMessage: TEXT_CONTENT.kingdomTiles.stable.clickMessage,
    possibleItems: [
      '/images/items/materials/material-logs.webp'
    ],
    itemType: 'material',
    rarity: 'common',
    image: '/images/kingdom-tiles/Stable.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 8 }],
    tokenCost: 1,
    cost: 120
  },
  {
    id: 'house',
    name: TEXT_CONTENT.kingdomTiles.house.name,
    timerMinutes: 30,
    normalGoldRange: [8, 20],
    luckyGoldAmount: 80,
    luckyChance: 0.15,
    clickMessage: TEXT_CONTENT.kingdomTiles.house.clickMessage,
    possibleItems: [
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-blue.webp',
      '/images/items/materials/material-logs.webp'
    ],
    itemType: 'food',
    rarity: 'common',
    image: '/images/kingdom-tiles/House.webp',
    materialCost: [{ itemId: 'material-logs', quantity: 4 }],
    tokenCost: 1,
    cost: 100
  },
  // --- New Realm Tiles (High Level) ---
  // (Removed Realm tiles: farmland, jungle, graveyard, oasis, ruins, coral_reef)
  {
    id: 'crystal_cavern',
    name: TEXT_CONTENT.kingdomTiles.crystal_cavern.name,
    timerMinutes: 60,
    normalGoldRange: [50, 150],
    luckyGoldAmount: 300,
    luckyChance: 0.1,
    clickMessage: TEXT_CONTENT.kingdomTiles.crystal_cavern.clickMessage,
    possibleItems: [
      '/images/items/scroll/scroll-perkamento.webp',
      '/images/items/materials/material-crystal.webp'
    ],
    itemType: 'material',
    rarity: 'legendary',
    image: '/images/tiles/crystal_cavern-tile.webp',
    levelRequired: 15,
    cost: 800
  },
  {
    id: 'floating_island',
    name: 'Floating island',
    timerMinutes: 120,
    normalGoldRange: [40, 80],
    luckyGoldAmount: 500,
    luckyChance: 0.2,
    clickMessage: 'A celestial floating island unlocked through Level 100 Prestige ascension!',
    possibleItems: [
      '/images/items/materials/material-crystal.webp',
      '/images/items/materials/material-water.webp'
    ],
    itemType: 'material',
    rarity: 'legendary',
    image: '/images/tiles/floating_island-tile.webp',
    levelRequired: 100,
    cost: 5000
  },
  // Hub Tiles (Navigation)
  {
    id: 'quest-board',
    name: 'Quest Board',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Check available quests!',
    possibleItems: [],
    itemType: 'none',
    rarity: 'common',
    image: '/images/kingdom-tiles/QuestBoard.webp',
    cost: 50
  },
  {
    id: 'daily-hub',
    name: TEXT_CONTENT.kingdomTiles['daily-hub'].name,
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: TEXT_CONTENT.kingdomTiles['daily-hub'].clickMessage,
    possibleItems: [],
    itemType: 'none',
    rarity: 'rare',
    image: '/images/kingdom-tiles/Dailyhub.webp',
    cost: 350
  },
  {
    id: 'monument',
    name: 'Hall of fame',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'View achievements and glory.',
    possibleItems: [
      '/images/items/materials/material-gold.webp',
      '/images/items/materials/material-crystal.webp',
      '/images/items/artifact/ring/artifact-ringo.webp'
    ],
    itemType: 'artifact',
    rarity: 'rare',
    image: '/images/kingdom-tiles/Monument.webp',
    cost: 500
  },
  {
    id: 'tavern',
    name: 'Tavern',
    timerMinutes: 60,
    normalGoldRange: [8, 18],
    luckyGoldAmount: 70,
    luckyChance: 0.14,
    clickMessage: 'Socialize with other players.',
    possibleItems: [
      '/images/items/materials/material-water.webp',
      '/images/items/food/fish-red.webp',
      '/images/items/food/fish-silver.webp'
    ],
    itemType: 'food',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/Inn.webp',
    cost: 200
  },
  {
    id: 'market',
    name: 'Market',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Trade items and resources.',
    possibleItems: [
      '/images/items/materials/material-gold.webp',
      '/images/items/materials/material-silver.webp',
      '/images/items/materials/material-crystal.webp'
    ],
    itemType: 'material',
    rarity: 'common',
    image: '/images/kingdom-tiles/MarketStalls.webp',
    cost: 400
  },
  {
    id: 'gold-mine',
    name: 'Gold Mine',
    timerMinutes: 360,
    normalGoldRange: [350, 900],
    luckyGoldAmount: 3500,
    luckyChance: 0.25,
    clickMessage: 'Deep mountain gold shaft! Harvest sparkling raw gold nuggets and gems.',
    possibleItems: [
      '/images/items/materials/material-crystal.webp',
      '/images/items/materials/material-stone.webp'
    ],
    itemType: 'material',
    rarity: 'epic',
    image: '/images/kingdom-tiles/GoldMine.webp',
    cost: 1500,
    levelRequired: 3
  },
  {
    id: 'iron-mine',
    name: 'Iron Mine',
    timerMinutes: 240,
    normalGoldRange: [200, 550],
    luckyGoldAmount: 2200,
    luckyChance: 0.20,
    clickMessage: 'Industrial quarry shaft! Harvest iron ingots and steel ore.',
    possibleItems: [
      '/images/items/materials/material-steel.webp',
      '/images/items/materials/material-stone.webp'
    ],
    itemType: 'material',
    rarity: 'rare',
    image: '/images/kingdom-tiles/IronMine.webp',
    cost: 800,
    levelRequired: 2
  },
  {
    id: 'hangman_station',
    name: 'Hangman Station',
    timerMinutes: 180,
    normalGoldRange: [150, 400],
    luckyGoldAmount: 1800,
    luckyChance: 0.18,
    clickMessage: 'Royal justice tribunal! Collect bounty tariffs and enforce realm discipline.',
    possibleItems: [
      '/images/items/materials/material-logs.webp'
    ],
    itemType: 'material',
    rarity: 'rare',
    image: '/images/kingdom-tiles/HangmanStation.webp',
    cost: 600,
    levelRequired: 2
  },
  {
    id: 'monastery',
    name: 'Silent Monastery',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'A serene gothic monastery offering daily vows of focus and reflection (+15% Wellness & Knowledge XP).',
    possibleItems: [
      '/images/items/scroll/scroll-scrolly.webp',
      '/images/items/potion/potion-exp.webp'
    ],
    itemType: 'scroll',
    rarity: 'epic',
    image: '/images/kingdom-tiles/Monastery.webp',
    cost: 1200,
    levelRequired: 3
  },
  {
    id: 'dungeon',
    name: 'Dungeon',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Delve into the depths!',
    possibleItems: [
      '/images/items/potion/potion-health.webp',
      '/images/items/potion/potion-mana.webp',
      '/images/items/materials/material-crystal.webp',
      '/images/items/materials/material-steel.webp'
    ],
    itemType: 'potion',
    rarity: 'epic',
    image: '/images/tiles/dungeon-tile.webp',
    cost: 1000
  },
  {
    id: 'fortune_teller',
    name: 'Fortune Teller',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Draw a card to reveal your fortune.',
    possibleItems: [],
    itemType: 'none',
    rarity: 'rare',
    image: '/images/kingdom-tiles/fortune_teller.webp',
    cost: 200,
    gemCost: 10
  },
  {
    id: 'mystic-obelisk',
    name: 'Mystic Obelisk',
    timerMinutes: 240, // 4 hours
    normalGoldRange: [50, 150],
    luckyGoldAmount: 300,
    luckyChance: 0.2,
    clickMessage: 'The obelisk hums with cosmic energy, granting you Astral Fortune (+15% unowned scratch card chance for 2 hours)!',
    possibleItems: [],
    itemType: 'none',
    rarity: 'rare',
    image: '/images/tiles/mystic-obelisk-tile.webp',
    cost: 1500
  },
  {
    id: 'golden-pantheon',
    name: 'Golden Pantheon',
    timerMinutes: 1440, // 24 hours
    normalGoldRange: [1000, 3000],
    luckyGoldAmount: 10000,
    luckyChance: 0.1,
    clickMessage: 'You pay homage at the Golden Pantheon, receiving a massive daily gold dividend!',
    possibleItems: [],
    itemType: 'none',
    rarity: 'legendary',
    image: '/images/tiles/golden-pantheon-tile.webp',
    cost: 100000
  },
  {
    id: 'plank-labyrinth',
    name: 'Plank Labyrinth',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Solve the Plank Labyrinth to find the exit and claim the treasures.',
    possibleItems: [],
    itemType: 'none',
    rarity: 'epic',
    image: '/images/tiles/plank-labyrinth-tile.webp',
    cost: 10000
  },
  {
    id: 'prison',
    name: 'Iron Citadel Prison',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Dungeon inmate trials & daily outlaw dilemmas.',
    possibleItems: [],
    itemType: 'none',
    rarity: 'rare',
    image: '/images/tiles/prison-tile.webp',
    cost: 500,
    gemCost: 15
  },
  {
    id: 'apotheca',
    name: 'Grand Apotheca',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Botanical glasshouse & daily decoction sanctuary.',
    possibleItems: [],
    itemType: 'none',
    rarity: 'rare',
    image: '/images/tiles/apotheca-tile.webp',
    cost: 500,
    gemCost: 15
  },
  {
    id: 'siege_workshop',
    name: 'Siege Engine Workshop',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Alliance Siege Workshop: Track co-op habit milestones to unlock Catapults, Scorpions, and Trebuchets!',
    possibleItems: ['/images/items/materials/material-steel.webp'],
    itemType: 'material',
    rarity: 'epic',
    image: '/images/kingdom-tiles/siege_workshop.webp',
    cost: 500,
    levelRequired: 3
  },
  {
    id: 'siege_catapult',
    name: 'Catapult',
    timerMinutes: 1440,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 200,
    luckyChance: 0.1,
    clickMessage: 'Catapult: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-logs.webp'],
    itemType: 'material',
    rarity: 'rare',
    image: '/images/kingdom-tiles/siege_catapult.webp',
    cost: 500,
    levelRequired: 1
  },
  {
    id: 'siege_scorpion',
    name: 'Scorpion',
    timerMinutes: 1440,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 200,
    luckyChance: 0.1,
    clickMessage: 'Scorpion: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-steel.webp'],
    itemType: 'material',
    rarity: 'rare',
    image: '/images/kingdom-tiles/siege_scorpion.webp',
    cost: 500,
    levelRequired: 1
  },
  {
    id: 'siege_battering_ram',
    name: 'Battering ram',
    timerMinutes: 1440,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 200,
    luckyChance: 0.1,
    clickMessage: 'Battering ram: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-logs.webp'],
    itemType: 'material',
    rarity: 'rare',
    image: '/images/kingdom-tiles/siege_battering_ram.webp',
    cost: 500,
    levelRequired: 1
  },
  {
    id: 'siege_trebuchet',
    name: 'Trebuchet',
    timerMinutes: 1440,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 200,
    luckyChance: 0.1,
    clickMessage: 'Trebuchet: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-stone.webp'],
    itemType: 'material',
    rarity: 'rare',
    image: '/images/kingdom-tiles/siege_trebuchet.webp',
    cost: 500,
    levelRequired: 1
  },
  {
    id: 'siege_tower',
    name: 'Siegetower',
    timerMinutes: 1440,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 200,
    luckyChance: 0.1,
    clickMessage: 'Siegetower: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-logs.webp'],
    itemType: 'material',
    rarity: 'rare',
    image: '/images/kingdom-tiles/siege_tower.webp',
    cost: 500,
    levelRequired: 1
  },
  {
    id: 'siege_flame_ballista',
    name: 'Balista',
    timerMinutes: 1440,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 200,
    luckyChance: 0.1,
    clickMessage: 'Balista: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-steel.webp'],
    itemType: 'material',
    rarity: 'rare',
    image: '/images/kingdom-tiles/siege_flame_ballista.webp',
    cost: 500,
    levelRequired: 1
  },
  {
    id: 'siege_spring_cannon',
    name: 'Canon',
    timerMinutes: 1440,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 200,
    luckyChance: 0.1,
    clickMessage: 'Canon: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-steel.webp'],
    itemType: 'material',
    rarity: 'rare',
    image: '/images/kingdom-tiles/siege_spring_cannon.webp',
    cost: 500,
    levelRequired: 1
  },
  {
    id: 'siege_ether_mortar',
    name: 'Flaming catapult',
    timerMinutes: 1440,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 250,
    luckyChance: 0.15,
    clickMessage: 'Flaming catapult: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-crystal.webp'],
    itemType: 'material',
    rarity: 'epic',
    image: '/images/kingdom-tiles/siege_ether_mortar.webp',
    cost: 750,
    levelRequired: 1
  },
  {
    id: 'siege_dragon_mortar',
    name: 'Flaming scorpion',
    timerMinutes: 1440,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 250,
    luckyChance: 0.15,
    clickMessage: 'Flaming scorpion: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-fire.webp'],
    itemType: 'material',
    rarity: 'epic',
    image: '/images/kingdom-tiles/siege_dragon_mortar.webp',
    cost: 750,
    levelRequired: 1
  },
  {
    id: 'siege_astral_projector',
    name: 'Flaming trebuchet',
    timerMinutes: 1440,
    normalGoldRange: [50, 100],
    luckyGoldAmount: 300,
    luckyChance: 0.2,
    clickMessage: 'Flaming trebuchet: Deals bonus damage in Titan Raids!',
    possibleItems: ['/images/items/materials/material-crystal.webp'],
    itemType: 'material',
    rarity: 'legendary',
    image: '/images/kingdom-tiles/siege_astral_projector.webp',
    cost: 1000,
    levelRequired: 1
  },
  {
    id: 'waterway_canal',
    name: 'Waterway canal',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'A serene waterway canal with clear running waters and an arched stone bridge.',
    possibleItems: [],
    itemType: 'material',
    rarity: 'common',
    image: '/images/kingdom-tiles/WaterwayCanal.webp',
    cost: 750,
    levelRequired: 1
  },
  {
    id: 'astral_citadel_monument',
    name: 'Astral citadel monument',
    timerMinutes: 120,
    normalGoldRange: [50, 150],
    luckyGoldAmount: 500,
    luckyChance: 0.20,
    clickMessage: 'Colossal monument crowned with a glowing floating purple crystal orb.',
    possibleItems: ['/images/items/materials/material-crystal.webp'],
    itemType: 'artifact',
    rarity: 'legendary',
    image: '/images/kingdom-tiles/AstralCitadelMonument.webp',
    cost: 1500,
    levelRequired: 1
  },
  {
    id: 'serene_lake',
    name: 'Serene Lake',
    timerMinutes: 0,
    normalGoldRange: [10, 25],
    luckyGoldAmount: 75,
    luckyChance: 0.15,
    clickMessage: 'A calm, shimmering aquamarine lake tile.',
    possibleItems: ['/images/items/materials/material-water.webp'],
    itemType: 'material',
    rarity: 'common',
    image: '/images/kingdom-tiles/SereneLake.webp',
    cost: 25,
    levelRequired: 1
  },
  {
    id: 'mystic_bazaar',
    name: 'Mystic Bazaar',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Enchanted trading post to open mystic card packs.',
    possibleItems: [],
    itemType: 'none',
    rarity: 'epic',
    image: '/images/kingdom-tiles/Mystic_bazaar.webp',
    cost: 850,
    levelRequired: 1
  },
  {
    id: 'airship_harbor',
    name: 'Airship Harbor',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: "Voulty crackles at the helm: 'Ready to sail above the clouds? Power up our voyages with daily habit sparks!'",
    possibleItems: [],
    itemType: 'none',
    rarity: 'epic',
    image: '/images/kingdom-tiles/Airship_harbor.webp',
    cost: 1200,
    levelRequired: 1
  },
  {
    id: 'housecup',
    name: 'Hourglass Spire',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Inspect real-time 7 Virtue Hourglasses and House Cup scores.',
    possibleItems: [],
    itemType: 'none',
    rarity: 'epic',
    image: '/images/kingdom-tiles/Housecup.webp',
    cost: 1000,
    levelRequired: 1
  },
  {
    id: 'observatory',
    name: 'Cartography Observatory',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Fast travel across realm provinces and reclaim ancient citadel ruins.',
    possibleItems: [],
    itemType: 'none',
    rarity: 'epic',
    image: '/images/kingdom-tiles/Observatory.webp',
    cost: 1100,
    levelRequired: 1
  },
  {
    id: 'hall_of_champions',
    name: 'Hall of Champions',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Honors past season champions, legacy titles, and Paragon borders.',
    possibleItems: [],
    itemType: 'none',
    rarity: 'legendary',
    image: '/images/kingdom-tiles/Hall_of_champions.webp',
    cost: 1500,
    levelRequired: 1
  },
  {
    id: 'titan_watchtower',
    name: 'Titan Watchtower',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Co-op raid headquarters to battle the Titan Wyrm.',
    possibleItems: [],
    itemType: 'none',
    rarity: 'epic',
    image: '/images/kingdom-tiles/Titan_watchtower.webp',
    cost: 1300,
    levelRequired: 1
  },
  {
    id: 'dragon_den',
    name: 'Mythic Dragon Den',
    timerMinutes: 360,
    normalGoldRange: [500, 1500],
    luckyGoldAmount: 5000,
    luckyChance: 0.25,
    clickMessage: 'Level 100 Prestige Monument! Yields massive gem hoards and rare botanical materials.',
    possibleItems: ['material-crystal', 'material-steel', 'material-stone-block'],
    itemType: 'material',
    rarity: 'legendary',
    image: '/images/kingdom-tiles/DragonDen.jpg',
    cost: 10000,
    levelRequired: 100
  },
  {
    id: 'kraken_cove',
    name: 'Kraken Sea Cove',
    timerMinutes: 360,
    normalGoldRange: [750, 2000],
    luckyGoldAmount: 6000,
    luckyChance: 0.30,
    clickMessage: 'Level 100 Prestige Aquatic Monument! Yields rare sunken ship material cargo and gems.',
    possibleItems: ['material-water', 'material-crystal', 'material-planks'],
    itemType: 'material',
    rarity: 'legendary',
    image: '/images/kingdom-tiles/KrakenCove.jpg',
    cost: 12000,
    levelRequired: 100
  },
  // Dungeon Keep Boss Blueprint Tiles
  {
    id: 'serene_lake',
    name: 'Serene Lake',
    timerMinutes: 180,
    normalGoldRange: [150, 450],
    luckyGoldAmount: 1800,
    luckyChance: 0.20,
    clickMessage: 'Floor 5 Dungeon Boss Blueprint! Grants tranquil water energy (+10 DEF).',
    possibleItems: ['material-water', 'material-crystal', 'fish-silver'],
    itemType: 'fish',
    rarity: 'epic',
    image: '/images/kingdom-tiles/SereneLake.webp',
    cost: 3500,
    levelRequired: 5,
    isBossBlueprint: true
  },
  {
    id: 'zen_garden',
    name: 'Zen Stone Garden',
    timerMinutes: 0,
    normalGoldRange: [0, 0],
    luckyGoldAmount: 0,
    luckyChance: 0,
    clickMessage: 'Floor 5 Dungeon Boss Blueprint! Meditative rock garden (+15 Spell Power).',
    possibleItems: ['material-stone', 'material-crystal', 'material-deeproot'],
    itemType: 'material',
    rarity: 'epic',
    image: '/images/kingdom-tiles/ZenGarden.webp',
    cost: 4000,
    levelRequired: 5,
    isBossBlueprint: true
  },
  {
    id: 'waterway_canal',
    name: 'Waterway Trade Canal',
    timerMinutes: 240,
    normalGoldRange: [300, 800],
    luckyGoldAmount: 3200,
    luckyChance: 0.25,
    clickMessage: 'Floor 10 Dungeon Boss Blueprint! Capital trade waterway canal (+30% Tax Gold).',
    possibleItems: ['material-water', 'material-planks', 'fish-golden', 'material-astral-shard'],
    itemType: 'material',
    rarity: 'legendary',
    image: '/images/kingdom-tiles/WaterwayCanal.webp',
    cost: 7500,
    levelRequired: 10,
    isBossBlueprint: true
  },
  {
    id: 'crystal_cascades',
    name: 'Crystal Cascades',
    timerMinutes: 300,
    normalGoldRange: [450, 1100],
    luckyGoldAmount: 4500,
    luckyChance: 0.28,
    clickMessage: 'Floor 15 Dungeon Boss Blueprint! Luminous gemstone waterfalls (+20 ATK, +20 DEF).',
    possibleItems: ['material-crystal', 'material-abyssal-pearl', 'material-steel'],
    itemType: 'material',
    rarity: 'legendary',
    image: '/images/kingdom-tiles/CrystalCavern.webp',
    cost: 12000,
    levelRequired: 15,
    isBossBlueprint: true
  },
  {
    id: 'astral_citadel',
    name: 'Astral Citadel',
    timerMinutes: 360,
    normalGoldRange: [600, 1600],
    luckyGoldAmount: 6500,
    luckyChance: 0.30,
    clickMessage: 'Floor 20 Dungeon Boss Blueprint! Celestial star tower sanctuary (+35 ATK, +35 DEF).',
    possibleItems: ['material-crystal', 'material-dragon-scale', 'material-astral-shard'],
    itemType: 'material',
    rarity: 'legendary',
    image: '/images/kingdom-tiles/AstralCitadelMonument.webp',
    cost: 18000,
    levelRequired: 20,
    isBossBlueprint: true
  },
  {
    id: 'granary',
    name: 'Granary',
    timerMinutes: 25,
    normalGoldRange: [15, 45],
    luckyGoldAmount: 180,
    luckyChance: 0.18,
    clickMessage: 'Silo storage stores bumper harvests (+20% Farm yields)!',
    possibleItems: ['food-grain-sack', 'food-hardtack'],
    itemType: 'food',
    rarity: 'common',
    image: '/images/kingdom-tiles/granary.webp',
    cost: 450
  },
  {
    id: 'falconer',
    name: "Falconer's mews",
    timerMinutes: 45,
    normalGoldRange: [30, 80],
    luckyGoldAmount: 320,
    luckyChance: 0.20,
    clickMessage: 'Trained hunting eagles scout borderlands and deliver royal messages.',
    possibleItems: ['food-salted-beef', 'material-leather'],
    itemType: 'food',
    rarity: 'uncommon',
    image: '/images/kingdom-tiles/falconer.webp',
    cost: 950
  },
  {
    id: 'scriptorium',
    name: 'Scriptorium',
    timerMinutes: 60,
    normalGoldRange: [60, 150],
    luckyGoldAmount: 600,
    luckyChance: 0.22,
    clickMessage: 'Scholars illuminate rare manuscripts and record kingdom chronicles.',
    possibleItems: ['scroll-memento', 'scroll-observio', 'crystal-sapphire'],
    itemType: 'scroll',
    rarity: 'rare',
    image: '/images/kingdom-tiles/scriptorium.webp',
    cost: 2400
  },
  {
    id: 'jester_stage',
    name: 'Jester stage',
    timerMinutes: 30,
    normalGoldRange: [40, 100],
    luckyGoldAmount: 450,
    luckyChance: 0.25,
    clickMessage: 'Traveling minstrels and jesters perform humorous satires, lifting subject happiness!',
    possibleItems: ['drink-honeyed-mead', 'food-royal-pastry'],
    itemType: 'food',
    rarity: 'rare',
    image: '/images/kingdom-tiles/jester_stage.webp',
    cost: 1800
  }
]

export function getRandomItem(items: string[]): string | null {
  if (items.length === 0) return null
  const randomIndex = Math.floor(Math.random() * items.length)
  return items[randomIndex] || null
}

export function getRandomGold(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function isLucky(chance: number): boolean {
  return Math.random() < chance
}

export function getRarityColor(rarity: string): string {
  switch (rarity) {
    case 'common': return 'bg-zinc-500 text-white'
    case 'uncommon': return 'bg-green-500 text-white'
    case 'rare': return 'bg-blue-500 text-white'
    case 'epic': return 'bg-purple-500 text-white'
    case 'legendary': return 'bg-amber-500 text-white'
    default: return 'bg-zinc-500 text-white'
  }
} 