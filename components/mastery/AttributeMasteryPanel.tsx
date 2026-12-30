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
  Plus,
  Sparkles,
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subStats.map((subStat) => (
            <SubStatMasteryCard
              key={subStat.id}
              subStat={subStat}
              onLog={(s) => setLoggingSubStat(s)}
              onEdit={(s) => {
                setEditingSubStat(s);
                setFormOpen(true);
              }}
              onAscend={(s) => setAscendingSubStat(s)}
            />
          ))}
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
