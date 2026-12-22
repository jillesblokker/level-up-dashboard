import { MONTHLY_TITANS, MONTH_NAMES, type MonthlyTitan } from '@/lib/titan-bosses';

export interface TitanAchievementMeta {
  id: string;
  monthIndex: number;
  monthName: string;
  name: string;
  displayTitle: string;
  element: string;
  description: string;
  unlockCondition: string;
  seasonalHint: string;
  imageUrl: string;
  xpReward: number;
  goldReward: number;
}

export function getTitanAchievementId(monthIndex: number): string {
  const safeIdx = Math.max(0, Math.min(11, monthIndex));
  return String(211 + safeIdx);
}

function toSentenceCaseTitle(raw: string): string {
  if (!raw) return raw;
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

export const TITAN_ACHIEVEMENTS: TitanAchievementMeta[] = MONTHLY_TITANS.map((titan: MonthlyTitan) => {
  const id = getTitanAchievementId(titan.monthIndex);
  const monthName = MONTH_NAMES[titan.monthIndex] || 'Monthly';
  const displayTitle = toSentenceCaseTitle(titan.name);

  return {
    id,
    monthIndex: titan.monthIndex,
    monthName,
    name: displayTitle,
    displayTitle,
    element: titan.element,
    description: titan.description,
    unlockCondition: `Defeat ${displayTitle} in the ${monthName} alliance raid`,
    seasonalHint: `Appears in ${monthName} when the alliance raid summons a ${titan.element.toLowerCase()} calamity.`,
    imageUrl: `/images/achievements/${id}.webp`,
    xpReward: 250,
    goldReward: titan.monthIndex === 11 ? 500 : 250,
  };
});

export function getTitanAchievementByMonth(monthIndex: number): TitanAchievementMeta {
  const safeIdx = Math.max(0, Math.min(11, monthIndex));
  return TITAN_ACHIEVEMENTS[safeIdx] || TITAN_ACHIEVEMENTS[0]!;
}

export function getTitanAchievementById(id: string): TitanAchievementMeta | undefined {
  return TITAN_ACHIEVEMENTS.find((t) => t.id === id);
}
