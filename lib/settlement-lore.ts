/**
 * Deterministic Valoreth settlement lore generator.
 * Gives every placed city, megapolis, town, settlement, and abbey its own
 * specialty, Valoreth charter subtitle, and Chronicle-reactive frontier dispatch.
 *
 * Copy rules: sentence case, dry British wit, clear readable English, zero em dashes.
 */

import { getCurrentChapter } from '@/lib/chronicles-data';

export type SettlementKind = 'settlement' | 'town' | 'city' | 'megapolis' | 'abbey';

export interface SettlementLore {
  charterSubtitle: string;
  specialtyLabel: string;
  specialtyNote: string;
  dispatch: string;
  chapterTitle: string;
}

interface LoreProfile {
  specialtyLabel: string;
  charterSubtitle: string;
  specialtyNote: string;
}

const CITY_PROFILES: LoreProfile[] = [
  {
    specialtyLabel: 'Famous for its royal horses',
    charterSubtitle:
      'A proud frontier city of Valoreth, famous across the realm for the swift horses bred at its royal stables.',
    specialtyNote:
      'Couriers from Castle Valoreth swap mounts here first. Even Buldour admits the saddles are stitched properly.',
  },
  {
    specialtyLabel: 'Famous for Ember\'s Anvil',
    charterSubtitle:
      'A walled Valoreth stronghold best known for its dragonfire forge, where steel is tempered for the Dungeon Keep.',
    specialtyNote:
      'The smiths ring hammers from dawn till dusk, keeping blades sharp for anyone pushing past the fog.',
  },
  {
    specialtyLabel: 'Famous for The Dragon\'s Rest inn',
    charterSubtitle:
      'A lively charter city whose famous inn has kept its hearth burning since Queen Valandriel signed the first road.',
    specialtyNote:
      'Travellers detour half a day just for the spiced stew, dry boots, and quiet gossip from the capital.',
  },
  {
    specialtyLabel: 'Famous for its caravan market',
    charterSubtitle:
      'A busy Valoreth trading city where airship captains and road merchants barter Ether cargo, scrolls, and honest fruit.',
    specialtyNote:
      'If a rare blueprint or jar of alchemy salt exists on the frontier, someone in this square is haggling over it.',
  },
  {
    specialtyLabel: 'Famous for its lantern towers',
    charterSubtitle:
      'A high-walled city of Castle Valoreth, built with tall amber bell-towers that keep the fog of The Unfinished at bay.',
    specialtyNote:
      'On clear evenings the watchmen can signal straight back to the capital with a single shuttered lamp.',
  },
  {
    specialtyLabel: 'Famous for its mapmakers',
    charterSubtitle:
      'A scholarly frontier city where royal cartographers chart every new road and meadow you clear on the Realm.',
    specialtyNote:
      'Turtoisy sends ink crates here every month and still complains that they draw the hills too steep.',
  },
  {
    specialtyLabel: 'Famous for its dry granaries',
    charterSubtitle:
      'A dependable Valoreth supply city whose stone storehouses keep airship crews and scouts fed through winter.',
    specialtyNote:
      'Nothing glamorous, perhaps, but every long streak runs better when the bread is warm and the roof does not leak.',
  },
  {
    specialtyLabel: 'Famous for its stonecutters',
    charterSubtitle:
      'A sturdy citadel raised by masons who studied Buldour\'s old rulebook and refuse to leave a single stone crooked.',
    specialtyNote:
      'The gatehouse arch is said to be so level that builders use it to check their own measuring rods.',
  },
];

const MEGAPOLIS_PROFILES: LoreProfile[] = [
  {
    specialtyLabel: 'Famous for its six guild markets',
    charterSubtitle:
      'A grand frontier capital under Castle Valoreth, celebrated for its six bustling trade districts and triple-ringed walls.',
    specialtyNote:
      'Merchants travel for weeks to rent a single stall here, and the harbour bells never quite stop ringing.',
  },
  {
    specialtyLabel: 'Famous for its Ether spires',
    charterSubtitle:
      'A towering megapolis lit by habit-forged Ether lanterns, holding back the grey mist for miles in every direction.',
    specialtyNote:
      'Even Queen Valandriel\'s old architects would have raised an eyebrow at how busy these avenues have grown.',
  },
  {
    specialtyLabel: 'Famous for its master armourers',
    charterSubtitle:
      'A colossal walled city where legendary smiths, apothecaries, and scroll-scribes outfit heroes bound for deep dungeons.',
    specialtyNote:
      'Locals joke that you can walk in wearing a borrowed tunic and leave looking ready to argue with King Necrion.',
  },
  {
    specialtyLabel: 'Famous for its grand royal stables',
    charterSubtitle:
      'A vast Valoreth metropolis famous for its prized warhorses, crowded taverns, and relentless frontier commerce.',
    specialtyNote:
      'Every major caravan route on the Realm meets at these gates before heading home to Castle Valoreth.',
  },
];

const TOWN_PROFILES: LoreProfile[] = [
  {
    specialtyLabel: 'Famous for its cosy hearth inn',
    charterSubtitle:
      'A welcoming Valoreth market town famous for its timber tavern, warm soup, and remarkably dry guest beds.',
    specialtyNote:
      'Weary scouts swear the kettle here boils faster than anywhere else on the frontier.',
  },
  {
    specialtyLabel: 'Famous for its sturdy riding ponies',
    charterSubtitle:
      'A lively crossroads town known for its reliable stables, where Valoreth couriers change horses before dusk.',
    specialtyNote:
      'The ponies are small, stubborn, and completely unfazed by mud, snow, or low-hanging fog.',
  },
  {
    specialtyLabel: 'Famous for its morning market',
    charterSubtitle:
      'A cheerful trading town on the Valoreth road, prized for honest bargains, fresh apples, and loud greengrocers.',
    specialtyNote:
      'Show up early and you get first pick of travel rations before the airship crews buy the stalls clean.',
  },
  {
    specialtyLabel: 'Famous for its lantern makers',
    charterSubtitle:
      'A tidy frontier town whose glassblowers craft the amber lamps that guide travellers through the fog of The Unfinished.',
    specialtyNote:
      'Every porch hangs a spare wick by the door, just in case a late rider comes trotting in.',
  },
  {
    specialtyLabel: 'Famous for its quiet tea-house',
    charterSubtitle:
      'A pleasant Valoreth town where scribes and travellers stop for mint tea and a breather between long marches.',
    specialtyNote:
      'Turtoisy visits whenever the ledgers at Castle Valoreth grow taller than his shell.',
  },
  {
    specialtyLabel: 'Famous for its river bridge',
    charterSubtitle:
      'A busy crossing town kept thriving by steady Ether caravans and travellers heading out across the Realm.',
    specialtyNote:
      'The bridge warden still insists on greeting every passer-by by name, even when he guesses wrong.',
  },
  {
    specialtyLabel: 'Famous for its copper weathervanes',
    charterSubtitle:
      'A breezy hillside town of clever tinkerers who can tell by the wind when an airship is inbound from Valoreth.',
    specialtyNote:
      'Half the rooftops spin like clockwork, and the other half are still arguing over which way north is.',
  },
  {
    specialtyLabel: 'Famous for its apprentice smiths',
    charterSubtitle:
      'A hardworking market town where young blacksmiths mend horseshoes, sharpen axes, and charge fair prices.',
    specialtyNote:
      'Not as grand as Ember\'s Anvil, perhaps, but they will have your cart wheel fixed before your tea cools.',
  },
];

const SETTLEMENT_PROFILES: LoreProfile[] = [
  {
    specialtyLabel: 'Famous for its fresh pine timber',
    charterSubtitle:
      'A newly staked frontier settlement where Buldour\'s survey pegs are still fresh and the fog has just pulled back.',
    specialtyNote:
      'Every plank smells of pine resin, and the locals are unreasonably proud of their brand-new gatepost.',
  },
  {
    specialtyLabel: 'Famous for its roaring hearth',
    charterSubtitle:
      'A snug border outpost built around one generous tavern fire, a trading bench, and a stubborn refusal to stay small.',
    specialtyNote:
      'There are only a handful of roofs so far, yet somehow there is always room for one more traveller.',
  },
  {
    specialtyLabel: 'Famous for its tough frontier mules',
    charterSubtitle:
      'A plucky little settlement whose small stables raise the most sure-footed pack mules on the outer Realm.',
    specialtyNote:
      'They will carry a week\'s worth of stone blocks up a hill, provided you bring an apple.',
  },
  {
    specialtyLabel: 'Famous for its barter wagons',
    charterSubtitle:
      'A lively frontier post where passing traders swap timber, iron nails, and dried berries straight off the tailgate.',
    specialtyNote:
      'No fancy marble counters here, just quick handshakes and fair coin under the open sky.',
  },
  {
    specialtyLabel: 'Famous for its cold stone well',
    charterSubtitle:
      'A cheerful Valoreth hamlet built around a deep spring whose cold water draws every scout for miles around.',
    specialtyNote:
      'Locals claim one cup clears the head faster than an hour of lectures from the capital.',
  },
  {
    specialtyLabel: 'Famous for its stubborn baker',
    charterSubtitle:
      'A bright little settlement where a baker lit his oven the morning you placed this tile and refused to close for fog.',
    specialtyNote:
      'You can smell the crusty loaves from two tiles away on a calm morning.',
  },
  {
    specialtyLabel: 'Famous for its painted signposts',
    charterSubtitle:
      'A neat border post whose wooden arrows point half toward Castle Valoreth and half toward your next adventure.',
    specialtyNote:
      'Someone keeps carving tiny encouragement notes onto the back of the mile-markers.',
  },
  {
    specialtyLabel: 'Famous for its ridge lookout',
    charterSubtitle:
      'A watchful frontier settlement perched on high ground to spot where the fog of The Unfinished thins overnight.',
    specialtyNote:
      'The lookout bell rings twice for friendly caravans and once if a sheep wanders onto the road.',
  },
];

const ABBEY_PROFILES: LoreProfile[] = [
  {
    specialtyLabel: 'Famous for its lantern cloister',
    charterSubtitle:
      'A quiet Valoreth abbey whose steady courtyard lamps keep the grey fog of The Unfinished from creeping back.',
    specialtyNote:
      'The monks never rush. They say one honest habit kept today beats ten grand promises made for Monday.',
  },
  {
    specialtyLabel: 'Famous for its herbal tea & bells',
    charterSubtitle:
      'A peaceful hillside abbey where weary heroes trade a noisy afternoon for mint tea, calm focus, and a blessing.',
    specialtyNote:
      'The evening chime can be heard across three tiles of the Realm whenever someone keeps their daily vow.',
  },
  {
    specialtyLabel: 'Famous for its copied Chronicles',
    charterSubtitle:
      'A calm monastery of scribes who preserve Queen Valandriel\'s early charters in neat, unhurried ink.',
    specialtyNote:
      'They leave blank parchment at the back of every ledger, waiting to see what your next streak builds.',
  },
  {
    specialtyLabel: 'Famous for its stone sundial garden',
    charterSubtitle:
      'A serene frontier abbey built around a mossy sundial where even a single finished habit counts as a vow kept.',
    specialtyNote:
      'No grand sermons here, just quiet gratitude for showing up when the day feels heavy.',
  },
  {
    specialtyLabel: 'Famous for its warm bread porch',
    charterSubtitle:
      'A humble abbey on the Valoreth road known for sharing warm loaves, gentle counsel, and steady alms.',
    specialtyNote:
      'Airship crews often leave a few spare coins at the gate before heading out into rough weather.',
  },
  {
    specialtyLabel: 'Famous for its mist-watch tower',
    charterSubtitle:
      'A solitary stone sanctuary keeping quiet vigil over the frontier while Castle Valoreth grows stronger.',
    specialtyNote:
      'The abbot insists that Necrion\'s burnout shadow hates nothing more than a calm, rested mind.',
  },
];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function getChapterDispatch(chapterId: number, locationName: string, kind: SettlementKind): string {
  const place = locationName || 'this outpost';
  if (chapterId <= 2) {
    return kind === 'abbey'
      ? `Word from Castle Valoreth: the fog of The Unfinished still presses close to ${place}, so every small vow kept matters.`
      : `Word from Castle Valoreth: the fog still clings to the outer road near ${place}, and your daily habits are what keep the lamps lit.`;
  }
  if (chapterId <= 4) {
    return `Word from Castle Valoreth: Ether caravans are running regularly to ${place} now, and merchants are finally unpacking their good stock.`;
  }
  if (chapterId <= 6) {
    return `Word from Castle Valoreth: King Necrion's burnout haze has been testing the border, yet ${place} stands steady behind your streak.`;
  }
  if (chapterId <= 8) {
    return `Word from Castle Valoreth: riders report the grey tide is retreating past ${place}, and Queen Valandriel's old roads are clear again.`;
  }
  return `Word from Castle Valoreth: ${place} is now celebrated in the Chronicle as a true beacon of the golden frontier.`;
}

export function getSettlementLore(
  kind: SettlementKind,
  locationName: string,
  playerLevel = 1
): SettlementLore {
  const normalizedName = (locationName || kind).trim().toLowerCase();
  const pool =
    kind === 'megapolis'
      ? MEGAPOLIS_PROFILES
      : kind === 'city'
        ? CITY_PROFILES
        : kind === 'town'
          ? TOWN_PROFILES
          : kind === 'abbey'
            ? ABBEY_PROFILES
            : SETTLEMENT_PROFILES;

  const idx = hashString(`${kind}:${normalizedName}`) % pool.length;
  const profile = pool[idx] ?? pool[0]!;
  const chapter = getCurrentChapter(Math.max(1, playerLevel));

  return {
    charterSubtitle: profile.charterSubtitle,
    specialtyLabel: profile.specialtyLabel,
    specialtyNote: profile.specialtyNote,
    dispatch: getChapterDispatch(chapter.id, locationName, kind),
    chapterTitle: `Chapter ${chapter.id}: ${chapter.title}`,
  };
}
