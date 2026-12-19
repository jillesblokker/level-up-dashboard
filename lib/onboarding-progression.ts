export type OnboardingMilestoneId =
  | 'hearth'
  | 'market'
  | 'dungeon'
  | 'harbor'
  | 'hatchery';

export interface OnboardingMilestone {
  id: OnboardingMilestoneId;
  dayLabel: string;
  title: string;
  description: string;
  requiredHabits: number;
  href: string;
}

export const ONBOARDING_UNLOCK_ALL_KEY = 'thrivehaven_onboarding_unlocked_all';

export const ONBOARDING_MILESTONES: OnboardingMilestone[] = [
  {
    id: 'hearth',
    dayLabel: 'Day 1',
    title: 'Light the hearth',
    description: 'Daily quests, your companion, and your starter castle.',
    requiredHabits: 0,
    href: '/quests',
  },
  {
    id: 'market',
    dayLabel: 'Day 2',
    title: 'The caravan arrives',
    description: 'Royal market stalls and your daily chest open.',
    requiredHabits: 5,
    href: '/market',
  },
  {
    id: 'dungeon',
    dayLabel: 'Day 3',
    title: 'Dungeon gate opens',
    description: 'Lead your squad into the keep for loot and reagents.',
    requiredHabits: 10,
    href: '/dungeon',
  },
  {
    id: 'harbor',
    dayLabel: 'Day 5',
    title: 'Airships & sandbox realm',
    description: 'Fuel voyages with habits and shape your freeform realm.',
    requiredHabits: 20,
    href: '/realm',
  },
  {
    id: 'hatchery',
    dayLabel: 'Day 7',
    title: 'A dragon egg at the gates',
    description: 'Incubate a dragon egg and unlock the full kingdom.',
    requiredHabits: 30,
    href: '/daily-hub',
  },
];

export interface OnboardingState {
  isComplete: boolean;
  isVeteran: boolean;
  totalHabitsCompleted: number;
  unlockedIds: OnboardingMilestoneId[];
  currentMilestone: OnboardingMilestone;
  nextMilestone: OnboardingMilestone | null;
  progressPercent: number;
  habitsToNext: number;
}

export function getOnboardingState(params: {
  level: number;
  totalHabitsCompleted: number;
  skipped?: boolean;
}): OnboardingState {
  const safeLevel = Math.max(1, Number(params.level) || 1);
  const safeHabits = Math.max(0, Number(params.totalHabitsCompleted) || 0);
  const allIds = ONBOARDING_MILESTONES.map((m) => m.id);

  // Never gate veterans or players who explicitly unlocked the full kingdom
  if (safeLevel >= 5 || safeHabits >= 30 || params.skipped) {
    const finalMilestone = ONBOARDING_MILESTONES[ONBOARDING_MILESTONES.length - 1]!;
    return {
      isComplete: true,
      isVeteran: safeLevel >= 5 || safeHabits >= 30,
      totalHabitsCompleted: safeHabits,
      unlockedIds: allIds,
      currentMilestone: finalMilestone,
      nextMilestone: null,
      progressPercent: 100,
      habitsToNext: 0,
    };
  }

  const unlocked = ONBOARDING_MILESTONES.filter((m) => safeHabits >= m.requiredHabits);
  const currentMilestone = unlocked[unlocked.length - 1] || ONBOARDING_MILESTONES[0]!;
  const nextMilestone = ONBOARDING_MILESTONES.find((m) => safeHabits < m.requiredHabits) || null;

  return {
    isComplete: false,
    isVeteran: false,
    totalHabitsCompleted: safeHabits,
    unlockedIds: unlocked.map((m) => m.id),
    currentMilestone,
    nextMilestone,
    progressPercent: Math.min(100, Math.round((safeHabits / 30) * 100)),
    habitsToNext: nextMilestone ? Math.max(0, nextMilestone.requiredHabits - safeHabits) : 0,
  };
}
