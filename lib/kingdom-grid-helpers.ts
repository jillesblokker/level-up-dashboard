import { KINGDOM_TILES } from '@/lib/kingdom-tiles';

const NON_PRODUCER_TILE_TYPES = new Set([
  'vacant',
  'empty',
  'path',
  'dirt-path',
  'road',
  'cobblestone',
  'water',
  'grass',
  'crossroad',
  'straightroad',
  'cornerroad',
  'tsplitroad',
  'wall',
  'fountain',
  'monument',
  'statue',
  'waterway_canal',
]);

const MINIGAME_TILE_TYPES = new Set([
  'dungeon',
  'dungeon-keep',
  'plank-labyrinth',
  'labyrinth',
  'plank_labyrinth',
  'fortune_teller',
  'fortune-teller',
  'zen-garden',
  'zen_garden',
]);

export function isNonProducerTile(tileType?: string | null): boolean {
  const type = (tileType || '').toLowerCase();
  if (!type) return true;
  const ktile = KINGDOM_TILES.find((kt) => kt.id === type);
  if (ktile && ktile.timerMinutes === 0) return true;
  return (
    NON_PRODUCER_TILE_TYPES.has(type) ||
    type.includes('road') ||
    type.includes('path') ||
    type.includes('cobble') ||
    type.includes('dirt')
  );
}

export function isMinigameTile(tileType?: string | null): boolean {
  const type = (tileType || '').toLowerCase();
  return MINIGAME_TILE_TYPES.has(type);
}

export function isTaxCollectableTile(tileType?: string | null): boolean {
  return !isNonProducerTile(tileType) && !isMinigameTile(tileType);
}

export interface SimpleTileTimer {
  x: number;
  y: number;
  endTime: number;
  isReady: boolean;
}

export function countReadyTaxTiles(
  timers: SimpleTileTimer[],
  grid: ({ type?: string } | null | undefined)[][],
  now: number = Date.now()
): number {
  return timers.filter((t) => {
    const tile = grid[t.y]?.[t.x];
    if (!isTaxCollectableTile(tile?.type)) return false;
    return t.isReady || now >= t.endTime;
  }).length;
}
