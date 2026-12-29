import { create } from 'zustand';
import { CREATURE_DEFINITIONS, CreatureDefinition } from '@/lib/creature-mapping';
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager';
import { CARD_TYPES, variantLabel, getMythicName } from '@/lib/pack-generator';
import { getInventory, removeFromInventory, addToInventory } from '@/lib/inventory-manager';
import { gainGold } from '@/lib/gold-manager';
import { loadTileInventory, saveTileInventory } from '@/lib/data-loaders';
import { getClerkToken } from '@/lib/auth-helpers';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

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
    return `/images/Mythics/${fn}?v=4`;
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

interface CitizensStore {
  citizens: Citizen[];
  combatSupporters: string[]; // Active combat supporters (max 2)
  loading: boolean;
  error: string | null;
  isSleepy: boolean;
  offlineCatchup: {
    gold: number;
    items: Record<string, { quantity: number; name: string; emoji: string }>;
  } | null;
  clearOfflineCatchup: () => void;
  loadCitizens: (userId: string) => Promise<void>;
  toggleActive: (userId: string, citizenId: string) => Promise<void>;
  toggleFavorite: (userId: string, citizenId: string) => Promise<void>;
  bulkToggleFavorite: (userId: string, citizenIds: string[], value: boolean) => Promise<void>;
  feedCitizen: (userId: string, citizenId: string, foodItemId: string) => Promise<boolean>;
  harvestCitizen: (userId: string, citizenId: string, multiplier?: number) => Promise<boolean>;
  increaseAffection: (userId: string, citizenId: string, amount: number) => Promise<void>;
  decreaseAffection: (userId: string, citizenId: string, amount: number) => Promise<void>;
  trainCitizen: (userId: string, citizenId: string, foodItemId: string, scrollItemId: string, foodQty?: number, scrollQty?: number) => Promise<{ success: boolean; error?: string; leveledUp?: boolean }>;
  addCitizenExp: (userId: string, citizenId: string, amount: number) => Promise<{ success: boolean; newLevel: number; leveledUp: boolean }>;
  toggleSupporter: (userId: string, citizenId: string) => Promise<void>;
  boostActiveCitizensNourishment: (userId: string, hoursToAdd?: number) => Promise<void>;
  triggerAutopilotHarvest: (userId: string, activePartnerId: string | undefined) => Promise<{ gold: number; items: Record<string, { quantity: number; name: string; emoji: string }>; partnerName: string; count: number } | null>;
  mergeDuplicateCitizens: (userId: string) => Promise<{ success: boolean; count: number; mergedNames: string[] }>;
  specializeCitizen: (userId: string, citizenId: string, chosenClass: 'Tank' | 'Mage' | 'Alchemist' | 'Scout') => Promise<void>;
  equipCitizen: (userId: string | undefined, citizenId: string, slot: 'weapon' | 'offhand' | 'armor' | 'robe' | 'footwear' | 'mount' | 'relic', item: any) => Promise<void>;
  unequipCitizen: (userId: string | undefined, citizenId: string, slot: 'weapon' | 'offhand' | 'armor' | 'robe' | 'footwear' | 'mount' | 'relic') => Promise<void>;
  hasBanquetHall: boolean;
  unlockBanquetHall: (userId: string) => Promise<{ success: boolean; error?: string }>;
  holdRoyalFeast: (userId: string) => Promise<{ success: boolean; count: number; goldSpent: number; error?: string }>;
  assignDistrictRole: (userId: string, citizenId: string, role: 'Lumbermill' | 'Quarry' | 'ArcaneWorkshop' | 'Barracks' | 'Farm' | 'Harbor' | null) => Promise<void>;
  autoAssignAllIdleCitizens: (userId: string) => Promise<{ success: boolean; assignedCount: number; roles: Record<string, number> }>;
  getCitizenEffectiveStats: (citizen: Citizen) => { atk: number; def: number; spd: number; gearScore: number };
  addCitizenById: (citizenId: string) => Promise<void>;
}

// Map card types/rarity to habitat types
const getMythicType = (cardId: number): 'fire' | 'water' | 'earth' | 'nature' | 'ice' | 'monster' | 'special' => {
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

function calculateDecayedAffection(savedAffection: number, lastFedAt: string | null, activeDays: number): number {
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

function generateGatherDrop(citizen: Citizen): { id: string; name: string; description: string; type: 'consumable'|'material'; emoji: string; image: string; quantity: number } | null {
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

export const useCitizensStore = create<CitizensStore>((set, get) => ({
  citizens: [],
  combatSupporters: [],
  hasBanquetHall: false,
  loading: false,
  error: null,
  isSleepy: false,
  offlineCatchup: null,
  clearOfflineCatchup: () => set({ offlineCatchup: null }),

  loadCitizens: async (userId: string) => {
    if (!userId) return;
    set({ loading: true, error: null });

    try {
      const token = await getClerkToken().catch(() => null);
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

      // Parallel fetches for achievements, mythic cards, citizen preferences, hidden IDs, merged levels, banquet hall unlock, and character stats
      const [achievementsRes, mythicsRes, prefState, hiddenIdsState, mergedLevelsState, charStatsRes, supportersState, banquetHallState] = await Promise.all([
        fetch('/api/achievements', { headers }).catch(() => null),
        fetch('/api/packs/mythics', { headers }).catch(() => null),
        getUserPreference('citizens_state') as Promise<Record<string, CitizenState> | null>,
        getUserPreference('citizens_hidden_ids') as Promise<string[] | null>,
        getUserPreference('citizens_merged_levels') as Promise<Record<string, number> | null>,
        fetch('/api/character-stats', { headers }).catch(() => null),
        getUserPreference('combat_supporters') as Promise<string[] | null>,
        getUserPreference('grand_banquet_hall_unlocked') as Promise<boolean | null>
      ]);

      const isBanquetUnlocked = banquetHallState === true || 
        (typeof window !== 'undefined' && localStorage.getItem('grand_banquet_hall_unlocked') === 'true');

      let isSleepy = false;
      if (charStatsRes && charStatsRes.ok) {
        const statsData = await charStatsRes.json();
        if (statsData.lastCompletedAt) {
          const hoursSinceLastComplete = (Date.now() - new Date(statsData.lastCompletedAt).getTime()) / (1000 * 60 * 60);
          if (hoursSinceLastComplete > 24) {
            isSleepy = true;
          }
        }
      }

      const savedPrefs = prefState || {};
      const combatSupporters = Array.isArray(supportersState) ? supportersState : [];
      const hiddenIdsSet = new Set<string>(Array.isArray(hiddenIdsState) ? hiddenIdsState : []);
      const mergedLevels = mergedLevelsState || {};

      // 1. Get unlocked standard achievement creature IDs (length 3, not starting with '9')
      let unlockedAchievementIds = new Set<string>();
      if (achievementsRes && achievementsRes.ok) {
        const data = await achievementsRes.json();
        const achievementsList = Array.isArray(data) ? data : (data.achievements || []);
        achievementsList.forEach((a: any) => {
          const id = a.achievement_id || a.id;
          if (id && id.length === 3 && !id.startsWith('9')) {
            unlockedAchievementIds.add(id);
          }
        });
      }

      // Check if Crypto (019) is discovered in local preferences or creature store
      try {
        const cryptoUnlocked = (await getUserPreference('thrivehaven_crypto_unlocked')) === true ||
          (typeof window !== 'undefined' && localStorage.getItem('thrivehaven_crypto_unlocked') === 'true');
        if (cryptoUnlocked) {
          unlockedAchievementIds.add('019');
        }
      } catch {}

      try {
        const { useCreatureStore } = await import('./creatureStore');
        const discovered = useCreatureStore.getState().discoveredCreatures || [];
        discovered.forEach((id) => unlockedAchievementIds.add(id));
      } catch {}

      // Unlock Mastery tier creatures (022-029) whenever their attribute has ascended at least Tier 1
      try {
        const { MASTERY_CREATURES } = await import('@/lib/mastery-engine');
        const rawMastery = await getUserPreference('mastery_sub_stats_v1');
        if (Array.isArray(rawMastery)) {
          rawMastery.forEach((sub: any) => {
            const attrId = sub?.parentAttributeId as keyof typeof MASTERY_CREATURES | undefined;
            const history = Array.isArray(sub?.tierHistory) ? sub.tierHistory : [];
            if (attrId && history.length > 0 && MASTERY_CREATURES[attrId]) {
              unlockedAchievementIds.add(MASTERY_CREATURES[attrId].id);
            }
          });
        }
      } catch {}

      // 2. Get unlocked mythic cards
      let unlockedMythics: any[] = [];
      if (mythicsRes && mythicsRes.ok) {
        const data = await mythicsRes.json();
        unlockedMythics = data.mythics || [];
      }

      // Build raw citizens list
      const rawCitizens: Citizen[] = [];

      // Add unlocked achievement creatures
      Object.keys(CREATURE_DEFINITIONS).forEach((id) => {
        if (id.startsWith('9')) return; // Exclude animal companions
        if (unlockedAchievementIds.has(id)) {
          const def = CREATURE_DEFINITIONS[id]!;
          const rawState: CitizenState = savedPrefs[id] || {
            active: false,
            favorite: false,
            lastFedAt: null,
            activeDays: 0,
            lastHarvestedAt: null,
            affection: 0,
            level: 1,
            experience: 0
          };
          const state = {
            ...rawState,
            affection: calculateDecayedAffection(rawState.affection || 0, rawState.lastFedAt, rawState.activeDays),
            level: rawState.level || 1,
            experience: rawState.experience || 0
          };

          const defaultClass = def.defaultClass || (def.type === 'special' ? 'Mage' : def.type === 'ice' ? 'Scout' : 'Tank');
          rawCitizens.push({
            id,
            name: def.name,
            filename: def.filename,
            type: def.type,
            greetings: def.greetings,
            scale: def.scale,
            isMythic: false,
            loreTitle: def.loreTitle,
            ...state,
            specialization: state.specialization || defaultClass
          });
        }
      });

      // Add unlocked mythic cards with unique instance IDs
      unlockedMythics.forEach((m: any, idx: number) => {
        const cardId = parseInt(m.card_id);
        const variantId = parseInt(m.variant_id);
        const cardDef = CARD_TYPES.find((c) => c.number === cardId);
        if (!cardDef) return;

        const colorNames = ['red', 'green', 'blue', 'white', 'black'];
        const colorName = colorNames[variantId] || 'red';
        const citizenId = m.id ? `mythic-${m.id}` : `mythic-${cardId}-${variantId}-${idx}`;
        const rawState: CitizenState = savedPrefs[citizenId] || savedPrefs[`mythic-${cardId}-${variantId}`] || {
          active: false,
          favorite: false,
          lastFedAt: null,
          activeDays: 0,
          lastHarvestedAt: null,
          affection: 0,
          level: 1,
          experience: 0
        };
        const state = {
          ...rawState,
          affection: calculateDecayedAffection(rawState.affection || 0, rawState.lastFedAt, rawState.activeDays),
          level: rawState.level || 1,
          experience: rawState.experience || 0
        };

        const getMythicDefaults = (cId: number): { defaultClass: 'Tank' | 'Mage' | 'Alchemist' | 'Scout'; loreTitle: string } => {
          switch (cId) {
            case 1: return { defaultClass: 'Tank', loreTitle: 'Labyrinth champion' };
            case 2: return { defaultClass: 'Tank', loreTitle: 'Catapult engineer' };
            case 3: return { defaultClass: 'Scout', loreTitle: 'Fleet admiral' };
            case 4: return { defaultClass: 'Mage', loreTitle: 'Abyssal warden' };
            case 5: return { defaultClass: 'Scout', loreTitle: 'Sky hunter' };
            case 6: return { defaultClass: 'Mage', loreTitle: 'Elemental striker' };
            case 7: return { defaultClass: 'Tank', loreTitle: 'Iron colossus' };
            case 8: return { defaultClass: 'Tank', loreTitle: 'Regen vanguard' };
            case 9: return { defaultClass: 'Alchemist', loreTitle: 'Rebirth spirit' };
            case 10: return { defaultClass: 'Tank', loreTitle: 'Ocean sovereign' };
            default: return { defaultClass: 'Tank', loreTitle: 'Mythic guardian' };
          }
        };

        const mythicMeta = getMythicDefaults(cardId);

        rawCitizens.push({
          id: citizenId,
          name: getMythicName(cardId, variantId),
          filename: `Mythic${cardId}${colorName}.webp`,
          type: getMythicType(cardId),
          greetings: [
            `Turtoisy's summoning card brought me to Valoreth as ${mythicMeta.loreTitle.toLowerCase()}. Remarkably dry roofs here—I approve.`,
            "Polite manners and steady daily habits—that is how a lasting kingdom is kept.",
            "Whenever the fog of The Unfinished creeps past the gate, I am ready, sovereign."
          ],
          scale: 0.95,
          isMythic: true,
          cardId,
          variantId,
          rarity: cardDef.rarity,
          variantLabel: variantLabel(cardId, variantId),
          loreTitle: mythicMeta.loreTitle,
          ...state,
          specialization: state.specialization || mythicMeta.defaultClass
        });
      });

      // Group citizens by species key and apply merged levels / hidden filters
      const groupedBySpecies: Record<string, Citizen[]> = {};
      rawCitizens.forEach(c => {
        const speciesKey = (c.filename || c.name).toLowerCase();
        if (!groupedBySpecies[speciesKey]) groupedBySpecies[speciesKey] = [];
        groupedBySpecies[speciesKey].push(c);
      });

      const updatedCitizens: Citizen[] = [];

      for (const [speciesKey, group] of Object.entries(groupedBySpecies)) {
        const unhiddenGroup = group.filter(c => !hiddenIdsSet.has(c.id));
        const isSpeciesMerged = mergedLevels[speciesKey] !== undefined || (group.length > 1 && unhiddenGroup.length < group.length);

        if (isSpeciesMerged) {
          const targetGroup = unhiddenGroup.length > 0 ? unhiddenGroup : group;
          const primary = [...targetGroup].sort((a, b) => (b.active ? 100 : 0) + (b.level || 1) - ((a.active ? 100 : 0) + (a.level || 1)))[0]!;
          const rawTotalLevel = mergedLevels[speciesKey] || group.reduce((sum, c) => sum + (c.level || 1), 0);
          const totalLevel = rawTotalLevel > 100 ? Math.min(100, Math.max(1, Math.floor(rawTotalLevel / 100))) : Math.min(100, Math.max(1, rawTotalLevel));
          const totalExp = group.reduce((sum, c) => sum + (c.experience || 0), 0);
          const maxAffection = Math.max(...group.map(c => c.affection || 0));

          updatedCitizens.push({
            ...primary,
            level: totalLevel,
            experience: totalExp,
            affection: maxAffection
          });
        } else {
          unhiddenGroup.forEach(c => updatedCitizens.push(c));
        }
      }

      let totalOfflineGold = 0;
      const offlineItems: Record<string, { quantity: number; name: string; emoji: string }> = {};
      let hadOfflineGathering = false;

      if (!isSleepy) {
         updatedCitizens.forEach(citizen => {
            if (citizen.active && isHarvestReady(citizen) && citizen.lastHarvestedAt) {
               const baseGold = citizen.isMythic
                 ? Math.floor(Math.random() * 36) + 40
                 : Math.floor(Math.random() * 11) + 15;
               
               totalOfflineGold += baseGold;
               
               const drop = generateGatherDrop(citizen);
               if (drop) {
                 const existingItem = offlineItems[drop.id];
                 if (existingItem) {
                   existingItem.quantity += drop.quantity;
                 } else {
                   offlineItems[drop.id] = drop;
                 }
               }
               
               citizen.lastHarvestedAt = new Date().toISOString();
               hadOfflineGathering = true;
            }
         });
      }

      let offlineCatchup = null;
      if (hadOfflineGathering) {
         const citizenPrefs: Record<string, CitizenState> = {};
          updatedCitizens.forEach((c) => {
            citizenPrefs[c.id] = {
              active: c.active,
              favorite: c.favorite,
              lastFedAt: c.lastFedAt,
              activeDays: c.activeDays,
              lastHarvestedAt: c.lastHarvestedAt,
              affection: c.affection || 0,
              level: c.level || 1,
              experience: c.experience || 0,
            };
          });
         setUserPreference('citizens_state', citizenPrefs).catch(console.error);

         if (totalOfflineGold > 0) gainGold(totalOfflineGold, 'offline-catchup').catch(console.error);
         Object.values(offlineItems).forEach(item => {
           addToInventory(userId, item as any).catch(console.error);
         });

         offlineCatchup = {
           gold: totalOfflineGold,
           items: offlineItems
         };
      }

      set({ citizens: updatedCitizens, combatSupporters, hasBanquetHall: isBanquetUnlocked, isSleepy, offlineCatchup, loading: false });
    } catch (error: any) {
      console.error('Failed to load citizens:', error);
      set({ error: error.message || 'Failed to load citizens', loading: false });
    }
  },

  toggleActive: async (userId: string, citizenId: string) => {
    const { citizens } = get();
    const updated = citizens.map((c) =>
      c.id === citizenId ? { ...c, active: !c.active } : c
    );

    // Save preferences
    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs);
  },

  toggleFavorite: async (userId: string, citizenId: string) => {
    const { citizens } = get();
    const updated = citizens.map((c) =>
      c.id === citizenId ? { ...c, favorite: !c.favorite } : c
    );

    // Save preferences
    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs);
  },

  bulkToggleFavorite: async (userId: string, citizenIds: string[], value: boolean) => {
    const { citizens } = get();
    const idSet = new Set(citizenIds);
    const updated = citizens.map((c) =>
      idSet.has(c.id) ? { ...c, favorite: value } : c
    );

    // Build and write prefs in a single operation — no race condition
    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs);
  },

  feedCitizen: async (userId: string, citizenId: string, foodItemId: string) => {
    const { citizens } = get();
    const citizen = citizens.find((c) => c.id === citizenId);
    if (!citizen) return false;

    let hasFood = false;
    const cleanId = foodItemId.toLowerCase().replace(/\.[^/.]+$/, '').replace(/-item$/, '');
    const targetName = formatFoodDisplayName(foodItemId).name.toLowerCase();

    // 1. Try to find and deduct from player inventory first
    try {
      const inventory = await getInventory(userId);
      const invItem = inventory.find(
        (i) => (
          i.id === foodItemId || 
          i.id.toLowerCase() === foodItemId.toLowerCase() || 
          i.id.toLowerCase().replace(/\.[^/.]+$/, '').replace(/-item$/, '') === cleanId ||
          formatFoodDisplayName(i.id, i.name).name.toLowerCase() === targetName
        ) && (i.quantity || 0) > 0
      );

      if (invItem) {
        hasFood = true;
        await removeFromInventory(userId, invItem.id, 1);
        if (typeof window !== 'undefined') {
          try {
            const localItems = JSON.parse(localStorage.getItem('kingdom-tile-items') || '[]');
            const idx = localItems.findIndex((it: any) => 
              it.id === invItem.id || 
              it.id === foodItemId || 
              (it.id && it.id.toLowerCase().replace(/\.[^/.]+$/, '') === cleanId) ||
              (it.id && formatFoodDisplayName(it.id, it.name).name.toLowerCase() === targetName)
            );
            if (idx >= 0) {
              if ((localItems[idx].quantity || 1) > 1) {
                localItems[idx].quantity -= 1;
              } else {
                localItems.splice(idx, 1);
              }
              localStorage.setItem('kingdom-tile-items', JSON.stringify(localItems));
            }
          } catch {}
        }
      }
    } catch (e) {
      console.warn('Error checking player inventory in feedCitizen:', e);
    }

    // 2. If not found in player inventory, check tile inventory (e.g. water or tile resources)
    if (!hasFood) {
      try {
        const tileInv = await loadTileInventory(userId);
        const dbKey = foodItemId === 'material-water' ? 'water' : foodItemId;
        const itemKey = tileInv[dbKey]
          ? dbKey
          : tileInv[foodItemId]
          ? foodItemId
          : Object.keys(tileInv).find(
              (k) =>
                k.toLowerCase() === foodItemId.toLowerCase() ||
                k.toLowerCase() === dbKey.toLowerCase() ||
                k.toLowerCase().replace(/\.[^/.]+$/, '') === cleanId ||
                formatFoodDisplayName(k).name.toLowerCase() === targetName
            );

        if (itemKey && tileInv[itemKey]) {
          const currentQty =
            typeof tileInv[itemKey] === 'number'
              ? tileInv[itemKey]
              : tileInv[itemKey].quantity ?? 0;

          if (currentQty > 0) {
            hasFood = true;
            const newQty = currentQty - 1;
            if (typeof tileInv[itemKey] === 'number') {
              if (newQty <= 0) {
                delete tileInv[itemKey];
              } else {
                tileInv[itemKey] = newQty;
              }
            } else {
              if (newQty <= 0) {
                delete tileInv[itemKey];
              } else {
                tileInv[itemKey].quantity = newQty;
              }
            }
            await saveTileInventory(userId, tileInv);
          }
        }
      } catch (e) {
        console.warn('Error checking tile inventory in feedCitizen:', e);
      }
    }

    // 3. Fallback: check local storage kingdom-tile-items
    if (!hasFood && typeof window !== 'undefined') {
      try {
        const localItems = JSON.parse(localStorage.getItem('kingdom-tile-items') || '[]');
        const idx = localItems.findIndex((it: any) => it.id === foodItemId || (it.id && it.id.toLowerCase().replace(/\.[^/.]+$/, '') === cleanId));
        if (idx >= 0 && (localItems[idx].quantity || 1) > 0) {
          hasFood = true;
          if ((localItems[idx].quantity || 1) > 1) {
            localItems[idx].quantity -= 1;
          } else {
            localItems.splice(idx, 1);
          }
          localStorage.setItem('kingdom-tile-items', JSON.stringify(localItems));
        }
      } catch {}
    }

    if (!hasFood) return false;

    // Update state
    const daysToAdd = getFoodActiveDays(foodItemId);
    const now = new Date().toISOString();

    const updated = citizens.map((c) => {
      if (c.id === citizenId) {
        return {
          ...c,
          lastFedAt: now,
          activeDays: daysToAdd,
        };
      }
      return c;
    });

    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
        specialization: c.specialization,
        loreTitle: c.loreTitle,
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('character-inventory-update'));
      window.dispatchEvent(new Event('tile-inventory-update'));
    }

    // Trigger random encounter check for feed
    try {
      const { checkAndTriggerEncounter } = await import('@/lib/encounter-trigger-service');
      checkAndTriggerEncounter('feed');
    } catch (e) {
      console.warn('Feed encounter check error:', e);
    }

    return true;
  },

  boostActiveCitizensNourishment: async (userId: string, hoursToAdd: number = 4) => {
    const { citizens } = get();
    if (!citizens || citizens.length === 0) return;

    const now = new Date().toISOString();
    const updated = citizens.map((c) => {
      if (c.active) {
        return {
          ...c,
          lastFedAt: now,
          activeDays: Math.min((c.activeDays || 1) + 1, 7),
          affection: Math.min((c.affection || 0) + 1, 100),
        };
      }
      return c;
    });

    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs);
  },

  harvestCitizen: async (userId: string, citizenId: string, multiplier?: number) => {
    const { citizens, isSleepy } = get();
    if (isSleepy) return false; // Prevent harvesting if citizens are sleepy

    const citizen = citizens.find((c) => c.id === citizenId);
    if (!citizen) return false;

    // Calculate reward
    const isMythic = citizen.isMythic;
    const baseGold = isMythic
      ? Math.floor(Math.random() * 36) + 40 // 40-75 gold
      : Math.floor(Math.random() * 11) + 15; // 15-25 gold

    const affection = citizen.affection || 0;
    const affectionScale = 1.0 + (affection / 100) * 0.5; // up to +50% gold

    // Check active alchemy buffs for Double Harvest Draught
    let doubleHarvestActive = false;
    try {
      const activeBuffs = await getUserPreference('active_alchemy_buffs') as any || {};
      if (activeBuffs.doubleHarvestUntil && new Date(activeBuffs.doubleHarvestUntil).getTime() > Date.now()) {
        doubleHarvestActive = true;
      }
    } catch (e) {
      console.error('[Citizens Store] Failed to check double harvest buff:', e);
    }

    const harvestMultiplier = doubleHarvestActive ? 2 : 1;
    const goldAmount = Math.floor(baseGold * affectionScale * (multiplier || 1) * harvestMultiplier);

    // Award gold
    await gainGold(goldAmount, `citizen-collect:${citizen.name}`);

    // Biome-Specific Passive Gathering
    const drop = generateGatherDrop(citizen);
    if (drop) {
      const finalQuantity = drop.quantity * harvestMultiplier;
      await addToInventory(userId, { ...drop, quantity: finalQuantity } as any);
      
      // We don't have a reliable way to show an individual toast here if the UI doesn't know what was gathered,
      // but the old code also just dispatched an event.
      window.dispatchEvent(new CustomEvent('inventory-updated', { detail: { itemId: drop.id } }));
    }

    // Update harvest date
    const now = new Date().toISOString();
    const updated = citizens.map((c) => {
      if (c.id === citizenId) {
        return {
          ...c,
          lastHarvestedAt: now,
        };
      }
      return c;
    });

    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs);

    // Trigger random encounter check for harvest
    try {
      const { checkAndTriggerEncounter } = await import('@/lib/encounter-trigger-service');
      checkAndTriggerEncounter('harvest');
    } catch (e) {
      console.warn('Harvest encounter check error:', e);
    }

    return true;
  },

  triggerAutopilotHarvest: async (userId: string, activePartnerId: string | undefined) => {
    const { citizens, isSleepy } = get();
    if (isSleepy || !activePartnerId) return null;

    const partner = citizens.find((c) => c.id === activePartnerId);
    if (!partner || isCitizenHungry(partner)) return null;

    const harvestable = citizens.filter((c) => c.active && isHarvestReady(c));
    if (harvestable.length === 0) return null;

    let doubleHarvestActive = false;
    try {
      const activeBuffs = await getUserPreference('active_alchemy_buffs') as any || {};
      if (activeBuffs.doubleHarvestUntil && new Date(activeBuffs.doubleHarvestUntil).getTime() > Date.now()) {
        doubleHarvestActive = true;
      }
    } catch (e) {
      console.error('[Citizens Store] Failed to check double harvest buff in autopilot:', e);
    }

    const harvestMultiplier = doubleHarvestActive ? 2 : 1;
    let totalGoldCollected = 0;
    const itemsCollected: Record<string, { quantity: number; name: string; emoji: string }> = {};

    for (const citizen of harvestable) {
      const isMythic = citizen.isMythic;
      const baseGold = isMythic
        ? Math.floor(Math.random() * 36) + 40
        : Math.floor(Math.random() * 11) + 15;
      
      const affection = citizen.affection || 0;
      const affectionScale = 1.0 + (affection / 100) * 0.5; // up to +50% gold
      const goldAmount = Math.floor(baseGold * affectionScale * harvestMultiplier);
      totalGoldCollected += goldAmount;

      const drop = generateGatherDrop(citizen);
      if (drop) {
        const finalQuantity = drop.quantity * harvestMultiplier;
        await addToInventory(userId, { ...drop, quantity: finalQuantity } as any);
        const existing = itemsCollected[drop.id];
        if (existing) {
          existing.quantity += finalQuantity;
        } else {
          itemsCollected[drop.id] = { quantity: finalQuantity, name: drop.name, emoji: drop.emoji };
        }
      }
    }

    // Award all autopilot citizen gold in a single silent transaction (no per-citizen toast spam)
    if (totalGoldCollected > 0) {
      await gainGold(totalGoldCollected, 'autopilot-harvest', { silent: true });
    }

    const now = new Date().toISOString();
    const updated = citizens.map((c) => {
      if (c.active && isHarvestReady(c)) {
        return {
          ...c,
          lastHarvestedAt: now,
        };
      }
      return c;
    });

    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs);

    window.dispatchEvent(new Event('character-inventory-update'));
    window.dispatchEvent(new Event('character-stats-update'));

    return {
      gold: totalGoldCollected,
      items: itemsCollected,
      partnerName: partner.name,
      count: harvestable.length
    };
  },

  addCitizenExp: async (userId: string, citizenId: string, amount: number) => {
    if (!userId || !citizenId || amount <= 0) return { success: false, newLevel: 1, leveledUp: false };
    const { citizens } = get();
    const citizen = citizens.find(c => c.id === citizenId);
    if (!citizen) return { success: false, newLevel: 1, leveledUp: false };

    const currentLvl = citizen.level || 1;
    const currentExp = citizen.experience || 0;
    const totalExp = currentExp + amount;

    // 100 EXP required per level
    const expPerLevel = 100;
    const newLvl = Math.min(100, Math.max(1, currentLvl + Math.floor(totalExp / expPerLevel)));
    const remainderExp = totalExp % expPerLevel;
    const leveledUp = newLvl > currentLvl;

    const updated = citizens.map(c => {
      if (c.id === citizenId) {
        return {
          ...c,
          level: newLvl,
          experience: remainderExp
        };
      }
      return c;
    });

    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach(c => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('character-stats-update'));
    }

    return { success: true, newLevel: newLvl, leveledUp };
  },

  increaseAffection: async (userId: string, citizenId: string, amount: number) => {
    if (!userId || !citizenId) return;
    const { citizens } = get();
    const citizen = citizens.find(c => c.id === citizenId);
    if (!citizen) return;

    const newAffection = Math.min(100, (citizen.affection || 0) + amount);
    
    // Optimistic update
    set(state => ({
      citizens: state.citizens.map(c => 
        c.id === citizenId ? { ...c, affection: newAffection } : c
      )
    }));

    // Update backend
    const citizenState: CitizenState = {
      active: citizen.active,
      favorite: citizen.favorite,
      lastFedAt: citizen.lastFedAt,
      activeDays: citizen.activeDays,
      lastHarvestedAt: citizen.lastHarvestedAt,
      affection: newAffection
    };

    const currentPrefs = await getUserPreference('citizens_state') || {};
    await setUserPreference('citizens_state', { ...currentPrefs, [citizen.id]: citizenState });
  },

  decreaseAffection: async (userId: string, citizenId: string, amount: number) => {
    if (!userId || !citizenId) return;
    const { citizens } = get();
    const citizen = citizens.find(c => c.id === citizenId);
    if (!citizen) return;

    const newAffection = Math.max(0, (citizen.affection || 0) - amount);
    
    // Optimistic update
    set(state => ({
      citizens: state.citizens.map(c => 
        c.id === citizenId ? { ...c, affection: newAffection } : c
      )
    }));

    // Update backend
    const citizenState: CitizenState = {
      active: citizen.active,
      favorite: citizen.favorite,
      lastFedAt: citizen.lastFedAt,
      activeDays: citizen.activeDays,
      lastHarvestedAt: citizen.lastHarvestedAt,
      affection: newAffection
    };

    const currentPrefs = await getUserPreference('citizens_state') || {};
    await setUserPreference('citizens_state', { ...currentPrefs, [citizen.id]: citizenState });
  },

  trainCitizen: async (userId: string, citizenId: string, foodItemId: string, scrollItemId: string, foodQty: number = 1, scrollQty: number = 1) => {
    if (!userId || !citizenId) return { success: false, error: 'User or Citizen ID missing' };
    const { citizens } = get();
    const citizen = citizens.find(c => c.id === citizenId);
    if (!citizen) return { success: false, error: 'Citizen not found' };
    if (citizen.lockedReason) return { success: false, error: 'Citizen is currently away on an airship expedition' };

    const level = citizen.level || 1;
    if (level >= 100) return { success: false, error: 'Maximum level (+100) reached' };

    const goldCost = Math.round(100 * Math.pow(level, 1.25));

    // Check stats & gold
    try {
      const statsRes = await fetchWithAuth('/api/character-stats');
      if (!statsRes.ok) return { success: false, error: 'Failed to retrieve stats' };
      const stats = await statsRes.json();
      if (stats.gold < goldCost) return { success: false, error: 'Not enough gold' };

      // Check materials
      const inventory = await getInventory(userId);
      const foodMat = inventory.find(i => i.id === foodItemId);
      const scrollMat = inventory.find(i => i.id === scrollItemId);

      if (!foodMat || foodMat.quantity < foodQty) {
        return { success: false, error: `Not enough food (need ${foodQty})` };
      }
      if (!scrollMat || scrollMat.quantity < scrollQty) {
        return { success: false, error: `Not enough scrolls (need ${scrollQty})` };
      }

      // Deduct gold & resources
      await gainGold(-goldCost, 'barracks-training');
      await removeFromInventory(userId, foodItemId, foodQty);
      await removeFromInventory(userId, scrollItemId, scrollQty);

      // Check City Guild Blessing for Double Citizen Training XP
      let xpMultiplier = 1;
      try {
        const allDistricts: any = await getUserPreference('habit_focus_districts') || {};
        Object.keys(allDistricts).forEach(key => {
          const dist = allDistricts[key];
          if (dist && dist.locationType === 'city' && dist.guildBlessingUntil) {
            if (new Date(dist.guildBlessingUntil).getTime() > Date.now()) {
              xpMultiplier = 2;
            }
          }
        });
      } catch {}

      // Add experience
      let newXP = (citizen.experience || 0) + (50 * xpMultiplier);
      let newLevel = level;
      let leveledUp = false;
      const xpReq = level * 100;

      if (newXP >= xpReq) {
        newXP = newXP - xpReq;
        newLevel = Math.min(100, level + 1);
        leveledUp = true;
      }

      const citizenState: CitizenState = {
        active: citizen.active,
        favorite: citizen.favorite,
        lastFedAt: citizen.lastFedAt,
        activeDays: citizen.activeDays,
        lastHarvestedAt: citizen.lastHarvestedAt,
        affection: citizen.affection || 0,
        level: newLevel,
        experience: newXP
      };

      const currentPrefs = await getUserPreference('citizens_state') || {};
      await setUserPreference('citizens_state', { ...currentPrefs, [citizen.id]: citizenState });

      // Update store state
      set(state => ({
        citizens: state.citizens.map(c => 
          c.id === citizenId ? { ...c, level: newLevel, experience: newXP } : c
        )
      }));

      // Trigger inventory update
      window.dispatchEvent(new Event('character-inventory-update'));

      return { success: true, leveledUp };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error training citizen' };
    }
  },

  toggleSupporter: async (userId: string, citizenId: string) => {
    if (!userId || !citizenId) return;
    const { combatSupporters, citizens } = get();
    const citizen = citizens.find(c => c.id === citizenId);
    if (citizen?.lockedReason) return;
 
    let newSupporters = [...combatSupporters];
    if (newSupporters.includes(citizenId)) {
      newSupporters = newSupporters.filter(id => id !== citizenId);
    } else {
      if (newSupporters.length >= 2) {
        newSupporters.shift(); // Remove oldest
      }
      newSupporters.push(citizenId);
    }

    await setUserPreference('combat_supporters', newSupporters);
    set({ combatSupporters: newSupporters });
  },

  mergeDuplicateCitizens: async (userId: string) => {
    const { citizens } = get();
    const grouped: Record<string, Citizen[]> = {};

    citizens.forEach(c => {
      const key = c.filename?.toLowerCase() || c.name?.toLowerCase() || c.id;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(c);
    });

    const mergedList: Citizen[] = [];
    const mergedNamesSet = new Set<string>();
    let totalMergedCount = 0;
    const citizenPrefs: Record<string, CitizenState> = {};
    const hiddenIds = new Set<string>(await getUserPreference('citizens_hidden_ids') as string[] || []);

    for (const group of Object.values(grouped)) {
      if (group.length > 1) {
        totalMergedCount += (group.length - 1);
        mergedNamesSet.add(group[0]!.name);

        // Sort: active ones or highest level first
        const primary = [...group].sort((a, b) => (b.active ? 100 : 0) + (b.level || 1) - ((a.active ? 100 : 0) + (a.level || 1)))[0]!;
        const rawCombinedLevel = group.reduce((sum, c) => sum + (c.level || 1), 0);
        const combinedLevel = rawCombinedLevel > 100 ? Math.min(100, Math.max(1, Math.floor(rawCombinedLevel / 100))) : Math.min(100, Math.max(1, rawCombinedLevel));
        const combinedExp = group.reduce((sum, c) => sum + (c.experience || 0), 0);
        const maxAffection = Math.max(...group.map(c => c.affection || 0));

        const updatedPrimary: Citizen = {
          ...primary,
          level: combinedLevel,
          experience: combinedExp,
          affection: maxAffection
        };

        mergedList.push(updatedPrimary);

        group.forEach(c => {
          if (c.id !== primary.id) {
            hiddenIds.add(c.id);
          }
        });

        citizenPrefs[primary.id] = {
          active: updatedPrimary.active,
          favorite: updatedPrimary.favorite,
          lastFedAt: updatedPrimary.lastFedAt,
          activeDays: updatedPrimary.activeDays,
          lastHarvestedAt: updatedPrimary.lastHarvestedAt,
          affection: updatedPrimary.affection,
          level: updatedPrimary.level,
          experience: updatedPrimary.experience
        };
      } else {
        const c = group[0]!;
        mergedList.push(c);
        citizenPrefs[c.id] = {
          active: c.active,
          favorite: c.favorite,
          lastFedAt: c.lastFedAt,
          activeDays: c.activeDays,
          lastHarvestedAt: c.lastHarvestedAt,
          affection: c.affection || 0,
          level: c.level || 1,
          experience: c.experience || 0
        };
      }
    }

    await setUserPreference('citizens_state', citizenPrefs);
    await setUserPreference('citizens_hidden_ids', Array.from(hiddenIds));

    set({ citizens: mergedList });
    return {
      success: true,
      count: totalMergedCount,
      mergedNames: Array.from(mergedNamesSet)
    };
  },

  specializeCitizen: async (userId: string, citizenId: string, chosenClass: 'Tank' | 'Mage' | 'Alchemist' | 'Scout') => {
    if (!userId || !citizenId) return;
    const { citizens } = get();
    const citizen = citizens.find(c => c.id === citizenId);
    if (!citizen) return;

    set(state => ({
      citizens: state.citizens.map(c =>
        c.id === citizenId ? { ...c, specialization: chosenClass } : c
      )
    }));

    const currentPrefs = ((await getUserPreference('citizens_state')) as any) || {};
    const prevCitizenState = currentPrefs[citizen.id] || {};
    await setUserPreference('citizens_state', {
      ...currentPrefs,
      [citizen.id]: {
        ...prevCitizenState,
        specialization: chosenClass
      }
    });
  },

  addCitizenById: async (citizenId: string) => {
    const { citizens } = get();
    if (citizens.some((c) => c.id === citizenId)) return;
    const def = CREATURE_DEFINITIONS[citizenId];
    if (!def) return;
    const defaultClass = def.defaultClass || (def.type === 'special' ? 'Mage' : def.type === 'ice' ? 'Scout' : 'Tank');
    const newCitizen: Citizen = {
      id: citizenId,
      name: def.name,
      filename: def.filename,
      type: def.type,
      greetings: def.greetings,
      scale: def.scale,
      isMythic: false,
      loreTitle: def.loreTitle,
      active: true,
      favorite: false,
      lastFedAt: null,
      activeDays: 1,
      lastHarvestedAt: null,
      affection: 50,
      level: 1,
      experience: 0,
      specialization: defaultClass,
    };
    set({ citizens: [...citizens, newCitizen] });
    try {
      const currentPrefs = ((await getUserPreference('citizens_state')) as any) || {};
      currentPrefs[citizenId] = {
        active: true,
        favorite: false,
        lastFedAt: null,
        activeDays: 1,
        lastHarvestedAt: null,
        affection: 50,
        level: 1,
        experience: 0,
        specialization: defaultClass,
      };
      await setUserPreference('citizens_state', currentPrefs);
    } catch {}
  },

  getCitizenEffectiveStats: (citizen: Citizen) => getCitizenEffectiveStats(citizen),

  equipCitizen: async (userId: string | undefined, citizenId: string, slot: 'weapon' | 'offhand' | 'armor' | 'robe' | 'footwear' | 'mount' | 'relic', item: any) => {
    const { citizens } = get();
    const updatedCitizens = citizens.map(c => {
      if (c.id === citizenId) {
        const currentEq = c.equipment || {};
        return {
          ...c,
          equipment: { ...currentEq, [slot]: item }
        };
      }
      return c;
    });
    set({ citizens: updatedCitizens });

    try {
      const citizenPrefs: Record<string, CitizenState> = {};
      updatedCitizens.forEach(c => {
        citizenPrefs[c.id] = {
          active: c.active,
          favorite: c.favorite,
          lastFedAt: c.lastFedAt,
          activeDays: c.activeDays,
          lastHarvestedAt: c.lastHarvestedAt,
          affection: c.affection || 0,
          level: c.level || 1,
          experience: c.experience || 0,
          specialization: c.specialization,
          loreTitle: c.loreTitle,
          equipment: c.equipment || {}
        };
      });
      await setUserPreference('citizens_state', citizenPrefs);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('citizen-equipment-updated', { detail: { citizenId, slot, item } }));
      }
    } catch (e) {
      console.error('Failed to save citizen equipment:', e);
    }
  },

  unequipCitizen: async (userId: string | undefined, citizenId: string, slot: 'weapon' | 'offhand' | 'armor' | 'robe' | 'footwear' | 'mount' | 'relic') => {
    const { citizens } = get();
    const updatedCitizens = citizens.map(c => {
      if (c.id === citizenId) {
        const currentEq = { ...(c.equipment || {}) };
        delete currentEq[slot];
        return {
          ...c,
          equipment: currentEq
        };
      }
      return c;
    });
    set({ citizens: updatedCitizens });

    try {
      const citizenPrefs: Record<string, CitizenState> = {};
      updatedCitizens.forEach(c => {
        citizenPrefs[c.id] = {
          active: c.active,
          favorite: c.favorite,
          lastFedAt: c.lastFedAt,
          activeDays: c.activeDays,
          lastHarvestedAt: c.lastHarvestedAt,
          affection: c.affection || 0,
          level: c.level || 1,
          experience: c.experience || 0,
          specialization: c.specialization,
          loreTitle: c.loreTitle,
          equipment: c.equipment || {}
        };
      });
      await setUserPreference('citizens_state', citizenPrefs);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('citizen-equipment-updated', { detail: { citizenId, slot } }));
      }
    } catch (e) {
      console.error('Failed to save citizen unequip:', e);
    }
  },

  unlockBanquetHall: async (userId: string) => {
    const cost = 35000;
    const { spendGold, hasEnoughGold } = await import('@/lib/gold-manager');
    if (!hasEnoughGold(cost)) {
      return { success: false, error: `You need ${cost.toLocaleString()} gold to construct the Grand Banquet Hall.` };
    }
    const spent = await spendGold(cost, 'Grand Banquet Hall construction');
    if (!spent) {
      return { success: false, error: 'Failed to deduct gold.' };
    }
    try {
      await setUserPreference('grand_banquet_hall_unlocked', true);
      if (typeof window !== 'undefined') {
        localStorage.setItem('grand_banquet_hall_unlocked', 'true');
      }
    } catch (e) {
      console.error('Failed to save banquet hall unlock preference:', e);
    }
    set({ hasBanquetHall: true });
    return { success: true };
  },

  holdRoyalFeast: async (userId: string) => {
    const { citizens } = get();
    const hungryCitizens = citizens.filter(c => isCitizenHungry(c));
    if (hungryCitizens.length === 0) {
      return { success: false, count: 0, goldSpent: 0, error: 'All citizens are already well-fed and nourished!' };
    }

    // Calculate dynamic cost scaling per 8 citizens:
    // Batch 1 (citizens 1-8): 200g each
    // Batch 2 (citizens 9-16): 300g each (+100g surcharge)
    // Batch 3 (citizens 17-24): 400g each (+200g surcharge)
    // Batch 4 (citizens 25-32): 500g each, etc.
    let totalGoldCost = 0;
    for (let i = 0; i < hungryCitizens.length; i++) {
      const batchTier = Math.floor(i / 8);
      const perCitizenCost = 200 + batchTier * 100;
      totalGoldCost += perCitizenCost;
    }

    const { spendGold, hasEnoughGold } = await import('@/lib/gold-manager');
    if (!hasEnoughGold(totalGoldCost)) {
      return { success: false, count: 0, goldSpent: 0, error: `You need ${totalGoldCost.toLocaleString()} gold to cater a feast for ${hungryCitizens.length} citizens.` };
    }

    // Check available food items in character inventory & tile inventory
    const inv = await getInventory(userId);
    let allFoodItems: { id: string; name?: string; isTile: boolean }[] = [];
    if (Array.isArray(inv)) {
      inv.filter(item => isFoodItem(item as any) && (item.quantity || 0) > 0).forEach(item => {
        for (let q = 0; q < (item.quantity || 1); q++) {
          allFoodItems.push({ id: item.id, name: item.name, isTile: false });
        }
      });
    }

    const tileInv = await loadTileInventory(userId);
    if (tileInv && typeof tileInv === 'object') {
      Object.entries(tileInv).forEach(([rawKey, value]) => {
        const key = rawKey === 'water' ? 'material-water' : rawKey;
        const qty = typeof value === 'number' ? value : (value?.quantity ?? 0);
        if (isFoodItem({ id: key, name: typeof value === 'object' ? value?.name : undefined }) && qty > 0) {
          for (let q = 0; q < qty; q++) {
            allFoodItems.push({ id: key, name: typeof value === 'object' && value?.name ? value.name : key, isTile: true });
          }
        }
      });
    }

    if (allFoodItems.length < hungryCitizens.length) {
      return { 
        success: false, 
        count: 0, 
        goldSpent: 0, 
        error: `Not enough food in pantry! You need ${hungryCitizens.length} food items, but only have ${allFoodItems.length}.` 
      };
    }

    // Deduct gold
    const goldSpentSuccess = await spendGold(totalGoldCost, `Royal Feast for ${hungryCitizens.length} citizens`);
    if (!goldSpentSuccess) {
      return { success: false, count: 0, goldSpent: 0, error: 'Could not spend gold.' };
    }

    // Deduct food items and feed citizens
    const foodConsumedCounts: Record<string, number> = {};
    const tileFoodConsumedCounts: Record<string, number> = {};
    const nowIso = new Date().toISOString();

    const hungryCitizenIds = new Set(hungryCitizens.map(c => c.id));
    let foodIdx = 0;

    const updatedCitizens = citizens.map(c => {
      if (hungryCitizenIds.has(c.id) && foodIdx < allFoodItems.length) {
        const foodItem = allFoodItems[foodIdx++];
        if (foodItem) {
          if (foodItem.isTile) {
            tileFoodConsumedCounts[foodItem.id] = (tileFoodConsumedCounts[foodItem.id] || 0) + 1;
          } else {
            foodConsumedCounts[foodItem.id] = (foodConsumedCounts[foodItem.id] || 0) + 1;
          }

          const foodDays = getFoodActiveDays(foodItem.id, foodItem);
          // Bonus feast affection: +15 affection (+5% over normal +10)
          const currentAffection = c.affection || 0;
          const newAffection = Math.min(100, currentAffection + 15);

          return {
            ...c,
            active: true,
            lastFedAt: nowIso,
            activeDays: foodDays,
            affection: newAffection
          };
        }
      }
      return c;
    });

    // Remove consumed inventory items
    for (const [itemId, qty] of Object.entries(foodConsumedCounts)) {
      await removeFromInventory(userId, itemId, qty).catch(console.error);
    }

    // Remove consumed tile inventory items if any
    if (Object.keys(tileFoodConsumedCounts).length > 0) {
      const updatedTileInv = { ...(tileInv || {}) };
      for (const [key, qty] of Object.entries(tileFoodConsumedCounts)) {
        const rawKey = key === 'material-water' && updatedTileInv['water'] !== undefined ? 'water' : key;
        if (typeof updatedTileInv[rawKey] === 'number') {
          updatedTileInv[rawKey] = Math.max(0, updatedTileInv[rawKey] - qty);
        } else if (updatedTileInv[rawKey] && typeof updatedTileInv[rawKey] === 'object') {
          updatedTileInv[rawKey].quantity = Math.max(0, (updatedTileInv[rawKey].quantity || 0) - qty);
        }
      }
      await saveTileInventory(userId, updatedTileInv).catch(console.error);
    }

    // Save citizen state
    const citizenPrefs: Record<string, CitizenState> = {};
    updatedCitizens.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
        specialization: c.specialization,
        loreTitle: c.loreTitle,
        equipment: c.equipment || {}
      };
    });
    await setUserPreference('citizens_state', citizenPrefs).catch(console.error);

    set({ citizens: updatedCitizens });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('character-inventory-update'));
      window.dispatchEvent(new CustomEvent('tile-inventory-update'));
    }

    return { success: true, count: hungryCitizens.length, goldSpent: totalGoldCost };
  },

  assignDistrictRole: async (userId: string, citizenId: string, role: 'Lumbermill' | 'Quarry' | 'ArcaneWorkshop' | 'Barracks' | 'Farm' | 'Harbor' | null) => {
    const { citizens } = get();
    const updated = citizens.map((c) =>
      c.id === citizenId ? { ...c, districtRole: role, active: role ? true : c.active } : c
    );

    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
        specialization: c.specialization,
        loreTitle: c.loreTitle,
        equipment: c.equipment || {},
        districtRole: c.districtRole
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs).catch(console.error);
  },

  autoAssignAllIdleCitizens: async (userId: string) => {
    const { citizens } = get();
    let assignedCount = 0;
    const roles: Record<string, number> = {
      Lumbermill: 0,
      Quarry: 0,
      ArcaneWorkshop: 0,
      Farm: 0,
      Barracks: 0
    };

    const updated = citizens.map((c) => {
      if (!c.districtRole) {
        assignedCount++;
        let role: 'Lumbermill' | 'Quarry' | 'ArcaneWorkshop' | 'Barracks' | 'Farm' = 'Barracks';

        if (c.specialization === 'Scout' || c.type === 'nature') {
          role = 'Lumbermill';
        } else if (c.specialization === 'Tank' || c.type === 'earth') {
          role = 'Quarry';
        } else if (c.specialization === 'Mage' || c.type === 'ice' || c.type === 'special') {
          role = 'ArcaneWorkshop';
        } else if (c.specialization === 'Alchemist' || c.type === 'fire') {
          role = 'Farm';
        } else {
          role = 'Barracks';
        }

        roles[role] = (roles[role] || 0) + 1;
        return {
          ...c,
          districtRole: role,
          active: true
        };
      }
      return c;
    });

    const citizenPrefs: Record<string, CitizenState> = {};
    updated.forEach((c) => {
      citizenPrefs[c.id] = {
        active: c.active,
        favorite: c.favorite,
        lastFedAt: c.lastFedAt,
        activeDays: c.activeDays,
        lastHarvestedAt: c.lastHarvestedAt,
        affection: c.affection || 0,
        level: c.level || 1,
        experience: c.experience || 0,
        specialization: c.specialization,
        loreTitle: c.loreTitle,
        equipment: c.equipment || {},
        districtRole: c.districtRole
      };
    });

    set({ citizens: updated });
    await setUserPreference('citizens_state', citizenPrefs).catch(console.error);

    return { success: true, assignedCount, roles };
  },
}));

// Helper to determine if a citizen is currently hungry
export function isCitizenHungry(citizen: { lastFedAt: string | null; activeDays: number; favorite: boolean }): boolean {
  if (!citizen.lastFedAt) return true;
  const fedTime = new Date(citizen.lastFedAt).getTime();
  const durationMs = citizen.activeDays * 24 * 60 * 60 * 1000;
  return Date.now() > fedTime + durationMs;
}

// Helper to determine if reward collection is available (24h cooldown)
export function isHarvestReady(citizen: { lastHarvestedAt: string | null; lastFedAt: string | null; activeDays: number; favorite: boolean }): boolean {
  // Must not be hungry
  if (isCitizenHungry(citizen)) return false;
  if (!citizen.lastHarvestedAt) return true;

  const lastHarvest = new Date(citizen.lastHarvestedAt).getTime();
  const cooldownMs = 24 * 60 * 60 * 1000; // 24 hours
  return Date.now() > lastHarvest + cooldownMs;
}
