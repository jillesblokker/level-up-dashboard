import { STORY_ADVENTURES } from '@/components/storybook/stories-data';
import type { StoryAdventure } from '@/lib/storybook-manager';
import { getLocalDateKey } from '@/lib/realm-wandering-encounters';

export interface RealmTaleCreatureSpawn {
  story: StoryAdventure;
  creatureName: string;
  creatureImage: string;
  x: number;
  y: number;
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
 * Spawns up to 2 undiscovered Tale creatures on walkable tiles of the Realm map
 * so players discover Tales organically by walking up to creatures in the world.
 */
export function generateRealmTaleSpawns(
  grid: Array<Array<{ type?: string } | null | undefined>>,
  userId: string,
  completedStoryIds: string[],
  dateKey: string = getLocalDateKey(),
  avoidCoords: Array<{ x: number; y: number }> = []
): RealmTaleCreatureSpawn[] {
  if (!Array.isArray(grid) || grid.length === 0) return [];

  const undiscovered = STORY_ADVENTURES.filter((s) => !completedStoryIds.includes(s.id));
  if (undiscovered.length === 0) return [];

  const blocked = new Set(avoidCoords.map((p) => `${p.x},${p.y}`));
  const candidates: Array<{ x: number; y: number }> = [];

  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    if (!Array.isArray(row)) continue;
    for (let x = 0; x < row.length; x++) {
      if (blocked.has(`${x},${y}`)) continue;
      const tile = row[x];
      if (!tile) continue;
      const t = (tile.type || '').toLowerCase();
      if (!t || EXCLUDED_TILES.has(t)) continue;
      candidates.push({ x, y });
    }
  }

  if (candidates.length === 0) return [];

  const toSpawn = undiscovered.slice(0, 2);
  const spawns: RealmTaleCreatureSpawn[] = [];
  const used = new Set<string>();

  for (const story of toSpawn) {
    const pool = candidates.filter((c) => !used.has(`${c.x},${c.y}`));
    if (pool.length === 0) break;
    const idx = hashString(`${userId}:${dateKey}:tale:${story.id}`) % pool.length;
    const pos = pool[idx]!;
    used.add(`${pos.x},${pos.y}`);
    const lead = story.characters[0];
    spawns.push({
      story,
      creatureName: lead?.name || 'Wanderer',
      creatureImage: lead?.image || story.avatarImage,
      x: pos.x,
      y: pos.y,
    });
  }

  return spawns;
}
