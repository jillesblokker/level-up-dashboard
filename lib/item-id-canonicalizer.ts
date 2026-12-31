import { comprehensiveItems } from '@/app/lib/comprehensive-items';

/**
 * Single Source of Truth for normalizing legacy, plural, underscore,
 * or display-name item IDs into their canonical `comprehensiveItems` ID.
 *
 * Shared across:
 * - /api/inventory (GET, POST, DELETE)
 * - /api/forge (POST)
 * - Alchemy Lab, Quick Bag, Royal Vault, Castle Kitchen, Apotheca
 */
export const LEGACY_ITEM_ID_ALIASES: Record<string, string> = {
  // Materials
  water: 'material-water',
  'fresh-water': 'material-water',
  'well-water': 'material-water',
  logs: 'material-logs',
  wood: 'material-logs',
  'wooden-logs': 'material-logs',
  planks: 'material-planks',
  'wooden-planks': 'material-planks',
  cobblestone: 'material-cobblestone',
  'material-stone': 'material-cobblestone',
  stone: 'material-stone-block',
  'stone-block': 'material-stone-block',
  crystal: 'material-crystal',
  crystals: 'material-crystal',
  'essence-crystal': 'material-crystal',
  iron: 'material-iron',
  'iron-ore': 'material-iron',
  steel: 'material-steel',
  'steel-ingot': 'material-steel',
  'damascus-steel': 'material-damascus-steel',
  gold: 'material-gold',
  'gold-bars': 'material-gold',
  'gold-bar': 'material-gold',
  silver: 'material-silver',
  'silver-bars': 'material-silver',
  'silver-bar': 'material-silver',
  'astral-shard': 'material-astral-shard',
  'dragon-scale': 'material-dragon-scale',

  // Food & mounts & artifacts
  'blue-fish': 'food-blue-fish',
  fish: 'food-blue-fish',
  'honeyed-berries': 'honeyed_berries',
  'draft-horse': 'horse-stelony',
  'ancient-artifact': 'artifact-chalice',

  // Gear & scrolls
  blanko: 'armor-blanko',
  'armor-blanko': 'armor-blanko',
  sunblade: 'sword-sunblade',
  'sword-sunblade': 'sword-sunblade',
  twigsword: 'sword-twig',
  ironsword: 'sword-irony',
  'scroll-of-perkament': 'scroll-perkamento',
  'scroll-of-scrolly': 'scroll-scrolly',
};

const catalogByIdLower = new Map<string, (typeof comprehensiveItems)[number]>();
const catalogByNameLower = new Map<string, (typeof comprehensiveItems)[number]>();

for (const item of comprehensiveItems) {
  catalogByIdLower.set(item.id.toLowerCase(), item);
  catalogByNameLower.set(item.name.toLowerCase(), item);
}

export function resolveCanonicalItem(
  rawId: string | null | undefined,
  rawName?: string | null
): {
  canonicalId: string;
  catalogItem: (typeof comprehensiveItems)[number] | undefined;
} {
  const trimmedId = String(rawId || '').trim();
  const lowerId = trimmedId.toLowerCase();
  const hyphenated = lowerId.replace(/[_\s]+/g, '-');

  // 1. Exact ID match
  const exact = catalogByIdLower.get(lowerId);
  if (exact) {
    return { canonicalId: exact.id, catalogItem: exact };
  }

  // 2. Hyphenated ID match (e.g. armor_blanko -> armor-blanko)
  const byHyphen = catalogByIdLower.get(hyphenated);
  if (byHyphen) {
    return { canonicalId: byHyphen.id, catalogItem: byHyphen };
  }

  // 3. Explicit legacy alias map
  const aliasTarget = LEGACY_ITEM_ID_ALIASES[lowerId] || LEGACY_ITEM_ID_ALIASES[hyphenated];
  if (aliasTarget) {
    const aliased = catalogByIdLower.get(aliasTarget.toLowerCase());
    if (aliased) {
      return { canonicalId: aliased.id, catalogItem: aliased };
    }
    return { canonicalId: aliasTarget, catalogItem: undefined };
  }

  // 4. Match by item name (ignoring "+1" upgrade suffixes)
  if (rawName) {
    const cleanName = String(rawName).toLowerCase().split(' +')[0]?.trim() || '';
    const byName = catalogByNameLower.get(cleanName);
    if (byName) {
      return { canonicalId: byName.id, catalogItem: byName };
    }
    const nameHyphen = cleanName.replace(/[_\s]+/g, '-');
    const nameAlias = LEGACY_ITEM_ID_ALIASES[nameHyphen];
    if (nameAlias) {
      const aliased = catalogByIdLower.get(nameAlias.toLowerCase());
      if (aliased) {
        return { canonicalId: aliased.id, catalogItem: aliased };
      }
    }
  }

  return { canonicalId: trimmedId, catalogItem: undefined };
}
