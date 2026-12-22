export type WanderingEncounterKind = 'courier' | 'cache' | 'tracks';

export interface EncounterChoice {
  id: string;
  label: string;
  tag: string;
  outcomeText: string;
  gold: number;
  xp: number;
  honorPoints?: number;
  item?: {
    id: string;
    name: string;
    image: string;
    type: 'material' | 'food';
    rarity: string;
    quantity: number;
  };
}

export interface WanderingEncounter {
  id: string;
  kind: WanderingEncounterKind;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  x: number;
  y: number;
  choices: [EncounterChoice, EncounterChoice];
}

function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const EXCLUDED_TILE_TYPES = new Set([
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

function buildEncounterDefinition(
  kind: WanderingEncounterKind,
  dateKey: string,
  x: number,
  y: number
): WanderingEncounter {
  const id = `${dateKey}:${kind}:${x},${y}`;

  if (kind === 'courier') {
    return {
      id,
      kind,
      title: 'Stranded royal courier',
      subtitle: 'Frontier dispatch',
      description: 'A messenger from Castle Valoreth is fixing a loose saddlebag by the path. A lantern swings from the cart.',
      image: '/images/realm/encounter-courier.webp',
      x,
      y,
      choices: [
        {
          id: 'repair-cart',
          label: 'Help mend the saddlebag',
          tag: 'Forge & build',
          outcomeText: 'The courier thanks you with sturdy building planks and travel coin.',
          gold: 60,
          xp: 45,
          item: {
            id: 'material-planks',
            name: 'Wooden Planks',
            image: '/images/items/materials/material-planks.webp',
            type: 'material',
            rarity: 'common',
            quantity: 3,
          },
        },
        {
          id: 'escort-gate',
          label: 'Escort them to the next marker',
          tag: 'XP & silver',
          outcomeText: 'Safe passage earned you a scholar seal, extra experience, and a silver bar.',
          gold: 60,
          xp: 90,
          honorPoints: 5,
          item: {
            id: 'material-silver',
            name: 'Silver Bars',
            image: '/images/items/materials/material-silver.webp',
            type: 'material',
            rarity: 'rare',
            quantity: 1,
          },
        },
      ],
    };
  }

  if (kind === 'cache') {
    return {
      id,
      kind,
      title: 'Mossy frontier cache',
      subtitle: 'Hidden supplies',
      description: 'Half-hidden beneath roots and moss sits an iron-bound supply chest left by an earlier expedition.',
      image: '/images/realm/encounter-cache.webp',
      x,
      y,
      choices: [
        {
          id: 'claim-materials',
          label: 'Pack the forged steel ingots',
          tag: 'Blacksmith',
          outcomeText: 'Inside you find neatly wrapped steel ingots ready for the anvil.',
          gold: 65,
          xp: 50,
          item: {
            id: 'material-steel',
            name: 'Steel Ingots',
            image: '/images/items/materials/material-steel.webp',
            type: 'material',
            rarity: 'uncommon',
            quantity: 3,
          },
        },
        {
          id: 'claim-crystal',
          label: 'Pocket the glowing crystal',
          tag: 'Alchemy',
          outcomeText: 'A cool Essence Crystal rests in velvet cloth beside a note from an old surveyor.',
          gold: 65,
          xp: 60,
          item: {
            id: 'material-crystal',
            name: 'Essence Crystal',
            image: '/images/items/materials/material-crystal.webp',
            type: 'material',
            rarity: 'rare',
            quantity: 2,
          },
        },
      ],
    };
  }

  // 'tracks'
  return {
    id,
    kind,
    title: 'Glowing creature tracks',
    subtitle: 'Wild trail',
    description: 'Warm golden pawprints wind across a mossy stone, with two amber feathers tucked beneath a branch.',
    image: '/images/realm/encounter-tracks.webp',
    x,
    y,
    choices: [
      {
        id: 'follow-trail',
        label: 'Follow the trail quietly',
        tag: 'Pet treat',
        outcomeText: 'A shy woodland companion darts away, leaving a crisp Golden Apple behind for your pet.',
        gold: 50,
        xp: 65,
        item: {
          id: 'golden-apple',
          name: 'Golden Apple',
          image: '/images/items/food/golden-apple.webp',
          type: 'food',
          rarity: 'uncommon',
          quantity: 1,
        },
      },
      {
        id: 'gather-feathers',
        label: 'Gather the crystal dew',
        tag: 'Cauldron',
        outcomeText: 'You bottle clear spring water where the creature rested, ready for the cauldron.',
        gold: 50,
        xp: 65,
        item: {
          id: 'material-water',
          name: 'Water',
          image: '/images/items/materials/material-water.webp',
          type: 'material',
          rarity: 'common',
          quantity: 3,
        },
      },
    ],
  };
}

/**
 * Generates up to 3 deterministic daily wandering encounters across walkable tiles
 * on the player's current Realm grid. Resets cleanly at local midnight.
 */
export function generateDailyWanderingEncounters(
  grid: Array<Array<{ type?: string; x?: number; y?: number } | null | undefined>>,
  userId: string,
  dateKey: string = getLocalDateKey(),
  avoidPos?: { x: number; y: number }
): WanderingEncounter[] {
  if (!Array.isArray(grid) || grid.length === 0) return [];

  const candidates: Array<{ x: number; y: number; type: string }> = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    if (!Array.isArray(row)) continue;
    for (let x = 0; x < row.length; x++) {
      const tile = row[x];
      if (!tile) continue;
      if (avoidPos && avoidPos.x === x && avoidPos.y === y) continue;
      const t = (tile.type || '').toLowerCase();
      if (!t || EXCLUDED_TILE_TYPES.has(t)) continue;
      candidates.push({ x, y, type: t });
    }
  }

  if (candidates.length === 0) return [];

  const preferredKinds: Array<{ kind: WanderingEncounterKind; prefer: (t: string) => boolean }> = [
    { kind: 'courier', prefer: (t) => t.includes('road') || t === 'grass' || t === 'farmland' },
    { kind: 'cache', prefer: (t) => t === 'grass' || t === 'forest' || t === 'oasis' || t === 'desert' },
    { kind: 'tracks', prefer: (t) => t === 'forest' || t === 'ice' || t === 'jungle' || t === 'grass' },
  ];

  const chosenCoords = new Set<string>();
  const results: WanderingEncounter[] = [];

  for (const { kind, prefer } of preferredKinds) {
    const pool = candidates.filter((c) => !chosenCoords.has(`${c.x},${c.y}`));
    if (pool.length === 0) break;

    const preferred = pool.filter((c) => prefer(c.type));
    const activePool = preferred.length > 0 ? preferred : pool;
    const seed = hashString(`${userId}:${dateKey}:${kind}`);
    const picked = activePool[seed % activePool.length]!;
    chosenCoords.add(`${picked.x},${picked.y}`);
    results.push(buildEncounterDefinition(kind, dateKey, picked.x, picked.y));
  }

  return results;
}
