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
