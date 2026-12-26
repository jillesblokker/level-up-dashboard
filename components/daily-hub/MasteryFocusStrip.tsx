'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ATTRIBUTE_META,
  computeMasteryLevel,
  formatSubStatReadout,
  SubStat,
} from '@/lib/mastery-engine';
import { useMasterySystem } from '@/lib/mastery-service';
import { SubStatLogModal } from '@/components/mastery/SubStatLogModal';
import { triggerFestivalBurst } from '@/lib/festival-celebration';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowRight, ClipboardCheck, Sparkles, Target } from 'lucide-react';

export function MasteryFocusStrip() {
  const { subStats, loading, recordProgress } = useMasterySystem();
  const [loggingSubStat, setLoggingSubStat] = useState<SubStat | null>(null);

  const featuredTracks = useMemo(() => {
    if (!subStats.length) return [];
    // Prioritize tracks closest to 100/100 (or ready to ascend), max 3
    return [...subStats]
      .sort((a, b) => {
        const aPct = computeMasteryLevel(a.currentValue, a.tierTargetValue);
        const bPct = computeMasteryLevel(b.currentValue, b.tierTargetValue);
        return bPct - aPct;
      })
      .slice(0, 3);
  }, [subStats]);

  if (loading || featuredTracks.length === 0) return null;

  return (
    <div className="rounded-2xl p-4 bg-[#111728]/95 border border-amber-500/30 shadow-lg space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-amber-400" />
          <h3 className="font-serif font-bold text-sm text-amber-200">
            Mastery focus
          </h3>
        </div>
        <Link
          href="/character"
          className="inline-flex items-center gap-1 text-xs text-amber-300/85 hover:text-amber-200"
        >
          <span>All strengths</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {featuredTracks.map((track) => {
          const pct = computeMasteryLevel(track.currentValue, track.tierTargetValue);
          const meta = ATTRIBUTE_META[track.parentAttributeId];
          const ready = pct >= 100;
          const isBenchmarkOverdue =
            track.trackingMode === 'manual_benchmark' &&
            !ready &&
            (!track.lastTestedAt ||
              Date.now() - new Date(track.lastTestedAt).getTime() > 14 * 24 * 60 * 60 * 1000);

          return (
            <div
              key={track.id}
              className={cn(
                'rounded-xl p-3 bg-slate-950/75 border flex flex-col justify-between gap-2.5',
                ready ? 'border-amber-400/75' : 'border-slate-800/90'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-serif font-bold text-amber-100 truncate">
                      {track.name}
                    </span>
                    {isBenchmarkOverdue && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 shrink-0">
                        Test due
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                    {meta.label} · T{track.currentTier} · {formatSubStatReadout(track)}
                  </div>
                </div>
                <span className="font-mono font-bold text-sm text-amber-300 shrink-0">
                  {pct}/100
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full bg-gradient-to-r transition-all duration-500',
                    meta.barClass
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex justify-end">
                {ready ? (
                  <Link
                    href="/character"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-amber-200"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Ascend in Hero</span>
                  </Link>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setLoggingSubStat(track)}
                    className="h-7 px-2.5 text-[11px] border-amber-500/40 bg-amber-950/40 text-amber-100 hover:bg-amber-900/50"
                  >
                    <ClipboardCheck className="w-3 h-3 mr-1" />
                    Log
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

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
          const res = await recordProgress(id, input);
          if (res) {
            if (res.masteryLevel >= 100 && prevPct < 100) {
              triggerFestivalBurst('grand');
            } else if (res.masteryLevel >= 50 && prevPct < 50) {
              triggerFestivalBurst('small');
            }
          }
        }}
      />
    </div>
  );
}
