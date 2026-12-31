'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  AscendInput,
  ATTRIBUTE_META,
  computeAttributeMastery,
  computeMasteryLevel,
  CoreAttributeId,
  CreateSubStatInput,
  LogProgressInput,
  SUB_STAT_PRESETS,
  SubStat,
  SubStatPreset,
} from '@/lib/mastery-engine';
import { triggerFestivalBurst } from '@/lib/festival-celebration';
import { SubStatMasteryCard } from '@/components/mastery/SubStatMasteryCard';
import { SubStatFormModal } from '@/components/mastery/SubStatFormModal';
import { SubStatLogModal } from '@/components/mastery/SubStatLogModal';
import { TierAscensionModal } from '@/components/mastery/TierAscensionModal';
import {
  ArrowLeft,
  Compass,
  Pencil,
  Plus,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AttributeMasteryPanelProps {
  attributeId: CoreAttributeId;
  attributeLevel: number;
  attributeDescription: string;
  attributePerk: string;
  subStats: SubStat[];
  onBack: () => void;
  onTrainQuests: () => void;
  onAddSubStat: (input: CreateSubStatInput) => Promise<SubStat>;
  onEditSubStat: (id: string, patch: Partial<CreateSubStatInput>) => Promise<SubStat | null>;
  onDeleteSubStat: (id: string) => Promise<void>;
  onRecordProgress: (
    id: string,
    input: LogProgressInput
  ) => Promise<{ updated: SubStat; masteryLevel: number } | null>;
  onAscend: (id: string, input: AscendInput) => Promise<SubStat | null>;
}

export function AttributeMasteryPanel({
  attributeId,
  attributeLevel,
  attributeDescription,
  attributePerk,
  subStats,
  onBack,
  onTrainQuests,
  onAddSubStat,
  onEditSubStat,
  onDeleteSubStat,
  onRecordProgress,
  onAscend,
}: AttributeMasteryPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingSubStat, setEditingSubStat] = useState<SubStat | null>(null);
  const [loggingSubStat, setLoggingSubStat] = useState<SubStat | null>(null);
  const [ascendingSubStat, setAscendingSubStat] = useState<SubStat | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(subStats[0]?.id ?? null);

  const selectedSubStat =
    subStats.find((s) => s.id === selectedId) || subStats[0] || null;

  const meta = ATTRIBUTE_META[attributeId];
  const summary = computeAttributeMastery(subStats);
  const presets = SUB_STAT_PRESETS.filter((p) => p.parentAttributeId === attributeId);

  const handleSaveForm = async (input: CreateSubStatInput, editingId?: string) => {
    if (editingId) {
      await onEditSubStat(editingId, input);
    } else {
      await onAddSubStat(input);
    }
  };

  const handleQuickAddPreset = async (preset: SubStatPreset) => {
    await onAddSubStat({
      parentAttributeId: preset.parentAttributeId,
      name: preset.name,
      metricType: preset.metricType,
      trackingMode: preset.trackingMode,
      verificationType: preset.verificationType,
      unit: preset.unit,
      tierTargetValue: preset.tierTargetValue,
      tierLoadValue: preset.tierLoadValue,
      tierLoadUnit: preset.tierLoadUnit,
      customRuleText: preset.customRuleText,
    });
  };

  return (
    <div className="space-y-5">
      {/* Top navigation & actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBack}
          className="w-full sm:w-auto border-amber-900/50 bg-zinc-950/95 text-amber-200 hover:bg-[#161e36] hover:text-amber-100"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to strengths
        </Button>

        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onTrainQuests}
            className="w-full sm:w-auto border-slate-700 bg-slate-950/70 text-slate-200 hover:border-amber-500/50 hover:text-amber-200"
          >
            <Compass className="w-4 h-4 mr-1.5" />
            Train {meta.label.toLowerCase()} quests
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingSubStat(null);
              setFormOpen(true);
            }}
            className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-white"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add mastery track
          </Button>
        </div>
      </div>

      {/* Combined Attribute Mastery Hero Banner */}
      <div className="rounded-2xl p-5 bg-gradient-to-br from-[#161e36] via-zinc-950 to-[#0c111e] border border-amber-500/40 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif font-bold text-2xl text-amber-100">
                {meta.label}
              </h3>
              <span className="text-xs font-serif font-bold px-2.5 py-0.5 rounded bg-amber-950/80 border border-amber-500/50 text-amber-300">
                XP Lvl {attributeLevel}
              </span>
              {summary.hasSubStats && (
                <span
                  className={cn(
                    'text-xs font-serif font-bold px-2.5 py-0.5 rounded border',
                    meta.badgeClass
                  )}
                >
                  Mastery tier {summary.combinedTier}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300/85 max-w-2xl">{attributeDescription}</p>
            <p className="text-xs text-amber-300/90">{attributePerk}</p>
          </div>

          {summary.hasSubStats && (
            <div className="sm:text-right shrink-0 bg-slate-950/60 border border-amber-500/30 rounded-xl px-4 py-2.5">
              <div className="text-[11px] text-slate-400">
                Combined tier {summary.combinedTier} mastery
              </div>
              <div className="font-mono font-bold text-3xl text-amber-300 leading-tight">
                {summary.combinedMasteryLevel}
                <span className="text-sm font-normal text-slate-400">/100</span>
              </div>
            </div>
          )}
        </div>

        {summary.hasSubStats && (
          <div className="space-y-2">
            <div className="h-3 w-full rounded-full bg-slate-950 border border-amber-900/40 overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full bg-gradient-to-r transition-all duration-500',
                  meta.barClass
                )}
                style={{ width: `${summary.combinedMasteryLevel}%` }}
              />
            </div>

            {/* Contribution breakdown chips */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {subStats.map((s) => {
                const rawScore = computeMasteryLevel(s.currentValue, s.tierTargetValue);
                const clearedTier = s.currentTier > summary.combinedTier;
                return (
                  <span
                    key={`contrib-${s.id}`}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-950/75 border border-slate-800 text-slate-200 font-mono"
                  >
                    <span className="font-sans text-slate-300">{s.name}:</span>{' '}
                    <span className={clearedTier ? 'text-amber-300' : 'text-slate-100'}>
                      {clearedTier ? `T${s.currentTier} (100)` : `${rawScore}/100`}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Empty state with one-tap starter presets */}
      {subStats.length === 0 ? (
        <div className="rounded-2xl p-6 bg-zinc-950/95 border border-amber-900/40 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-amber-300" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h4 className="font-serif font-bold text-lg text-amber-100">
              Measure real-world {meta.label.toLowerCase()}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Add one or more mastery tracks on a 0-100 scale. Your overall {meta.label}{' '}
              mastery score combines every track you add here.
            </p>
          </div>

          {presets.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="inline-flex items-center gap-1.5 text-xs text-amber-300/90">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Start with a one-tap preset</span>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {presets.map((preset) => (
                  <Button
                    key={preset.id}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleQuickAddPreset(preset)}
                    className="border-amber-500/40 bg-amber-950/35 text-amber-100 hover:bg-amber-900/50 hover:border-amber-400"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    {preset.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-1">
            <Button
              type="button"
              onClick={() => {
                setEditingSubStat(null);
                setFormOpen(true);
              }}
              className="bg-amber-600 hover:bg-amber-500 text-white"
            >
              Create custom track
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Master List */}
          <div className="lg:col-span-5 space-y-2.5 min-w-0">
            {subStats.map((subStat) => {
              const pct = computeMasteryLevel(subStat.currentValue, subStat.tierTargetValue);
              const isSelected = selectedSubStat?.id === subStat.id;
              return (
                <button
                  key={subStat.id}
                  type="button"
                  onClick={() => setSelectedId(subStat.id)}
                  className={cn(
                    'w-full text-left rounded-2xl p-4 border transition-all space-y-2.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
                    isSelected
                      ? 'surface-card border-amber-500/60 shadow-[0_6px_20px_rgba(245,158,11,0.12)]'
                      : 'surface-well border-zinc-800 hover:border-amber-500/35'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="text-sm font-serif font-semibold text-stone-100 truncate">
                      {subStat.name}
                    </span>
                    <span className="text-xs font-mono font-bold text-amber-300 shrink-0">
                      {pct}%
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-zinc-950 overflow-hidden">
                    <div
                      className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-300', meta.barClass)}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 min-w-0">
                    <span className="truncate font-mono">
                      {subStat.currentValue} of {subStat.tierTargetValue} {subStat.unit}
                    </span>
                    <span className="shrink-0 font-mono text-zinc-300">
                      Tier {subStat.currentTier}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Detail Inspector */}
          {selectedSubStat && (() => {
            const pct = computeMasteryLevel(
              selectedSubStat.currentValue,
              selectedSubStat.tierTargetValue
            );
            const canAscend = pct >= 100;
            const recentUpdates = [...(selectedSubStat.recentLogs || [])]
              .sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''))
              .slice(0, 5);

            return (
              <div className="lg:col-span-7 surface-card rounded-2xl border border-amber-500/35 p-5 sm:p-6 space-y-5 min-w-0">
                <div className="flex items-start justify-between gap-3 min-w-0">
                  <div className="min-w-0 space-y-0.5">
                    <span className="text-xs font-mono text-amber-300">
                      {meta.label} · Tier {selectedSubStat.currentTier}
                    </span>
                    <h4 className="text-xl sm:text-2xl font-serif font-bold text-stone-100 break-words">
                      {selectedSubStat.name}
                    </h4>
                    {selectedSubStat.customRuleText && (
                      <p className="text-xs text-zinc-400 break-words">
                        {selectedSubStat.customRuleText}
                      </p>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Edit ${selectedSubStat.name}`}
                    onClick={() => {
                      setEditingSubStat(selectedSubStat);
                      setFormOpen(true);
                    }}
                    className="h-9 w-9 rounded-xl shrink-0"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                </div>

                {/* Heroic Metric Readout */}
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-3 flex-wrap">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-4xl sm:text-5xl font-mono font-bold text-amber-300 leading-none">
                        {selectedSubStat.currentValue}
                      </span>
                      <span className="text-sm text-zinc-400 truncate">
                        of {selectedSubStat.tierTargetValue} {selectedSubStat.unit}
                      </span>
                    </div>
                    <span className="text-lg font-mono font-bold text-stone-200 shrink-0">
                      {pct}%
                    </span>
                  </div>

                  <div className="h-2.5 w-full rounded-full bg-zinc-950 overflow-hidden">
                    <div
                      className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-500', meta.barClass)}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                      <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                      {recentUpdates.length > 0 ? 'Improving' : 'Ready to log'}
                    </span>
                    <span className="text-zinc-400 font-mono">
                      {canAscend
                        ? 'Tier complete'
                        : `${Math.max(0, selectedSubStat.tierTargetValue - selectedSubStat.currentValue)} ${selectedSubStat.unit} left`}
                    </span>
                  </div>
                </div>

                {/* Primary CTA */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <Button
                    type="button"
                    variant="default"
                    onClick={() => setLoggingSubStat(selectedSubStat)}
                    className="w-full sm:flex-1 min-h-[44px] rounded-xl"
                  >
                    Log progress
                  </Button>
                  {canAscend && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setAscendingSubStat(selectedSubStat)}
                      className="w-full sm:w-auto min-h-[44px] rounded-xl"
                    >
                      <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                      Ascend tier
                    </Button>
                  )}
                </div>

                {/* Recent Updates */}
                <div className="pt-3 border-t border-zinc-800/80 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="text-xs font-semibold text-zinc-300">
                      Recent updates
                    </h5>
                    <span className="text-xs font-mono text-zinc-500">
                      {recentUpdates.length} logged
                    </span>
                  </div>

                  {recentUpdates.length === 0 ? (
                    <p className="text-xs text-zinc-500">
                      No progress logged yet. Record your first check-in above.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {recentUpdates.map((entry) => {
                        const dateLabel = entry.timestamp
                          ? new Date(entry.timestamp).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : '';
                        return (
                          <div
                            key={entry.id}
                            className="flex items-center justify-between gap-3 text-xs py-1.5 px-3 rounded-xl surface-well min-w-0"
                          >
                            <span className="font-mono font-semibold text-stone-200 truncate">
                              {entry.recordedValue} {selectedSubStat.unit}
                              {entry.valueDelta ? ` (+${entry.valueDelta})` : ''}
                            </span>
                            <span className="text-zinc-400 shrink-0 font-mono">
                              {dateLabel}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Modals */}
      <SubStatFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        defaultAttributeId={attributeId}
        editingSubStat={editingSubStat}
        onSave={handleSaveForm}
        onDelete={onDeleteSubStat}
      />

      <SubStatLogModal
        open={Boolean(loggingSubStat)}
        onOpenChange={(open) => {
          if (!open) setLoggingSubStat(null);
        }}
        subStat={loggingSubStat}
        onRecord={async (id, input) => {
          const prevPct = loggingSubStat
            ? computeMasteryLevel(loggingSubStat.currentValue, loggingSubStat.tierTargetValue)
            : 0;
          const res = await onRecordProgress(id, input);
          if (res) {
            if (res.masteryLevel >= 100 && prevPct < 100) {
              triggerFestivalBurst('grand');
            } else if (res.masteryLevel >= 50 && prevPct < 50) {
              triggerFestivalBurst('small');
            }
          }
        }}
      />

      <TierAscensionModal
        open={Boolean(ascendingSubStat)}
        onOpenChange={(open) => {
          if (!open) setAscendingSubStat(null);
        }}
        subStat={ascendingSubStat}
        onAscend={async (id, input) => {
          const res = await onAscend(id, input);
          if (res) {
            triggerFestivalBurst('grand');
          }
        }}
      />
    </div>
  );
}
