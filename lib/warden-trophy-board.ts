import { getLocalDateKey } from '@/lib/realm-wandering-encounters';

export interface ValorethVaultDefinition {
  id: string;
  name: string;
  subtitle: string;
  bossName: string;
  bossImage: string;
  accentClass: string;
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

export interface DungeonConquestSummary {
  vault: ValorethVaultDefinition;
  clears: number;
  tier: VaultCrestTier;
  bestGold: number;
  bestXp: number;
  lastClearedAt: string | null;
  runs: Array<{
    id: string;
    dungeon_id?: string;
    completed_at: string;
    gold_earned: number;
    xp_earned: number;
    loot_obtained?: Array<{
      type?: string;
      itemId?: string;
      name?: string;
      quantity?: number;
      image?: string;
    }>;
  }>;
}

export interface ResolvedLootVisual {
  name: string;
  image: string;
  rarity: string;
  quantity: number;
}

export interface ScavengerSweepResult {
  vaultName: string;
  bossName: string;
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
    bossName: 'Cinder wyrm',
    bossImage: '/images/Monsters/Dragoni.webp',
    accentClass: 'border-amber-600/50 from-amber-950/35 to-zinc-950/95',
    scavengerReagent: {
      id: 'material-steel',
      name: 'Steel ingot',
      image: '/images/items/materials/material-steel.webp',
      type: 'material',
      rarity: 'uncommon',
      description: 'Forge-tempered steel claimed from the cinder wyrm’s hoard.',
    },
  },
  {
    id: 'necrions-ledger',
    name: "Necrion's sunken ledger",
    subtitle: 'Old archive sub-cellar',
    bossName: 'Shadow wraith',
    bossImage: '/images/Monsters/ShadowWraith.webp',
    accentClass: 'border-violet-500/45 from-violet-950/35 to-zinc-950/95',
    scavengerReagent: {
      id: 'material-crystal',
      name: 'Arcane crystal',
      image: '/images/items/materials/material-crystal.webp',
      type: 'material',
      rarity: 'rare',
      description: 'A glowing crystal left behind when the shadow wraith fell.',
    },
  },
  {
    id: 'valerions-pipeworks',
    name: "Valerion's pipeworks",
    subtitle: 'Lower aqueduct cistern',
    bossName: 'Frost drake',
    bossImage: '/images/Monsters/FrostDrake.webp',
    accentClass: 'border-sky-500/45 from-sky-950/35 to-zinc-950/95',
    scavengerReagent: {
      id: 'material-abyssal-pearl',
      name: 'Abyssal pearl',
      image: '/images/items/materials/material-abyssal-pearl.webp',
      type: 'material',
      rarity: 'rare',
      description: 'A cold luminescent pearl from the frost drake’s flooded lair.',
    },
  },
  {
    id: 'sunspire-sluice',
    name: 'Sunspire sluiceway',
    subtitle: 'Sealed eastern passage',
    bossName: 'Stone colossus',
    bossImage: '/images/Monsters/StoneGolem.webp',
    accentClass: 'border-emerald-500/45 from-emerald-950/35 to-zinc-950/95',
    scavengerReagent: {
      id: 'material-silver',
      name: 'Silver bar',
      image: '/images/items/materials/material-silver.webp',
      type: 'material',
      rarity: 'rare',
      description: 'Stamped Sunspire silver taken from the fallen colossus’s vault.',
    },
  },
  {
    id: 'old-mint-cellar',
    name: 'The old mint cellar',
    subtitle: 'Under the royal courtyard',
    bossName: 'Hollow sorcerer',
    bossImage: '/images/Monsters/Sorceror.webp',
    accentClass: 'border-yellow-500/45 from-yellow-950/35 to-zinc-950/95',
    scavengerReagent: {
      id: 'material-deeproot',
      name: 'Deeproot herb',
      image: '/images/items/materials/material-deeproot.webp',
      type: 'material',
      rarity: 'uncommon',
      description: 'Rare botanical root recovered from the old mint’s alchemy stores.',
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
 * Maps any historical dungeon run deterministically onto one of Valoreth's 5 dungeons.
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
 * Groups all historical dungeon runs into 5 Dungeon Conquest Trophy Cards
 * (conquered dungeons first, sorted by most clears).
 */
export function computeVaultMasteries(
  runs: Array<{
    id: string;
    dungeon_id?: string;
    completed_at: string;
    gold_earned: number;
    xp_earned: number;
    loot_obtained?: Array<{
      type?: string;
      itemId?: string;
      name?: string;
      quantity?: number;
      image?: string;
    }>;
  }>
): DungeonConquestSummary[] {
  const grouped = new Map<string, typeof runs>();

  for (const run of runs) {
    const vault = resolveVaultForRun(run);
    const list = grouped.get(vault.id) || [];
    list.push(run);
    grouped.set(vault.id, list);
  }

  const summaries: DungeonConquestSummary[] = VALORETH_VAULTS.map((vault) => {
    const vaultRuns = (grouped.get(vault.id) || []).slice().sort((a, b) => {
      return (Date.parse(b.completed_at) || 0) - (Date.parse(a.completed_at) || 0);
    });
    const clears = vaultRuns.length;
    let tier: VaultCrestTier = 'none';
    if (clears >= 5) tier = 'gold';
    else if (clears >= 3) tier = 'silver';
    else if (clears >= 1) tier = 'bronze';

    let bestGold = 0;
    let bestXp = 0;
    for (const r of vaultRuns) {
      if ((r.gold_earned || 0) > bestGold) bestGold = r.gold_earned || 0;
      if ((r.xp_earned || 0) > bestXp) bestXp = r.xp_earned || 0;
    }

    return {
      vault,
      clears,
      tier,
      bestGold,
      bestXp,
      lastClearedAt: vaultRuns[0]?.completed_at || null,
      runs: vaultRuns,
    };
  });

  // Show conquered dungeons first (most clears at top), then unconquered silhouettes
  return summaries.sort((a, b) => b.clears - a.clears);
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
 * Computes a deterministic daily spoils tribute from a conquered boss's lair.
 */
export function buildScavengerSweepResult(
  vault: ValorethVaultDefinition,
  userId: string,
  dateKey: string = getLocalDateKey()
): ScavengerSweepResult {
  const roll = hashString(`${userId}:${dateKey}:${vault.id}`);
  const gold = 35 + (roll % 31); // 35..65 gold
  return {
    vaultName: vault.name,
    bossName: vault.bossName,
    gold,
    reagent: vault.scavengerReagent,
    note: `Claimed +${gold} gold and 1 ${vault.scavengerReagent.name.toLowerCase()} from ${vault.name}.`,
    dateKey,
  };
}
