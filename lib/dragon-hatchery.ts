export type DragonBreedId = 'sapphire' | 'emerald' | 'ember' | 'astral';

export interface DragonBreed {
  id: DragonBreedId;
  eggName: string;
  whelpName: string;
  element: 'water' | 'nature' | 'fire' | 'special';
  title: string;
  skillName: string;
  bonusText: string;
  focusCategories: string[];
  focusLabel: string;
  description: string;
  tintHex: string;
  glowHex: string;
  accentTextClass: string;
  badgeClass: string;
  borderClass: string;
  gradientBgClass: string;
  companionId: string;
}

export const DRAGON_BREEDS: Record<DragonBreedId, DragonBreed> = {
  sapphire: {
    id: 'sapphire',
    eggName: 'Sapphire egg',
    whelpName: 'Sapphire whelp',
    element: 'water',
    title: 'Tidal guardian',
    skillName: 'Tidal surge',
    bonusText: '+10% quest EXP & spell power',
    focusCategories: ['knowledge', 'honor'],
    focusLabel: 'Knowledge & Honor',
    description: 'Cooled by subterranean waterfalls, this azure dragon amplifies focus and arcane wisdom.',
    tintHex: '#38bdf8',
    glowHex: 'rgba(56, 189, 248, 0.45)',
    accentTextClass: 'text-sky-300',
    badgeClass: 'bg-sky-950/60 border-sky-500/40 text-sky-300',
    borderClass: 'border-sky-500/40',
    gradientBgClass: 'from-sky-950/40 via-zinc-950 to-zinc-950',
    companionId: 'hatchery-sapphire-whelp',
  },
  emerald: {
    id: 'emerald',
    eggName: 'Emerald egg',
    whelpName: 'Emerald drake',
    element: 'nature',
    title: 'Grove sentinel',
    skillName: 'Verdant breath',
    bonusText: '+10% kingdom harvest & alchemy',
    focusCategories: ['vitality', 'wellness', 'castle'],
    focusLabel: 'Vitality, Wellness & Castle',
    description: 'Warmed by ancient forest moss, this jade drake nurtures abundant harvests and botanical brews.',
    tintHex: '#34d399',
    glowHex: 'rgba(52, 211, 153, 0.45)',
    accentTextClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300',
    borderClass: 'border-emerald-500/40',
    gradientBgClass: 'from-emerald-950/40 via-zinc-950 to-zinc-950',
    companionId: 'hatchery-emerald-drake',
  },
  ember: {
    id: 'ember',
    eggName: 'Ember egg',
    whelpName: 'Ember wyrm',
    element: 'fire',
    title: 'Solar striker',
    skillName: 'Solar flare',
    bonusText: '+10% dungeon attack & gold',
    focusCategories: ['might', 'craft'],
    focusLabel: 'Might & Craft',
    description: 'Forged in volcanic hearths, this fiery wyrm channels fierce courage into every dungeon battle.',
    tintHex: '#fb923c',
    glowHex: 'rgba(251, 146, 60, 0.45)',
    accentTextClass: 'text-orange-300',
    badgeClass: 'bg-orange-950/60 border-orange-500/40 text-orange-300',
    borderClass: 'border-orange-500/40',
    gradientBgClass: 'from-orange-950/40 via-zinc-950 to-zinc-950',
    companionId: 'hatchery-ember-wyrm',
  },
  astral: {
    id: 'astral',
    eggName: 'Astral egg',
    whelpName: 'Astral dragon',
    element: 'special',
    title: 'Starlight sage',
    skillName: 'Starfall beam',
    bonusText: '+10% essences & airship ether',
    focusCategories: ['knowledge', 'wellness', 'exploration'],
    focusLabel: 'Knowledge, Wellness & Exploration',
    description: 'Infused with celestial starlight, this violet dragon accelerates airship voyages and mystic rewards.',
    tintHex: '#c084fc',
    glowHex: 'rgba(192, 132, 252, 0.45)',
    accentTextClass: 'text-purple-300',
    badgeClass: 'bg-purple-950/60 border-purple-500/40 text-purple-300',
    borderClass: 'border-purple-500/40',
    gradientBgClass: 'from-purple-950/40 via-zinc-950 to-zinc-950',
    companionId: 'hatchery-astral-dragon',
  },
};

export const HATCH_TARGET_DAYS = 7;

export type HatcheryStage = 1 | 2 | 3 | 4;

export function getHatcheryStage(nurtureDays: number, hatched: boolean): HatcheryStage {
  if (hatched || nurtureDays >= HATCH_TARGET_DAYS) return 4;
  if (nurtureDays >= 4) return 3;
  if (nurtureDays >= 2) return 2;
  return 1;
}

export function getStageLabel(stage: HatcheryStage, hatched: boolean): string {
  if (hatched) return 'Hatched companion';
  switch (stage) {
    case 1:
      return 'Dormant shell';
    case 2:
      return 'Runic awakening';
    case 3:
      return 'Cracking shell';
    case 4:
      return 'Ready to hatch!';
  }
}

export function getLocalCalendarDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
