import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager';

export const KINDLING_PREF_KEY = 'quest_kindling_map';

export type QuestKindlingMap = Record<string, string>;

export function getQuestKindling(
  map: QuestKindlingMap,
  questId?: string,
  questName?: string
): string | undefined {
  if (!map) return undefined;
  if (questId && map[questId]) return map[questId];
  const lower = questName?.trim().toLowerCase();
  if (lower && map[lower]) return map[lower];
  return undefined;
}

export function getKindlingPlaceholder(category?: string): string {
  switch ((category || '').toLowerCase()) {
    case 'might':
      return 'e.g., Do 2 push-ups or put on trainers for two minutes';
    case 'knowledge':
      return 'e.g., Read two pages or open the notebook';
    case 'castle':
      return 'e.g., Clear three mugs off the table';
    case 'vitality':
    case 'wellness':
      return 'e.g., Drink one glass of water and breathe five times';
    case 'craft':
      return 'e.g., Sketch one rough corner or write two lines';
    case 'honor':
      return 'e.g., Send one short message to check in';
    case 'exploration':
      return 'e.g., Step outside the front door for two minutes';
    default:
      return 'e.g., Two-minute minimum version for busy days';
  }
}

export async function loadQuestKindlingMap(): Promise<QuestKindlingMap> {
  try {
    const raw = await getUserPreference(KINDLING_PREF_KEY);
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      return raw as QuestKindlingMap;
    }
  } catch {}
  return {};
}

export async function saveQuestKindling(questKey: string, kindlingText: string): Promise<QuestKindlingMap> {
  const existing = await loadQuestKindlingMap();
  const normalizedKey = questKey.trim().toLowerCase();
  const cleanedText = kindlingText.trim();
  const next = { ...existing };

  if (cleanedText) {
    next[normalizedKey] = cleanedText;
  } else {
    delete next[normalizedKey];
  }

  await setUserPreference(KINDLING_PREF_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('quest-kindling-updated', { detail: next }));
  }
  return next;
}
