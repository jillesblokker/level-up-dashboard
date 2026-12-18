import { formatDate, getToday } from '@/lib/date-utils';

/**
 * Deterministically maps any string quest/challenge identifier into a valid UUID
 * so legacy string IDs can be stored and matched consistently across tables.
 */
export function toValidUUID(str: string): string {
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)) {
    return str;
  }
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(12, '0');
  return `00000000-0000-4000-8000-${hex.slice(0, 12)}`;
}

/**
 * Strict calendar-date check (never rolling 24h window) to prevent yesterday's
 * habits from leaking into today after local midnight.
 */
export function matchesStrictCalendarDate(
  timestamp: string | Date | null | undefined,
  localDate: string,
  requestTz?: string
): boolean {
  if (!timestamp) return false;
  const parsed = timestamp instanceof Date ? timestamp : new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) {
    return String(timestamp).split('T')[0] === localDate;
  }
  const effectiveToday = requestTz ? getToday(requestTz) : localDate;
  const tzDate = requestTz ? formatDate(parsed, requestTz) : parsed.toISOString().split('T')[0];
  const utcDate = parsed.toISOString().split('T')[0];
  return tzDate === localDate || tzDate === effectiveToday || utcDate === localDate;
}

/**
 * Scales rewards for Two-Minute Kindling completions (~45% XP/gold with fair minimums)
 * while preserving full streak momentum.
 */
export function calculateKindlingRewards(
  baseXp: number,
  baseGold: number,
  isKindling: boolean
): { xp: number; gold: number } {
  if (!isKindling) {
    return { xp: baseXp, gold: baseGold };
  }
  return {
    xp: Math.max(10, Math.round(baseXp * 0.45)),
    gold: Math.max(5, Math.round(baseGold * 0.45)),
  };
}

/**
 * Returns Airship voyage speed multiplier based on current habit streak (2x at 7+ days).
 */
export function getAirshipStreakMultiplier(streakDays: number): number {
  return streakDays >= 7 ? 2 : 1;
}
