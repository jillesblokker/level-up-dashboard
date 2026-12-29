export type KingdomSeason = 'spring' | 'summer' | 'autumn' | 'winter';
export type KingdomSeasonSetting = KingdomSeason | 'auto';

export const SEASON_STORAGE_KEY = 'active-seasonal-event-override';

export interface SeasonVisualTheme {
  id: KingdomSeason;
  label: string;
  emoji: string;
  wallBgClass: string;
  wallStoneColor: string;
  wallBorderColor: string;
  wallAccentClass: string;
  ambientGlowClass: string;
  imageFilterClass: string;
}

export const SEASON_THEMES: Record<KingdomSeason, SeasonVisualTheme> = {
  spring: {
    id: 'spring',
    label: 'Spring',
    emoji: '🌸',
    wallBgClass: 'from-[#5a6342] via-[#4a5236] to-[#3a4029]',
    wallStoneColor: '#565f40',
    wallBorderColor: '#7a875a',
    wallAccentClass: 'border-pink-300/40 bg-emerald-950/60 text-pink-200',
    ambientGlowClass: 'from-pink-400/10 via-emerald-400/5 to-transparent',
    imageFilterClass: 'saturate-[1.22] brightness-[1.06] hue-rotate-[16deg]',
  },
  summer: {
    id: 'summer',
    label: 'Summer',
    emoji: '☀️',
    wallBgClass: 'from-[#6b5a42] via-[#544632] to-[#3e3324]',
    wallStoneColor: '#66553e',
    wallBorderColor: '#917a58',
    wallAccentClass: 'border-amber-400/40 bg-amber-950/60 text-amber-200',
    ambientGlowClass: 'from-amber-400/12 via-yellow-300/5 to-transparent',
    imageFilterClass: 'saturate-[1.12] brightness-[1.04] contrast-[1.03]',
  },
  autumn: {
    id: 'autumn',
    label: 'Autumn',
    emoji: '🎃',
    wallBgClass: 'from-[#69482e] via-[#523722] to-[#3b2617]',
    wallStoneColor: '#63432b',
    wallBorderColor: '#946642',
    wallAccentClass: 'border-orange-400/40 bg-orange-950/60 text-orange-200',
    ambientGlowClass: 'from-orange-500/12 via-amber-600/8 to-transparent',
    imageFilterClass: 'sepia-[0.26] saturate-[1.24] hue-rotate-[-14deg] brightness-[0.98]',
  },
  winter: {
    id: 'winter',
    label: 'Winter',
    emoji: '❄️',
    wallBgClass: 'from-[#6b7a88] via-[#505e6b] to-[#38434e]',
    wallStoneColor: '#637180',
    wallBorderColor: '#9db1c4',
    wallAccentClass: 'border-sky-300/40 bg-sky-950/60 text-sky-200',
    ambientGlowClass: 'from-sky-300/12 via-cyan-200/5 to-transparent',
    imageFilterClass: 'saturate-[0.76] brightness-[1.06] hue-rotate-[12deg] contrast-[1.03]',
  },
};

export function resolveKingdomSeason(override?: string | null, date: Date = new Date()): KingdomSeason {
  const val = (override ?? '').toLowerCase();
  if (val === 'spring' || val === 'easter') return 'spring';
  if (val === 'summer' || val === 'solstice' || val === 'firefly' || val === 'forge_fire') return 'summer';
  if (val === 'autumn' || val === 'fall' || val === 'halloween' || val === 'harvest' || val === 'remembrance_feast') return 'autumn';
  if (val === 'winter' || val === 'christmas' || val === 'newyear') return 'winter';

  // Automatic background calendar seasons (all 4 seasons visually distinct)
  const month = date.getMonth() + 1;
  if (month === 12 || month === 1 || month === 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  return 'autumn';
}

const WINTER_TILE_OVERRIDES: Record<string, string> = {
  vacant: '/images/kingdom-tiles/VacantSnow.webp',
  empty: '/images/kingdom-tiles/VacantSnow.webp',
  grass: '/images/kingdom-tiles/VacantSnow.webp',
  crossroad: '/images/kingdom-tiles/CrossroadSnow.webp',
  straightroad: '/images/kingdom-tiles/StraightroadSnow.webp',
  cornerroad: '/images/kingdom-tiles/CornerroadSnow.webp',
  tsplitroad: '/images/kingdom-tiles/TsplitroadSnow.webp',
  fountain: '/images/kingdom-tiles/WinterFountain.webp',
  inn: '/images/kingdom-tiles/SnowyInn.webp',
  house: '/images/kingdom-tiles/SnowyInn.webp',
  tavern: '/images/kingdom-tiles/SnowyInn.webp',
  monument: '/images/kingdom-tiles/IceSculpture.webp',
  well: '/images/kingdom-tiles/WellSnow.webp',
  sawmill: '/images/kingdom-tiles/SawmillSnow.webp',
  lumber_mill: '/images/kingdom-tiles/SawmillSnow.webp',
  blacksmith: '/images/kingdom-tiles/BlacksmithSnow.webp',
  castle: '/images/kingdom-tiles/CastleSnow.webp',
  library: '/images/kingdom-tiles/LibrarySnow.webp',
  archery: '/images/kingdom-tiles/ArcherySnow.webp',
  vegetables: '/images/kingdom-tiles/VegetablesSnow.webp',
  farmland: '/images/kingdom-tiles/VegetablesSnow.webp',
  'training-grounds': '/images/kingdom-tiles/TrainingGroundsSnow.webp',
  training_grounds: '/images/kingdom-tiles/TrainingGroundsSnow.webp',
  barracks: '/images/kingdom-tiles/TrainingGroundsSnow.webp',
  'quest-board': '/images/kingdom-tiles/QuestBoardSnow.webp',
  market: '/images/kingdom-tiles/MarketStallsSnow.webp',
  'market-stalls': '/images/kingdom-tiles/MarketStallsSnow.webp',
  market_stalls: '/images/kingdom-tiles/MarketStallsSnow.webp',
  'trading-post': '/images/kingdom-tiles/MarketStallsSnow.webp',
  trading_post: '/images/kingdom-tiles/MarketStallsSnow.webp',
  'royal-exchange': '/images/kingdom-tiles/MarketStallsSnow.webp',
  royal_exchange: '/images/kingdom-tiles/MarketStallsSnow.webp',
  'zen-garden': '/images/kingdom-tiles/ZenGardenSnow.webp',
  zen_garden: '/images/kingdom-tiles/ZenGardenSnow.webp',
  meditation: '/images/kingdom-tiles/ZenGardenSnow.webp',
  'traveler-camp': '/images/kingdom-tiles/TravelerCampSnow.webp',
  traveler_camp: '/images/kingdom-tiles/TravelerCampSnow.webp',
  'mystic-bazaar': '/images/kingdom-tiles/Mystic_bazaarSnow.webp',
  pond: '/images/kingdom-tiles/PondSnow.webp',
  jousting: '/images/kingdom-tiles/JoustingSnow.webp',
  stable: '/images/kingdom-tiles/StableSnow.webp',
  'stone-quarry': '/images/kingdom-tiles/StoneQuarrySnow.webp',
  quarry: '/images/kingdom-tiles/StoneQuarrySnow.webp',
  windmill: '/images/kingdom-tiles/WindmillSnow.webp',
  mayor: '/images/kingdom-tiles/MayorSnow.webp',
  'town-hall': '/images/kingdom-tiles/MayorSnow.webp',
  town_hall: '/images/kingdom-tiles/MayorSnow.webp',
  mansion: '/images/kingdom-tiles/MansionSnow.webp',
  temple: '/images/kingdom-tiles/TempleSnow.webp',
  wizard: '/images/kingdom-tiles/WizardSnow.webp',
  grocery: '/images/kingdom-tiles/GrocerySnow.webp',
  bakery: '/images/kingdom-tiles/BakerySnow.webp',
  'daily-hub': '/images/kingdom-tiles/DailyhubSnow.webp',
  dailyhub: '/images/kingdom-tiles/DailyhubSnow.webp',
  daily_hub: '/images/kingdom-tiles/DailyhubSnow.webp',
  airship_harbor: '/images/kingdom-tiles/Airship_harborSnow.webp',
  'airship-harbor': '/images/kingdom-tiles/Airship_harborSnow.webp',
  mystic_bazaar: '/images/kingdom-tiles/Mystic_bazaarSnow.webp',
  observatory: '/images/kingdom-tiles/ObservatorySnow.webp',
  housecup: '/images/kingdom-tiles/HousecupSnow.webp',
  hall_of_champions: '/images/kingdom-tiles/Hall_of_championsSnow.webp',
  titan_watchtower: '/images/kingdom-tiles/Titan_watchtowerSnow.webp',
  'titan-watchtower': '/images/kingdom-tiles/Titan_watchtowerSnow.webp',
  waterway_canal: '/images/kingdom-tiles/WaterwayCanalSnow.webp',
  fortune_teller: '/images/kingdom-tiles/fortune_tellerSnow.webp',
  'fortune-teller': '/images/kingdom-tiles/fortune_tellerSnow.webp',
  brewery: '/images/kingdom-tiles/BrewerySnow.webp',
  'dragon-hatchery': '/images/kingdom-tiles/DragonHatcherySnow.webp',
  dragon_hatchery: '/images/kingdom-tiles/DragonHatcherySnow.webp',
  fisherman: '/images/kingdom-tiles/FishermanSnow.webp',
  foodcourt: '/images/kingdom-tiles/FoodcourtSnow.webp',
  'gold-mine': '/images/kingdom-tiles/GoldMineSnow.webp',
  'iron-mine': '/images/kingdom-tiles/IronMineSnow.webp',
  hangman_station: '/images/kingdom-tiles/HangmanStationSnow.webp',
  'hangman-station': '/images/kingdom-tiles/HangmanStationSnow.webp',
  monastery: '/images/kingdom-tiles/MonasterySnow.webp',
  granary: '/images/kingdom-tiles/granarySnow.webp',
  falconer: '/images/kingdom-tiles/falconerSnow.webp',
  scriptorium: '/images/kingdom-tiles/scriptoriumSnow.webp',
  jester_stage: '/images/kingdom-tiles/jester_stageSnow.webp',
  'jester-stage': '/images/kingdom-tiles/jester_stageSnow.webp',
  crystal_cavern: '/images/tiles/crystal_cavern-tileSnow.webp',
  crystal_cascades: '/images/kingdom-tiles/CrystalCavernSnow.webp',
  astral_citadel_monument: '/images/kingdom-tiles/AstralCitadelMonumentSnow.webp',
  astral_citadel: '/images/kingdom-tiles/AstralCitadelMonumentSnow.webp',
  watchtower: '/images/kingdom-tiles/WatchtowerSnow.webp',
  dragon_den: '/images/kingdom-tiles/DragonDenSnow.webp',
  'dragon-den': '/images/kingdom-tiles/DragonDenSnow.webp',
  dungeon: '/images/tiles/dungeon-tileSnow.webp',
  'dungeon-keep': '/images/tiles/dungeon-tileSnow.webp',
  'plank-labyrinth': '/images/tiles/plank-labyrinth-tileSnow.webp',
  plank_labyrinth: '/images/tiles/plank-labyrinth-tileSnow.webp',
  labyrinth: '/images/tiles/plank-labyrinth-tileSnow.webp',
  apotheca: '/images/tiles/apotheca-tileSnow.webp',
  prison: '/images/tiles/prison-tileSnow.webp',
  'mystic-obelisk': '/images/tiles/mystic-obelisk-tileSnow.webp',
  mystic_obelisk: '/images/tiles/mystic-obelisk-tileSnow.webp',
  'golden-pantheon': '/images/tiles/golden-pantheon-tileSnow.webp',
  golden_pantheon: '/images/tiles/golden-pantheon-tileSnow.webp',
  desert: '/images/tiles/desert-tileSnow.webp',
  oasis: '/images/tiles/oasis-tileSnow.webp',
};

const SPRING_TILE_OVERRIDES: Record<string, string> = {
  vacant: '/images/kingdom-tiles/VacantSpring.webp',
  empty: '/images/kingdom-tiles/VacantSpring.webp',
  grass: '/images/kingdom-tiles/VacantSpring.webp',
  crossroad: '/images/kingdom-tiles/CrossroadSpring.webp',
  straightroad: '/images/kingdom-tiles/StraightroadSpring.webp',
  cornerroad: '/images/kingdom-tiles/CornerroadSpring.webp',
  tsplitroad: '/images/kingdom-tiles/TsplitroadSpring.webp',
  'zen-garden': '/images/kingdom-tiles/ZenGardenSpring.webp',
  zen_garden: '/images/kingdom-tiles/ZenGardenSpring.webp',
  meditation: '/images/kingdom-tiles/ZenGardenSpring.webp',
  pond: '/images/kingdom-tiles/SpringPark.webp',
  castle: '/images/kingdom-tiles/CastleSpring.webp',
  inn: '/images/kingdom-tiles/InnSpring.webp',
  house: '/images/kingdom-tiles/InnSpring.webp',
  tavern: '/images/kingdom-tiles/InnSpring.webp',
  library: '/images/kingdom-tiles/LibrarySpring.webp',
  blacksmith: '/images/kingdom-tiles/BlacksmithSpring.webp',
  market: '/images/kingdom-tiles/MarketStallsSpring.webp',
  'market-stalls': '/images/kingdom-tiles/MarketStallsSpring.webp',
  market_stalls: '/images/kingdom-tiles/MarketStallsSpring.webp',
  'trading-post': '/images/kingdom-tiles/MarketStallsSpring.webp',
  trading_post: '/images/kingdom-tiles/MarketStallsSpring.webp',
  'royal-exchange': '/images/kingdom-tiles/MarketStallsSpring.webp',
  royal_exchange: '/images/kingdom-tiles/MarketStallsSpring.webp',
  sawmill: '/images/kingdom-tiles/SawmillSpring.webp',
  lumber_mill: '/images/kingdom-tiles/SawmillSpring.webp',
  windmill: '/images/kingdom-tiles/WindmillSpring.webp',
  'daily-hub': '/images/kingdom-tiles/DailyhubSpring.webp',
  dailyhub: '/images/kingdom-tiles/DailyhubSpring.webp',
  daily_hub: '/images/kingdom-tiles/DailyhubSpring.webp',
  archery: '/images/kingdom-tiles/ArcherySpring.webp',
  'training-grounds': '/images/kingdom-tiles/TrainingGroundsSpring.webp',
  training_grounds: '/images/kingdom-tiles/TrainingGroundsSpring.webp',
  barracks: '/images/kingdom-tiles/TrainingGroundsSpring.webp',
  'quest-board': '/images/kingdom-tiles/QuestBoardSpring.webp',
  well: '/images/kingdom-tiles/WellSpring.webp',
  stable: '/images/kingdom-tiles/StableSpring.webp',
};

const AUTUMN_TILE_OVERRIDES: Record<string, string> = {
  vacant: '/images/kingdom-tiles/VacantAutumn.webp',
  empty: '/images/kingdom-tiles/VacantAutumn.webp',
  grass: '/images/kingdom-tiles/VacantAutumn.webp',
  crossroad: '/images/kingdom-tiles/CrossroadAutumn.webp',
  straightroad: '/images/kingdom-tiles/StraightroadAutumn.webp',
  cornerroad: '/images/kingdom-tiles/CornerroadAutumn.webp',
  tsplitroad: '/images/kingdom-tiles/TsplitroadAutumn.webp',
  farmland: '/images/kingdom-tiles/PumpkinPatch.webp',
  vegetables: '/images/kingdom-tiles/PumpkinPatch.webp',
  sawmill: '/images/kingdom-tiles/SawmillAutumn.webp',
  lumber_mill: '/images/kingdom-tiles/SawmillAutumn.webp',
  castle: '/images/kingdom-tiles/CastleAutumn.webp',
  inn: '/images/kingdom-tiles/InnAutumn.webp',
  house: '/images/kingdom-tiles/InnAutumn.webp',
  tavern: '/images/kingdom-tiles/InnAutumn.webp',
  library: '/images/kingdom-tiles/LibraryAutumn.webp',
  blacksmith: '/images/kingdom-tiles/BlacksmithAutumn.webp',
  market: '/images/kingdom-tiles/MarketStallsAutumn.webp',
  'market-stalls': '/images/kingdom-tiles/MarketStallsAutumn.webp',
  market_stalls: '/images/kingdom-tiles/MarketStallsAutumn.webp',
  'trading-post': '/images/kingdom-tiles/MarketStallsAutumn.webp',
  trading_post: '/images/kingdom-tiles/MarketStallsAutumn.webp',
  'royal-exchange': '/images/kingdom-tiles/MarketStallsAutumn.webp',
  royal_exchange: '/images/kingdom-tiles/MarketStallsAutumn.webp',
  windmill: '/images/kingdom-tiles/WindmillAutumn.webp',
  'daily-hub': '/images/kingdom-tiles/DailyhubAutumn.webp',
  dailyhub: '/images/kingdom-tiles/DailyhubAutumn.webp',
  daily_hub: '/images/kingdom-tiles/DailyhubAutumn.webp',
  'zen-garden': '/images/kingdom-tiles/ZenGardenAutumn.webp',
  zen_garden: '/images/kingdom-tiles/ZenGardenAutumn.webp',
  meditation: '/images/kingdom-tiles/ZenGardenAutumn.webp',
  archery: '/images/kingdom-tiles/ArcheryAutumn.webp',
  'training-grounds': '/images/kingdom-tiles/TrainingGroundsAutumn.webp',
  training_grounds: '/images/kingdom-tiles/TrainingGroundsAutumn.webp',
  barracks: '/images/kingdom-tiles/TrainingGroundsAutumn.webp',
  'quest-board': '/images/kingdom-tiles/QuestBoardAutumn.webp',
  well: '/images/kingdom-tiles/WellAutumn.webp',
  stable: '/images/kingdom-tiles/StableAutumn.webp',
};

const SEASONAL_GROUND_VARIANTS: Record<KingdomSeason, [string, string, string]> = {
  summer: [
    '/images/kingdom-tiles/Vacant.webp',
    '/images/kingdom-tiles/Vacant2.webp',
    '/images/kingdom-tiles/Vacant3.webp',
  ],
  winter: [
    '/images/kingdom-tiles/VacantSnow.webp',
    '/images/kingdom-tiles/VacantSnow2.webp',
    '/images/kingdom-tiles/VacantSnow3.webp',
  ],
  spring: [
    '/images/kingdom-tiles/VacantSpring.webp',
    '/images/kingdom-tiles/VacantSpring2.webp',
    '/images/kingdom-tiles/VacantSpring3.webp',
  ],
  autumn: [
    '/images/kingdom-tiles/VacantAutumn.webp',
    '/images/kingdom-tiles/VacantAutumn2.webp',
    '/images/kingdom-tiles/VacantAutumn3.webp',
  ],
};

export function getSeasonalGroundVariant(season: KingdomSeason, row: number = 0, col: number = 0): string {
  const variants = SEASONAL_GROUND_VARIANTS[season] || SEASONAL_GROUND_VARIANTS.summer;
  const idx = Math.abs((row * 7 + col * 13)) % variants.length;
  return variants[idx]!;
}

/**
 * Kingdom tiles whose artwork is a single canonical transparent cutout rendered
 * directly over the active seasonal Vacant ground tile (zero square seams,
 * automatic seasonal adaptation without 4x seasonal building duplicates).
 * Add tile IDs here as each asset is converted in Phase 2.
 */
export const TRANSPARENT_OVERLAY_TILES = new Set<string>([
  'traveler-camp',
]);

export function isTransparentOverlayTile(baseType: string): boolean {
  const type = (baseType || '').toLowerCase();
  return TRANSPARENT_OVERLAY_TILES.has(type) || (type.startsWith('siege_') && type !== 'siege_workshop');
}

export function getSeasonalTileImageOverride(
  baseType: string,
  season: KingdomSeason,
  row: number = 0,
  col: number = 0
): { src: string; isNativeSeasonArt: boolean } | null {
  const type = baseType.toLowerCase();

  if (type === 'vacant' || type === 'empty' || type === 'grass') {
    return { src: getSeasonalGroundVariant(season, row, col), isNativeSeasonArt: true };
  }

  // Canonical transparent building cutouts sit over the seasonal ground tile directly
  // rather than swapping to legacy per-season building variants.
  if (isTransparentOverlayTile(type)) {
    return null;
  }

  if (season === 'winter') {
    const winterSrc = WINTER_TILE_OVERRIDES[type];
    if (winterSrc) return { src: winterSrc, isNativeSeasonArt: true };
  }

  if (season === 'autumn') {
    const autumnSrc = AUTUMN_TILE_OVERRIDES[type];
    if (autumnSrc) return { src: autumnSrc, isNativeSeasonArt: true };
  }

  if (season === 'spring') {
    const springSrc = SPRING_TILE_OVERRIDES[type];
    if (springSrc) return { src: springSrc, isNativeSeasonArt: true };
  }

  if (season === 'summer') {
    if (type === 'temple' || type === 'monument') return { src: '/images/kingdom-tiles/SolsticeAltar.webp', isNativeSeasonArt: true };
    if (type === 'blacksmith') return { src: '/images/kingdom-tiles/RoyalForge.webp', isNativeSeasonArt: true };
  }

  return null;
}
