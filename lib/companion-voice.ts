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

type VoiceArchetype =
  | 'turtoisy'
  | 'flamio'
  | 'buldour'
  | 'penguin'
  | 'valerion'
  | 'sparky'
  | 'wooly'
  | 'fire'
  | 'water'
  | 'earth'
  | 'nature'
  | 'ice';

interface ArchetypeLines {
  restDay: string[];
  atRisk: string[];
  dailyQuip: string[];
  targetHit: string[];
}

const ARCHETYPE_VOICES: Record<VoiceArchetype, ArchetypeLines> = {
  turtoisy: {
    restDay: [
      "Kettle's on. No hurry—even mountains only move a millimeter a century.",
      "A proper rest day is good magic. Let the grey fog wait outside the gate.",
    ],
    atRisk: [
      "Not to rush you, sovereign, though the streak ember is cooling rather quickly.",
      "One modest two-minute habit before midnight holds the whole rhythm together.",
    ],
    dailyQuip: [
      "I walked halfway across the courtyard this morning. Excellent pace, I thought.",
      "Ether listens to steady feet, not frantic sprints. Shall we tick one off before tea?",
      "One stone cleared today beats twenty grand promises left for next Tuesday.",
    ],
    targetHit: [
      "Five habits done. I am nodding slowly with profound approval.",
      "Splendid rhythm today. I shall put the good tea leaves in the pot.",
    ],
  },
  flamio: {
    restDay: [
      "Fine, we'll rest—but only because Turtoisy hid my matches.",
      "Banking the coals for a day. Tomorrow we're back at full flame.",
    ],
    atRisk: [
      "Oi—the streak fire's down to a single spark! Knock out one quick habit!",
      "Don't let the fog win on a technicality. One two-minute habit lights it right back up.",
    ],
    dailyQuip: [
      "Already singed the welcome mat waiting. Ready to tick off a habit or two?",
      "Bet you can't beat yesterday's pace before noon. Go on, prove me wrong.",
      "Fresh Ether makes the forge roar—let's get one on the board.",
    ],
    targetHit: [
      "Five done! Even the blacksmith's chimney is jealous of this heat.",
      "Now that's proper momentum. Necrion's fog didn't stand a chance today.",
    ],
  },
  buldour: {
    restDay: [
      "Even granite settles. Put the mallet down and rest properly.",
      "Good mortar needs a quiet day to cure. Same goes for sovereigns.",
    ],
    atRisk: [
      "Wall's got a loose stone—one small habit before midnight keeps the streak square.",
      "Don't let a week's masonry wobble. One quick check-in holds the line.",
    ],
    dailyQuip: [
      "Checked the east watchtower. Two inches off-plumb, but your ledger looks solid.",
      "Square corners, steady habits. Nothing fancy needed—just show up.",
      "Half my good paving stones went to the Realm frontier. Mind the treasury.",
    ],
    targetHit: [
      "Five habits laid straight and true. Proper stonework, sovereign.",
      "Unshakeable foundation today. Even Montano would nod at that.",
    ],
  },
  penguin: {
    restDay: [
      "I have penciled 'peaceful tea' into the royal ledger. Do enjoy your rest day.",
      "An official day of respite, sovereign. The fog may kindly wait its turn.",
    ],
    atRisk: [
      "Do forgive the intrusion, sovereign, but the streak lantern requires one brief habit before midnight.",
      "A single two-minute Kindling entry will keep the royal record spotless.",
    ],
    dailyQuip: [
      "I adjusted my cravat and polished today's ledger. Shall we begin with an easy one?",
      "The airship quartermaster sent a polite note asking for fresh Ether whenever you're free.",
      "One tidy habit before tea does wonders for the kingdom's morale.",
    ],
    targetHit: [
      "Five habits logged with impeccable form. I've taken the liberty of chilling the lemonade.",
      "Splendidly done, sovereign. I shall file today's ledger under 'Quietly Magnificent.'",
    ],
  },
  valerion: {
    restDay: [
      "Pipe pressure is steady and the sovereign is resting. Inspection passed.",
      "Even the Chief Water Pipe Inspector takes a quiet day off. Mostly.",
    ],
    atRisk: [
      "Alert: streak flow is dropping below regulation levels. One quick habit restores full pressure.",
      "A tiny two-minute check-in before midnight will prevent an embarrassing leak in the streak.",
    ],
    dailyQuip: [
      "Inspected the aqueducts at dawn. Now let's inspect today's habit ledger.",
      "Steady daily flow beats a sudden flood every single time. Trust an expert.",
      "The watermills are running at 98% efficiency. One completed habit should make it 100.",
    ],
    targetHit: [
      "Five habits completed—water pressure and discipline both at peak regulation.",
      "Exemplary output today. I'll note it in the official aqueduct log.",
    ],
  },
  sparky: {
    restDay: [
      "Recharging the coils quietly today. Even lightning takes a breather.",
      "Low-voltage rest day—smart call before the next sprint.",
    ],
    atRisk: [
      "Quick zap! One tiny habit before midnight keeps the whole circuit alive.",
      "Don't let the streak go dark—two minutes is all it takes.",
    ],
    dailyQuip: [
      "Static's crackling over the watchtower—feels like a sharp day for the ledger.",
      "Knock out the easiest habit first and let the momentum do the heavy lifting.",
    ],
    targetHit: [
      "Five habits done—the whole courtyard is practically humming with Ether!",
      "Clean sweep of the daily target. Brilliant pace today.",
    ],
  },
  wooly: {
    restDay: [
      "Pull up a chair by the tavern fire. Rest days are part of the craft.",
      "Warm wool, warm tea, zero guilt. That's how you last the whole season.",
    ],
    atRisk: [
      "Evening's drawing in—one gentle habit keeps your streak warm overnight.",
      "No fuss needed, just one small check-in before the tavern closes at midnight.",
    ],
    dailyQuip: [
      "The Fellowship table was just asking after you. Ready for one calm habit?",
      "Soft steps still cross the whole valley. Pick the lightest habit on your list.",
    ],
    targetHit: [
      "Five done! The tavern hearth is glowing bright for you tonight.",
      "Warm, steady work today—every ally in the circle will feel that boost.",
    ],
  },
  fire: {
    restDay: [
      "Banking the embers for a quiet day. Tomorrow the forge burns brighter.",
    ],
    atRisk: [
      "The streak flame's getting low—one small habit before midnight keeps it lit.",
    ],
    dailyQuip: [
      "A single spark clears more fog than a dozen grand plans. Ready to start?",
    ],
    targetHit: [
      "Five habits done—the hearth fire is roaring cleanly today.",
    ],
  },
  water: {
    restDay: [
      "Calm waters today. Rest well and let the tide reset for tomorrow.",
    ],
    atRisk: [
      "Keep the current moving—one quick habit before midnight holds your streak.",
    ],
    dailyQuip: [
      "Steady drops carve stone. Start with whichever habit feels smoothest today.",
    ],
    targetHit: [
      "Five habits completed—smooth sailing across Valoreth today.",
    ],
  },
  earth: {
    restDay: [
      "Solid ground doesn't rush. Take your rest day with a clear conscience.",
    ],
    atRisk: [
      "Hold the gate—one modest habit before midnight keeps the foundation firm.",
    ],
    dailyQuip: [
      "One stone laid today outlasts ten castles sketched in the clouds.",
    ],
    targetHit: [
      "Five habits laid straight and steady. That's how lasting realms are built.",
    ],
  },
  nature: {
    restDay: [
      "Even ancient oaks rest between seasons. Enjoy a quiet day.",
    ],
    atRisk: [
      "One small habit before midnight keeps your roots growing strong.",
    ],
    dailyQuip: [
      "Small daily care turns a quiet meadow into a thriving sanctuary.",
    ],
    targetHit: [
      "Five habits tended today—the whole kingdom is blooming for it.",
    ],
  },
  ice: {
    restDay: [
      "Cool, calm, and unhurried. A proper rest day keeps the mind sharp.",
    ],
    atRisk: [
      "Don't let the streak frost over—one quick habit before midnight keeps it clear.",
    ],
    dailyQuip: [
      "Crisp focus beats frantic effort. Pick one clear habit and begin.",
    ],
    targetHit: [
      "Five habits finished with clean precision. Well played, sovereign.",
    ],
  },
};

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

function resolveVoiceArchetype(name?: string, type?: string): VoiceArchetype {
  const n = (name || '').toLowerCase();
  if (n.includes('turtoisy')) return 'turtoisy';
  if (n.includes('flamio') || n.includes('embera') || n.includes('vulcana')) return 'flamio';
  if (n.includes('buldour') || n.includes('rockie') || n.includes('montano')) return 'buldour';
  if (n.includes('penguin')) return 'penguin';
  if (n.includes('valerion') || n.includes('divero') || n.includes('flippur')) return 'valerion';
  if (n.includes('sparky')) return 'sparky';
  if (n.includes('wooly') || n.includes('sheep')) return 'wooly';

  const t = (type || '').toLowerCase();
  if (t.includes('fire')) return 'fire';
  if (t.includes('water')) return 'water';
  if (t.includes('earth') || t.includes('rock')) return 'earth';
  if (t.includes('ice')) return 'ice';
  return 'nature';
}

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
  const offset = ctx.variantOffset ?? 0;
  const daySeed = now.getFullYear() * 366 + now.getMonth() * 31 + now.getDate() + offset;
  const archetype = resolveVoiceArchetype(ctx.companionName, ctx.companionType);
  const voice = ARCHETYPE_VOICES[archetype];

  // 1. Honest Rest Day — spoken in this companion's own voice
  if (ctx.isRestDayToday) {
    return pickFromPool(voice.restDay, daySeed);
  }

  // 2. Streak at risk — spoken in this companion's own voice
  if (ctx.isAtRisk) {
    return pickFromPool(voice.atRisk, daySeed);
  }

  // 3. Daily target (5/5+) achieved — alternate between virtue celebration and companion's signature reaction
  if (ctx.completedCount >= 5) {
    const virtueKey = (ctx.topVirtueToday || '').toLowerCase();
    const virtuePool = VIRTUE_TARGET_LINES[virtueKey];
    if (virtuePool && offset % 2 === 0) {
      return pickFromPool(virtuePool, daySeed);
    }
    return pickFromPool(voice.targetHit, daySeed);
  }

  // 4. Kingdom taxes waiting (connects Daily Hub -> Kingdom)
  if ((ctx.collectableTaxesCount || 0) > 0 && ((daySeed % 3 === 1 && ctx.completedCount > 0) || offset % 3 === 1)) {
    const count = ctx.collectableTaxesCount!;
    return `The castle tax collector is tapping his foot—${count} Kingdom ${count === 1 ? 'tile is' : 'tiles are'} ready to harvest.`;
  }

  // 5. Blend companion's distinct personality quips with seasonal + time-of-day dispatches
  if (offset % 2 === 0) {
    return pickFromPool(voice.dailyQuip, daySeed);
  }
  const timeOfDay = getTimeOfDay(now);
  const seasonBucket = SEASONAL_LINES[ctx.season] || SEASONAL_LINES.summer;
  return pickFromPool(seasonBucket[timeOfDay], daySeed);
}
