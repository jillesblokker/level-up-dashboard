export interface HouseCupStandings {
  user_id: string;
  display_name: string;
  title: string;
  is_viewer: boolean;
  categories: Record<string, { points: number; fill: number }>;
  total_points: number;
  categories_won: number;
}

export interface HouseCupCategorySummary {
  category_id: string;
  points: number;
  fill: number;
}

/**
 * Calculates the power 0.6 fill curve for House Cup hourglasses (§5 of spec).
 * fill = clamp(pow(points / 50000, 0.6), 0, 1)
 */
export function calculateFillCurve(points: number): number {
  if (points <= 0) return 0;
  const ratio = Math.min(1, points / 50000);
  const fill = Math.pow(ratio, 0.6);
  return Math.min(1, Math.max(0, fill));
}

export interface VirtueIdentity {
  category: string;
  epithet: string;
  greeting: string;
}

const VIRTUE_IDENTITIES: Record<string, VirtueIdentity> = {
  might: {
    category: 'Might',
    epithet: 'Sword of Might',
    greeting: 'The garrison noticed how steadily you kept your strength this month.',
  },
  knowledge: {
    category: 'Knowledge',
    epithet: 'Keeper of Knowledge',
    greeting: 'Scribes at the archive have been leaving lamps burning late in your honor.',
  },
  honor: {
    category: 'Honor',
    epithet: 'Shield of Honor',
    greeting: 'Word travels fast when a ruler keeps every promise on the ledger.',
  },
  castle: {
    category: 'Castle',
    epithet: 'Warden of Castle',
    greeting: 'The masons say your steady pace reminds them of the old builders.',
  },
  craft: {
    category: 'Craft',
    epithet: 'Master of Craft',
    greeting: 'The glasshouse and workshops smell unusually busy this week.',
  },
  vitality: {
    category: 'Vitality',
    epithet: 'Beacon of Vitality',
    greeting: 'Even the couriers say they can barely keep up with your stride lately.',
  },
  wellness: {
    category: 'Wellness',
    epithet: 'Steward of Wellness',
    greeting: 'The courtyard feels noticeably calmer under your steady hand.',
  },
};

export function getLeadingVirtueIdentity(
  categories: Record<string, { points: number; fill?: number } | number> | null | undefined
): VirtueIdentity | null {
  if (!categories) return null;
  let bestKey: string | null = null;
  let bestPts = 0;
  for (const [key, val] of Object.entries(categories)) {
    const pts = typeof val === 'number' ? val : Number(val?.points || 0);
    if (pts > bestPts) {
      bestPts = pts;
      bestKey = key.toLowerCase();
    }
  }
  if (!bestKey || bestPts <= 0) return null;
  return VIRTUE_IDENTITIES[bestKey] || null;
}

export interface StainedGlassVirtue {
  id: string;
  name: string;
  stainedMain: string;
  stainedDark: string;
  stainedGlint: string;
  shieldBg: string;
  shieldBorder: string;
}

export const HOUSE_CUP_VIRTUES: Record<string, StainedGlassVirtue> = {
  might: {
    id: 'might',
    name: 'Might',
    stainedMain: '#8f2424',
    stainedDark: '#3f0c0c',
    stainedGlint: '#d46b5e',
    shieldBg: '#2e0d0d',
    shieldBorder: '#9e3b3b',
  },
  knowledge: {
    id: 'knowledge',
    name: 'Knowledge',
    stainedMain: '#1b4780',
    stainedDark: '#0a1d38',
    stainedGlint: '#5c93d4',
    shieldBg: '#0c1d36',
    shieldBorder: '#3569ab',
  },
  honor: {
    id: 'honor',
    name: 'Honor',
    stainedMain: '#966d14',
    stainedDark: '#422d04',
    stainedGlint: '#deb752',
    shieldBg: '#2e2107',
    shieldBorder: '#b5892a',
  },
  castle: {
    id: 'castle',
    name: 'Castle',
    stainedMain: '#475766',
    stainedDark: '#1c242b',
    stainedGlint: '#8ea3b8',
    shieldBg: '#1c232b',
    shieldBorder: '#687b8f',
  },
  craft: {
    id: 'craft',
    name: 'Craft',
    stainedMain: '#854318',
    stainedDark: '#3b1a06',
    stainedGlint: '#cf824e',
    shieldBg: '#2b1608',
    shieldBorder: '#a35d2e',
  },
  vitality: {
    id: 'vitality',
    name: 'Vitality',
    stainedMain: '#7d1935',
    stainedDark: '#360715',
    stainedGlint: '#c45c79',
    shieldBg: '#2b0a14',
    shieldBorder: '#9c3351',
  },
  wellness: {
    id: 'wellness',
    name: 'Wellness',
    stainedMain: '#1c5c3d',
    stainedDark: '#092618',
    stainedGlint: '#54a67d',
    shieldBg: '#0a2417',
    shieldBorder: '#2f7d57',
  },
  exploration: {
    id: 'exploration',
    name: 'Exploration',
    stainedMain: '#522870',
    stainedDark: '#230e33',
    stainedGlint: '#9666ba',
    shieldBg: '#1f0e2e',
    shieldBorder: '#744299',
  },
  conquest: {
    id: 'conquest',
    name: 'Conquest',
    stainedMain: '#145461',
    stainedDark: '#07242b',
    stainedGlint: '#4a9dad',
    shieldBg: '#082329',
    shieldBorder: '#287685',
  },
};

export const HOUSE_CUP_VIRTUE_ORDER = [
  'might',
  'knowledge',
  'honor',
  'castle',
  'craft',
  'vitality',
  'wellness',
  'exploration',
  'conquest',
] as const;

export interface VirtueNotchProgress {
  currentTier: string;
  nextTier: string | null;
  nextTarget: number;
  remaining: number;
}

const VIRTUE_TIERS = [
  { name: 'Initiate', target: 0 },
  { name: 'Bronze', target: 1000 },
  { name: 'Silver', target: 5000 },
  { name: 'Gold', target: 15000 },
  { name: 'Paragon', target: 50000 },
];

export function getNextVirtueNotch(points: number): VirtueNotchProgress {
  let currentTier = 'Initiate';
  for (const tier of VIRTUE_TIERS) {
    if (points >= tier.target) {
      currentTier = tier.name;
    } else {
      return {
        currentTier,
        nextTier: tier.name,
        nextTarget: tier.target,
        remaining: Math.max(0, tier.target - points),
      };
    }
  }
  return {
    currentTier: 'Paragon',
    nextTier: null,
    nextTarget: 50000,
    remaining: 0,
  };
}

export function getWeeklyVirtueSpotlight(date: Date = new Date()): StainedGlassVirtue {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const diffDays = Math.floor((date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  const weekNum = Math.floor(diffDays / 7);
  const key = HOUSE_CUP_VIRTUE_ORDER[weekNum % HOUSE_CUP_VIRTUE_ORDER.length] || 'might';
  return HOUSE_CUP_VIRTUES[key]!;
}

export function getSeasonCountdown(date: Date = new Date()): {
  monthName: string;
  daysLeftInMonth: number;
  daysLeftInYear: number;
} {
  const year = date.getFullYear();
  const month = date.getMonth();
  const monthName = date.toLocaleString('en-US', { month: 'long' });
  const endOfMonth = new Date(year, month + 1, 0);
  const daysLeftInMonth = Math.max(1, endOfMonth.getDate() - date.getDate() + 1);
  const endOfYear = new Date(year, 11, 31);
  const daysLeftInYear = Math.max(
    1,
    Math.ceil((endOfYear.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)) + 1
  );
  return { monthName, daysLeftInMonth, daysLeftInYear };
}
