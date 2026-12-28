'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle2, Circle, Sparkles, X, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NewcomerChecklistCardProps {
  playerLevel: number;
  completedTodayCount: number;
  totalQuestsCount: number;
}

const DISMISS_KEY = 'thrivehaven_newcomer_checklist_dismissed';

export function NewcomerChecklistCard({
  playerLevel,
  completedTodayCount,
  totalQuestsCount,
}: NewcomerChecklistCardProps) {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const wasDismissed = localStorage.getItem(DISMISS_KEY) === 'true';
    setDismissed(wasDismissed);
  }, []);

  // Only show for brand-new players (Levels 1-3)
  if (playerLevel > 3 || dismissed) return null;

  const steps = [
    {
      id: 'first-habit',
      label: totalQuestsCount === 0 ? 'Pick your first starter habits' : 'Check off your 1st habit today',
      done: completedTodayCount >= 1,
      href: '/quests',
    },
    {
      id: 'visit-kingdom',
      label: 'Visit the Kingdom & collect taxes',
      done: playerLevel >= 2,
      href: '/kingdom',
    },
    {
      id: 'inspect-hero',
      label: 'Inspect your Hero & strengths',
      done: playerLevel >= 3,
      href: '/character',
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, 'true');
    } catch {}
  };

  return (
    <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-950/40 via-zinc-950/90 to-zinc-950 p-4 shadow-lg">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <h3 className="text-sm font-serif font-bold text-amber-200">
            First 3 steps in Thrivehaven
          </h3>
          <span className="text-[11px] font-mono text-amber-300/80 bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded-full">
            {doneCount}/3
          </span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss newcomer guide"
          className="text-zinc-500 hover:text-zinc-300 p-1 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {steps.map((step) => (
          <Link
            key={step.id}
            href={step.href}
            className={cn(
              'flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs transition-all',
              step.done
                ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
                : 'bg-zinc-900/80 border-zinc-800 hover:border-amber-500/40 text-zinc-200'
            )}
          >
            <span className="flex items-center gap-2 min-w-0">
              {step.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-amber-400/70 shrink-0" />
              )}
              <span className={cn('truncate font-medium', step.done && 'line-through opacity-80')}>
                {step.label}
              </span>
            </span>
            {!step.done && <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
          </Link>
        ))}
      </div>
    </div>
  );
}
