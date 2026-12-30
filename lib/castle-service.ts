import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager';

export type CastleRoomId =
  | 'courtyard'
  | 'throne'
  | 'reading-room'
  | 'astronomy'
  | 'cellar'
  | 'kitchen';

export interface CastleRoomUnlockRule {
  room: Exclude<CastleRoomId, 'reading-room'>;
  chapterId: number;
  chapterTitle: string;
  requiredLevel: number;
  restorationLore: string;
}

export const CASTLE_ROOM_UNLOCKS: Record<
  Exclude<CastleRoomId, 'reading-room'>,
  CastleRoomUnlockRule
> = {
  courtyard: {
    room: 'courtyard',
    chapterId: 1,
    chapterTitle: 'Act I: The spark in the throne hall',
    requiredLevel: 1,
    restorationLore: 'The courtyard stones are cleared from the very first habit spark.',
  },
  throne: {
    room: 'throne',
    chapterId: 1,
    chapterTitle: 'Act I: The spark in the throne hall',
    requiredLevel: 1,
    restorationLore: 'The royal hall stands ready from the first spark, holding the seat of Valoreth while you reclaim the Seven Keys.',
  },
  kitchen: {
    room: 'kitchen',
    chapterId: 2,
    chapterTitle: 'A scout in the sunlit glade',
    requiredLevel: 10,
    restorationLore: 'Turtoisy relights the warm brick hearth as the first sunlit weeks push back the fog.',
  },
  cellar: {
    room: 'cellar',
    chapterId: 3,
    chapterTitle: 'Stone, anvil, and the copper ledger',
    requiredLevel: 20,
    restorationLore: 'Buldour clears the rubble beneath the keep and restores the vaulted oak-cask cellar.',
  },
  astronomy: {
    room: 'astronomy',
    chapterId: 4,
    chapterTitle: 'The vault of summoned allies',
    requiredLevel: 30,
    restorationLore: 'With the roofs mended and allies returning, Dolphio opens the high observatory spire to chart the night sky.',
  },
};

export function isCastleRoomUnlocked(
  room: CastleRoomId,
  playerLevel: number
): boolean {
  if (room === 'reading-room') return true;
  const rule = CASTLE_ROOM_UNLOCKS[room];
  return playerLevel >= rule.requiredLevel;
}

export interface CastleHearthOath {
  questId: string;
  questTitle: string;
  weekKey: string;
  completedDays: string[];
  sealed: boolean;
}

export interface CastleCask {
  id: string;
  tier: 'amber' | 'reserve' | 'vintage';
  name: string;
  targetDays: number;
  agedDays: number;
  lastAgedDate: string | null;
  startedAt: string;
  stakeGold: number;
  rewardGold: number;
  rewardEssence: number;
  rewardPotions: number;
}

export interface CastleVintageBottle {
  id: string;
  name: string;
  tier: 'amber' | 'reserve' | 'vintage';
  startedAt: string;
  uncorkedAt: string;
  daysAged: number;
}

export interface CastleState {
  discoveredReadingRoom: boolean;
  courtyardBellLastRungDate: string | null;
  hearthOath: CastleHearthOath | null;
  vaultCipher: {
    lastSolvedDate: string | null;
    unlockedLoreIds: string[];
  };
  astronomy: {
    monthKey: string;
    litStars: number;
    lastLitDate: string | null;
    completedAtlas: string[];
  };
  cellar: {
    activeCasks: CastleCask[];
    uncorkedVintages: CastleVintageBottle[];
  };
  kitchen: {
    cookedTodayCount: number;
    lastCookedDate: string | null;
    totalDishesCooked: number;
  };
  discoveredSecrets: string[];
  easterEggLastUsed: Record<string, string>;
}

const STORAGE_KEY = 'thrivehaven_castle_state_v1';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getWeekKey(date: Date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay() || 7;
  d.setDate(d.getDate() + 4 - day);
  const yearStart = new Date(d.getFullYear(), 0, 1);
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getDefaultCastleState(): CastleState {
  return {
    discoveredReadingRoom: false,
    courtyardBellLastRungDate: null,
    hearthOath: null,
    vaultCipher: {
      lastSolvedDate: null,
      unlockedLoreIds: [],
    },
    astronomy: {
      monthKey: getMonthKey(),
      litStars: 0,
      lastLitDate: null,
      completedAtlas: [],
    },
    cellar: {
      activeCasks: [],
      uncorkedVintages: [],
    },
    kitchen: {
      cookedTodayCount: 0,
      lastCookedDate: null,
      totalDishesCooked: 0,
    },
    discoveredSecrets: [],
    easterEggLastUsed: {},
  };
}

function normalizeCastleState(raw: Partial<CastleState> | null | undefined): CastleState {
  const def = getDefaultCastleState();
  if (!raw || typeof raw !== 'object') return def;

  const currentMonth = getMonthKey();
  const astro = raw.astronomy || def.astronomy;
  const resetAstro = astro.monthKey !== currentMonth;

  const todayKey = getLocalDateKey();
  const kitchen = raw.kitchen || def.kitchen;
  const cookedTodayCount =
    kitchen.lastCookedDate === todayKey ? kitchen.cookedTodayCount || 0 : 0;

  return {
    discoveredReadingRoom: Boolean(raw.discoveredReadingRoom),
    courtyardBellLastRungDate: raw.courtyardBellLastRungDate || null,
    hearthOath:
      raw.hearthOath && raw.hearthOath.weekKey === getWeekKey()
        ? raw.hearthOath
        : null,
    vaultCipher: {
      lastSolvedDate: raw.vaultCipher?.lastSolvedDate || null,
      unlockedLoreIds: Array.isArray(raw.vaultCipher?.unlockedLoreIds)
        ? raw.vaultCipher!.unlockedLoreIds
        : [],
    },
    astronomy: {
      monthKey: currentMonth,
      litStars: resetAstro ? 0 : Math.min(12, Math.max(0, astro.litStars || 0)),
      lastLitDate: resetAstro ? null : astro.lastLitDate || null,
      completedAtlas: Array.isArray(astro.completedAtlas) ? astro.completedAtlas : [],
    },
    cellar: {
      activeCasks: Array.isArray(raw.cellar?.activeCasks) ? raw.cellar!.activeCasks : [],
      uncorkedVintages: Array.isArray(raw.cellar?.uncorkedVintages)
        ? raw.cellar!.uncorkedVintages
        : [],
    },
    kitchen: {
      cookedTodayCount,
      lastCookedDate: kitchen.lastCookedDate || null,
      totalDishesCooked: kitchen.totalDishesCooked || 0,
    },
    discoveredSecrets: Array.isArray(raw.discoveredSecrets) ? raw.discoveredSecrets : [],
    easterEggLastUsed:
      raw.easterEggLastUsed && typeof raw.easterEggLastUsed === 'object'
        ? raw.easterEggLastUsed
        : {},
  };
}

export function loadCastleStateLocal(): CastleState {
  if (typeof window === 'undefined') return getDefaultCastleState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultCastleState();
    return normalizeCastleState(JSON.parse(raw));
  } catch {
    return getDefaultCastleState();
  }
}

export async function loadCastleState(): Promise<CastleState> {
  const local = loadCastleStateLocal();
  try {
    const remote = (await getUserPreference('castle_state')) as Partial<CastleState> | null;
    if (remote && typeof remote === 'object') {
      const merged = normalizeCastleState({
        ...local,
        ...remote,
        discoveredReadingRoom:
          Boolean(local.discoveredReadingRoom) || Boolean(remote.discoveredReadingRoom),
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
      return merged;
    }
  } catch {
    // fallback gracefully to local
  }
  return local;
}

export async function saveCastleState(state: CastleState): Promise<void> {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }
  try {
    await setUserPreference('castle_state', state);
  } catch {
    // silent sync failure fallback
  }
}

export const CASK_BLUEPRINTS: Array<{
  tier: 'amber' | 'reserve' | 'vintage';
  name: string;
  targetDays: number;
  stakeGold: number;
  rewardGold: number;
  rewardEssence: number;
  rewardPotions: number;
  description: string;
}> = [
  {
    tier: 'amber',
    name: 'Amber ale cask',
    targetDays: 7,
    stakeGold: 100,
    rewardGold: 220,
    rewardEssence: 1,
    rewardPotions: 1,
    description: 'Matures in 7 habit-days. Ideal for building weekly momentum.',
  },
  {
    tier: 'reserve',
    name: 'Royal reserve cask',
    targetDays: 30,
    stakeGold: 350,
    rewardGold: 900,
    rewardEssence: 5,
    rewardPotions: 2,
    description: 'Matures in 30 habit-days. Rewards a full month of persistence.',
  },
  {
    tier: 'vintage',
    name: 'Grand vintage cask',
    targetDays: 90,
    stakeGold: 1000,
    rewardGold: 3000,
    rewardEssence: 15,
    rewardPotions: 4,
    description: 'Matures in 90 habit-days. A true seasonal cellar heirloom.',
  },
];

export interface KitchenRecipe {
  id: string;
  name: string;
  costGold: number;
  rewardSummary: string;
  effect: 'pet_affection' | 'dungeon_potion' | 'hearth_comfort' | 'fellowship_feast';
  freeWithWellness: boolean;
}

export const KITCHEN_RECIPES: KitchenRecipe[] = [
  {
    id: 'honeyed-apple-tart',
    name: 'Honeyed apple tart',
    costGold: 45,
    rewardSummary: '+12% pet affection & +35 exp',
    effect: 'pet_affection',
    freeWithWellness: true,
  },
  {
    id: 'travelers-oat-ration',
    name: "Traveler's oat ration",
    costGold: 60,
    rewardSummary: '+1 Health potion for Dungeon',
    effect: 'dungeon_potion',
    freeWithWellness: true,
  },
  {
    id: 'spiced-hearth-broth',
    name: 'Spiced hearth broth',
    costGold: 35,
    rewardSummary: '+60 exp & +40 gold comfort boost',
    effect: 'hearth_comfort',
    freeWithWellness: false,
  },
  {
    id: 'royal-banquet-platter',
    name: 'Royal banquet platter',
    costGold: 80,
    rewardSummary: '+15 Honor virtue energy & +50 exp',
    effect: 'fellowship_feast',
    freeWithWellness: false,
  },
];

/**
 * Advances active casks by +1 day (or +2 days if 10+ habits completed today)
 * when the player has completed at least 1 habit today and hasn't aged today yet.
 */
export function applyDailyHabitAgingToCasks(
  state: CastleState,
  completedTodayCount: number
): { state: CastleState; agedAny: boolean } {
  if (completedTodayCount < 1 || state.cellar.activeCasks.length === 0) {
    return { state, agedAny: false };
  }
  const today = getLocalDateKey();
  const increment = completedTodayCount >= 10 ? 2 : 1;
  let agedAny = false;

  const updatedCasks = state.cellar.activeCasks.map((cask) => {
    if (cask.agedDays >= cask.targetDays || cask.lastAgedDate === today) {
      return cask;
    }
    agedAny = true;
    return {
      ...cask,
      agedDays: Math.min(cask.targetDays, cask.agedDays + increment),
      lastAgedDate: today,
    };
  });

  if (!agedAny) return { state, agedAny: false };

  return {
    agedAny: true,
    state: {
      ...state,
      cellar: {
        ...state.cellar,
        activeCasks: updatedCasks,
      },
    },
  };
}
