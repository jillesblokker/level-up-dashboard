/**
 * Shop Items — Centralized data module for all shop interfaces
 * 
 * Sources items from the canonical comprehensive-items.ts database
 * and provides categorized exports for each shop type.
 */

import {
  comprehensiveItems,
  type ComprehensiveItem,
} from '@/app/lib/comprehensive-items'

// Re-export the ComprehensiveItem type for shop use
export type ShopItem = ComprehensiveItem

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

// ==========================================
// RARITY STYLING
// ==========================================

export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#9CA3AF',
  uncommon: '#10B981',
  rare: '#3B82F6',
  epic: '#8B5CF6',
  legendary: '#F59E0B',
}

export const RARITY_BG_CLASSES: Record<Rarity, string> = {
  common: 'bg-gray-900/50 border-gray-700/30',
  uncommon: 'bg-emerald-950/30 border-emerald-800/30',
  rare: 'bg-blue-950/30 border-blue-800/30',
  epic: 'bg-purple-950/30 border-purple-800/30',
  legendary: 'bg-amber-950/30 border-amber-700/30',
}

export const RARITY_TEXT_CLASSES: Record<Rarity, string> = {
  common: 'text-gray-400',
  uncommon: 'text-emerald-400',
  rare: 'text-blue-400',
  epic: 'text-purple-400',
  legendary: 'text-amber-400',
}

export const RARITY_BADGE_CLASSES: Record<Rarity, string> = {
  common: 'bg-gray-900 border-gray-700 text-gray-400',
  uncommon: 'bg-emerald-950 border-emerald-800 text-emerald-400',
  rare: 'bg-blue-950 border-blue-800 text-blue-400',
  epic: 'bg-purple-950 border-purple-800 text-purple-400',
  legendary: 'bg-amber-950 border-amber-700 text-amber-400',
}

// ==========================================
// STAT BADGE STYLING
// ==========================================

export const STAT_BADGE_CLASSES: Record<string, string> = {
  attack: 'bg-red-950 border-red-900 text-red-400',
  defense: 'bg-blue-950 border-blue-900 text-blue-400',
  health: 'bg-green-950 border-green-900 text-green-400',
  mana: 'bg-purple-950 border-purple-900 text-purple-400',
  movement: 'bg-amber-950 border-amber-900 text-amber-400',
  stamina: 'bg-teal-950 border-teal-900 text-teal-400',
  experience: 'bg-yellow-950 border-yellow-900 text-yellow-400',
  gold: 'bg-amber-950 border-amber-800 text-amber-300',
}

export const STAT_LABELS: Record<string, string> = {
  attack: 'ATK',
  defense: 'DEF',
  health: 'HP',
  mana: 'MANA',
  movement: 'MOVE',
  stamina: 'STAM',
  experience: 'EXP',
  gold: 'GOLD',
}

// ==========================================
// CATEGORIZED SHOP ITEMS
// ==========================================

/** Items that must never appear in any merchant shop (e.g., 1/1,000 Sword in the Stone exclusive). */
export const UNBUYABLE_SHOP_ITEM_IDS = new Set<string>(['sword-sunspire'])

const isBuyableShopItem = (i: ShopItem): boolean =>
  i.cost > 0 && !UNBUYABLE_SHOP_ITEM_IDS.has(i.id)

// Blacksmith items (weapons, shields, armor, footwear)
export const BLACKSMITH_WEAPONS: ShopItem[] = comprehensiveItems.filter(
  i => i.type === 'weapon' && isBuyableShopItem(i)
)
export const BLACKSMITH_SHIELDS: ShopItem[] = comprehensiveItems.filter(
  i => i.type === 'shield' && isBuyableShopItem(i)
)
export const BLACKSMITH_ARMOR: ShopItem[] = comprehensiveItems.filter(
  i => i.type === 'armor' && isBuyableShopItem(i)
)
export const FOOTWEAR_ITEMS: ShopItem[] = comprehensiveItems.filter(
  i => i.type === 'footwear' && isBuyableShopItem(i)
)
export const ROBE_ITEMS: ShopItem[] = comprehensiveItems.filter(
  i => i.type === 'robe' && isBuyableShopItem(i)
)
export const BLACKSMITH_ALL: ShopItem[] = [
  ...BLACKSMITH_WEAPONS,
  ...BLACKSMITH_SHIELDS,
  ...BLACKSMITH_ARMOR,
  ...FOOTWEAR_ITEMS,
]

// Stables items
export const STABLE_ITEMS: ShopItem[] = comprehensiveItems.filter(
  i => i.type === 'mount' && isBuyableShopItem(i)
)

// Marketplace consumables, provisions, reagents & artifacts
export const POTION_ITEMS: ShopItem[] = comprehensiveItems.filter(
  i => i.type === 'potion' && isBuyableShopItem(i)
)
export const SCROLL_ITEMS: ShopItem[] = comprehensiveItems.filter(
  i => i.type === 'scroll' && isBuyableShopItem(i)
)
const isEdibleProvision = (i: ShopItem): boolean =>
  i.type === 'food' ||
  i.id.startsWith('fish-') ||
  i.id.startsWith('food-') ||
  i.id.startsWith('drink-') ||
  i.id === 'golden_apple' ||
  i.id === 'honeyed_berries'

export const FOOD_ITEMS: ShopItem[] = comprehensiveItems.filter(
  i => isBuyableShopItem(i) && isEdibleProvision(i)
)
export const SUPPLIES_ITEMS: ShopItem[] = comprehensiveItems.filter(
  i =>
    isBuyableShopItem(i) &&
    i.type === 'consumable' &&
    i.id !== 'material-water' &&
    !isEdibleProvision(i)
)
export const ARTIFACT_ITEMS: ShopItem[] = comprehensiveItems.filter(
  i => i.type === 'artifact' && isBuyableShopItem(i)
)
export const REAGENT_ITEMS: ShopItem[] = comprehensiveItems.filter(
  i =>
    i.type === 'material' &&
    isBuyableShopItem(i) &&
    ![
      'material-stone',
      'material-stone-block',
      'material-iron',
      'material-logs',
      'material-planks',
      'material-steel',
      'material-silver',
      'material-gold',
      'material-crystal',
    ].includes(i.id)
)

// Combined exports
export const MARKETPLACE_CONSUMABLES: ShopItem[] = [
  ...POTION_ITEMS,
  ...SCROLL_ITEMS,
  ...FOOD_ITEMS,
  ...SUPPLIES_ITEMS,
]
export const MARKETPLACE_ARTIFACTS: ShopItem[] = [...ARTIFACT_ITEMS]

// ==========================================
// PER-SETTLEMENT ROTATING STOCK ENGINE
// ==========================================

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function seededUnit(seed: string): number {
  return (hashSeed(seed) % 10000) / 10000
}

const RARITY_STOCK_CHANCE: Record<Rarity, number> = {
  common: 1.0,
  uncommon: 0.72,
  rare: 0.45,
  epic: 0.28,
  legendary: 0.16,
}

/**
 * Returns a deterministic daily rotating subset of `items` for a given settlement.
 * Common staples are always stocked; higher rarities rotate per settlement + day,
 * so owning and visiting multiple settlements increases your odds of finding rare
 * items (like Tactical scrolls, epic gear, or legendary relics).
 */
export function getSettlementStock(
  items: ShopItem[],
  cityName: string,
  categoryKey: string,
  dateKey: string
): ShopItem[] {
  if (items.length <= 3) return items

  const normalizedCity = (cityName || 'valoreth').toLowerCase().trim()
  const stocked = items.filter((item) => {
    const chance = RARITY_STOCK_CHANCE[item.rarity] ?? 0.5
    if (chance >= 1) return true
    const roll = seededUnit(`${normalizedCity}|${categoryKey}|${dateKey}|${item.id}`)
    return roll < chance
  })

  // Guarantee at least 3 items per category so no merchant stall looks barren
  const minCount = Math.min(3, items.length)
  if (stocked.length < minCount) {
    const existingIds = new Set(stocked.map((i) => i.id))
    const remaining = items
      .filter((i) => !existingIds.has(i.id))
      .sort((a, b) => {
        const ra = seededUnit(`${normalizedCity}|fill|${dateKey}|${a.id}`)
        const rb = seededUnit(`${normalizedCity}|fill|${dateKey}|${b.id}`)
        return ra - rb
      })
    for (const candidate of remaining) {
      stocked.push(candidate)
      if (stocked.length >= minCount) break
    }
  }

  return stocked
}
