import { getUserPreference, setUserPreference } from './user-preferences-manager';
import { gainGold, spendGold } from './gold-manager';
import { logger } from './logger';

export type VirtueCategory = 'might' | 'knowledge' | 'honor' | 'castle' | 'craft' | 'vitality' | 'wellness';
export type StoryOutcomeTier = 'great' | 'good' | 'bad' | 'disaster';

export interface StoryRiskRoll {
  successChance: number; // e.g. 0.5
  greatResolutionText: string;
  greatGoldReward: number;
  greatVirtuePoints: number;
  greatMoral: string;
  disasterResolutionText: string;
  disasterGoldPenalty: number;
  disasterMoral: string;
}

export interface StoryChoice {
  id: string;
  verb: string;
  label: string;
  virtueType: VirtueCategory;
  virtuePoints: number;
  goldReward: number;
  goldPenalty?: number;
  outcomeTier?: StoryOutcomeTier;
  riskRoll?: StoryRiskRoll;
  itemReward?: string;
  resolutionText: string;
  lessonMoral: string;
  characterName?: string;
  characterImage?: string;
}

export interface StoryCharacter {
  name: string;
  image: string;
}

export type StorySpawnCadence = 'daily' | 'weekly' | 'monthly' | 'animal';
export type StoryAnimalTrigger = 'penguin' | 'horse' | 'sheep' | 'eagle';

export interface StoryAdventure {
  id: string;
  storyNumber: string;
  title: string;
  characters: StoryCharacter[];
  avatarImage: string;
  locationName: string;
  rumorHint?: string;
  spawnCadence?: StorySpawnCadence;
  animalTrigger?: StoryAnimalTrigger;
  preferredTiles?: string[];
  monthlyWindow?: 1 | 2 | 3 | 4;
  weeklyDays?: number[];
  narrativeText: string;
  dialogue?: {
    speaker: string;
    speakerImage?: string;
    text: string;
  }[];
  choices: StoryChoice[];
  unlockedRequirement?: {
    habitCategory?: string;
    playerLevel?: number;
  };
}

export interface CompletedStoryRecord {
  storyId: string;
  storyNumber: string;
  storyTitle: string;
  chosenChoiceId: string;
  choiceVerb?: string;
  outcomeTier: StoryOutcomeTier;
  resolutionText?: string;
  lessonMoral?: string;
  completedAt: string;
  virtueType: VirtueCategory;
  virtuePoints: number;
  goldReward: number; // positive for gain, negative for disaster repair fee
}

const STORAGE_KEY = 'thrivehaven_completed_tales';

export function getCompletedStories(): CompletedStoryRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((r: any) => ({
      ...r,
      outcomeTier: (r.outcomeTier as StoryOutcomeTier) || 'good',
    }));
  } catch (err) {
    logger.error('Failed to load completed story records:', err);
    return [];
  }
}

export async function syncCompletedStoriesFromCloud(): Promise<CompletedStoryRecord[]> {
  const local = getCompletedStories();
  try {
    const remote = await getUserPreference(STORAGE_KEY);
    if (Array.isArray(remote) && remote.length > 0) {
      const mergedMap = new Map<string, CompletedStoryRecord>();
      for (const rec of [...remote, ...local]) {
        if (rec && rec.storyId && !mergedMap.has(rec.storyId)) {
          mergedMap.set(rec.storyId, {
            ...rec,
            outcomeTier: (rec.outcomeTier as StoryOutcomeTier) || 'good',
          });
        }
      }
      const merged = Array.from(mergedMap.values());
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
      return merged;
    }
  } catch {}
  return local;
}

export function isStoryCompleted(storyId: string): boolean {
  const records = getCompletedStories();
  return records.some(r => r.storyId === storyId);
}

/**
 * Pure helper to compute the resolved outcome of a story choice (supports deterministic tests via rollValue).
 */
export function evaluateStoryChoiceOutcome(
  choice: StoryChoice,
  rollValue: number = Math.random()
): {
  outcomeTier: StoryOutcomeTier;
  resolutionText: string;
  lessonMoral: string;
  goldDelta: number;
  virtuePoints: number;
} {
  if (choice.riskRoll) {
    const succeeded = rollValue < choice.riskRoll.successChance;
    if (succeeded) {
      return {
        outcomeTier: 'great',
        resolutionText: choice.riskRoll.greatResolutionText,
        lessonMoral: choice.riskRoll.greatMoral,
        goldDelta: choice.riskRoll.greatGoldReward,
        virtuePoints: choice.riskRoll.greatVirtuePoints,
      };
    }
    return {
      outcomeTier: 'disaster',
      resolutionText: choice.riskRoll.disasterResolutionText,
      lessonMoral: choice.riskRoll.disasterMoral,
      goldDelta: -Math.abs(choice.riskRoll.disasterGoldPenalty),
      virtuePoints: 0,
    };
  }

  const tier: StoryOutcomeTier = choice.outcomeTier || 'good';
  const goldDelta =
    tier === 'disaster'
      ? -Math.abs(choice.goldPenalty || 15)
      : tier === 'bad'
        ? 0
        : choice.goldReward;

  return {
    outcomeTier: tier,
    resolutionText: choice.resolutionText,
    lessonMoral: choice.lessonMoral,
    goldDelta,
    virtuePoints: tier === 'disaster' ? 0 : choice.virtuePoints,
  };
}

/**
 * Resolves a story choice: evaluates outcome tier (including risk rolls),
 * awards or deducts gold, updates House Cup virtues, and persists to the Storybook.
 */
export async function resolveStoryAdventure(
  story: StoryAdventure,
  choice: StoryChoice
): Promise<CompletedStoryRecord> {
  const wasAlreadyCompleted = isStoryCompleted(story.id);
  const evaluated = evaluateStoryChoiceOutcome(choice);

  const record: CompletedStoryRecord = {
    storyId: story.id,
    storyNumber: story.storyNumber,
    storyTitle: story.title,
    chosenChoiceId: choice.id,
    choiceVerb: choice.verb,
    outcomeTier: evaluated.outcomeTier,
    resolutionText: evaluated.resolutionText,
    lessonMoral: evaluated.lessonMoral,
    completedAt: new Date().toISOString(),
    virtueType: choice.virtueType,
    virtuePoints: wasAlreadyCompleted ? 0 : evaluated.virtuePoints,
    goldReward: wasAlreadyCompleted ? 0 : evaluated.goldDelta,
  };

  try {
    // Only grant gold & House Cup virtues on first-time completion (replays are strictly for reading)
    if (!wasAlreadyCompleted) {
      if (evaluated.goldDelta > 0) {
        await gainGold(evaluated.goldDelta, `storybook-${story.id}`, { silent: true });
      } else if (evaluated.goldDelta < 0) {
        await spendGold(Math.abs(evaluated.goldDelta), `storybook-${story.id}`, { silent: true }).catch(() => {});
      }

      if (evaluated.virtuePoints > 0) {
        const currentVirtues: Record<string, number> =
          ((await getUserPreference('house_cup_virtues')) as Record<string, number> | null) || {};
        currentVirtues[choice.virtueType] = (currentVirtues[choice.virtueType] || 0) + evaluated.virtuePoints;
        await setUserPreference('house_cup_virtues', currentVirtues);
      }
    }

    if (typeof window !== 'undefined') {
      const records = getCompletedStories();
      const filtered = records.filter(r => r.storyId !== story.id);
      filtered.unshift(record);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      setUserPreference(STORAGE_KEY, filtered).catch(() => {});
      window.dispatchEvent(new Event('thrivehaven_story_completed'));
    }
  } catch (err) {
    logger.error('Failed to resolve story adventure rewards:', err);
  }

  return record;
}
