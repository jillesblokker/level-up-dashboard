'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { getCurrentWeekDates } from '@/lib/quest-analytics';
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager';
import { gainGold } from '@/lib/gold-manager';
import { triggerFestivalBurst } from '@/lib/festival-celebration';
import { Crown, Gift, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChampionWagerCardProps {
  questId: string;
  questName: string;
  completedDates?: Set<string> | undefined;
  completedToday?: boolean | undefined;
}

const WAGER_TARGET_DAYS = 5;
const WAGER_REWARD_GOLD = 250;

export function ChampionWagerCard({
  questId,
  questName,
  completedDates,
  completedToday,
}: ChampionWagerCardProps) {
  const weekSlots = getCurrentWeekDates();
  const weekKey = weekSlots[0]?.dateKey || 'current-week';
  const [claimedWeek, setClaimedWeek] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    let active = true;
    getUserPreference('champion_wager_claimed_week_v1')
      .then((val) => {
        if (active && typeof val === 'string') setClaimedWeek(val);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  let doneCount = 0;
  for (const slot of weekSlots) {
    const done = slot.isToday
      ? Boolean(completedToday || completedDates?.has(slot.dateKey))
      : Boolean(completedDates?.has(slot.dateKey));
    if (done) doneCount += 1;
  }

  const alreadyClaimed = claimedWeek === weekKey;
  const readyToClaim = doneCount >= WAGER_TARGET_DAYS && !alreadyClaimed;

  const handleClaim = async () => {
    if (!readyToClaim || claiming) return;
    setClaiming(true);
    try {
      await gainGold(WAGER_REWARD_GOLD, 'champion-wager', { silent: true });
      await setUserPreference('champion_wager_claimed_week_v1', weekKey);
      setClaimedWeek(weekKey);
      triggerFestivalBurst('grand');
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div
      className={cn(
        'rounded-xl px-4 py-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all',
        readyToClaim
          ? 'bg-gradient-to-r from-amber-950/60 via-[#161e36] to-amber-950/40 border-amber-400/75 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
          : 'bg-[#111728]/90 border-amber-900/40'
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
          <Crown className="w-4 h-4 text-amber-300" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-serif font-bold text-amber-200 truncate">
            Champion&apos;s wager: {questName}
          </div>
          <div className="text-[11px] text-slate-400">
            Complete {WAGER_TARGET_DAYS} days this week ({Math.min(doneCount, WAGER_TARGET_DAYS)}/{WAGER_TARGET_DAYS}) for +{WAGER_REWARD_GOLD} gold
          </div>
        </div>
      </div>

      <div className="shrink-0">
        {alreadyClaimed ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Wager chest claimed
          </span>
        ) : readyToClaim ? (
          <Button
            type="button"
            size="sm"
            onClick={handleClaim}
            disabled={claiming}
            className="w-full sm:w-auto bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white"
          >
            <Gift className="w-3.5 h-3.5 mr-1.5" />
            Claim wager chest (+{WAGER_REWARD_GOLD}g)
          </Button>
        ) : (
          <div className="flex items-center gap-1">
            {Array.from({ length: WAGER_TARGET_DAYS }).map((_, i) => (
              <span
                key={`wager-pip-${i}`}
                className={cn(
                  'w-5 h-1.5 rounded-full',
                  i < doneCount ? 'bg-amber-400' : 'bg-slate-800'
                )}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
