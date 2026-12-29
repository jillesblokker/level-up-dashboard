export interface Quest {
  id: string;
  name: string;
  title?: string;
  description: string;
  category: string;
  difficulty: string;
  xp?: number;
  gold?: number;
  completed: boolean;
  favorited?: boolean;
  date?: Date | string | null | undefined;
  isNew: boolean;
  completionId?: string;
  mandate_period?: string;
  mandate_count?: number;
  is_private?: boolean;
  isPrivate?: boolean;
}

export function getEssenceTypeForCategory(
  category: string
): 'ember_essence' | 'frost_essence' | 'tide_essence' | 'verdant_essence' {
  switch (category.toLowerCase()) {
    case 'might':
    case 'vitality':
      return 'ember_essence';
    case 'knowledge':
    case 'exploration':
      return 'frost_essence';
    case 'wellness':
    case 'honor':
      return 'tide_essence';
    case 'craft':
    case 'castle':
    default:
      return 'verdant_essence';
  }
}

export const isCategoryMatchedWithElement = (category: string, elementType: string): boolean => {
  const cat = category.toLowerCase();
  const el = elementType.toLowerCase();
  if (cat.includes('might') || cat.includes('vitality') || cat.includes('strength')) {
    return el === 'fire' || el === 'monster';
  }
  if (cat.includes('wellness') || cat.includes('health') || cat.includes('spirit') || cat.includes('body')) {
    return el === 'water' || el === 'nature' || el === 'ice';
  }
  if (cat.includes('knowledge') || cat.includes('mind') || cat.includes('intellect') || cat.includes('study')) {
    return el === 'ice' || el === 'special' || el === 'water';
  }
  if (cat.includes('castle') || cat.includes('craft') || cat.includes('build') || cat.includes('chore')) {
    return el === 'earth' || el === 'special';
  }
  return false;
};

export const questCategories = [
  'might',
  'knowledge',
  'honor',
  'castle',
  'craft',
  'vitality',
  'wellness',
  'exploration',
];

export const categoryColorMap: Record<string, string> = {
  might: 'text-red-500 border-red-800/30 bg-red-900/10',
  knowledge: 'text-blue-500 border-blue-800/30 bg-blue-900/10',
  honor: 'text-purple-500 border-purple-800/30 bg-purple-900/10',
  castle: 'text-zinc-400 border-zinc-700/30 bg-zinc-900/10',
  craft: 'text-orange-500 border-orange-800/30 bg-orange-900/10',
  vitality: 'text-green-500 border-green-800/30 bg-green-900/10',
  wellness: 'text-teal-500 border-teal-800/30 bg-teal-900/10',
  exploration: 'text-emerald-500 border-emerald-800/30 bg-emerald-900/10',
};

export const CHALLENGE_STREAKS_KEY = 'challenge-streaks-v1';
export const CHALLENGE_LAST_COMPLETED_KEY = 'challenge-last-completed-v1';

export function getStreakScrollCount(): number {
  try {
    const inv = JSON.parse(localStorage.getItem('tileInventory') || '{}');
    return inv['streak-scroll']?.quantity || 0;
  } catch {
    return 0;
  }
}

export function getStreakBonus(streak: number): number {
  // 5 gold per day, capped at 50
  return Math.min(streak * 5, 50);
}
