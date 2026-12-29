'use client';

import { useCallback, useEffect, useState } from 'react';
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager';
import {
  ascendSubStat,
  AscendInput,
  AttributeMasterySummary,
  computeAttributeMastery,
  computeMasteryLevel,
  CoreAttributeId,
  createSubStat,
  CreateSubStatInput,
  LogProgressInput,
  logSubStatProgress,
  QuestMasteryLink,
  SubStat,
  updateSubStatConfig,
} from '@/lib/mastery-engine';

const SUB_STATS_PREF_KEY = 'mastery_sub_stats_v1';
const QUEST_LINKS_PREF_KEY = 'quest_mastery_links_v1';
const MASTERY_UPDATED_EVENT = 'thrivehaven:mastery-updated';

function broadcastMasteryUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MASTERY_UPDATED_EVENT));
  }
}

function normalizeSubStats(raw: unknown): SubStat[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is SubStat =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as SubStat).id === 'string' &&
      typeof (item as SubStat).name === 'string' &&
      typeof (item as SubStat).tierTargetValue === 'number'
  );
}

function normalizeQuestLinks(raw: unknown): Record<string, QuestMasteryLink> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, QuestMasteryLink> = {};
  for (const [questId, link] of Object.entries(raw as Record<string, unknown>)) {
    if (
      link &&
      typeof link === 'object' &&
      typeof (link as QuestMasteryLink).subStatId === 'string'
    ) {
      const typed = link as QuestMasteryLink;
      result[questId] = {
        questId,
        subStatId: typed.subStatId,
        questLinkMode:
          typed.questLinkMode === 'prompt_test' ? 'prompt_test' : 'auto_add',
        subStatContribution:
          Number.isFinite(Number(typed.subStatContribution)) &&
          Number(typed.subStatContribution) > 0
            ? Number(typed.subStatContribution)
            : 1,
      };
    }
  }
  return result;
}

export async function loadMasterySubStats(): Promise<SubStat[]> {
  try {
    const raw = await getUserPreference(SUB_STATS_PREF_KEY);
    return normalizeSubStats(raw);
  } catch {
    return [];
  }
}

export async function saveMasterySubStats(subStats: SubStat[]): Promise<void> {
  await setUserPreference(SUB_STATS_PREF_KEY, subStats);
  broadcastMasteryUpdate();
}

export async function loadQuestMasteryLinks(): Promise<Record<string, QuestMasteryLink>> {
  try {
    const raw = await getUserPreference(QUEST_LINKS_PREF_KEY);
    return normalizeQuestLinks(raw);
  } catch {
    return {};
  }
}

export async function saveQuestMasteryLinks(
  links: Record<string, QuestMasteryLink>
): Promise<void> {
  await setUserPreference(QUEST_LINKS_PREF_KEY, links);
  broadcastMasteryUpdate();
}

export type QuestMasteryToggleResult =
  | { type: 'none' }
  | {
      type: 'auto_updated';
      subStat: SubStat;
      delta: number;
      masteryLevel: number;
    }
  | {
      type: 'prompt_test';
      subStat: SubStat;
    };

/**
 * Crash-isolated helper called AFTER a daily quest toggle succeeds.
 * Never throws, so it can never interrupt or break daily quest completion.
 */
export async function applyQuestToggleToMastery(
  questId: string,
  newCompleted: boolean
): Promise<QuestMasteryToggleResult> {
  try {
    const [links, subStats] = await Promise.all([
      loadQuestMasteryLinks(),
      loadMasterySubStats(),
    ]);
    const link = links[questId];
    if (!link) return { type: 'none' };

    const targetIndex = subStats.findIndex((s) => s.id === link.subStatId);
    const target = targetIndex !== -1 ? subStats[targetIndex] : undefined;
    if (!target) return { type: 'none' };

    if (link.questLinkMode === 'prompt_test') {
      if (!newCompleted) return { type: 'none' };
      return { type: 'prompt_test', subStat: target };
    }

    // auto_add: add on check, subtract on same-day uncheck (clamped >= 0)
    const signedContribution = newCompleted
      ? Math.abs(link.subStatContribution || 1)
      : -Math.abs(link.subStatContribution || 1);

    const { updated, delta, masteryLevel } = logSubStatProgress(target, {
      mode: 'add',
      amount: signedContribution,
      source: 'quest_auto',
      questId,
    });

    const nextList = [...subStats];
    nextList[targetIndex] = updated;
    await saveMasterySubStats(nextList);

    return {
      type: 'auto_updated',
      subStat: updated,
      delta,
      masteryLevel,
    };
  } catch {
    return { type: 'none' };
  }
}

export function useMasterySystem() {
  const [subStats, setSubStats] = useState<SubStat[]>([]);
  const [questLinks, setQuestLinks] = useState<Record<string, QuestMasteryLink>>({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [loadedStats, loadedLinks] = await Promise.all([
      loadMasterySubStats(),
      loadQuestMasteryLinks(),
    ]);
    setSubStats(loadedStats);
    setQuestLinks(loadedLinks);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const handler = () => {
      refresh();
    };
    window.addEventListener(MASTERY_UPDATED_EVENT, handler);
    return () => window.removeEventListener(MASTERY_UPDATED_EVENT, handler);
  }, [refresh]);

  const addSubStat = useCallback(
    async (input: CreateSubStatInput): Promise<SubStat> => {
      const created = createSubStat(input);
      const next = [...subStats, created];
      setSubStats(next);
      await saveMasterySubStats(next);
      return created;
    },
    [subStats]
  );

  const editSubStat = useCallback(
    async (id: string, patch: Partial<CreateSubStatInput>): Promise<SubStat | null> => {
      const idx = subStats.findIndex((s) => s.id === id);
      const existing = idx !== -1 ? subStats[idx] : undefined;
      if (!existing) return null;
      const updated = updateSubStatConfig(existing, patch);
      const next = [...subStats];
      next[idx] = updated;
      setSubStats(next);
      await saveMasterySubStats(next);
      return updated;
    },
    [subStats]
  );

  const deleteSubStat = useCallback(
    async (id: string): Promise<void> => {
      const nextStats = subStats.filter((s) => s.id !== id);
      const nextLinks: Record<string, QuestMasteryLink> = {};
      for (const [qId, link] of Object.entries(questLinks)) {
        if (link.subStatId !== id) {
          nextLinks[qId] = link;
        }
      }
      setSubStats(nextStats);
      setQuestLinks(nextLinks);
      await Promise.all([
        saveMasterySubStats(nextStats),
        saveQuestMasteryLinks(nextLinks),
      ]);
    },
    [subStats, questLinks]
  );

  const recordProgress = useCallback(
    async (
      id: string,
      input: LogProgressInput
    ): Promise<{ updated: SubStat; masteryLevel: number } | null> => {
      const idx = subStats.findIndex((s) => s.id === id);
      const existing = idx !== -1 ? subStats[idx] : undefined;
      if (!existing) return null;
      const { updated, masteryLevel } = logSubStatProgress(existing, input);
      const next = [...subStats];
      next[idx] = updated;
      setSubStats(next);
      await saveMasterySubStats(next);
      return { updated, masteryLevel };
    },
    [subStats]
  );

  const ascend = useCallback(
    async (id: string, input: AscendInput): Promise<SubStat | null> => {
      const idx = subStats.findIndex((s) => s.id === id);
      const existing = idx !== -1 ? subStats[idx] : undefined;
      if (!existing) return null;
      const { updated } = ascendSubStat(existing, input);
      const next = [...subStats];
      next[idx] = updated;
      setSubStats(next);
      await saveMasterySubStats(next);
      // Immediately recruit this attribute's Mastery creature into Citizens & Dungeon fighters
      try {
        const [{ MASTERY_CREATURES }, { useCitizensStore }] = await Promise.all([
          import('@/lib/mastery-engine'),
          import('@/stores/citizensStore'),
        ]);
        const creatureInfo = MASTERY_CREATURES[updated.parentAttributeId];
        if (creatureInfo) {
          await useCitizensStore.getState().addCitizenById(creatureInfo.id);
        }
      } catch {}
      return updated;
    },
    [subStats]
  );

  const setQuestLink = useCallback(
    async (questId: string, link: Omit<QuestMasteryLink, 'questId'> | null) => {
      const next = { ...questLinks };
      if (!link) {
        delete next[questId];
      } else {
        next[questId] = {
          questId,
          subStatId: link.subStatId,
          questLinkMode: link.questLinkMode,
          subStatContribution:
            Number.isFinite(Number(link.subStatContribution)) &&
            Number(link.subStatContribution) > 0
              ? Number(link.subStatContribution)
              : 1,
        };
      }
      setQuestLinks(next);
      await saveQuestMasteryLinks(next);
    },
    [questLinks]
  );

  const getSubStatsForAttribute = useCallback(
    (attrId: CoreAttributeId): SubStat[] =>
      subStats.filter((s) => s.parentAttributeId === attrId),
    [subStats]
  );

  const getAttributeSummary = useCallback(
    (attrId: CoreAttributeId): AttributeMasterySummary =>
      computeAttributeMastery(subStats.filter((s) => s.parentAttributeId === attrId)),
    [subStats]
  );

  const getMasteryLevel = useCallback(
    (subStat: SubStat) => computeMasteryLevel(subStat.currentValue, subStat.tierTargetValue),
    []
  );

  return {
    subStats,
    questLinks,
    loading,
    refresh,
    addSubStat,
    editSubStat,
    deleteSubStat,
    recordProgress,
    ascend,
    setQuestLink,
    getSubStatsForAttribute,
    getAttributeSummary,
    getMasteryLevel,
  };
}
