/**
 * Deterministic Valoreth settlement lore & local shop-name generator.
 * Every specialty is grounded strictly in shops and features that actually
 * exist on that page (stables, forge, tavern, market, apothecary, airship route,
 * abbey vows), and each settlement gets its own local shop names.
 *
 * Copy rules: sentence case, dry British wit, clear readable English, zero em dashes.
 */

import { getCurrentChapter } from '@/lib/chronicles-data';

export type SettlementKind = 'settlement' | 'town' | 'city' | 'megapolis' | 'abbey';

export interface LocalShopNames {
  tavern: string;
  marketplace: string;
  forge: string;
  stables: string;
  weapons: string;
  armor: string;
  potions: string;
  scrolls: string;
  artifacts: string;
  food: string;
}

export interface SettlementLore {
  charterSubtitle: string;
  specialtyLabel: string;
  specialtyNote: string;
  dispatch: string;
  chapterTitle: string;
  shopNames: LocalShopNames;
}

const TAVERN_NAMES = [
  "The Dragon's Rest",
  "The Copper Kettle",
  "The Mossy Barrel",
  "The Gilded Hearth",
  "The Crooked Antler",
  "The Wayfarer's Mug",
  "The Warm Lantern Inn",
  "The Sleepy Griffin",
];

const MARKET_NAMES = [
  "Valoreth Caravan Square",
  "Amberfield Market",
  "Highroad Trading Post",
  "Crownscale Bazaar",
  "Old Stone Exchange",
  "Northgate Stalls",
  "Suncrest Market Square",
  "Cobbleway Trading Yard",
];

const FORGE_NAMES = [
  "Ember's Anvil",
  "Ironbark Smithy",
  "Buldour's Foundry",
  "Cinder & Hammer",
  "Redstone Forge",
  "The Tempered Edge",
  "Hearthfire Ironworks",
  "Oakshield Smithy",
];

const STABLE_NAMES = [
  "Royal Stables",
  "Ironhoof Stables",
  "Windrunner Paddocks",
  "Bridle & Saddle Yard",
  "Valoreth Courier Stables",
  "Greycrest Horse Barn",
  "Timberpost Saddlery",
  "Swiftstride Stables",
];

const MEGAPOLIS_WEAPONS_NAMES = [
  "Grand Armory Row",
  "Steelspire Weapons Hall",
  "Valoreth Blade Market",
  "Ironcrown Arsenal",
];

const MEGAPOLIS_ARMOR_NAMES = [
  "Shieldwrights' Quarter",
  "Bastion Plate Exchange",
  "Gilded Mail Market",
  "Buldour's Armour Hall",
];

const MEGAPOLIS_POTIONS_NAMES = [
  "Grand Apothecary Row",
  "Glasshouse Elixirs",
  "Amber Vial Dispensary",
  "Valoreth Draught Hall",
];

const MEGAPOLIS_SCROLLS_NAMES = [
  "Scribe's Charter Arcade",
  "Royal Parchment Stall",
  "Ink & Seal Exchange",
  "Valoreth Scroll Market",
];

const MEGAPOLIS_ARTIFACTS_NAMES = [
  "Relics & Curios Vault",
  "Old Frontier Exchange",
  "Crownlight Curiosities",
  "Sunken Era Traders",
];

const MEGAPOLIS_FOOD_NAMES = [
  "Hearth & Provision Hall",
  "Baker's Row Provisions",
  "Caravan Pantry Market",
  "Spiced Broth & Loaves",
];

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length]!;
}

export function getLocalShopNames(kind: SettlementKind, locationName: string): LocalShopNames {
  const base = `${kind}:${(locationName || kind).trim().toLowerCase()}`;
  return {
    tavern: pick(TAVERN_NAMES, hashString(`${base}:tavern`)),
    marketplace: pick(MARKET_NAMES, hashString(`${base}:market`)),
    forge: pick(FORGE_NAMES, hashString(`${base}:forge`)),
    stables: pick(STABLE_NAMES, hashString(`${base}:stables`)),
    weapons: pick(MEGAPOLIS_WEAPONS_NAMES, hashString(`${base}:weapons`)),
    armor: pick(MEGAPOLIS_ARMOR_NAMES, hashString(`${base}:armor`)),
    potions: pick(MEGAPOLIS_POTIONS_NAMES, hashString(`${base}:potions`)),
    scrolls: pick(MEGAPOLIS_SCROLLS_NAMES, hashString(`${base}:scrolls`)),
    artifacts: pick(MEGAPOLIS_ARTIFACTS_NAMES, hashString(`${base}:artifacts`)),
    food: pick(MEGAPOLIS_FOOD_NAMES, hashString(`${base}:food`)),
  };
}

function buildCityProfile(shops: LocalShopNames, idx: number) {
  const variants = [
    {
      specialtyLabel: `Famous for its horses at ${shops.stables}`,
      charterSubtitle: `A proud Valoreth frontier city, famous across the realm for the swift horses bred at ${shops.stables}.`,
      specialtyNote: `Couriers from Castle Valoreth swap mounts at ${shops.stables} first. Even Buldour admits the saddles are stitched properly.`,
    },
    {
      specialtyLabel: `Famous for steel from ${shops.forge}`,
      charterSubtitle: `A walled Valoreth stronghold best known for ${shops.forge}, where blades and shields are tempered for the Dungeon Keep.`,
      specialtyNote: `The smiths at ${shops.forge} keep hammers ringing from dawn till dusk for heroes pushing past the fog.`,
    },
    {
      specialtyLabel: `Famous for warm stew at ${shops.tavern}`,
      charterSubtitle: `A lively Valoreth charter city built around ${shops.tavern}, whose hearth has not gone cold since the first road was cleared.`,
      specialtyNote: `Travellers detour half a day for dry boots, hot broth, and honest rumours from Castle Valoreth at ${shops.tavern}.`,
    },
    {
      specialtyLabel: `Famous for bargains at ${shops.marketplace}`,
      charterSubtitle: `A busy Valoreth trading city whose reputation rests on ${shops.marketplace}, where caravans unload daily Ether cargo.`,
      specialtyNote: `If a rare scroll, potion reagent, or decent pair of boots exists on the frontier, someone at ${shops.marketplace} is selling it.`,
    },
    {
      specialtyLabel: `Famous for warhorses at ${shops.stables}`,
      charterSubtitle: `A well-kept citadel of Castle Valoreth, celebrated for the hardy frontier steeds trained at ${shops.stables}.`,
      specialtyNote: `Scouts say a horse from ${shops.stables} can trot through winter mud without complaining once.`,
    },
    {
      specialtyLabel: `Famous for rival tales at ${shops.tavern}`,
      charterSubtitle: `A spirited frontier city where allies gather at ${shops.tavern} to compare habit streaks and trade dungeon tips.`,
      specialtyNote: `Turtoisy stops by ${shops.tavern} whenever the paperwork at Castle Valoreth gets taller than his shell.`,
    },
  ];
  return variants[idx % variants.length]!;
}

function buildMegapolisProfile(shops: LocalShopNames, idx: number) {
  const variants = [
    {
      specialtyLabel: `Famous for blades at ${shops.weapons}`,
      charterSubtitle: `A grand Valoreth frontier capital with six trade districts, led by the master smiths of ${shops.weapons}.`,
      specialtyNote: `Dungeon squads visit ${shops.weapons} before deep runs, while ${shops.armor} next door handles the heavy shields.`,
    },
    {
      specialtyLabel: `Famous for elixirs at ${shops.potions}`,
      charterSubtitle: `A towering walled megapolis under Castle Valoreth, renowned for the daily brews stocked at ${shops.potions}.`,
      specialtyNote: `Apothecaries here trade directly with the Grand Apotheca, keeping ${shops.potions} and ${shops.food} busy all week.`,
    },
    {
      specialtyLabel: `Famous for rare finds at ${shops.artifacts}`,
      charterSubtitle: `A colossal trading capital of the outer Realm, best known for the old-era keepsakes displayed at ${shops.artifacts}.`,
      specialtyNote: `Collectors browse ${shops.artifacts} and ${shops.scrolls} for relics recovered from beyond the fog of The Unfinished.`,
    },
    {
      specialtyLabel: `Famous for plate at ${shops.armor}`,
      charterSubtitle: `A triple-walled Valoreth metropolis celebrated for the sturdy shields and heavy plate sold at ${shops.armor}.`,
      specialtyNote: `Locals joke you can walk in wearing a borrowed cloak and leave ${shops.armor} ready to argue with King Necrion.`,
    },
  ];
  return variants[idx % variants.length]!;
}

function buildTownProfile(shops: LocalShopNames, idx: number) {
  const variants = [
    {
      specialtyLabel: `Famous for its cosy inn, ${shops.tavern}`,
      charterSubtitle: `A welcoming Valoreth market town famous for warm soup, dry rooms, and friendly company at ${shops.tavern}.`,
      specialtyNote: `Weary scouts swear the kettle at ${shops.tavern} boils faster than anywhere else on the frontier road.`,
    },
    {
      specialtyLabel: `Famous for sturdy mounts at ${shops.stables}`,
      charterSubtitle: `A lively crossroads town known for ${shops.stables}, where Valoreth couriers change horses before dusk.`,
      specialtyNote: `The ponies at ${shops.stables} are small, stubborn, and completely unfazed by mud, snow, or low fog.`,
    },
    {
      specialtyLabel: `Famous for morning stalls at ${shops.marketplace}`,
      charterSubtitle: `A cheerful Valoreth trading town prized for honest prices, travel rations, and lively haggling at ${shops.marketplace}.`,
      specialtyNote: `Arrive early at ${shops.marketplace} for first pick of supplies before passing airship crews buy the benches clean.`,
    },
    {
      specialtyLabel: `Famous for its Valoreth airship trade`,
      charterSubtitle: `A busy frontier town whose airship trade route keeps alchemy reagents and golden apples flowing back to Castle Valoreth.`,
      specialtyNote: `Crews unload cargo near ${shops.marketplace} and always stop by ${shops.tavern} before lifting off again.`,
    },
    {
      specialtyLabel: `Famous for dry hay and saddles at ${shops.stables}`,
      charterSubtitle: `A dependable market town on the Valoreth road where ${shops.stables} keeps every traveller mounted and provisioned.`,
      specialtyNote: `Between ${shops.stables} and ${shops.marketplace}, there is very little a frontier hero cannot restock here.`,
    },
    {
      specialtyLabel: `Famous for quiet evenings at ${shops.tavern}`,
      charterSubtitle: `A tidy Valoreth town where travellers trade news from Castle Valoreth over warm bread at ${shops.tavern}.`,
      specialtyNote: `Even on quiet days, ${shops.tavern} keeps a spare chair pulled up by the fire for anyone keeping a streak.`,
    },
  ];
  return variants[idx % variants.length]!;
}

function buildSettlementProfile(shops: LocalShopNames, idx: number) {
  const variants = [
    {
      specialtyLabel: `Famous for its roaring hearth at ${shops.tavern}`,
      charterSubtitle: `A snug Valoreth frontier settlement built around ${shops.tavern}, a trading bench, and fresh timber roofs.`,
      specialtyNote: `There are only a handful of cottages so far, yet ${shops.tavern} always finds room for one more traveller.`,
    },
    {
      specialtyLabel: `Famous for frontier mules at ${shops.stables}`,
      charterSubtitle: `A plucky border outpost whose small paddocks at ${shops.stables} raise the most sure-footed mounts on the Realm.`,
      specialtyNote: `The mules at ${shops.stables} will carry stone blocks up any hill, provided you bring an apple.`,
    },
    {
      specialtyLabel: `Famous for honest barter at ${shops.marketplace}`,
      charterSubtitle: `A newly staked frontier settlement where Buldour's survey pegs are still fresh and traders gather at ${shops.marketplace}.`,
      specialtyNote: `No grand marble counters at ${shops.marketplace}, just fair coin, fresh timber, and quick handshakes.`,
    },
    {
      specialtyLabel: `Famous for frontier airship runs`,
      charterSubtitle: `A determined Valoreth outpost pushing back the fog of The Unfinished and linking remote trade back to the capital.`,
      specialtyNote: `Airship captains drop off parchment and reagents near ${shops.marketplace} before heading home to Castle Valoreth.`,
    },
    {
      specialtyLabel: `Famous for trail rations at ${shops.marketplace}`,
      charterSubtitle: `A bright little settlement where frontier merchants keep ${shops.marketplace} open in fog, frost, or rain.`,
      specialtyNote: `Scouts restock supplies at ${shops.marketplace} and warm their boots at ${shops.tavern} before heading deeper.`,
    },
    {
      specialtyLabel: `Famous for courier stops at ${shops.stables}`,
      charterSubtitle: `A tidy border post on the outer Realm where Castle Valoreth riders change horses at ${shops.stables}.`,
      specialtyNote: `The stablehands at ${shops.stables} know every muddy shortcut back toward the capital.`,
    },
  ];
  return variants[idx % variants.length]!;
}

function buildAbbeyProfile(idx: number) {
  const variants = [
    {
      specialtyLabel: 'Famous for its daily vow of focus',
      charterSubtitle: 'A quiet Valoreth abbey where keeping a single honest habit today earns the abbot\'s benediction.',
      specialtyNote: 'The monks never rush. They say one small vow kept today beats ten grand promises made for Monday.',
    },
    {
      specialtyLabel: 'Famous for its quiet alms porch',
      charterSubtitle: 'A humble frontier sanctuary on the Valoreth road known for steady alms, calm focus, and gentle counsel.',
      specialtyNote: 'Airship crews often leave spare coins at the porch before heading out into rough weather.',
    },
    {
      specialtyLabel: 'Famous for its copied Chronicles',
      charterSubtitle: 'A peaceful abbey of scribes who preserve Queen Valandriel\'s early charters in neat, unhurried ink.',
      specialtyNote: 'They leave blank pages at the back of every ledger, waiting to record what your next streak builds.',
    },
    {
      specialtyLabel: 'Famous for its focus blessings',
      charterSubtitle: 'A serene stone sanctuary where travellers spend earned focus points for lasting clarity and experience.',
      specialtyNote: 'The abbot insists that King Necrion\'s burnout shadow hates nothing more than a calm, rested mind.',
    },
  ];
  return variants[idx % variants.length]!;
}

function getChapterDispatch(chapterId: number, locationName: string, kind: SettlementKind): string {
  const place = locationName || 'this outpost';
  if (chapterId <= 2) {
    return kind === 'abbey'
      ? `Word from Castle Valoreth: the fog of The Unfinished still presses close to ${place}, so every small vow kept matters.`
      : `Word from Castle Valoreth: the fog still clings to the outer road near ${place}, and your daily habits keep the road open.`;
  }
  if (chapterId <= 4) {
    return `Word from Castle Valoreth: Ether caravans are running regularly to ${place} now, and merchants are unpacking their good stock.`;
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
  const seed = hashString(`${kind}:${normalizedName}`);
  const shopNames = getLocalShopNames(kind, locationName);
  const profile =
    kind === 'megapolis'
      ? buildMegapolisProfile(shopNames, seed)
      : kind === 'city'
        ? buildCityProfile(shopNames, seed)
        : kind === 'town'
          ? buildTownProfile(shopNames, seed)
          : kind === 'abbey'
            ? buildAbbeyProfile(seed)
            : buildSettlementProfile(shopNames, seed);

  const chapter = getCurrentChapter(Math.max(1, playerLevel));

  return {
    charterSubtitle: profile.charterSubtitle,
    specialtyLabel: profile.specialtyLabel,
    specialtyNote: profile.specialtyNote,
    dispatch: getChapterDispatch(chapter.id, locationName, kind),
    chapterTitle: `Chapter ${chapter.id}: ${chapter.title}`,
    shopNames,
  };
}

export interface LandmarkPlaque {
  title: string;
  inscription: string;
}

const LANDMARK_PLAQUES: Record<string, { title: string; lines: string[] }> = {
  monument: {
    title: 'Realm monument',
    lines: [
      'Raised three winters before the flood. The mason spelled his own name wrong and blamed the chisel.',
      'An old plaque reads: "Walk ten paces north for a splendid view of a remarkably ordinary bush."',
      'Drakon insisted the plinth be leveled twice. The pigeons remain unimpressed.',
      'Built to honor quiet days kept faithfully when nobody was keeping score.',
    ],
  },
  astral_citadel_monument: {
    title: 'Astral citadel monument',
    lines: [
      'Warm to the touch even in frost. Shello swears it hums softly during clear nights.',
      'Carved from fallen star-slate; locals use its shadow to tell when supper is running late.',
      'A faded mark near the base reads: "Do not lean ladders against the skyward arch."',
    ],
  },
  astral_citadel: {
    title: 'Astral citadel',
    lines: [
      'Once a beacon along Queen Valandriel’s outer road, now lit again by your steady streak.',
      'Its wind-bells ring softly before storms, giving couriers half an hour to find a kettle.',
      'Stonework from three eras meets cleanly at the gate. Buldour still checks the mortar each spring.',
    ],
  },
  watchtower: {
    title: 'Watchtower',
    lines: [
      'The top step creaks on purpose. An old captain insisted it prevented sneaky naps on duty.',
      'Carved into the doorframe: "Fog from the north brings rain. Fog from the east brings tax collectors."',
      'On clear mornings you can spot the smoke from Flamio’s favorite kettle miles away.',
      'Ninety-one stone steps up, and a view worth every breathless grumble.',
    ],
  },
  titan_watchtower: {
    title: 'Titan watchtower',
    lines: [
      'Built high enough to spot the Wyrm’s shadow moving across the valley haze.',
      'A weathered brass horn rests beside the parapet, polished far more often than it is blown.',
      'Scribbled inside the arch: "If the sky turns purple, finish your morning chores briskly."',
    ],
  },
  'stone-quarry': {
    title: 'Stone quarry',
    lines: [
      'Nearly every garden wall in Valoreth began as a stubborn grey lump in this pit.',
      'A tiny cairn marks where Rockie paused for lunch and accidentally founded a landmark.',
      'The chisel marks climb down in tidy rows, recording decades of patient craft.',
    ],
  },
  stone_quarry: {
    title: 'Stone quarry',
    lines: [
      'Nearly every garden wall in Valoreth began as a stubborn grey lump in this pit.',
      'A tiny cairn marks where Rockie paused for lunch and accidentally founded a landmark.',
      'The chisel marks climb down in tidy rows, recording decades of patient craft.',
    ],
  },
  archery: {
    title: 'Archery range',
    lines: [
      'The outer hay bale still holds an arrow fired in an ambitious crosswind four summers ago.',
      'Painted neatly beneath the target line: "Aim for the straw, not the hedge behind it."',
      'Feathers drift into the moat whenever the breeze turns from the hill.',
    ],
  },
  'archery-range': {
    title: 'Archery range',
    lines: [
      'The outer hay bale still holds an arrow fired in an ambitious crosswind four summers ago.',
      'Painted neatly beneath the target line: "Aim for the straw, not the hedge behind it."',
      'Feathers drift into the moat whenever the breeze turns from the hill.',
    ],
  },
};

export function getLandmarkPlaque(tileType: string, x: number, y: number): LandmarkPlaque | null {
  const key = (tileType || '').toLowerCase();
  const entry = LANDMARK_PLAQUES[key];
  if (!entry) return null;
  const idx = hashString(`plaque:${key}:${x}:${y}`) % entry.lines.length;
  return {
    title: entry.title,
    inscription: entry.lines[idx]!,
  };
}
