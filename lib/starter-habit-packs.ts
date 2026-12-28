import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface StarterHabitTemplate {
  id: string;
  name: string;
  category: 'might' | 'knowledge' | 'honor' | 'castle' | 'craft' | 'vitality' | 'wellness';
  icon: string;
  description: string;
  xp: number;
  gold: number;
}

export interface StarterHabitPack {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  habits: StarterHabitTemplate[];
}

export const STARTER_HABIT_PACKS: StarterHabitPack[] = [
  {
    id: 'morning-basics',
    title: 'Morning basics',
    subtitle: 'Low-barrier wins to spark your day',
    emoji: '🌅',
    habits: [
      {
        id: 'starter-water',
        name: 'Drink a glass of water',
        category: 'vitality',
        icon: '💧',
        description: 'Hydrate right after waking up.',
        xp: 15,
        gold: 15,
      },
      {
        id: 'starter-bed',
        name: 'Make the bed',
        category: 'castle',
        icon: '🛏️',
        description: 'Start the morning with one tidy win.',
        xp: 15,
        gold: 15,
      },
      {
        id: 'starter-brush',
        name: 'Brush teeth morning & night',
        category: 'wellness',
        icon: '🪥',
        description: 'Keep your daily hygiene rhythm.',
        xp: 15,
        gold: 15,
      },
    ],
  },
  {
    id: 'body-energy',
    title: 'Body & energy',
    subtitle: 'Build steady strength and movement',
    emoji: '⚔️',
    habits: [
      {
        id: 'starter-pushups',
        name: '10 push-ups',
        category: 'might',
        icon: '💪',
        description: 'A quick burst of strength training.',
        xp: 25,
        gold: 25,
      },
      {
        id: 'starter-walk',
        name: '10-minute walk outside',
        category: 'vitality',
        icon: '🚶',
        description: 'Fresh air and steady movement.',
        xp: 20,
        gold: 20,
      },
      {
        id: 'starter-stretch',
        name: '3-minute stretch',
        category: 'wellness',
        icon: '🧘',
        description: 'Loosen your shoulders and back.',
        xp: 15,
        gold: 15,
      },
    ],
  },
  {
    id: 'mind-calm',
    title: 'Mind & calm',
    subtitle: 'Sharpen focus and unwind cleanly',
    emoji: '📚',
    habits: [
      {
        id: 'starter-read',
        name: 'Read 10 pages',
        category: 'knowledge',
        icon: '📖',
        description: 'Learn something new every day.',
        xp: 25,
        gold: 25,
      },
      {
        id: 'starter-meditate',
        name: '5 minutes of calm breathing',
        category: 'wellness',
        icon: '🌿',
        description: 'Pause and reset your focus.',
        xp: 20,
        gold: 20,
      },
      {
        id: 'starter-tidy',
        name: '5-minute evening reset',
        category: 'honor',
        icon: '🕯️',
        description: 'Clear your desk before bed.',
        xp: 20,
        gold: 20,
      },
    ],
  },
];

export const ALL_STARTER_HABITS: StarterHabitTemplate[] = STARTER_HABIT_PACKS.flatMap(
  (p) => p.habits
);

export async function createStarterHabits(
  habits: StarterHabitTemplate[]
): Promise<{ created: number; failed: number }> {
  let created = 0;
  let failed = 0;

  for (const h of habits) {
    try {
      const res = await fetchWithAuth('/api/quests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: h.name,
          description: h.description,
          category: h.category,
          icon: h.icon,
          frequency: 'daily',
          experience: h.xp,
          gold: h.gold,
          difficulty: 'easy',
        }),
      });
      if (res.ok) {
        created++;
      } else {
        failed++;
      }
    } catch {
      failed++;
    }
  }

  if (created > 0 && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('quests-updated'));
  }

  return { created, failed };
}
