import { KingdomSeason } from '@/lib/kingdom-seasons';

export interface CompanionVoiceContext {
  companionName?: string | undefined;
  companionType?: string | undefined;
  season: KingdomSeason;
  completedCount: number;
  streakDays: number;
  isAtRisk: boolean;
  isRestDayToday: boolean;
  collectableTaxesCount?: number | undefined;
  topVirtueToday?: string | undefined;
  now?: Date | undefined;
  variantOffset?: number | undefined;
}

const REST_DAY_LINES = [
  "Kettle's on. Even Buldour sets the stone mallet down once a week.",
  "A proper rest day keeps the hearth burning longer than a frantic sprint.",
  "Nothing to prove today—let the fog wait outside the walls until tomorrow.",
];

const AT_RISK_LINES = [
  "The streak ember is getting a bit chilly—one small 2-minute habit keeps the lantern lit.",
  "Evening's creeping over Valoreth. Tick off one tiny habit and we'll call the gate held.",
  "Not to fuss, sovereign, but one quick habit before midnight saves the whole streak.",
];

const VIRTUE_TARGET_LINES: Record<string, string[]> = {
  might: [
    "Five done, led by Might. Even the barracks training dummy looks nervous.",
    "Might carried the day—Necrion's vault guards are quietly locking their doors.",
  ],
  knowledge: [
    "Five done, led by Knowledge. The royal librarian is pretending not to be impressed.",
    "Sharp mind today—fresh pages logged and the fog of The Unfinished just stepped back.",
  ],
  honor: [
    "Five done, led by Honor. Word of your steadiness has already reached the tavern.",
    "Honor in full stride—the Fellowship table will be raising a mug to that.",
  ],
  castle: [
    "Five done, led by Castle. The walls are tidy and the treasury steward is actually smiling.",
    "Orderly work today—when the Castle holds, the whole frontier breathes easier.",
  ],
  craft: [
    "Five done, led by Craft. Tidy handiwork—the guildmasters have nothing to grumble about.",
    "Craft led the ledger today. Even the blacksmith stopped muttering for five seconds.",
  ],
  vitality: [
    "Five done, led by Vitality. Plenty of fuel left in the tank for tomorrow's march.",
    "Strong footing today—Vitality habits keep the whole expedition moving.",
  ],
  wellness: [
    "Five done, led by Wellness. Calm mind, steady hearth—well played, sovereign.",
    "Quiet strength today. Wellness keeps the streak from ever turning to ash.",
  ],
};

const SEASONAL_LINES: Record<KingdomSeason, { morning: string[]; afternoon: string[]; evening: string[] }> = {
  winter: {
    morning: [
      "Frost on the battlements this morning. One quick habit before the tea goes cold?",
      "Snow's drifted against the stables—Turtoisy insists it builds character.",
      "Crisp winter air over Valoreth. A single habit lights the hearth fast.",
    ],
    afternoon: [
      "Quiet snow across the courtyard. The airship crew is waiting on a drop of fresh Ether.",
      "Winter sun's low already—good time to tick off one easy habit and call it progress.",
    ],
    evening: [
      "Snowfall outside, warm fire inside. Wrap up one last modest habit before dusk.",
      "The winter lanterns are lit along the castle wall. Steady pace beats the cold.",
    ],
  },
  spring: {
    morning: [
      "Blossoms are blowing straight into the library again. Fresh start for today's ledger.",
      "Soft spring breeze across the meadows—good morning to get one habit on the board.",
    ],
    afternoon: [
      "Spring clover's sprouting between the paving stones. Buldour is pretending not to notice.",
      "Bright afternoon in Valoreth. One habit now fuels the harbor voyages later.",
    ],
    evening: [
      "Mild spring dusk over the frontier. A calm check-in before the stars come out.",
      "Petals drifting past the watchtower—steady habits keep the season blooming.",
    ],
  },
  summer: {
    morning: [
      "Bright sun over the outer frontier—the airship sails are practically begging for Ether.",
      "Clear summer sky above the keep. Start small and let the day's momentum do the rest.",
    ],
    afternoon: [
      "Warm afternoon in the courtyard. Even a 2-minute Kindling habit counts as honest work.",
      "High summer across the Realm—plenty of daylight left to hit the sweet spot.",
    ],
    evening: [
      "Long golden evening over Valoreth. Wrap up today's ledger at an unhurried pace.",
      "Crickets are out by the moat. One tidy check-in and we're set for tomorrow.",
    ],
  },
  autumn: {
    morning: [
      "Amber leaves all over the courtyard. A crisp morning for steady work and a warm hearth.",
      "Autumn mist is clinging to the outer meadows—one habit pushes it right back.",
    ],
    afternoon: [
      "Harvest carts are rolling past the market stalls. Keep today's ledger moving nicely.",
      "Cool autumn breeze off the harbor. Every habit keeps the airships on schedule.",
    ],
    evening: [
      "Lanterns glowing through the autumn fog. Five honest habits beat twenty frantic vows.",
      "Woodsmoke from the tavern chimney—tidy up today's list and enjoy the evening.",
    ],
  },
};

function getTimeOfDay(now: Date): 'morning' | 'afternoon' | 'evening' {
  const hour = now.getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

function pickFromPool(pool: string[], seed: number): string {
  if (pool.length === 0) return "Steady habits keep Thrivehaven standing strong.";
  return pool[Math.abs(seed) % pool.length]!;
}

export function getCompanionLine(ctx: CompanionVoiceContext): string {
  const now = ctx.now ?? new Date();
  const daySeed = now.getFullYear() * 366 + now.getMonth() * 31 + now.getDate() + (ctx.variantOffset ?? 0);

  // 1. Honest Rest Day
  if (ctx.isRestDayToday) {
    return pickFromPool(REST_DAY_LINES, daySeed);
  }

  // 2. Streak at risk
  if (ctx.isAtRisk) {
    return pickFromPool(AT_RISK_LINES, daySeed);
  }

  // 3. Daily target (5/5+) achieved — celebrate today's leading virtue
  if (ctx.completedCount >= 5) {
    const virtueKey = (ctx.topVirtueToday || '').toLowerCase();
    const virtuePool = VIRTUE_TARGET_LINES[virtueKey];
    if (virtuePool) {
      return pickFromPool(virtuePool, daySeed);
    }
    return "Five habits done—the hearth is lit and the fog of The Unfinished has retreated for the day.";
  }

  // 4. Kingdom taxes waiting (connects Daily Hub -> Kingdom on odd variant/checks)
  if ((ctx.collectableTaxesCount || 0) > 0 && ((daySeed % 2 === 0 && ctx.completedCount > 0) || (ctx.variantOffset ?? 0) % 3 === 1)) {
    const count = ctx.collectableTaxesCount!;
    return `The castle tax collector is tapping his foot—${count} Kingdom ${count === 1 ? 'tile is' : 'tiles are'} ready to harvest.`;
  }

  // 5. Seasonal + time-of-day living world dispatch
  const timeOfDay = getTimeOfDay(now);
  const seasonBucket = SEASONAL_LINES[ctx.season] || SEASONAL_LINES.summer;
  const pool = seasonBucket[timeOfDay];
  return pickFromPool(pool, daySeed);
}
