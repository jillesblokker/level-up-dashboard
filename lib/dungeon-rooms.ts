export type DungeonRoomKind =
  | 'monster'
  | 'bonus_monster'
  | 'trap'
  | 'fountain'
  | 'chest'
  | 'empty'
  | 'stairs'
  | 'boss';

export interface DungeonFloorRoom {
  id: string;
  floor: number;
  index: number; // 0-based index within the floor
  kind: DungeonRoomKind;
  label: string;
  cleared: boolean;
  revealed: boolean;
  resolvedNote?: string;
}

export const DUNGEON_ROOM_IMAGES: Record<DungeonRoomKind, string> = {
  monster: '/images/dungeon/room-base.webp',
  bonus_monster: '/images/dungeon/room-base.webp',
  boss: '/images/dungeon/room-base.webp',
  empty: '/images/dungeon/room-base.webp',
  trap: '/images/dungeon/room-trap.webp',
  fountain: '/images/dungeon/room-fountain.webp',
  chest: '/images/dungeon/room-chest.webp',
  stairs: '/images/dungeon/room-stairs.webp',
};

export const DUNGEON_ROOM_META: Record<
  DungeonRoomKind,
  { title: string; subtitle: string; icon: string }
> = {
  monster: {
    title: 'Chamber guardian',
    subtitle: 'A creature blocks the passage ahead.',
    icon: '⚔️',
  },
  bonus_monster: {
    title: 'Ambush chamber',
    subtitle: 'A bonus monster lunges from the shadows for extra spoils!',
    icon: '👹',
  },
  trap: {
    title: 'Trapped flagstones',
    subtitle: 'Iron pressure plates and wall darts guard this corridor.',
    icon: '⚙️',
  },
  fountain: {
    title: 'Healing spring',
    subtitle: 'Luminous emerald water brims inside a carved stone basin.',
    icon: '💧',
  },
  chest: {
    title: 'Forgotten vault chest',
    subtitle: 'An iron-bound chest glints softly in the torchlight.',
    icon: '🧰',
  },
  empty: {
    title: 'Quiet stone chamber',
    subtitle: 'Only dripping water and echoes answer your footsteps.',
    icon: '🕯️',
  },
  stairs: {
    title: 'Spiral stone stairs',
    subtitle: 'Worn circular steps wind downward into deeper vaults.',
    icon: '🌀',
  },
  boss: {
    title: 'Keep boss sanctum',
    subtitle: 'The floor guardian awaits behind the iron doors.',
    icon: '👑',
  },
};

type FloorMood = 'quiet' | 'balanced' | 'gauntlet';

function rollMiddleRoomKind(mood: FloorMood, floor: number): DungeonRoomKind {
  const r = Math.random();

  if (mood === 'quiet') {
    // Eerie stretch: higher chance of empty rooms + traps
    if (r < 0.45) return 'empty';
    if (r < 0.68) return 'trap';
    if (r < 0.82) return 'chest';
    if (r < 0.94) return 'fountain';
    return 'bonus_monster';
  }

  if (mood === 'gauntlet') {
    // Action-heavy floor: bonus monsters + traps + healing lifeline
    if (r < 0.36) return 'bonus_monster';
    if (r < 0.58) return 'trap';
    if (r < 0.76) return 'fountain';
    if (r < 0.90) return 'chest';
    return 'empty';
  }

  // Balanced floor (slightly tougher on deeper floors)
  const bonusMonsterThreshold = floor >= 2 ? 0.24 : 0.16;
  if (r < bonusMonsterThreshold) return 'bonus_monster';
  if (r < bonusMonsterThreshold + 0.24) return 'trap';
  if (r < bonusMonsterThreshold + 0.44) return 'empty';
  if (r < bonusMonsterThreshold + 0.62) return 'chest';
  return 'fountain';
}

/**
 * Generates a roguelike floor with variable length (3 to 5 rooms before stairs/boss)
 * and true weighted randomness (sometimes eerie empty stretches, sometimes bonus monsters).
 */
export function generateDungeonFloor(
  floor: number,
  totalFloors: number = 3
): DungeonFloorRoom[] {
  const isFinalFloor = floor >= totalFloors;

  // Variable middle room count: 2, 3, or 4 middle rooms
  const middleCount = 2 + Math.floor(Math.random() * 3);

  // Roll floor mood for genuine roguelike variety
  const moodRoll = Math.random();
  const mood: FloorMood =
    moodRoll < 0.28 ? 'quiet' : moodRoll < 0.56 ? 'gauntlet' : 'balanced';

  const rooms: DungeonFloorRoom[] = [];

  // Room 1: Always opens with a monster guard
  rooms.push({
    id: `f${floor}-r0`,
    floor,
    index: 0,
    kind: 'monster',
    label: DUNGEON_ROOM_META.monster.title,
    cleared: false,
    revealed: true,
  });

  // Middle rooms: randomized events
  for (let i = 1; i <= middleCount; i++) {
    const kind = rollMiddleRoomKind(mood, floor);
    rooms.push({
      id: `f${floor}-r${i}`,
      floor,
      index: i,
      kind,
      label: DUNGEON_ROOM_META[kind].title,
      cleared: false,
      revealed: false,
    });
  }

  // Final room of the floor: spiral stone stairs down, or Keep Boss on the final floor
  const exitKind: DungeonRoomKind = isFinalFloor ? 'boss' : 'stairs';
  rooms.push({
    id: `f${floor}-r${middleCount + 1}`,
    floor,
    index: middleCount + 1,
    kind: exitKind,
    label: DUNGEON_ROOM_META[exitKind].title,
    cleared: false,
    revealed: true, // Player always sees the stairs/boss marker at the end of the corridor
  });

  return rooms;
}

/**
 * Calculates trap disarm probability (55% base, up to 90% max) based on squad Speed
 * and daily habit momentum.
 */
export function calculateTrapDisarmChance(
  squadAvgSpd: number,
  dailyHabitsCompleted: number
): number {
  const spdBonus = Math.min(20, Math.floor(Math.max(0, squadAvgSpd - 10) * 0.5));
  const habitBonus = Math.min(15, Math.max(0, dailyHabitsCompleted) * 3);
  return Math.max(55, Math.min(90, 55 + spdBonus + habitBonus));
}
