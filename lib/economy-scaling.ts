export type EquipmentSlotId = 'weapon' | 'shield' | 'armor' | 'mount' | 'artifact';

export const EQUIPMENT_SLOTS: { id: EquipmentSlotId; label: string }[] = [
  { id: 'weapon', label: 'Weapon' },
  { id: 'shield', label: 'Shield' },
  { id: 'armor', label: 'Armor' },
  { id: 'mount', label: 'Mount' },
  { id: 'artifact', label: 'Artifact' },
];

export const MAX_TEMPER_LEVEL = 9;

export interface TemperTierConfig {
  targetLevel: number;
  goldCost: number;
  baseSuccessRate: number; // 0.0 - 1.0
  pityBonusPerMiss: number; // added per failed attempt
  statBonusPercent: number; // cumulative bonus at this level
  sealTitle: string | null;
}

export const TEMPER_TIERS: TemperTierConfig[] = [
  { targetLevel: 1, goldCost: 5_000, baseSuccessRate: 1.0, pityBonusPerMiss: 0.2, statBonusPercent: 5, sealTitle: null },
  { targetLevel: 2, goldCost: 15_000, baseSuccessRate: 0.9, pityBonusPerMiss: 0.15, statBonusPercent: 10, sealTitle: null },
  { targetLevel: 3, goldCost: 45_000, baseSuccessRate: 0.78, pityBonusPerMiss: 0.12, statBonusPercent: 18, sealTitle: 'Seal of Star' },
  { targetLevel: 4, goldCost: 120_000, baseSuccessRate: 0.65, pityBonusPerMiss: 0.1, statBonusPercent: 26, sealTitle: 'Seal of Star' },
  { targetLevel: 5, goldCost: 300_000, baseSuccessRate: 0.52, pityBonusPerMiss: 0.1, statBonusPercent: 36, sealTitle: 'Seal of Star' },
  { targetLevel: 6, goldCost: 750_000, baseSuccessRate: 0.4, pityBonusPerMiss: 0.1, statBonusPercent: 48, sealTitle: 'Seal of Moon' },
  { targetLevel: 7, goldCost: 1_800_000, baseSuccessRate: 0.3, pityBonusPerMiss: 0.1, statBonusPercent: 62, sealTitle: 'Seal of Moon' },
  { targetLevel: 8, goldCost: 4_000_000, baseSuccessRate: 0.22, pityBonusPerMiss: 0.1, statBonusPercent: 78, sealTitle: 'Seal of Moon' },
  { targetLevel: 9, goldCost: 9_000_000, baseSuccessRate: 0.15, pityBonusPerMiss: 0.1, statBonusPercent: 100, sealTitle: 'Seal of the Sun' },
];

export function getTemperSealTitle(level: number): string | null {
  if (level >= 9) return 'Seal of the Sun';
  if (level >= 6) return 'Seal of Moon';
  if (level >= 3) return 'Seal of Star';
  return null;
}

export function getNextTemperConfig(currentLevel: number, failedAttempts: number = 0): {
  config: TemperTierConfig;
  effectiveSuccessRate: number;
} | null {
  const safeLevel = Math.max(0, Math.floor(currentLevel));
  if (safeLevel >= MAX_TEMPER_LEVEL) return null;
  const config = TEMPER_TIERS[safeLevel]!;
  const pity = Math.max(0, Math.floor(failedAttempts)) * config.pityBonusPerMiss;
  const effectiveSuccessRate = Math.min(1, Number((config.baseSuccessRate + pity).toFixed(2)));
  return { config, effectiveSuccessRate };
}

/**
 * Escalating land & building cost formula (+25% geometric scaling per tile owned).
 * Keeps early tiles affordable (first 5 tiles stay near base cost) while naturally
 * absorbing late-game treasuries for players with 20-40+ placed tiles.
 */
export function calculateEscalatingTileCost(
  baseCost: number,
  ownedTileCount: number,
  growthRate: number = 1.25
): number {
  const safeBase = Math.max(0, Math.floor(baseCost));
  if (safeBase === 0) return 0;
  // First 3 tiles have no surcharge so new players get an easy start
  const effectiveCount = Math.max(0, Math.floor(ownedTileCount) - 3);
  const multiplier = Math.min(500, Math.pow(growthRate, effectiveCount));
  const raw = safeBase * multiplier;
  // Round cleanly for readable medieval prices
  if (raw >= 100_000) return Math.round(raw / 5_000) * 5_000;
  if (raw >= 10_000) return Math.round(raw / 500) * 500;
  if (raw >= 1_000) return Math.round(raw / 50) * 50;
  return Math.round(raw / 10) * 10;
}

/**
 * Escalating Realm sandbox grid expansion cost (2.5x per expansion ring).
 */
export function calculateRealmExpansionCost(expansionsPurchased: number, baseCost: number = 2_500): number {
  const safeCount = Math.max(0, Math.floor(expansionsPurchased));
  const raw = baseCost * Math.pow(2.5, safeCount);
  if (raw >= 100_000) return Math.round(raw / 5_000) * 5_000;
  if (raw >= 10_000) return Math.round(raw / 500) * 500;
  return Math.round(raw / 50) * 50;
}
