// Pure types, lore, stat, image, food, and gathering helpers for Citizens

export interface CitizenState {
  active: boolean;
  favorite: boolean;
  lastFedAt: string | null; // ISO String
  activeDays: number; // Duration in days (e.g. 1, 3, 7)
  lastHarvestedAt: string | null; // ISO String
  affection: number;
  level?: number;
  experience?: number;
  lockedReason?: 'expedition' | null | undefined;
  specialization?: 'Tank' | 'Mage' | 'Alchemist' | 'Scout' | undefined;
  loreTitle?: string | undefined;
  equipment?: Partial<Record<'weapon' | 'offhand' | 'armor' | 'relic', any>> | undefined;
  districtRole?: 'Lumbermill' | 'Quarry' | 'ArcaneWorkshop' | 'Barracks' | 'Farm' | 'Harbor' | null | undefined;
}

export interface Citizen {
  id: string; // achievement ID like '001' or 'mythic-[card]-[variant]'
  name: string;
  filename: string; // e.g. 'Flamio.png' or 'Mythic1red.png'
  type: 'fire' | 'water' | 'earth' | 'nature' | 'ice' | 'monster' | 'special';
  greetings: string[];
  scale: number;
  isMythic: boolean;
  cardId?: number | undefined;
  variantId?: number | undefined;
  rarity?: string | undefined;
  variantLabel?: string | undefined;
  // Merged states
  active: boolean;
  favorite: boolean;
  lastFedAt: string | null;
  activeDays: number;
  lastHarvestedAt: string | null;
  affection: number;
  level: number;
  experience: number;
  lockedReason?: 'expedition' | null | undefined;
  specialization?: 'Tank' | 'Mage' | 'Alchemist' | 'Scout' | undefined;
  loreTitle?: string | undefined;
  equipment?: Partial<Record<'weapon' | 'offhand' | 'armor' | 'robe' | 'footwear' | 'mount' | 'relic', any>> | undefined;
  districtRole?: 'Lumbermill' | 'Quarry' | 'ArcaneWorkshop' | 'Barracks' | 'Farm' | 'Harbor' | null | undefined;
}

export function getCitizenEffectiveStats(citizen: Citizen): { atk: number; def: number; spd: number; gearScore: number } {
  const level = citizen.level || 1;
  const isMythic = Boolean(citizen.isMythic || citizen.id?.startsWith('mythic-'));
  let baseAtk = (isMythic ? 22 : 10) + level * 3;
  let baseDef = (isMythic ? 20 : 8) + level * 2.5;
  let baseSpd = (isMythic ? 16 : 10) + level * 2;

  const spec = citizen.specialization;
  if (spec === 'Tank') {
    baseAtk = Math.round(baseAtk * 0.9);
    baseDef = Math.round(baseDef * 1.5);
    baseSpd = Math.round(baseSpd * 0.85);
  } else if (spec === 'Mage') {
    baseAtk = Math.round(baseAtk * 1.45);
    baseDef = Math.round(baseDef * 0.85);
    baseSpd = Math.round(baseSpd * 1.15);
  } else if (spec === 'Scout') {
    baseAtk = Math.round(baseAtk * 1.1);
    baseDef = Math.round(baseDef * 0.9);
    baseSpd = Math.round(baseSpd * 1.55);
  } else if (spec === 'Alchemist') {
    baseAtk = Math.round(baseAtk * 1.15);
    baseDef = Math.round(baseDef * 1.15);
    baseSpd = Math.round(baseSpd * 1.1);
  }

  const eq = citizen.equipment || {};
  let equipAtk = 0;
  let equipDef = 0;
  let equipSpd = 0;

  Object.values(eq).forEach((item: any) => {
    if (!item) return;
    const stats = item.stats || {};
    const atk = typeof stats.atk === 'number' ? stats.atk : (typeof stats.attack === 'number' ? stats.attack : 0);
    const def = typeof stats.def === 'number' ? stats.def : (typeof stats.defense === 'number' ? stats.defense : 0);
    const spd = typeof stats.spd === 'number' ? stats.spd : (typeof stats.speed === 'number' ? stats.speed : (typeof stats.movement === 'number' ? stats.movement : 0));
    equipAtk += atk;
    equipDef += def;
    equipSpd += spd;
  });

  const finalAtk = Math.round(baseAtk + equipAtk);
  const finalDef = Math.round(baseDef + equipDef);
  const finalSpd = Math.round(baseSpd + equipSpd);
  const gearScore = Math.round(finalAtk * 2 + finalDef * 1.5 + finalSpd * 3);

  return { atk: finalAtk, def: finalDef, spd: finalSpd, gearScore };
}

export function getCitizenImageSrc(citizen: Citizen): string {
  const isMythic = citizen.isMythic || citizen.id?.startsWith('mythic-') || citizen.filename?.startsWith('Mythic');
  if (isMythic && citizen.filename) {
    const fn = citizen.filename.replace(/\.png$/i, '.webp');
    return `/images/Mythics/${fn}?v=6`;
  }

  // Animal companion citizens
  if (citizen.id?.startsWith('9') || ['sheep.webp', 'horse.webp', 'penguin.webp'].includes(citizen.filename?.toLowerCase() || '')) {
    const fn = citizen.filename 
      ? citizen.filename.replace(/\.png$/i, '.webp') 
      : (citizen.id === '901' ? 'sheep.webp' : citizen.id === '902' ? 'horse.webp' : 'penguin.webp');
    return `/images/Animals/${fn}`;
  }

  // Standard creature citizens
  if (citizen.filename) {
    const fn = citizen.filename.replace(/\.png$/i, '.webp');
    return `/images/creatures/${fn}`;
  }

  return `/images/creatures/${citizen.id}.webp`;
}

const NAMED_CITIZEN_LORE_LINES: Record<string, { idle: string; work: string }> = {
  turtoisy: {
    idle: "Kettle's nearly boiled. One steady habit clears more of The Unfinished than a week of panic.",
    work: "I am supervising at a measured pace. Even Castle Valoreth was not rebuilt before lunch.",
  },
  buldour: {
    idle: "Still missing three granite blocks—Turtoisy swears they went to the Realm frontier.",
    work: "Square corners, honest mortar. If Queen Valandriel wants rushed walls, she can hire someone else.",
  },
  rockie: {
    idle: "Found two pink daisies by the north gate. Buldour still insists they aren't structural.",
    work: "Hauling stone at a sensible rhythm—and taking a proper nap when the bell rings.",
  },
  valerion: {
    idle: "As Chief Water Pipe Inspector, I am pleased to report zero leaks in the courtyard today.",
    work: "Keeping Valoreth's pipes and ledgers running at 100% regulation pressure.",
  },
  flamio: {
    idle: "Only singed one signpost this morning. The blacksmith calls that personal growth.",
    work: "Stoking the hearths cleanly—Drakon gets grumpy if the chimney runs cold.",
  },
  embera: {
    idle: "Warm embers hold the winter fog back far better than frantic midnight shifts.",
    work: "Keeping the flames steady—no running too hot like the old Sunspire days.",
  },
  vulcana: {
    idle: "A calm forge lasts a century. Even I learned to bank the coals after sunset.",
    work: "Tempering Valoreth's steel with real Ether—steady work, zero shortcuts.",
  },
  ignisio: {
    idle: "Promised Turtoisy I wouldn't keep the bellows roaring past tea time anymore.",
    work: "Channeling clean heat for the kingdom's craft—with mandatory rest breaks now.",
  },
  flippur: {
    idle: "The watermills are humming nicely now that nobody's screaming at the gears.",
    work: "Guiding the millstream smoothly so the bakery and harbor stay well supplied.",
  },
  divero: {
    idle: "Scouted the flooded vaults below the keep—quiet waters, rich reagents.",
    work: "Charting the deep canals between Castle Valoreth and the outer Realm.",
  },
  dolpio: {
    idle: "Splashing along the aqueducts while Valerion isn't looking.",
    work: "Keeping the courtyard cisterns fresh and the mood unhurried.",
  },
  dolphio: {
    idle: "Splashing along the aqueducts while Valerion isn't looking.",
    work: "Keeping the courtyard cisterns fresh and the mood unhurried.",
  },
  leaf: {
    idle: "Three new clover shoots by the wall—the grey fog hates a tidy garden.",
    work: "Tending the courtyard beds one small promise at a time.",
  },
  oaky: {
    idle: "Queen Valandriel wanted oak trees by Tuesday. I explained how roots work.",
    work: "Slow timber, deep roots. That is how Valoreth outlasts every storm.",
  },
  seqoio: {
    idle: "Standing watch over the old courtyard—far calmer since the Burnout King took up reading.",
    work: "Guarding the timberlands and reminding younger saplings not to rush.",
  },
  icey: {
    idle: "Wrapped in a wool scarf by the bakery. A snowstorm is only a brisk breeze, really.",
    work: "Keeping the pantry chilled and the streak fires respected.",
  },
  hailey: {
    idle: "Crisp air clears the mind faster than any potion in the Apotheca.",
    work: "Working with quiet precision—every habit counts toward the realm's calm.",
  },
  blizzey: {
    idle: "Standing guard on the north wall so The Unfinished stays outside the moat.",
    work: "Holding the winter perimeter while the citizens rest properly indoors.",
  },
  montano: {
    idle: "Ordinary mornings build mountains. I've seen it happen right here in Valoreth.",
    work: "Setting bedrock deep enough to hold Castle Valoreth for a thousand years.",
  },
  drakon: {
    idle: "The blacksmith's chimney is legally my residence. Do try not to drop dust on my nose.",
    work: "Lending a polite puff of white fire to the district—then straight back to my nap.",
  },
  necrion: {
    idle: "Five honest habits and a mug of tea. Honestly, I feel rather silly about that hundred-chore list.",
    work: "Reviewing the Royal Library ledgers—and making sure nobody skips their rest day.",
  },
  penguin: {
    idle: "Cravat straightened, ledger dusted. Always a pleasure serving Valoreth, sovereign.",
    work: "Keeping the district accounts immaculate and the tea service strictly on time.",
  },
  wooly: {
    idle: "The tavern hearth is warm and the Fellowship table has saved you a chair.",
    work: "Sharing a calm pace with the district—no frantic vows on my watch.",
  },
  sparky: {
    idle: "Crackling gently by the watchtower—ready whenever you enter the Dungeon Keep.",
    work: "Keeping the airship telegraph and workshop humming with fresh Ether.",
  },
  mighty: {
    idle: "Warming up in the courtyard—good form beats rushing every single time.",
    work: "Hauling heavy timber and stone like a proper Tier I champion.",
  },
  knowl: {
    idle: "Polishing my spectacles between chapters in the Royal Library.",
    work: "Cataloguing blueprints and district ledgers with owl-eyed precision.",
  },
  honory: {
    idle: "Standing watch beneath the banners—every quiet promise counts.",
    work: "Keeping the district morale high and every oath honored on time.",
  },
  castelo: {
    idle: "Checking the mortar and the treasury keys—everything in its proper place.",
    work: "Overseeing Valoreth's walls and stores with architectural precision.",
  },
  crafty: {
    idle: "Tuning the anvil and labeling fresh potion vials by the hearth.",
    work: "Forging clean tools and brewing steady supplies for the kingdom.",
  },
  vitality: {
    idle: "Stretching on the ridge path—nothing beats fresh morning air.",
    work: "Running deliveries across Valoreth without even breaking a sweat.",
  },
  wenessy: {
    idle: "Steeping quietly in the warm spring—unhurried minds build lasting kingdoms.",
    work: "Bringing calm focus and steady rhythm to the whole district.",
  },
  exploro: {
    idle: "Scanning the horizon with my spyglass for uncharted islands.",
    work: "Scouting trade routes and frontier supplies for the airship harbor.",
  },
};

export function getCitizenDistrictGreeting(citizen: Citizen): string {
  const role = citizen.districtRole;
  const name = citizen.name || 'Citizen';
  const lowName = name.toLowerCase();

  for (const [key, lines] of Object.entries(NAMED_CITIZEN_LORE_LINES)) {
    if (lowName.includes(key)) {
      return `${name}: "${role ? lines.work : lines.idle}"`;
    }
  }

  if (citizen.isMythic) {
    const title = (citizen.loreTitle || 'mythic ally').toLowerCase();
    if (role === 'Barracks') {
      return `${name}: "As Valoreth's ${title}, I keep the watch steady against the lower keep vaults."`;
    }
    if (role === 'Quarry' || role === 'Lumbermill') {
      return `${name}: "Turtoisy's summoning brought me home—happy to lend polite muscle to the ${role.toLowerCase()}."`;
    }
    if (role) {
      return `${name}: "Quietly serving Valoreth at the ${role.replace(/([A-Z])/g, ' $1').trim().toLowerCase()}—with proper tea breaks."`;
    }
    return `${name}: "Summoned by Turtoisy's cards, staying for the dry roofs and steady company."`;
  }

  if (role === 'Lumbermill') {
    return `${name}: "Cutting seasoned timber for Valoreth's roofs and the harbor airships."`;
  }
  if (role === 'Quarry') {
    return `${name}: "Shaping granite for Buldour's north wall—and watching for Ether veins."`;
  }
  if (role === 'ArcaneWorkshop') {
    return `${name}: "Distilling fresh habit Ether for the Grand Apotheca's shelves."`;
  }
  if (role === 'Farm') {
    return `${name}: "Tending golden grain for the bakery so nobody faces winter on an empty stomach."`;
  }
  if (role === 'Barracks') {
    return `${name}: "Drilling calm, steady stances for the vaults beneath Castle Valoreth."`;
  }
  if (role === 'Harbor') {
    return `${name}: "Checking the mooring ropes—waiting on today's habits to top up the Ether tanks."`;
  }

  if (citizen.greetings && citizen.greetings.length > 0) {
    return `${name}: "${citizen.greetings[0]}"`;
  }
  return `${name}: "Enjoying the clear air over Castle Valoreth now that the grey fog has lifted."`;
}


// Map card types/rarity to habitat types
export const getMythicType = (cardId: number): 'fire' | 'water' | 'earth' | 'nature' | 'ice' | 'monster' | 'special' => {
  switch (cardId) {
    case 1: return 'nature';
    case 2: return 'earth';
    case 3: return 'nature';
    case 4: return 'water';
    case 5: return 'fire';
    case 6: return 'earth';
    case 7: return 'water';
    case 8: return 'fire';
    case 9: return 'special';
    case 10: return 'special';
    default: return 'special';
  }
};

export function calculateDecayedAffection(savedAffection: number, lastFedAt: string | null, activeDays: number): number {
  if (!lastFedAt) return 0;
  const fedTime = new Date(lastFedAt).getTime();
  const durationMs = activeDays * 24 * 60 * 60 * 1000;
  const hungryDurationMs = Math.max(0, Date.now() - (fedTime + durationMs));
  const hungryDays = Math.floor(hungryDurationMs / (24 * 60 * 60 * 1000));
  if (hungryDays > 0) {
    return Math.max(0, savedAffection - hungryDays * 2);
  }
  return savedAffection;
}

export function generateGatherDrop(citizen: Citizen): { id: string; name: string; description: string; type: 'consumable'|'material'; emoji: string; image: string; quantity: number } | null {
  const affection = citizen.affection || 0;
  const dropChance = 0.20 + (affection / 100) * 0.20; // 20% to 40% chance based on affection
  if (Math.random() >= dropChance) return null;
  let gatheredItem = 'food-red';
  let gatheredName = 'Red Fish';
  let gatheredDesc = 'A red fish';
  let gatheredType: 'consumable' | 'material' = 'consumable';
  let gatheredEmoji = '🐟';
  let gatheredImage = '/images/items/food/fish-red.webp';

  // 50% chance it's a biome-specific material, 50% chance it's generic food
  if (Math.random() < 0.50) {
    gatheredType = 'material';
    switch (citizen.type) {
      case 'nature':
        gatheredItem = 'material-logs';
        gatheredName = 'Wooden Logs';
        gatheredDesc = 'Basic building material gathered from the forest.';
        gatheredEmoji = '🪵';
        gatheredImage = '/images/items/materials/material-logs.webp';
        break;
      case 'earth':
        gatheredItem = 'material-stone';
        gatheredName = 'Stone';
        gatheredDesc = 'Sturdy stone gathered from the mountains.';
        gatheredEmoji = '🪨';
        gatheredImage = '/images/items/materials/material-stone.webp';
        break;
      case 'fire':
        gatheredItem = 'material-steel';
        gatheredName = 'Steel';
        gatheredDesc = 'Forged steel gathered near the volcanic vents.';
        gatheredEmoji = '⛓️';
        gatheredImage = '/images/items/materials/material-steel.webp';
        break;
      case 'water':
        gatheredItem = 'material-water';
        gatheredName = 'Water';
        gatheredDesc = 'Fresh water gathered from the lakes.';
        gatheredEmoji = '💧';
        gatheredImage = '/images/items/materials/material-water.webp';
        break;
      case 'ice':
        gatheredItem = 'material-crystal';
        gatheredName = 'Crystal';
        gatheredDesc = 'A shimmering crystal gathered from the frozen peaks.';
        gatheredEmoji = '💎';
        gatheredImage = '/images/items/materials/material-crystal.webp';
        break;
      default:
        gatheredItem = 'material-logs';
        gatheredName = 'Wooden Logs';
        gatheredDesc = 'Basic building material.';
        gatheredEmoji = '🪵';
        gatheredImage = '/images/items/materials/material-logs.webp';
    }
  }
  return { id: gatheredItem, name: gatheredName, description: gatheredDesc, type: gatheredType, emoji: gatheredEmoji, image: gatheredImage, quantity: 1 };
}

// Map food items to active days
export const FOOD_DAYS_MAP: Record<string, number> = {
  // Fish (primary food)
  'fish-red': 1,
  'food-red': 1,
  'food-red-starter': 1,
  'fish-red.webp': 1,
  'fish-bass': 1,
  'red-fish': 1,
  'fish-blue': 3,
  'food-blue': 3,
  'fish-blue.webp': 3,
  'fish-silver': 3,
  'food-silver': 3,
  'fish-silver.webp': 3,
  'fish-golden': 7,
  'food-golden': 7,
  'fish-golden.webp': 7,
  'fish-rainbow': 7,
  'food-rainbow': 7,
  'fish-rainbow.webp': 7,
  // Potions (can also nourish citizens)
  'potion-health': 1,
  'potion-health-starter': 1,
  'potion-mana': 1,
  'potion-mana-starter': 1,
  'potion-stamina': 2,
  'potion-exp': 3,
  'potion-gold': 3,
  // Water (essential nourishment)
  'material-water': 1,
  'water': 1,
};

export function isFoodItem(item: { id?: string; name?: string; type?: string; category?: string; image?: string } | null | undefined): boolean {
  if (!item) return false;
  const rawId = item.id || '';
  const id = rawId.toLowerCase();
  const name = (item.name || '').toLowerCase();
  const type = (item.type || '').toLowerCase();
  const cat = (item.category || '').toLowerCase();
  const img = (item.image || '').toLowerCase();

  if (FOOD_DAYS_MAP[rawId] !== undefined) return true;
  if (FOOD_DAYS_MAP[id] !== undefined) return true;
  const strippedId = id.replace(/\.[^/.]+$/, '').replace(/-item$/, '');
  if (FOOD_DAYS_MAP[strippedId] !== undefined) return true;

  if (id.includes('fish') || name.includes('fish')) return true;
  if (id.startsWith('food-') || id.startsWith('fish-')) return true;
  if (type === 'food' || cat === 'food' || type === 'fish' || cat === 'fish') return true;
  if (img.includes('/food/') || img.includes('fish-') || img.includes('/fish/')) return true;

  return false;
}

export function getFoodActiveDays(itemId: string, item?: { name?: string }): number {
  if (FOOD_DAYS_MAP[itemId] !== undefined) return FOOD_DAYS_MAP[itemId];
  const id = (itemId || '').toLowerCase();
  if (FOOD_DAYS_MAP[id] !== undefined) return FOOD_DAYS_MAP[id];
  const stripped = id.replace(/\.[^/.]+$/, '').replace(/-item$/, '');
  if (FOOD_DAYS_MAP[stripped] !== undefined) return FOOD_DAYS_MAP[stripped];

  const name = (item?.name || '').toLowerCase();
  if (id.includes('rainbow') || name.includes('rainbow') || id.includes('golden') || name.includes('golden')) return 7;
  if (id.includes('silver') || name.includes('silver') || id.includes('blue') || name.includes('blue')) return 3;
  return 1;
}

export function formatFoodDisplayName(
  id: string,
  rawName?: string,
  fallbackEmoji?: string
): { name: string; emoji: string } {
  // Strip file extension (.webp, .png, .jpg, etc.)
  let clean = (rawName || id || '')
    .replace(/\.[a-zA-Z0-9]+$/, '')
    .trim();

  const lower = clean.toLowerCase();

  // 1. Water
  if (lower === 'water' || lower === 'material-water' || lower === 'material water') {
    return { name: 'Water', emoji: '💧' };
  }

  // 2. Potions
  if (lower.includes('potion')) {
    if (lower.includes('health')) return { name: 'Health potion', emoji: '🧪' };
    if (lower.includes('mana')) return { name: 'Mana potion', emoji: '🧪' };
    if (lower.includes('stamina')) return { name: 'Stamina potion', emoji: '🧪' };
    if (lower.includes('gold')) return { name: 'Gold potion', emoji: '🧪' };
    if (lower.includes('exp')) return { name: 'Exp potion', emoji: '🧪' };
    return { name: 'Potion', emoji: '🧪' };
  }

  // 3. Fish (e.g. 'fish-silver', 'Fish Silver', 'silver-fish')
  if (lower.includes('silver') && lower.includes('fish')) {
    return { name: 'Silver fish', emoji: '🐟' };
  }
  if (lower.includes('golden') && lower.includes('fish')) {
    return { name: 'Golden fish', emoji: '🐟' };
  }
  if (lower.includes('gold') && lower.includes('fish')) {
    return { name: 'Golden fish', emoji: '🐟' };
  }
  if (lower.includes('red') && lower.includes('fish')) {
    return { name: 'Red fish', emoji: '🐟' };
  }
  if (lower.includes('blue') && lower.includes('fish')) {
    return { name: 'Blue fish', emoji: '🐟' };
  }
  if (lower.includes('rainbow') && lower.includes('fish')) {
    return { name: 'Rainbow fish', emoji: '🐟' };
  }
  if (lower.includes('bass')) {
    return { name: 'Bass', emoji: '🐟' };
  }
  if (lower === 'fish' || lower === 'fish-food' || lower === 'food-fish') {
    return { name: 'Fish', emoji: '🐟' };
  }

  // 4. Materials
  if (lower.includes('log')) {
    return { name: 'Logs', emoji: '🪵' };
  }
  if (lower.includes('plank')) {
    return { name: 'Planks', emoji: '🪵' };
  }
  if (lower.includes('stone') || lower.includes('rock')) {
    return { name: 'Stone', emoji: '🪨' };
  }
  if (lower.includes('crystal')) {
    return { name: 'Crystal', emoji: '💎' };
  }
  if (lower.includes('steel') || lower.includes('iron')) {
    return { name: 'Iron ore', emoji: '🪙' };
  }
  if (lower.includes('grain') || lower.includes('wheat')) {
    return { name: 'Grain', emoji: '🌾' };
  }

  // 5. Fallback cleanup: remove prefixes like 'material-', 'food-', 'item-'
  clean = clean
    .replace(/^(material|food|item)[-_ ]+/i, '')
    .replace(/[-_]+/g, ' ')
    .trim();

  // Invert "fish <color>" -> "<color> fish" if present
  const fishMatch = clean.match(/^fish\s+([a-zA-Z]+)$/i);
  if (fishMatch) {
    clean = `${fishMatch[1]} fish`;
  }

  // Sentence case: Capitalize only the first letter
  const formattedName = clean.length > 0
    ? clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase()
    : 'Food';

  let emoji = fallbackEmoji && fallbackEmoji !== '📦' ? fallbackEmoji : '🍖';
  if (lower.includes('fish')) emoji = '🐟';
  else if (lower.includes('potion')) emoji = '🧪';
  else if (lower.includes('water')) emoji = '💧';
  else if (lower.includes('log') || lower.includes('wood')) emoji = '🪵';
  else if (lower.includes('stone')) emoji = '🪨';

  return { name: formattedName, emoji };
}

