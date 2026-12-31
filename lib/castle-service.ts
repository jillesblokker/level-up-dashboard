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

export type RoyalDecreeId = 'prosperity' | 'valor' | 'hearth';

export interface RoyalDecreeDef {
  id: RoyalDecreeId;
  title: string;
  effect: string;
  shortLabel: string;
}

export const ROYAL_DECREES: RoyalDecreeDef[] = [
  {
    id: 'prosperity',
    title: 'Decree of prosperity',
    effect: '+15% gold on daily habit completions today.',
    shortLabel: '+15% habit gold',
  },
  {
    id: 'valor',
    title: 'Decree of valor',
    effect: '+15% ATK and +10% DEF in Dungeon runs today.',
    shortLabel: '+15% ATK · +10% DEF',
  },
  {
    id: 'hearth',
    title: 'Decree of the hearth',
    effect: '2x citizen affection gain and 50% off Kitchen dishes today.',
    shortLabel: '2x affection · 50% kitchen',
  },
];

export interface ThroneDilemmaDef {
  id: string;
  title: string;
  prompt: string;
  safeLabel: string;
  safeHint: string;
  safeRewardGold: number;
  safeRewardXp: number;
  safeOutcome: string;
  boldLabel: string;
  boldHint: string;
  boldWinGold: number;
  boldWinXp: number;
  boldWinOutcome: string;
  boldTwistGold: number;
  boldTwistXp: number;
  boldTwistOutcome: string;
}

export const THRONE_DILEMMAS: ThroneDilemmaDef[] = [
  {
    id: 'haunted-sourdough',
    title: 'The whispering sourdough',
    prompt: 'Turtoisy claims the kitchen starter began humming royal anthems at dawn. The bakers want to know whether to bake it or seal it in the cellar.',
    safeLabel: 'Bake ordinary loaves',
    safeHint: '+60 gold · +25 XP',
    safeRewardGold: 60,
    safeRewardXp: 25,
    safeOutcome: 'Crisp, sensible loaves feed the courtyard guard. Nobody hears a single haunting note.',
    boldLabel: 'Bake the singing loaf',
    boldHint: 'High-stakes surprise',
    boldWinGold: 165,
    boldWinXp: 65,
    boldWinOutcome: 'The golden crust rings like a cathedral bell! Visiting merchants pay triple for a slice.',
    boldTwistGold: 20,
    boldTwistXp: 35,
    boldTwistOutcome: 'The loaf floated two feet off the table and serenaded a pigeon. Entertaining, at least.',
  },
  {
    id: 'goblin-auditors',
    title: 'Goblin tax auditors',
    prompt: 'Three goblins in oversized spectacles arrived at the gate with clipboards, claiming they are "licensed imperial auditors" inspecting your grain bins.',
    safeLabel: 'Politely turn them away',
    safeHint: '+55 gold · +30 XP',
    safeRewardGold: 55,
    safeRewardXp: 30,
    safeOutcome: 'Your guards escort them back down the road. They drop a spare pouch of copper on the drawbridge.',
    boldLabel: 'Let them audit the cellar',
    boldHint: 'High-stakes surprise',
    boldWinGold: 175,
    boldWinXp: 60,
    boldWinOutcome: 'Surprisingly thorough! They find a misfiled crate of antique coins behind the vinegar barrels.',
    boldTwistGold: 15,
    boldTwistXp: 40,
    boldTwistOutcome: 'They billed you "three turnips for emotional distress" and left a surprisingly neat spreadsheet.',
  },
  {
    id: 'traveling-bard',
    title: 'The overly dramatic bard',
    prompt: 'A lute player insists on composing a ballad about your morning habits — if you let him improvise the chorus in the town square.',
    safeLabel: 'Approve a modest verse',
    safeHint: '+50 gold · +35 XP',
    safeRewardGold: 50,
    safeRewardXp: 35,
    safeOutcome: 'A tasteful tune lifts citizen spirits without exaggerating your duel with a rogue broomstick.',
    boldLabel: 'Give him full creative freedom',
    boldHint: 'High-stakes surprise',
    boldWinGold: 160,
    boldWinXp: 75,
    boldWinOutcome: 'The ballad goes tavern-viral! Travelers toss silver into the fountain just to hear the encore.',
    boldTwistGold: 25,
    boldTwistXp: 35,
    boldTwistOutcome: 'He rhymed "Valoreth" with "bad breath" twice, yet somehow the crowd cheered anyway.',
  },
  {
    id: 'sky-merchant-crate',
    title: 'The unlabeled airship crate',
    prompt: 'A stray parcel parachuted into the courtyard stamped "FRAGILE — PROBABLY NOT EXPLOSIVE." The quartermaster awaits your word.',
    safeLabel: 'Auction it unopened',
    safeHint: '+65 gold · +20 XP',
    safeRewardGold: 65,
    safeRewardXp: 20,
    safeOutcome: 'A daring collector buys the mystery box on sight, leaving your eyebrows completely intact.',
    boldLabel: 'Pry it open yourself',
    boldHint: 'High-stakes surprise',
    boldWinGold: 185,
    boldWinXp: 55,
    boldWinOutcome: 'Velvet-wrapped sunstone goblets and a polite apology note from a clumsy sky-captain!',
    boldTwistGold: 20,
    boldTwistXp: 40,
    boldTwistOutcome: 'Confetti cannons and forty matching left-foot wool socks. Your guards look oddly cozy.',
  },
  {
    id: 'sleepy-dragon-toll',
    title: 'The bridge nap',
    prompt: 'A miniature ember-drake curled up right in the middle of the east bridge, snoring tiny smoke rings and blocking the cheese cart.',
    safeLabel: 'Route carts over the ford',
    safeHint: '+55 gold · +30 XP',
    safeRewardGold: 55,
    safeRewardXp: 30,
    safeOutcome: 'The cheese arrives on time and the drake finishes its nap undisturbed.',
    boldLabel: 'Offer it a wheel of aged cheddar',
    boldHint: 'High-stakes surprise',
    boldWinGold: 170,
    boldWinXp: 65,
    boldWinOutcome: 'Delighted, the drake sneezes out a cluster of fire-polished amber nuggets as payment!',
    boldTwistGold: 15,
    boldTwistXp: 45,
    boldTwistOutcome: 'It ate the entire wheel, burped a heart-shaped smoke ring, and fell right back asleep.',
  },
  {
    id: 'astrologer-wager',
    title: 'Dolphio’s comet wager',
    prompt: 'Dolphio swears a lucky emerald comet will cross the spire tonight and wants to bet the royal tea fund on its exact minute.',
    safeLabel: 'Keep the tea fund safe',
    safeHint: '+60 gold · +25 XP',
    safeRewardGold: 60,
    safeRewardXp: 25,
    safeOutcome: 'Wise stewardship keeps the kettle full and the treasury ledger spotless.',
    boldLabel: 'Back Dolphio’s prediction',
    boldHint: 'High-stakes surprise',
    boldWinGold: 180,
    boldWinXp: 70,
    boldWinOutcome: 'Down to the second! Visiting scholars shower the observatory with patronage gold.',
    boldTwistGold: 20,
    boldTwistXp: 35,
    boldTwistOutcome: 'Turned out to be a very shiny firefly on the lens. Dolphio insists it still counts.',
  },
];

export function getDailyThroneDilemma(dateKey: string): ThroneDilemmaDef {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return THRONE_DILEMMAS[hash % THRONE_DILEMMAS.length]!;
}

export type CaskQualityTier = 'standard' | 'spiced' | 'royal';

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
  qualityTier?: CaskQualityTier | undefined;
  lastTendedDate?: string | null | undefined;
}

export interface CastleVintageBottle {
  id: string;
  name: string;
  tier: 'amber' | 'reserve' | 'vintage';
  startedAt: string;
  uncorkedAt: string;
  daysAged: number;
  qualityTier?: CaskQualityTier | undefined;
}

export interface CastleState {
  discoveredReadingRoom: boolean;
  courtyardBellLastRungDate: string | null;
  courtyardBellTiersClaimed?: {
    date: string;
    tiers: number[];
  } | undefined;
  dailyDecree?: {
    date: string;
    id: RoyalDecreeId;
  } | null | undefined;
  dailyDilemma?: {
    date: string;
    dilemmaId: string;
    choice: 'safe' | 'bold';
    wasTwist: boolean;
    outcomeText: string;
    rewardSummary: string;
  } | null | undefined;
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
    claimedMilestones?: number[] | undefined;
  };
  cellar: {
    activeCasks: CastleCask[];
    uncorkedVintages: CastleVintageBottle[];
  };
  kitchen: {
    cookedTodayCount: number;
    lastCookedDate: string | null;
    totalDishesCooked: number;
    masterworkCounts?: Record<string, number> | undefined;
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
    courtyardBellTiersClaimed: { date: getLocalDateKey(), tiers: [] },
    dailyDecree: null,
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
      claimedMilestones: [],
    },
    cellar: {
      activeCasks: [],
      uncorkedVintages: [],
    },
    kitchen: {
      cookedTodayCount: 0,
      lastCookedDate: null,
      totalDishesCooked: 0,
      masterworkCounts: {},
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

  const rawBellTiers = raw.courtyardBellTiersClaimed;
  const bellTiersToday =
    rawBellTiers && rawBellTiers.date === todayKey && Array.isArray(rawBellTiers.tiers)
      ? rawBellTiers.tiers
      : raw.courtyardBellLastRungDate === todayKey
        ? [5]
        : [];

  const activeDecree =
    raw.dailyDecree && raw.dailyDecree.date === todayKey ? raw.dailyDecree : null;

  return {
    discoveredReadingRoom: Boolean(raw.discoveredReadingRoom),
    courtyardBellLastRungDate: raw.courtyardBellLastRungDate || null,
    courtyardBellTiersClaimed: { date: todayKey, tiers: bellTiersToday },
    dailyDecree: activeDecree,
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
      claimedMilestones: resetAstro
        ? []
        : Array.isArray(astro.claimedMilestones)
          ? astro.claimedMilestones
          : [],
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
      masterworkCounts:
        kitchen.masterworkCounts && typeof kitchen.masterworkCounts === 'object'
          ? kitchen.masterworkCounts
          : {},
    },
    discoveredSecrets: Array.isArray(raw.discoveredSecrets) ? raw.discoveredSecrets : [],
    easterEggLastUsed:
      raw.easterEggLastUsed && typeof raw.easterEggLastUsed === 'object'
        ? raw.easterEggLastUsed
        : {},
  };
}

/**
 * Lightweight synchronous helper for Quests, Dungeon, and Kingdom pages
 * to read today's active Castle Royal Decree & Astronomy Stargazer buffs.
 */
export function getActiveCastleBuffs(): {
  decreeId: RoyalDecreeId | null;
  questGoldMultiplier: number;
  dungeonAtkMultiplier: number;
  dungeonDefMultiplier: number;
  affectionMultiplier: number;
  kitchenDiscount: number;
  stargazerLitToday: boolean;
  atlasXpBonus: number;
} {
  const state = loadCastleStateLocal();
  const today = getLocalDateKey();
  const decreeId = state.dailyDecree?.date === today ? state.dailyDecree.id : null;
  const stargazerLitToday = state.astronomy.lastLitDate === today;
  const atlasCount = state.astronomy.completedAtlas.length;

  return {
    decreeId,
    questGoldMultiplier: decreeId === 'prosperity' ? 1.15 : 1.0,
    dungeonAtkMultiplier: decreeId === 'valor' ? 1.15 : 1.0,
    dungeonDefMultiplier: decreeId === 'valor' ? 1.1 : 1.0,
    affectionMultiplier: decreeId === 'hearth' ? 2.0 : 1.0,
    kitchenDiscount: decreeId === 'hearth' ? 0.5 : 1.0,
    stargazerLitToday,
    atlasXpBonus: Math.min(0.24, atlasCount * 0.02) + (stargazerLitToday ? 0.1 : 0),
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

export const CELLAR_INFUSION_REAGENTS = [
  { id: 'reagent-feverfew', name: 'Feverfew sprig' },
  { id: 'reagent-starflower', name: 'Silver starflower' },
  { id: 'material-deeproot', name: 'Deeproot moss' },
  { id: 'material-dragon-scale', name: 'Dragon scale' },
] as const;

export function getCaskQualityMultiplier(tier?: CaskQualityTier): number {
  if (tier === 'royal') return 2.5;
  if (tier === 'spiced') return 1.5;
  return 1.0;
}

export interface KitchenRecipe {
  id: string;
  name: string;
  costGold: number;
  ingredientId: string;
  ingredientName: string;
  rewardSummary: string;
  masterworkBonus: string;
  effect: 'pet_affection' | 'dungeon_potion' | 'hearth_comfort' | 'fellowship_feast';
  freeWithWellness: boolean;
}

export const KITCHEN_RECIPES: KitchenRecipe[] = [
  {
    id: 'honeyed-apple-tart',
    name: 'Honeyed apple tart',
    costGold: 45,
    ingredientId: 'golden_apple',
    ingredientName: 'Golden apple',
    rewardSummary: '+12% pet affection & +35 exp',
    masterworkBonus: 'Masterwork feast: 2x affection & wakes sleepy citizens',
    effect: 'pet_affection',
    freeWithWellness: true,
  },
  {
    id: 'travelers-oat-ration',
    name: "Traveler's oat ration",
    costGold: 60,
    ingredientId: 'food-grain-sack',
    ingredientName: 'Burlap grain sack',
    rewardSummary: '+1 Health potion for Dungeon',
    masterworkBonus: 'Masterwork feast: +2 Health potions',
    effect: 'dungeon_potion',
    freeWithWellness: true,
  },
  {
    id: 'spiced-hearth-broth',
    name: 'Spiced hearth broth',
    costGold: 35,
    ingredientId: 'fish-red',
    ingredientName: 'Red Fish',
    rewardSummary: '+60 exp & +40 gold comfort boost',
    masterworkBonus: 'Masterwork feast: 2x gold & exp',
    effect: 'hearth_comfort',
    freeWithWellness: false,
  },
  {
    id: 'royal-banquet-platter',
    name: 'Royal banquet platter',
    costGold: 80,
    ingredientId: 'food-salted-beef',
    ingredientName: 'Salted beef',
    rewardSummary: '+15 Honor virtue energy & +50 exp',
    masterworkBonus: 'Masterwork feast: +30 Honor virtue & +100 exp',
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
