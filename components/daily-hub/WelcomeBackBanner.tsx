'use client';

import React, { useEffect, useState } from 'react';
import { Flame, Heart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WelcomeBackBannerProps {
  completedTodayCount: number;
  isLowEnergyDay: boolean;
  onEnableLowEnergyDay: () => void;
}

const LAST_VISIT_KEY = 'thrivehaven_last_active_date';
const DISMISSED_DATE_KEY = 'thrivehaven_comeback_dismissed_date';

function getLocalToday(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysBetween(prevDateStr: string, todayStr: string): number {
  const a = new Date(`${prevDateStr}T00:00:00`).getTime();
  const b = new Date(`${todayStr}T00:00:00`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.floor((b - a) / (1000 * 60 * 60 * 24));
}

export function WelcomeBackBanner({
  completedTodayCount,
  isLowEnergyDay,
  onEnableLowEnergyDay,
}: WelcomeBackBannerProps) {
  const [daysAway, setDaysAway] = useState(0);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const today = getLocalToday();
    const lastVisit = localStorage.getItem(LAST_VISIT_KEY);
    const dismissedDate = localStorage.getItem(DISMISSED_DATE_KEY);

    if (lastVisit && lastVisit !== today) {
      const gap = daysBetween(lastVisit, today);
      if (gap >= 2 && dismissedDate !== today) {
        setDaysAway(gap);
        setDismissed(false);
      }
    }

    try {
      localStorage.setItem(LAST_VISIT_KEY, today);
    } catch {}
  }, []);

  if (dismissed || daysAway < 2 || completedTodayCount > 0) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_DATE_KEY, getLocalToday());
    } catch {}
  };

  return (
    <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-r from-emerald-950/45 via-zinc-950/95 to-amber-950/25 p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center shrink-0 mt-0.5">
          <Heart className="w-4 h-4 text-emerald-300" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-serif font-bold text-emerald-200">
            Welcome back to Valoreth
          </h3>
          <p className="text-xs text-zinc-300 leading-relaxed mt-0.5">
            Away for {daysAway} days? No guilt and no lost progress. Just one small habit today relights the hearth.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
        {!isLowEnergyDay && (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onEnableLowEnergyDay();
              handleDismiss();
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-serif font-bold text-xs h-9 px-3.5 rounded-xl"
          >
            <Flame className="w-3.5 h-3.5 mr-1.5" />
            Gentle restart (1 habit)
          </Button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss welcome back banner"
          className="text-zinc-400 hover:text-zinc-200 p-1.5 rounded-lg self-end sm:self-center"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
