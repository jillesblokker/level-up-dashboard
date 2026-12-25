'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ATTRIBUTE_META,
  collectAllMasteryTrophies,
} from '@/lib/mastery-engine';
import { useMasterySystem } from '@/lib/mastery-service';
import { Award, Crown, ExternalLink, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

export function MasteryTrophyShelf() {
  const { subStats, loading } = useMasterySystem();
  const trophies = useMemo(() => collectAllMasteryTrophies(subStats), [subStats]);

  if (loading) return null;

  return (
    <div className="mb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/25 shadow-inner">
            <Award className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-amber-300 leading-none mb-1">
              Mastery tier trophies
            </h2>
            <span className="text-sm text-muted-foreground font-medium">
              Cosmetic record of real-world mastery tiers ascended in Character -&gt; Strengths
            </span>
          </div>
        </div>
        <Link
          href="/character?tab=strengths"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 self-start sm:self-auto"
        >
          <span>Open masteries</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {trophies.length === 0 ? (
        <div className="rounded-2xl p-6 bg-[#111728]/80 border border-amber-900/35 text-center space-y-2">
          <Trophy className="w-7 h-7 text-amber-400/70 mx-auto" />
          <p className="text-sm font-medium text-amber-100">
            No mastery tier trophies yet
          </p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Reach 100/100 on any mastery track in Character -&gt; Strengths and ascend to the
            next tier to permanently archive your trophy here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {trophies.map((trophy) => {
            const meta = ATTRIBUTE_META[trophy.parentAttributeId];
            const isAttributeMastery = trophy.kind === 'attribute_tier';
            return (
              <div
                key={trophy.id}
                className={cn(
                  'rounded-xl p-4 bg-[#111728] border flex flex-col gap-2 transition-colors',
                  isAttributeMastery
                    ? 'border-amber-400/70 bg-gradient-to-br from-amber-950/35 via-[#111728] to-[#0c111e] shadow-[0_0_20px_rgba(245,158,11,0.16)]'
                    : 'border-amber-900/45 hover:border-amber-500/50'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
                      {isAttributeMastery ? (
                        <Crown className="w-4 h-4 text-amber-300" />
                      ) : (
                        <Trophy className="w-4 h-4 text-amber-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-serif font-bold text-sm text-amber-100 truncate">
                        {trophy.title}
                      </h3>
                      <span
                        className={cn(
                          'inline-block text-[10px] px-1.5 py-0.5 rounded border mt-0.5',
                          meta.badgeClass
                        )}
                      >
                        {meta.label}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {new Intl.DateTimeFormat(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    }).format(new Date(trophy.completedAt))}
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-mono">{trophy.subtitle}</p>
                {trophy.verificationNote && (
                  <p className="text-[11px] text-slate-400 italic border-t border-slate-800/80 pt-2">
                    &ldquo;{trophy.verificationNote}&rdquo;
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
