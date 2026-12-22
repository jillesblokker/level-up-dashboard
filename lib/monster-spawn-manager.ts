import { logger } from "@/lib/logger";
import { Tile } from '@/types/core-interfaces';
import { MonsterType, SpawnCheckResult, MonsterSpawn } from '@/types/monsters';

// Export for backwards compatibility if needed, but prefer import from types
export type { MonsterType } from '@/types/monsters';

export type SpawnResult = SpawnCheckResult;

// Monster spawn conditions based on tile placement
const monsterSpawnConditions: Array<{
  tileType: string;
  count: number;
  monsterType: MonsterType;
  achievementId: string;
}> = [
  { tileType: 'desert', count: 3, monsterType: 'dragon', achievementId: '201' },
  { tileType: 'swamp', count: 2, monsterType: 'goblin', achievementId: '202' },
  { tileType: 'mountain', count: 5, monsterType: 'troll', achievementId: '203' },
  { tileType: 'ice', count: 4, monsterType: 'wizard', achievementId: '204' },
  { tileType: 'snow', count: 3, monsterType: 'pegasus', achievementId: '205' },
  { tileType: 'forest', count: 6, monsterType: 'fairy', achievementId: '206' },
  // Dungeon monsters that also roam the Realm frontier
  { tileType: 'road', count: 5, monsterType: 'sapper', achievementId: '207' },
  { tileType: 'mountain', count: 8, monsterType: 'golem', achievementId: '208' },
  { tileType: 'water', count: 6, monsterType: 'wraith', achievementId: '209' },
  { tileType: 'ice', count: 7, monsterType: 'frostdrake', achievementId: '210' },
];

export function checkMonsterSpawn(grid: Tile[][], placedTileType: string, existingMonsters: MonsterSpawn[] = []): SpawnResult {
  const matchingConditions = monsterSpawnConditions.filter((c) => c.tileType === placedTileType);

  if (matchingConditions.length === 0) {
    return { shouldSpawn: false };
  }

  // Count tiles of the placed type
  let tileCount = 0;
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    if (!row) continue;
    for (let x = 0; x < row.length; x++) {
      const tile = row[x];
      if (tile?.type === placedTileType) {
        tileCount++;
      }
    }
  }

  // Find the first eligible monster condition not already active or previously defeated
  const eligibleCondition = matchingConditions.find((condition) => {
    const alreadyActive = existingMonsters.some(
      (m) => m.monster_type === condition.monsterType && !m.defeated
    );
    if (alreadyActive) return false;
    const alreadyDefeated = existingMonsters.some(
      (m) => m.monster_type === condition.monsterType && m.defeated
    );
    if (alreadyDefeated) {
      return tileCount === condition.count;
    }
    return tileCount >= condition.count;
  });

  if (eligibleCondition) {
    // Find a random position for the monster (preferably on grass)
    const grassPositions: { x: number; y: number }[] = [];
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      if (!row) continue;
      for (let x = 0; x < row.length; x++) {
        const tile = row[x];
        if (tile?.type === 'grass' && !tile.hasMonster) {
          // Double check there isn't actually a monster here from the existing list
          const hasMonsterHere = existingMonsters.some(m => m.x === x && m.y === y && !m.defeated);
          if (!hasMonsterHere) {
            grassPositions.push({ x, y });
          }
        }
      }
    }

    if (grassPositions.length > 0) {
      const randomPosition = grassPositions[Math.floor(Math.random() * grassPositions.length)];
      if (randomPosition) {
        return {
          shouldSpawn: true,
          position: randomPosition,
          monsterType: eligibleCondition.monsterType
        };
      }
    }
  }

  return { shouldSpawn: false };
}

export function spawnMonsterOnTile(grid: Tile[][], x: number, y: number, monsterType: MonsterType): boolean {
  const row = grid[y];
  if (!row || !row[x]) {
    return false;
  }

  // Update the tile to have a monster
  row[x].hasMonster = monsterType;

  // Save to Supabase
  saveMonsterToSupabase(x, y, monsterType);

  return true;
}

export function getMonsterAchievementId(monsterType: MonsterType): string {
  const monsterToAchievement: Record<MonsterType, string> = {
    'dragon': '201',
    'goblin': '202',
    'troll': '203',
    'wizard': '204',
    'pegasus': '205',
    'fairy': '206',
    'sapper': '207',
    'golem': '208',
    'wraith': '209',
    'frostdrake': '210'
  };

  return monsterToAchievement[monsterType] || '';
}

async function saveMonsterToSupabase(x: number, y: number, monsterType: MonsterType) {
  try {
    const response = await fetch('/api/monster-spawn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ x, y, monsterType })
    });

    if (!response.ok) {
      logger.error('Failed to save monster to Supabase');
    } else {
      // Dispatch event to update UI
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('monster-spawned'));
      }
    }
  } catch (error) {
    logger.error('Error saving monster to Supabase:', error);
  }
}

// Get monster type from tile
export function getTileMonsterType(tile: Tile): MonsterType | null {
  return (tile.hasMonster as MonsterType) || null;
}

// Check if a tile has a monster
export function tileHasMonster(tile: Tile): boolean {
  return !!tile.hasMonster;
} 