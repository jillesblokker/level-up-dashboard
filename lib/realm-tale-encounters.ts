import { STORY_ADVENTURES } from '@/components/storybook/stories-data';
import type { StoryAdventure, StoryAnimalTrigger } from '@/lib/storybook-manager';
import { getLocalDateKey } from '@/lib/realm-wandering-encounters';

export interface RealmTaleCreatureSpawn {
  story: StoryAdventure;
  creatureName: string;
  creatureImage: string;
  x: number;
  y: number;
  cadence: 'daily' | 'weekly' | 'monthly';
}

function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

const EXCLUDED_TILES = new Set([
  'empty',
  'mountain',
  'water',
  'lava',
  'city',
  'megapolis',
  'town',
  'abbey',
  'settlement',
  'pyramid',
  'whispering-well',
  'sphinx-gates',
  'whispering-canopy',
  'frostfire-obelisk',
  'fairy-ring',
  'monster',
]);

/**
 * Parse a YYYY-MM-DD local date key into year, 1-indexed month, day-of-month, and day-of-week (0=Sun..6=Sat).
 */
export function parseDateKeyParts(dateKey: string): {
  year: number;
  month: number;
  day: number;
  dayOfWeek: number;
} {
  const parts = dateKey.split('-').map((n) => parseInt(n, 10));
  const year = parts[0] || 2026;
  const month = parts[1] || 1;
  const day = parts[2] || 1;
  const d = new Date(year, month - 1, day);
  return {
    year,
    month,
    day,
    dayOfWeek: d.getDay(),
  };
}

/**
 * Returns which 3-day monthly rare window (1..4) the day falls into, or null outside windows:
 * - Window 1: days 1 to 3
 * - Window 2: days 8 to 10
 * - Window 3: days 15 to 17
 * - Window 4: days 22 to 24
 */
export function getActiveMonthlyWindow(day: number): 1 | 2 | 3 | 4 | null {
  if (day >= 1 && day <= 3) return 1;
  if (day >= 8 && day <= 10) return 2;
  if (day >= 15 && day <= 17) return 3;
  if (day >= 22 && day <= 24) return 4;
  return null;
}

/**
 * Returns the next undiscovered Tale triggered directly by a live Realm animal
 * (Penguino, Horse, Sheep, Eagle), or null if all tales for that animal are collected.
 */
export function getUndiscoveredAnimalTale(
  animalType: StoryAnimalTrigger,
  completedStoryIds: string[]
): StoryAdventure | null {
  const match = STORY_ADVENTURES.find(
    (s) =>
      s.spawnCadence === 'animal' &&
      s.animalTrigger === animalType &&
      !completedStoryIds.includes(s.id)
  );
  return match || null;
}

/**
 * Spawns at most 2 undiscovered Tale creatures on walkable tiles of the Realm map:
 * - World-animal tales (Penguino, Horse, Sheep, Eagle) are excluded here and trigger from the live animals.
 * - Monthly rare tales only appear during their 3-day monthly window (rotating by calendar month).
 * - Weekly visitor tales only appear on their designated days of the week.
 * - Daily wanderers provide at most 1 steady daily visitor rotating across undiscovered daily tales.
 */
export function generateRealmTaleSpawns(
  grid: Array<Array<{ type?: string } | null | undefined>>,
  userId: string,
  completedStoryIds: string[],
  dateKey: string = getLocalDateKey(),
  avoidCoords: Array<{ x: number; y: number }> = []
): RealmTaleCreatureSpawn[] {
  if (!Array.isArray(grid) || grid.length === 0) return [];

  // Read player level safely on client so Level-50 spoiler tales stay gated until reached
  let playerLevel = 1;
  if (typeof window !== 'undefined') {
    try {
      const rawStats = JSON.parse(localStorage.getItem('character-stats') || '{}');
      playerLevel = Number(rawStats?.level || 1);
    } catch {}
  }

  const undiscovered = STORY_ADVENTURES.filter((s) => {
    if (completedStoryIds.includes(s.id) || s.spawnCadence === 'animal') return false;
    if (s.id === 'story-valandriel-charter' && playerLevel < 50) return false;
    return true;
  });
  if (undiscovered.length === 0) return [];

  const blocked = new Set(avoidCoords.map((p) => `${p.x},${p.y}`));
  const candidates: Array<{ x: number; y: number; type: string }> = [];

  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    if (!Array.isArray(row)) continue;
    for (let x = 0; x < row.length; x++) {
      if (blocked.has(`${x},${y}`)) continue;
      const tile = row[x];
      if (!tile) continue;
      const t = (tile.type || '').toLowerCase();
      if (!t || EXCLUDED_TILES.has(t)) continue;
      candidates.push({ x, y, type: t });
    }
  }

  if (candidates.length === 0) return [];

  const { year, month, day, dayOfWeek } = parseDateKeyParts(dateKey);
  const activeWindow = getActiveMonthlyWindow(day);
  const monthIndex = year * 12 + (month - 1);

  const selected: Array<{ story: StoryAdventure; cadence: 'daily' | 'weekly' | 'monthly' }> = [];

  // Slot 1: Monthly rare visitor (highest priority when inside a 3-day monthly window)
  if (activeWindow !== null) {
    const monthlyPool = undiscovered.filter(
      (s) => s.spawnCadence === 'monthly' && s.monthlyWindow === activeWindow
    );
    if (monthlyPool.length > 0) {
      const idx = (monthIndex + hashString(`${userId}:monthly:${activeWindow}`)) % monthlyPool.length;
      selected.push({ story: monthlyPool[idx]!, cadence: 'monthly' });
    }
  }

  // Fallback for Slot 1 (or Slot 2 if monthly wasn't active): Weekly visitor on matching day of week
  if (selected.length === 0) {
    const weeklyPool = undiscovered.filter(
      (s) =>
        s.spawnCadence === 'weekly' &&
        (!s.weeklyDays || s.weeklyDays.length === 0 || s.weeklyDays.includes(dayOfWeek))
    );
    if (weeklyPool.length > 0) {
      const idx = hashString(`${userId}:${dateKey}:weekly`) % weeklyPool.length;
      selected.push({ story: weeklyPool[idx]!, cadence: 'weekly' });
    }
  }

  // Remaining slot (up to 2 creatures total on the map): 1 Daily wanderer
  const dailyPool = undiscovered.filter(
    (s) => (!s.spawnCadence || s.spawnCadence === 'daily') && !selected.some((sel) => sel.story.id === s.id)
  );
  if (dailyPool.length > 0 && selected.length < 2) {
    const idx = hashString(`${userId}:${dateKey}:daily`) % dailyPool.length;
    selected.push({ story: dailyPool[idx]!, cadence: 'daily' });
  }

  const spawns: RealmTaleCreatureSpawn[] = [];
  const used = new Set<string>();

  for (const item of selected) {
    const available = candidates.filter((c) => !used.has(`${c.x},${c.y}`));
    if (available.length === 0) break;

    const preferred =
      item.story.preferredTiles && item.story.preferredTiles.length > 0
        ? available.filter((c) => item.story.preferredTiles!.includes(c.type))
        : [];
    const pool = preferred.length > 0 ? preferred : available;

    const idx = hashString(`${userId}:${dateKey}:tale:${item.story.id}`) % pool.length;
    const pos = pool[idx]!;
    used.add(`${pos.x},${pos.y}`);
    const lead = item.story.characters[0];
    spawns.push({
      story: item.story,
      creatureName: lead?.name || 'Wanderer',
      creatureImage: lead?.image || item.story.avatarImage,
      x: pos.x,
      y: pos.y,
      cadence: item.cadence,
    });
  }

  return spawns;
}
