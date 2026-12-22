import { getLocalDateKey } from '@/lib/realm-wandering-encounters';

export interface ValorethVaultDefinition {
  id: string;
  name: string;
  subtitle: string;
  wardenName: string;
  wardenImage: string;
  accentClass: string;
  fieldNotes: string[];
  scavengerReagent: {
    id: string;
    name: string;
    image: string;
    type: 'material';
    rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
    description: string;
  };
}

export type VaultCrestTier = 'none' | 'bronze' | 'silver' | 'gold';

export interface VaultMasterySummary {
  vault: ValorethVaultDefinition;
  clears: number;
  tier: VaultCrestTier;
  bestGold: number;
  nextTierClears: number | null;
}

export interface ResolvedLootVisual {
  name: string;
  image: string;
  rarity: string;
  quantity: number;
}

export interface ScavengerSweepResult {
  vaultName: string;
  gold: number;
  reagent: ValorethVaultDefinition['scavengerReagent'];
  note: string;
  dateKey: string;
}

export const VALORETH_VAULTS: ValorethVaultDefinition[] = [
  {
    id: 'drakons-chimney',
    name: "Drakon's chimney deep",
    subtitle: 'Beneath the north forge',
    wardenName: 'Drakon',
    wardenImage: '/images/creatures/Drakon.webp',
    accentClass: 'border-amber-600/45 from-amber-950/35 to-zinc-950/90',
    fieldNotes: [
      'Drakon sneezed once in his sleep; two vault goblins promptly resigned.',
      'Still warm from the forge flue overhead. Somebody left a neatly stacked pile of iron tongs.',
      'Buldour checked the ceiling joists afterwards and declared them acceptably un-singed.',
    ],
    scavengerReagent: {
      id: 'material-steel',
      name: 'Steel ingot',
      image: '/images/items/materials/material-steel.webp',
      type: 'material',
      rarity: 'uncommon',
      description: 'Sturdy forge-tempered steel recovered below Drakon’s chimney.',
    },
  },
  {
    id: 'necrions-ledger',
    name: "Necrion's sunken ledger",
    subtitle: 'Old archive sub-cellar',
    wardenName: 'Necrion',
    wardenImage: '/images/creatures/Necrion.webp',
    accentClass: 'border-violet-500/40 from-violet-950/30 to-zinc-950/90',
    fieldNotes: [
      'Found three hundred unfinished habit schedules from the third century, all dated Monday.',
      'Shadow dust cleared cleanly once the corridor lanterns were relit.',
      'Sage Owl asked us to bring back any overdue library slips we spotted along the way.',
    ],
    scavengerReagent: {
      id: 'material-crystal',
      name: 'Arcane crystal',
      image: '/images/items/materials/material-crystal.webp',
      type: 'material',
      rarity: 'rare',
      description: 'A humming crystal shard swept from King Necrion’s old archive vault.',
    },
  },
  {
    id: 'valerions-pipeworks',
    name: "Valerion's pipeworks",
    subtitle: 'Lower aqueduct cistern',
    wardenName: 'Valerion',
    wardenImage: '/images/creatures/Valerion.webp',
    accentClass: 'border-sky-500/40 from-sky-950/30 to-zinc-950/90',
    fieldNotes: [
      'Valerion inspected every brass valve afterward and rated the plumbing "broadly satisfactory."',
      'Cleared a stubborn moss clog and recovered a pouch of dry trade coins.',
      'Flippur offered unsolicited swimming commentary from the upper sluice.',
    ],
    scavengerReagent: {
      id: 'material-abyssal-pearl',
      name: 'Abyssal pearl',
      image: '/images/items/materials/material-abyssal-pearl.webp',
      type: 'material',
      rarity: 'rare',
      description: 'A cool luminescent pearl retrieved from the deep cistern bends.',
    },
  },
  {
    id: 'sunspire-sluice',
    name: 'Sunspire sluiceway',
    subtitle: 'Sealed eastern passage',
    wardenName: 'Buldour',
    wardenImage: '/images/creatures/Buldour.webp',
    accentClass: 'border-emerald-500/40 from-emerald-950/30 to-zinc-950/90',
    fieldNotes: [
      'Queen Valandriel’s old wax seals gave way without much argument.',
      'Recovered a tidy crate of Sunspire caravan supplies tucked behind the masonry.',
      'Rockie insisted on pausing to rescue a fern growing between the flagstones.',
    ],
    scavengerReagent: {
      id: 'material-silver',
      name: 'Silver bar',
      image: '/images/items/materials/material-silver.webp',
      type: 'material',
      rarity: 'rare',
      description: 'Cleanly stamped silver salvaged from a forgotten Sunspire crate.',
    },
  },
  {
    id: 'old-mint-cellar',
    name: 'The old mint cellar',
    subtitle: 'Under the royal courtyard',
    wardenName: 'Turtoisy',
    wardenImage: '/images/creatures/Turtoisy.webp',
    accentClass: 'border-yellow-500/40 from-yellow-950/30 to-zinc-950/90',
    fieldNotes: [
      'Archmage Turtoisy claims the kettle downstairs still makes better tea than the main kitchen.',
      'Swept out the cobwebs and turned up a forgotten tray of freshly struck coins.',
      'Steady footsteps and calm nerves kept every trap firmly asleep.',
    ],
    scavengerReagent: {
      id: 'material-deeproot',
      name: 'Deeproot herb',
      image: '/images/items/materials/material-deeproot.webp',
      type: 'material',
      rarity: 'uncommon',
      description: 'A fragrant botanical root prized in the Grand Apotheca.',
    },
  },
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

/**
 * Maps any historical dungeon run deterministically onto one of Valoreth's 5 authentic vaults.
 */
export function resolveVaultForRun(run: { id?: string; dungeon_id?: string }): ValorethVaultDefinition {
  const key =
    run.dungeon_id && run.dungeon_id !== 'unknown'
      ? run.dungeon_id
      : run.id || 'default-vault';
  const idx = hashString(key) % VALORETH_VAULTS.length;
  return VALORETH_VAULTS[idx]!;
}

/**
 * Picks a deterministic dry Valoreth field note for a given dungeon run.
 */
export function getFieldNoteForRun(run: { id?: string; dungeon_id?: string }, vault: ValorethVaultDefinition): string {
  const seed = `${run.id || ''}:${vault.id}`;
  const idx = hashString(seed) % vault.fieldNotes.length;
  return vault.fieldNotes[idx]!;
}

/**
 * Computes Vault Mastery Crests (Bronze 1+, Silver 3+, Gold 5+) across all recorded runs.
 */
export function computeVaultMasteries(
  runs: Array<{ id?: string; dungeon_id?: string; gold_earned?: number }>
): VaultMasterySummary[] {
  const counts = new Map<string, { clears: number; bestGold: number }>();

  for (const run of runs) {
    const vault = resolveVaultForRun(run);
    const prev = counts.get(vault.id) || { clears: 0, bestGold: 0 };
    counts.set(vault.id, {
      clears: prev.clears + 1,
      bestGold: Math.max(prev.bestGold, Number(run.gold_earned) || 0),
    });
  }

  return VALORETH_VAULTS.map((vault) => {
    const stats = counts.get(vault.id) || { clears: 0, bestGold: 0 };
    let tier: VaultCrestTier = 'none';
    let nextTierClears: number | null = 1;
    if (stats.clears >= 5) {
      tier = 'gold';
      nextTierClears = null;
    } else if (stats.clears >= 3) {
      tier = 'silver';
      nextTierClears = 5;
    } else if (stats.clears >= 1) {
      tier = 'bronze';
      nextTierClears = 3;
    }
    return {
      vault,
      clears: stats.clears,
      tier,
      bestGold: stats.bestGold,
      nextTierClears,
    };
  });
}

/**
 * Resolves a loot drop to a real painted `.webp` thumbnail (zero raw cardboard box emojis).
 */
export function resolveLootVisual(
  lootItem: { itemId?: string; name?: string; quantity?: number; image?: string },
  allItems: Array<{ id?: string; name?: string; image?: string; rarity?: string }>
): ResolvedLootVisual {
  const name = lootItem.name || 'Vault relic';
  const lower = name.toLowerCase();

  const matched =
    (lootItem.itemId && allItems.find((i) => i.id === lootItem.itemId)) ||
    allItems.find((i) => i.name && i.name.toLowerCase() === lower);

  if (matched?.image) {
    return {
      name: matched.name || name,
      image: matched.image,
      rarity: matched.rarity || 'common',
      quantity: lootItem.quantity || 1,
    };
  }

  if (lootItem.image) {
    return {
      name,
      image: lootItem.image,
      rarity: 'common',
      quantity: lootItem.quantity || 1,
    };
  }

  // Painted .webp fallbacks by item flavor (never raw OS emojis)
  let fallbackImage = '/images/items/materials/lockbox-ancient.webp';
  if (lower.includes('crystal') || lower.includes('gem') || lower.includes('mana')) {
    fallbackImage = '/images/items/materials/material-crystal.webp';
  } else if (lower.includes('herb') || lower.includes('root') || lower.includes('potion') || lower.includes('elixir')) {
    fallbackImage = '/images/items/materials/material-deeproot.webp';
  } else if (lower.includes('silver')) {
    fallbackImage = '/images/items/materials/material-silver.webp';
  } else if (lower.includes('steel') || lower.includes('iron') || lower.includes('sword') || lower.includes('blade')) {
    fallbackImage = '/images/items/materials/material-steel.webp';
  } else if (lower.includes('scale') || lower.includes('dragon') || lower.includes('fang')) {
    fallbackImage = '/images/items/materials/material-dragon-scale.webp';
  } else if (lower.includes('pearl') || lower.includes('water')) {
    fallbackImage = '/images/items/materials/material-abyssal-pearl.webp';
  } else if (lower.includes('gold') || lower.includes('coin')) {
    fallbackImage = '/images/items/materials/currency-pouch.webp';
  }

  return {
    name,
    image: fallbackImage,
    rarity: 'common',
    quantity: lootItem.quantity || 1,
  };
}

const SWEEP_STORAGE_KEY = 'thrivehaven_warden_sweep_date';

/**
 * Strict local calendar-date check (never a rolling 24h window).
 */
export function hasClaimedScavengerSweepToday(dateKey: string = getLocalDateKey()): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(SWEEP_STORAGE_KEY) === dateKey;
  } catch {
    return false;
  }
}

export function markScavengerSweepClaimedToday(dateKey: string = getLocalDateKey()): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SWEEP_STORAGE_KEY, dateKey);
  } catch {}
}

/**
 * Computes a deterministic daily Scavenger Sweep haul for a cleared vault.
 */
export function buildScavengerSweepResult(
  vault: ValorethVaultDefinition,
  userId: string,
  dateKey: string = getLocalDateKey()
): ScavengerSweepResult {
  const roll = hashString(`${userId}:${dateKey}:${vault.id}`);
  const gold = 35 + (roll % 31); // 35..65 gold
  const notes = [
    `Your citizen swept ${vault.name} without waking anything large and returned with ${gold} gold and 1 ${vault.scavengerReagent.name.toLowerCase()}.`,
    `Buldour’s scout checked the loose flagstones of ${vault.name}, turning up ${gold} gold and 1 ${vault.scavengerReagent.name.toLowerCase()}.`,
    `A brisk lantern sweep through ${vault.name} yielded ${gold} gold and 1 ${vault.scavengerReagent.name.toLowerCase()} for your stores.`,
  ];
  return {
    vaultName: vault.name,
    gold,
    reagent: vault.scavengerReagent,
    note: notes[roll % notes.length]!,
    dateKey,
  };
}
