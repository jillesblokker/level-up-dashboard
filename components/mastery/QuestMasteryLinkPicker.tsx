'use client';

import React from 'react';
import Link from 'next/link';
import {
  ATTRIBUTE_META,
  QuestMasteryLink,
  SubStat,
} from '@/lib/mastery-engine';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ExternalLink, Target, Zap } from 'lucide-react';

interface QuestMasteryLinkPickerProps {
  questId: string;
  subStats: SubStat[];
  currentLink?: QuestMasteryLink | undefined;
  onChangeLink: (
    questId: string,
    link: Omit<QuestMasteryLink, 'questId'> | null
  ) => Promise<void>;
}

export function QuestMasteryLinkPicker({
  questId,
  subStats,
  currentLink,
  onChangeLink,
}: QuestMasteryLinkPickerProps) {
  const selectedSubStat = currentLink
    ? subStats.find((s) => s.id === currentLink.subStatId)
    : undefined;

  const handleSelectSubStat = async (subStatId: string) => {
    if (!subStatId) {
      await onChangeLink(questId, null);
      return;
    }
    const target = subStats.find((s) => s.id === subStatId);
    const defaultMode: 'auto_add' | 'prompt_test' =
      target?.trackingMode === 'manual_benchmark' ? 'prompt_test' : 'auto_add';
    await onChangeLink(questId, {
      subStatId,
      questLinkMode: defaultMode,
      subStatContribution: currentLink?.subStatContribution || 1,
    });
  };

  const handleModeChange = async (mode: 'auto_add' | 'prompt_test') => {
    if (!currentLink) return;
    await onChangeLink(questId, {
      subStatId: currentLink.subStatId,
      questLinkMode: mode,
      subStatContribution: currentLink.subStatContribution || 1,
    });
  };

  const handleContributionChange = async (rawValue: string) => {
    if (!currentLink) return;
    const parsed = Number.parseFloat(rawValue);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    await onChangeLink(questId, {
      subStatId: currentLink.subStatId,
      questLinkMode: currentLink.questLinkMode,
      subStatContribution: parsed,
    });
  };

  return (
    <div className="p-4 rounded-xl bg-zinc-950/90 border border-amber-500/25 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-semibold text-amber-200">
            Mastery track link (optional)
          </span>
        </div>
        <Link
          href="/character?tab=strengths"
          className="inline-flex items-center gap-1 text-[11px] text-amber-300/80 hover:text-amber-200"
        >
          <span>Manage tracks</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {subStats.length === 0 ? (
        <p className="text-xs text-zinc-400 leading-relaxed">
          No mastery tracks created yet. Create tracks like Arm strength or Knowledge books
          in Character -&gt; Strengths to link daily quests to them.
        </p>
      ) : (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="quest-mastery-select" className="text-xs text-zinc-400">
              Linked mastery track
            </Label>
            <select
              id="quest-mastery-select"
              value={currentLink?.subStatId || ''}
              onChange={(e) => handleSelectSubStat(e.target.value)}
              className="w-full h-10 rounded-lg bg-zinc-900 border border-zinc-700 px-3 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
            >
              <option value="">None (standard quest only)</option>
              {subStats.map((s) => (
                <option key={s.id} value={s.id}>
                  {ATTRIBUTE_META[s.parentAttributeId].label} · {s.name} (Tier {s.currentTier})
                </option>
              ))}
            </select>
          </div>

          {currentLink && selectedSubStat && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleModeChange('auto_add')}
                  className={cn(
                    'text-left p-2.5 rounded-lg border transition-colors',
                    currentLink.questLinkMode === 'auto_add'
                      ? 'bg-emerald-950/40 border-emerald-400/70 text-emerald-100'
                      : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                  )}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Auto-add progress</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    Adds progress when checked off (reverts if unchecked).
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('prompt_test')}
                  className={cn(
                    'text-left p-2.5 rounded-lg border transition-colors',
                    currentLink.questLinkMode === 'prompt_test'
                      ? 'bg-amber-950/40 border-amber-400/70 text-amber-100'
                      : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                  )}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Target className="w-3.5 h-3.5" />
                    <span>Prompt benchmark test</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    Asks if you want to record a measured result.
                  </div>
                </button>
              </div>

              {currentLink.questLinkMode === 'auto_add' && (
                <div className="space-y-1.5">
                  <Label htmlFor="quest-mastery-contrib" className="text-xs text-zinc-400">
                    Amount added per completion ({selectedSubStat.unit})
                  </Label>
                  <Input
                    id="quest-mastery-contrib"
                    type="number"
                    step="any"
                    min="0.01"
                    defaultValue={String(currentLink.subStatContribution || 1)}
                    onBlur={(e) => handleContributionChange(e.target.value)}
                    onChange={(e) => handleContributionChange(e.target.value)}
                    className="bg-zinc-900 border-zinc-700 text-zinc-100"
                  />
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
