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

  const month = date.getMonth() + 1;
  if (month === 12 || month === 1 || month === 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  return 'autumn';
}

export function getSeasonalTileImageOverride(baseType: string, season: KingdomSeason): { src: string; isNativeSeasonArt: boolean } | null {
  const type = baseType.toLowerCase();

  if (season === 'winter') {
    if (type === 'fountain') return { src: '/images/kingdom-tiles/WinterFountain.webp', isNativeSeasonArt: true };
    if (type === 'inn' || type === 'house' || type === 'tavern') return { src: '/images/kingdom-tiles/SnowyInn.webp', isNativeSeasonArt: true };
    if (type === 'monument') return { src: '/images/kingdom-tiles/IceSculpture.webp', isNativeSeasonArt: true };
    if (type === 'crossroad') return { src: '/images/kingdom-tiles/CrossroadSnow.webp', isNativeSeasonArt: true };
    if (type === 'straightroad') return { src: '/images/kingdom-tiles/StraightroadSnow.webp', isNativeSeasonArt: true };
    if (type === 'cornerroad') return { src: '/images/kingdom-tiles/CornerroadSnow.webp', isNativeSeasonArt: true };
    if (type === 'tsplitroad') return { src: '/images/kingdom-tiles/TsplitroadSnow.webp', isNativeSeasonArt: true };
  }

  if (season === 'autumn') {
    if (type === 'farmland' || type === 'vegetables') return { src: '/images/kingdom-tiles/PumpkinPatch.webp', isNativeSeasonArt: true };
    if (type === 'sawmill') return { src: '/images/kingdom-tiles/HarvestBarn.webp', isNativeSeasonArt: true };
  }

  if (season === 'spring') {
    if (type === 'zen-garden' || type === 'pond') return { src: '/images/kingdom-tiles/SpringPark.webp', isNativeSeasonArt: true };
  }

  if (season === 'summer') {
    if (type === 'temple' || type === 'monument') return { src: '/images/kingdom-tiles/SolsticeAltar.webp', isNativeSeasonArt: true };
    if (type === 'blacksmith') return { src: '/images/kingdom-tiles/RoyalForge.webp', isNativeSeasonArt: true };
  }

  return null;
}
