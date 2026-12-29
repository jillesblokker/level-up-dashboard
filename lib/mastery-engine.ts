/**
 * Pure, framework-free calculation & validation engine for Thrivehaven's
 * Customizable 0-100 Mastery & Tiered Sub-Stat Progression System.
 */

export type CoreAttributeId =
  | 'might'
  | 'knowledge'
  | 'honor'
  | 'castle'
  | 'craft'
  | 'vitality'
  | 'wellness'
  | 'exploration';

export type MetricType =
  | 'load_volume'
  | 'cumulative_count'
  | 'benchmark'
  | 'duration';

export type TrackingMode = 'auto' | 'manual_benchmark';

export type VerificationType =
  | 'honor'
  | 'reflection_note'
  | 'performance_test'
  | 'custom_rule';

export interface TierHistoryEntry {
  tier: number;
  completedAt: string;
  targetValue: number;
  loadValue?: number | undefined;
  loadUnit?: string | undefined;
  unit: string;
  verificationNote?: string | undefined;
}

export interface MasteryLogEntry {
  id: string;
  timestamp: string;
  valueDelta?: number | undefined;
  recordedValue: number;
  loadValue?: number | undefined;
  note?: string | undefined;
  source: 'manual' | 'quest_auto' | 'quest_prompt';
  questId?: string | undefined;
}

export interface SubStat {
  id: string;
  parentAttributeId: CoreAttributeId;
  name: string;
  metricType: MetricType;
  trackingMode: TrackingMode;
  verificationType: VerificationType;
  customRuleText?: string | undefined;
  unit: string;
  currentTier: number;
  tierTargetValue: number;
  tierLoadValue?: number | undefined;
  tierLoadUnit?: string | undefined;
  currentValue: number;
  tierHistory: TierHistoryEntry[];
  recentLogs: MasteryLogEntry[];
  lastTestedAt?: string | undefined;
  createdAt: string;
}

export interface QuestMasteryLink {
  questId: string;
  subStatId: string;
  questLinkMode: 'auto_add' | 'prompt_test';
  subStatContribution: number;
}

export interface AttributeMasterySummary {
  hasSubStats: boolean;
  subStatCount: number;
  combinedTier: number;
  combinedMasteryLevel: number;
  readyToAscendCount: number;
  highestSubStatTier: number;
}

export interface MasteryTrophyRecord {
  id: string;
  kind: 'sub_stat_tier' | 'attribute_tier';
  parentAttributeId: CoreAttributeId;
  title: string;
  subtitle: string;
  tier: number;
  completedAt: string;
  verificationNote?: string | undefined;
}

export interface SubStatPreset {
  id: string;
  parentAttributeId: CoreAttributeId;
  name: string;
  metricType: MetricType;
  trackingMode: TrackingMode;
  verificationType: VerificationType;
  unit: string;
  tierTargetValue: number;
  tierLoadValue?: number | undefined;
  tierLoadUnit?: string | undefined;
  customRuleText?: string | undefined;
}

export const CORE_ATTRIBUTE_IDS: CoreAttributeId[] = [
  'might',
  'knowledge',
  'honor',
  'castle',
  'craft',
  'vitality',
  'wellness',
  'exploration',
];

export const MASTERY_CARD_IMAGES: Record<CoreAttributeId, string> = {
  might: '/images/achievements/mastery-might.webp',
  knowledge: '/images/achievements/mastery-knowledge.webp',
  honor: '/images/achievements/mastery-honor.webp',
  castle: '/images/achievements/mastery-castle.webp',
  craft: '/images/achievements/mastery-craft.webp',
  vitality: '/images/achievements/mastery-vitality.webp',
  wellness: '/images/achievements/mastery-wellness.webp',
  exploration: '/images/achievements/mastery-exploration.webp',
};

export interface MasteryCreatureInfo {
  id: string;
  name: string;
  spriteStem: string;
  attributeId: CoreAttributeId;
}

export const MASTERY_CREATURES: Record<CoreAttributeId, MasteryCreatureInfo> = {
  might: { id: '022', name: 'Mighty', spriteStem: 'Mighty', attributeId: 'might' },
  knowledge: { id: '023', name: 'Knowl', spriteStem: 'Knowl', attributeId: 'knowledge' },
  honor: { id: '024', name: 'Honory', spriteStem: 'Honory', attributeId: 'honor' },
  castle: { id: '025', name: 'Castelo', spriteStem: 'Castelo', attributeId: 'castle' },
  craft: { id: '026', name: 'Crafty', spriteStem: 'Crafty', attributeId: 'craft' },
  vitality: { id: '027', name: 'Vitality', spriteStem: 'Vitality', attributeId: 'vitality' },
  wellness: { id: '028', name: 'Wenessy', spriteStem: 'Wenessy', attributeId: 'wellness' },
  exploration: { id: '029', name: 'Exploro', spriteStem: 'Exploro', attributeId: 'exploration' },
};

export const MASTERY_CREATURE_IDS = new Set<string>(
  Object.values(MASTERY_CREATURES).map((c) => c.id)
);

/**
 * Convert a positive integer tier into a Roman numeral (e.g. 1 -> "I", 4 -> "IV").
 */
export function toRoman(num: number): string {
  const n = Math.floor(num);
  if (!Number.isFinite(n) || n <= 0) return 'I';
  if (n > 3999) return String(n);
  const numerals: Array<[number, string]> = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let remaining = n;
  let result = '';
  for (const [value, symbol] of numerals) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }
  return result;
}

export const ATTRIBUTE_META: Record<
  CoreAttributeId,
  { label: string; accentClass: string; badgeClass: string; barClass: string }
> = {
  might: {
    label: 'Might',
    accentClass: 'text-orange-300',
    badgeClass: 'bg-orange-500/15 text-orange-200 border-orange-500/35',
    barClass: 'from-orange-500 to-amber-400',
  },
  knowledge: {
    label: 'Knowledge',
    accentClass: 'text-sky-300',
    badgeClass: 'bg-sky-500/15 text-sky-200 border-sky-500/35',
    barClass: 'from-sky-500 to-cyan-400',
  },
  honor: {
    label: 'Honor',
    accentClass: 'text-amber-300',
    badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-500/35',
    barClass: 'from-amber-500 to-yellow-300',
  },
  castle: {
    label: 'Castle',
    accentClass: 'text-slate-200',
    badgeClass: 'bg-slate-500/20 text-slate-200 border-slate-400/35',
    barClass: 'from-slate-400 to-slate-200',
  },
  craft: {
    label: 'Craft',
    accentClass: 'text-purple-300',
    badgeClass: 'bg-purple-500/15 text-purple-200 border-purple-500/35',
    barClass: 'from-purple-500 to-fuchsia-400',
  },
  vitality: {
    label: 'Vitality',
    accentClass: 'text-rose-300',
    badgeClass: 'bg-rose-500/15 text-rose-200 border-rose-500/35',
    barClass: 'from-rose-500 to-red-400',
  },
  wellness: {
    label: 'Wellness',
    accentClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/35',
    barClass: 'from-emerald-500 to-teal-400',
  },
  exploration: {
    label: 'Exploration',
    accentClass: 'text-cyan-300',
    badgeClass: 'bg-cyan-500/15 text-cyan-200 border-cyan-500/35',
    barClass: 'from-cyan-500 to-sky-400',
  },
};

export const METRIC_TYPE_LABELS: Record<MetricType, { label: string; hint: string }> = {
  load_volume: {
    label: 'Load + volume',
    hint: 'Weight paired with reps (e.g. 10 kg x 100 curls)',
  },
  cumulative_count: {
    label: 'Cumulative count',
    hint: 'Total completed items (e.g. books read, courses finished)',
  },
  benchmark: {
    label: 'Benchmark / max test',
    hint: 'Single-session personal best (e.g. max push-ups)',
  },
  duration: {
    label: 'Duration / distance',
    hint: 'Cumulative minutes or kilometers (e.g. meditation, walks)',
  },
};

export const VERIFICATION_TYPE_LABELS: Record<
  VerificationType,
  { label: string; hint: string }
> = {
  honor: {
    label: 'Auto-track / honor system',
    hint: 'Increment automatically from linked quests or with one tap',
  },
  reflection_note: {
    label: 'Log + reflection note',
    hint: 'Requires a short takeaway or note before recording progress',
  },
  performance_test: {
    label: 'Benchmark / performance test',
    hint: 'Record a measured test result with a timestamp',
  },
  custom_rule: {
    label: 'Custom rule / checklist',
    hint: 'Confirm your personal form or completion rule before saving',
  },
};

export const SUB_STAT_PRESETS: SubStatPreset[] = [
  {
    id: 'preset-arm-curls',
    parentAttributeId: 'might',
    name: 'Arm strength (bicep curls)',
    metricType: 'load_volume',
    trackingMode: 'manual_benchmark',
    verificationType: 'performance_test',
    unit: 'reps',
    tierTargetValue: 100,
    tierLoadValue: 10,
    tierLoadUnit: 'kg',
  },
  {
    id: 'preset-pushups',
    parentAttributeId: 'might',
    name: 'Push-ups',
    metricType: 'benchmark',
    trackingMode: 'manual_benchmark',
    verificationType: 'performance_test',
    unit: 'reps',
    tierTargetValue: 100,
  },
  {
    id: 'preset-leg-strength',
    parentAttributeId: 'might',
    name: 'Leg strength',
    metricType: 'load_volume',
    trackingMode: 'manual_benchmark',
    verificationType: 'performance_test',
    unit: 'reps',
    tierTargetValue: 100,
    tierLoadValue: 20,
    tierLoadUnit: 'kg',
  },
  {
    id: 'preset-ab-strength',
    parentAttributeId: 'might',
    name: 'Ab strength',
    metricType: 'benchmark',
    trackingMode: 'manual_benchmark',
    verificationType: 'performance_test',
    unit: 'reps',
    tierTargetValue: 100,
  },
  {
    id: 'preset-knowledge-books',
    parentAttributeId: 'knowledge',
    name: 'Knowledge books',
    metricType: 'cumulative_count',
    trackingMode: 'auto',
    verificationType: 'reflection_note',
    unit: 'books',
    tierTargetValue: 10,
  },
  {
    id: 'preset-courses',
    parentAttributeId: 'knowledge',
    name: 'Courses followed',
    metricType: 'cumulative_count',
    trackingMode: 'auto',
    verificationType: 'reflection_note',
    unit: 'courses',
    tierTargetValue: 5,
  },
  {
    id: 'preset-meditation',
    parentAttributeId: 'wellness',
    name: 'Mental clarity (meditation)',
    metricType: 'duration',
    trackingMode: 'auto',
    verificationType: 'honor',
    unit: 'mins',
    tierTargetValue: 1000,
  },
  {
    id: 'preset-walking',
    parentAttributeId: 'exploration',
    name: 'Walking distance',
    metricType: 'duration',
    trackingMode: 'auto',
    verificationType: 'honor',
    unit: 'km',
    tierTargetValue: 100,
  },
  {
    id: 'preset-running',
    parentAttributeId: 'vitality',
    name: 'Running endurance',
    metricType: 'duration',
    trackingMode: 'auto',
    verificationType: 'honor',
    unit: 'km',
    tierTargetValue: 50,
  },
  {
    id: 'preset-craft-hours',
    parentAttributeId: 'craft',
    name: 'Focused craft hours',
    metricType: 'duration',
    trackingMode: 'auto',
    verificationType: 'honor',
    unit: 'hours',
    tierTargetValue: 100,
  },
  {
    id: 'preset-honor-discipline',
    parentAttributeId: 'honor',
    name: 'Early mornings kept',
    metricType: 'cumulative_count',
    trackingMode: 'auto',
    verificationType: 'honor',
    unit: 'days',
    tierTargetValue: 30,
  },
  {
    id: 'preset-castle-stewardship',
    parentAttributeId: 'castle',
    name: 'Deep focus sessions',
    metricType: 'cumulative_count',
    trackingMode: 'auto',
    verificationType: 'honor',
    unit: 'sessions',
    tierTargetValue: 50,
  },
];

export function isCoreAttributeId(value: string): value is CoreAttributeId {
  return (CORE_ATTRIBUTE_IDS as string[]).includes(value);
}

export function roundClean(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

export function formatCleanNumber(value: number): string {
  const clean = roundClean(value);
  return Number.isInteger(clean) ? String(clean) : String(clean);
}

export function getDefaultTrackingMode(metricType: MetricType): TrackingMode {
  return metricType === 'load_volume' || metricType === 'benchmark'
    ? 'manual_benchmark'
    : 'auto';
}

export function getDefaultVerificationType(metricType: MetricType): VerificationType {
  return metricType === 'load_volume' || metricType === 'benchmark'
    ? 'performance_test'
    : 'honor';
}

export function getDefaultUnit(metricType: MetricType): string {
  switch (metricType) {
    case 'load_volume':
    case 'benchmark':
      return 'reps';
    case 'cumulative_count':
      return 'books';
    case 'duration':
      return 'mins';
  }
}

/**
 * Computes the 0-100 mastery score for a single Sub-Stat inside its current Tier.
 */
export function computeMasteryLevel(
  currentValue: number,
  tierTargetValue: number
): number {
  if (!Number.isFinite(tierTargetValue) || tierTargetValue <= 0) return 0;
  if (!Number.isFinite(currentValue) || currentValue <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((currentValue / tierTargetValue) * 100)));
}

/**
 * Computes the combined 0-100 Mastery score and overall Tier for a parent attribute
 * from all of its Sub-Stats.
 *
 * - Combined Tier = lowest currentTier among active Sub-Stats (keeps overall strength honest).
 * - Any Sub-Stat already above the combined Tier contributes 100 toward the current Tier
 *   so ascending one Sub-Stat early never drops your overall attribute score.
 */
export function computeAttributeMastery(subStats: SubStat[]): AttributeMasterySummary {
  if (!subStats.length) {
    return {
      hasSubStats: false,
      subStatCount: 0,
      combinedTier: 1,
      combinedMasteryLevel: 0,
      readyToAscendCount: 0,
      highestSubStatTier: 1,
    };
  }

  let combinedTier = Infinity;
  let highestSubStatTier = 1;
  let readyToAscendCount = 0;

  for (const s of subStats) {
    const tier = Math.max(1, Math.floor(s.currentTier || 1));
    if (tier < combinedTier) combinedTier = tier;
    if (tier > highestSubStatTier) highestSubStatTier = tier;
    if (computeMasteryLevel(s.currentValue, s.tierTargetValue) >= 100) {
      readyToAscendCount += 1;
    }
  }

  if (!Number.isFinite(combinedTier)) combinedTier = 1;

  let totalScore = 0;
  for (const s of subStats) {
    const tier = Math.max(1, Math.floor(s.currentTier || 1));
    if (tier > combinedTier) {
      totalScore += 100;
    } else {
      totalScore += computeMasteryLevel(s.currentValue, s.tierTargetValue);
    }
  }

  return {
    hasSubStats: true,
    subStatCount: subStats.length,
    combinedTier,
    combinedMasteryLevel: Math.min(100, Math.max(0, Math.round(totalScore / subStats.length))),
    readyToAscendCount,
    highestSubStatTier,
  };
}

export function formatSubStatReadout(subStat: SubStat): string {
  const current = formatCleanNumber(subStat.currentValue);
  const target = formatCleanNumber(subStat.tierTargetValue);
  const unit = subStat.unit.trim() || 'units';
  if (
    subStat.metricType === 'load_volume' &&
    typeof subStat.tierLoadValue === 'number' &&
    subStat.tierLoadValue > 0
  ) {
    const loadUnit = subStat.tierLoadUnit?.trim() || 'kg';
    return `${current} / ${target} ${unit} @ ${formatCleanNumber(subStat.tierLoadValue)} ${loadUnit}`;
  }
  return `${current} / ${target} ${unit}`;
}

export function formatTierHistoryGoal(entry: TierHistoryEntry): string {
  const target = formatCleanNumber(entry.targetValue);
  const unit = entry.unit || 'units';
  if (typeof entry.loadValue === 'number' && entry.loadValue > 0) {
    return `${target} ${unit} @ ${formatCleanNumber(entry.loadValue)} ${entry.loadUnit || 'kg'}`;
  }
  return `${target} ${unit}`;
}

export function suggestNextTierGoal(subStat: SubStat): {
  nextTargetValue: number;
  nextLoadValue?: number | undefined;
} {
  if (
    subStat.metricType === 'load_volume' &&
    typeof subStat.tierLoadValue === 'number' &&
    subStat.tierLoadValue > 0
  ) {
    const bump = subStat.tierLoadValue >= 20 ? 5 : 2.5;
    return {
      nextTargetValue: subStat.tierTargetValue,
      nextLoadValue: roundClean(subStat.tierLoadValue + bump),
    };
  }
  const scaled =
    subStat.tierTargetValue < 20
      ? Math.ceil(subStat.tierTargetValue * 1.5)
      : Math.round((subStat.tierTargetValue * 1.5) / 5) * 5;
  return {
    nextTargetValue: Math.max(subStat.tierTargetValue + 1, scaled),
    nextLoadValue: subStat.tierLoadValue,
  };
}

export interface CreateSubStatInput {
  parentAttributeId: CoreAttributeId;
  name: string;
  metricType: MetricType;
  trackingMode?: TrackingMode | undefined;
  verificationType?: VerificationType | undefined;
  customRuleText?: string | undefined;
  unit: string;
  tierTargetValue: number;
  tierLoadValue?: number | undefined;
  tierLoadUnit?: string | undefined;
  initialValue?: number | undefined;
}

export function createSubStat(input: CreateSubStatInput): SubStat {
  const name = input.name.trim();
  if (!name) {
    throw new Error('Sub-stat name is required.');
  }
  const target = roundClean(Number(input.tierTargetValue));
  if (!Number.isFinite(target) || target <= 0) {
    throw new Error('Target for level 100 must be greater than 0.');
  }
  const load =
    input.metricType === 'load_volume' &&
    input.tierLoadValue !== undefined &&
    Number.isFinite(Number(input.tierLoadValue)) &&
    Number(input.tierLoadValue) > 0
      ? roundClean(Number(input.tierLoadValue))
      : undefined;

  const now = new Date().toISOString();
  const id = `substat_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    parentAttributeId: input.parentAttributeId,
    name,
    metricType: input.metricType,
    trackingMode: input.trackingMode ?? getDefaultTrackingMode(input.metricType),
    verificationType: input.verificationType ?? getDefaultVerificationType(input.metricType),
    customRuleText: input.customRuleText?.trim() || undefined,
    unit: input.unit.trim() || getDefaultUnit(input.metricType),
    currentTier: 1,
    tierTargetValue: target,
    tierLoadValue: load,
    tierLoadUnit: load !== undefined ? input.tierLoadUnit?.trim() || 'kg' : undefined,
    currentValue: Math.max(0, roundClean(Number(input.initialValue ?? 0))),
    tierHistory: [],
    recentLogs: [],
    createdAt: now,
  };
}

export function updateSubStatConfig(
  existing: SubStat,
  patch: Partial<CreateSubStatInput>
): SubStat {
  const nextName = patch.name !== undefined ? patch.name.trim() : existing.name;
  if (!nextName) {
    throw new Error('Sub-stat name is required.');
  }
  const nextTarget =
    patch.tierTargetValue !== undefined
      ? roundClean(Number(patch.tierTargetValue))
      : existing.tierTargetValue;
  if (!Number.isFinite(nextTarget) || nextTarget <= 0) {
    throw new Error('Target for level 100 must be greater than 0.');
  }
  const nextMetric = patch.metricType ?? existing.metricType;
  const rawLoad =
    patch.tierLoadValue !== undefined ? patch.tierLoadValue : existing.tierLoadValue;
  const nextLoad =
    nextMetric === 'load_volume' &&
    rawLoad !== undefined &&
    Number.isFinite(Number(rawLoad)) &&
    Number(rawLoad) > 0
      ? roundClean(Number(rawLoad))
      : undefined;

  return {
    ...existing,
    parentAttributeId: patch.parentAttributeId ?? existing.parentAttributeId,
    name: nextName,
    metricType: nextMetric,
    trackingMode: patch.trackingMode ?? existing.trackingMode,
    verificationType: patch.verificationType ?? existing.verificationType,
    customRuleText:
      patch.customRuleText !== undefined
        ? patch.customRuleText.trim() || undefined
        : existing.customRuleText,
    unit:
      patch.unit !== undefined
        ? patch.unit.trim() || getDefaultUnit(nextMetric)
        : existing.unit,
    tierTargetValue: nextTarget,
    tierLoadValue: nextLoad,
    tierLoadUnit:
      nextLoad !== undefined
        ? patch.tierLoadUnit?.trim() || existing.tierLoadUnit || 'kg'
        : undefined,
  };
}

export interface LogProgressInput {
  mode: 'add' | 'set_peak' | 'set_exact';
  amount: number;
  loadValue?: number | undefined;
  note?: string | undefined;
  source: 'manual' | 'quest_auto' | 'quest_prompt';
  questId?: string | undefined;
}

export function logSubStatProgress(
  subStat: SubStat,
  input: LogProgressInput
): { updated: SubStat; delta: number; masteryLevel: number } {
  const amount = roundClean(Number(input.amount));
  if (!Number.isFinite(amount)) {
    throw new Error('Please enter a valid number.');
  }

  let nextValue = subStat.currentValue;
  if (input.mode === 'add') {
    nextValue = Math.max(0, roundClean(subStat.currentValue + amount));
  } else if (input.mode === 'set_peak') {
    nextValue = Math.max(subStat.currentValue, Math.max(0, amount));
  } else {
    nextValue = Math.max(0, amount);
  }

  const delta = roundClean(nextValue - subStat.currentValue);
  const now = new Date().toISOString();
  const entry: MasteryLogEntry = {
    id: `mlog_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: now,
    valueDelta: input.mode === 'add' ? delta : undefined,
    recordedValue: nextValue,
    loadValue:
      input.loadValue !== undefined && Number.isFinite(input.loadValue) && input.loadValue > 0
        ? roundClean(input.loadValue)
        : subStat.tierLoadValue,
    note: input.note?.trim() || undefined,
    source: input.source,
    questId: input.questId,
  };

  const updated: SubStat = {
    ...subStat,
    currentValue: nextValue,
    lastTestedAt: now,
    recentLogs: [entry, ...(subStat.recentLogs || [])].slice(0, 20),
  };

  return {
    updated,
    delta,
    masteryLevel: computeMasteryLevel(updated.currentValue, updated.tierTargetValue),
  };
}

export interface AscendInput {
  nextTargetValue: number;
  nextLoadValue?: number | undefined;
  verificationNote?: string | undefined;
}

export function ascendSubStat(
  subStat: SubStat,
  input: AscendInput
): { updated: SubStat; completedEntry: TierHistoryEntry } {
  const mastery = computeMasteryLevel(subStat.currentValue, subStat.tierTargetValue);
  if (mastery < 100) {
    throw new Error('Reach 100/100 mastery before ascending to the next tier.');
  }

  const nextTarget = roundClean(Number(input.nextTargetValue));
  if (!Number.isFinite(nextTarget) || nextTarget <= 0) {
    throw new Error('Next tier target must be greater than 0.');
  }

  const now = new Date().toISOString();
  const completedEntry: TierHistoryEntry = {
    tier: subStat.currentTier,
    completedAt: now,
    targetValue: subStat.tierTargetValue,
    loadValue: subStat.tierLoadValue,
    loadUnit: subStat.tierLoadUnit,
    unit: subStat.unit,
    verificationNote: input.verificationNote?.trim() || undefined,
  };

  const nextLoad =
    subStat.metricType === 'load_volume' &&
    input.nextLoadValue !== undefined &&
    Number.isFinite(Number(input.nextLoadValue)) &&
    Number(input.nextLoadValue) > 0
      ? roundClean(Number(input.nextLoadValue))
      : subStat.tierLoadValue;

  const updated: SubStat = {
    ...subStat,
    currentTier: subStat.currentTier + 1,
    tierTargetValue: nextTarget,
    tierLoadValue: nextLoad,
    currentValue: 0,
    tierHistory: [...(subStat.tierHistory || []), completedEntry],
    lastTestedAt: now,
  };

  return { updated, completedEntry };
}

/**
 * Collects all cosmetic Mastery trophies for the Achievements page:
 * 1) Every individual Sub-Stat completed Tier
 * 2) Overall Attribute Tier milestones whenever all Sub-Stats under an attribute have cleared Tier N
 */
export function collectAllMasteryTrophies(subStats: SubStat[]): MasteryTrophyRecord[] {
  const trophies: MasteryTrophyRecord[] = [];

  for (const s of subStats) {
    for (const h of s.tierHistory || []) {
      trophies.push({
        id: `trophy_${s.id}_t${h.tier}`,
        kind: 'sub_stat_tier',
        parentAttributeId: s.parentAttributeId,
        title: `${s.name} · Tier ${h.tier}`,
        subtitle: formatTierHistoryGoal(h),
        tier: h.tier,
        completedAt: h.completedAt,
        verificationNote: h.verificationNote,
      });
    }
  }

  for (const attrId of CORE_ATTRIBUTE_IDS) {
    const group = subStats.filter((s) => s.parentAttributeId === attrId);
    if (!group.length) continue;
    const summary = computeAttributeMastery(group);
    const clearedAttributeTiers = summary.combinedTier - 1;
    for (let tier = 1; tier <= clearedAttributeTiers; tier += 1) {
      const latestCompletion = group
        .map((s) => s.tierHistory.find((h) => h.tier === tier)?.completedAt)
        .filter((d): d is string => Boolean(d))
        .sort()
        .pop();
      trophies.push({
        id: `attr_trophy_${attrId}_t${tier}`,
        kind: 'attribute_tier',
        parentAttributeId: attrId,
        title: `${ATTRIBUTE_META[attrId].label} mastery · Tier ${tier}`,
        subtitle: `All ${group.length} ${ATTRIBUTE_META[attrId].label.toLowerCase()} tracks ascended past Tier ${tier}`,
        tier,
        completedAt: latestCompletion || new Date().toISOString(),
      });
    }
  }

  return trophies.sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}
