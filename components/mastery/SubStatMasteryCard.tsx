'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  computeMasteryLevel,
  formatSubStatReadout,
  formatTierHistoryGoal,
  SubStat,
} from '@/lib/mastery-engine';
import { cn } from '@/lib/utils';
import {
  Award,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Pencil,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';

interface SubStatMasteryCardProps {
  subStat: SubStat;
  onLog: (subStat: SubStat) => void;
  onEdit: (subStat: SubStat) => void;
  onAscend: (subStat: SubStat) => void;
}

export function SubStatMasteryCard({
  subStat,
  onLog,
  onEdit,
  onAscend,
}: SubStatMasteryCardProps) {
  const [showHistory, setShowHistory] = useState(false);
  const mastery = computeMasteryLevel(subStat.currentValue, subStat.tierTargetValue);
  const isReadyToAscend = mastery >= 100;
  const isAuto = subStat.trackingMode === 'auto';

  const lastTestedLabel = subStat.lastTestedAt
    ? new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
      }).format(new Date(subStat.lastTestedAt))
    : 'Not logged yet';

  return (
    <div
      className={cn(
        'relative rounded-xl p-4 bg-zinc-950/95 border transition-all flex flex-col gap-3',
        isReadyToAscend
          ? 'border-amber-400/80 shadow-[0_0_24px_rgba(245,158,11,0.22)] bg-gradient-to-b from-amber-950/25 to-zinc-900'
          : 'border-amber-900/40 hover:border-amber-600/50'
      )}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="font-serif font-bold text-base text-amber-100 truncate">
              {subStat.name}
            </h4>
            <span
              className={cn(
                'text-[10px] font-serif font-bold px-2 py-0.5 rounded border',
                subStat.currentTier >= 2
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                  : 'bg-amber-950/70 border-amber-700/60 text-amber-300'
              )}
            >
              Tier {subStat.currentTier}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span
              className={cn(
                'inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border',
                isAuto
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-950/50 border-amber-500/40 text-amber-300'
              )}
            >
              {isAuto ? <Zap className="w-3 h-3" /> : <Target className="w-3 h-3" />}
              {isAuto ? 'Auto' : 'Benchmark'}
            </span>
            <span className="text-[11px] text-slate-400">Updated: {lastTestedLabel}</span>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div
            className={cn(
              'font-mono font-bold text-xl leading-none',
              isReadyToAscend ? 'text-amber-300' : 'text-slate-100'
            )}
          >
            {mastery}
            <span className="text-xs font-normal text-slate-400">/100</span>
          </div>
        </div>
      </div>

      {/* Progress bar & readout */}
      <div className="space-y-1.5">
        <div className="h-2.5 w-full rounded-full bg-slate-950 border border-amber-900/40 overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500',
              isReadyToAscend
                ? 'bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400'
                : isAuto
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                  : 'bg-gradient-to-r from-amber-600 to-amber-400'
            )}
            style={{ width: `${mastery}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-300 font-mono">
          <span>{formatSubStatReadout(subStat)}</span>
          {subStat.tierHistory.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-sans text-amber-300/90 hover:text-amber-200"
            >
              <Award className="w-3 h-3" />
              <span>{subStat.tierHistory.length} cleared</span>
              {showHistory ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Custom rule preview if set */}
      {subStat.verificationType === 'custom_rule' && subStat.customRuleText && (
        <div className="text-[11px] text-slate-300/90 bg-slate-950/60 border border-slate-800 rounded-lg px-2.5 py-1.5 leading-snug">
          <span className="text-amber-300 font-medium">Rule:</span> {subStat.customRuleText}
        </div>
      )}

      {/* Expandable tier history */}
      {showHistory && subStat.tierHistory.length > 0 && (
        <div className="rounded-lg bg-slate-950/70 border border-amber-900/30 p-2.5 space-y-1.5">
          <div className="text-[11px] font-semibold text-amber-200">Completed tiers</div>
          {subStat.tierHistory.map((h) => (
            <div
              key={`${subStat.id}-hist-${h.tier}`}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-[11px] text-slate-300 border-t border-slate-800/80 pt-1.5 first:border-t-0 first:pt-0"
            >
              <span>
                <strong className="text-amber-300">Tier {h.tier}:</strong>{' '}
                {formatTierHistoryGoal(h)}
              </span>
              <span className="text-slate-400 font-mono">
                {new Intl.DateTimeFormat(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }).format(new Date(h.completedAt))}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Action buttons (zero-clipping mobile stacking) */}
      <div className="flex flex-col sm:flex-row gap-2 pt-1 mt-auto">
        {isReadyToAscend ? (
          <Button
            type="button"
            size="sm"
            onClick={() => onAscend(subStat)}
            className="w-full sm:flex-1 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            Ascend to tier {subStat.currentTier + 1}
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            onClick={() => onLog(subStat)}
            className="w-full sm:flex-1 bg-amber-950/80 hover:bg-amber-900/80 border border-amber-500/50 text-amber-100"
          >
            <ClipboardCheck className="w-3.5 h-3.5 mr-1.5" />
            Log / test
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onEdit(subStat)}
          className="w-full sm:w-auto border-slate-700 bg-slate-950/60 text-slate-200 hover:bg-slate-900 hover:text-amber-200"
        >
          <Pencil className="w-3.5 h-3.5 mr-1.5" />
          Edit goal
        </Button>
      </div>
    </div>
  );
}
