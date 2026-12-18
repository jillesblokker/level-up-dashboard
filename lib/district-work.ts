import type { Citizen } from '@/stores/citizensStore';

export type DistrictRole = NonNullable<Citizen['districtRole']>;

const DISTRICT_TILE_KEYWORDS: Record<DistrictRole, string[]> = {
  Lumbermill: ['sawmill', 'lumber', 'forest', 'timber'],
  Quarry: ['quarry', 'iron-mine', 'gold-mine', 'mine', 'mountain', 'blacksmith', 'wall'],
  ArcaneWorkshop: ['wizard', 'apotheca', 'library', 'observatory', 'temple', 'crystal_cavern', 'scriptorium'],
  Farm: ['vegetables', 'farmland', 'farm', 'windmill', 'granary', 'harvest-barn', 'bakery', 'pond'],
  Barracks: ['training-grounds', 'training_grounds', 'barracks', 'archery', 'jousting', 'castle', 'watchtower'],
  Harbor: ['airship_harbor', 'airship-harbor', 'fisherman', 'kraken_cove', 'serene_lake'],
};

/** Returns true if the given Kingdom/Realm tile belongs to the citizen's assigned district role. */
export function isDistrictWorksiteMatch(tileType: string | undefined, districtRole: Citizen['districtRole']): boolean {
  if (!districtRole || !tileType) return false;
  const keywords = DISTRICT_TILE_KEYWORDS[districtRole];
  if (!keywords) return false;
  const lower = tileType.toLowerCase();
  return keywords.some(kw => lower.includes(kw));
}

/** Resolves which district role supports a given building tile type, or null if none. */
export function getDistrictRoleForTile(tileType: string | undefined): DistrictRole | null {
  if (!tileType) return null;
  const lower = tileType.toLowerCase();
  for (const [role, keywords] of Object.entries(DISTRICT_TILE_KEYWORDS) as [DistrictRole, string[]][]) {
    if (keywords.some(kw => lower.includes(kw))) {
      return role;
    }
  }
  return null;
}

/** Computes real gold/yield multipliers from citizens assigned to the matching district role. */
export function getDistrictBonusForTile(
  tileType: string | undefined,
  citizens: Pick<Citizen, 'id' | 'name' | 'districtRole'>[]
): {
  role: DistrictRole | null;
  workers: Pick<Citizen, 'id' | 'name' | 'districtRole'>[];
  goldMultiplier: number;
  bonusPercent: number;
} {
  const role = getDistrictRoleForTile(tileType);
  if (!role || !citizens || citizens.length === 0) {
    return { role, workers: [], goldMultiplier: 1, bonusPercent: 0 };
  }
  const workers = citizens.filter(c => c.districtRole === role);
  // +12% gold yield per assigned district worker, capped at +36% (3 workers)
  const bonusPercent = Math.min(36, workers.length * 12);
  return {
    role,
    workers,
    goldMultiplier: 1 + bonusPercent / 100,
    bonusPercent,
  };
}
