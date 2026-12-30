'use client';

import React from 'react';
import { CastleRoomArtwork } from './CastleRoomArtwork';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Bell,
  CheckCircle2,
  Crown,
  Sparkles,
  Wine,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import type { CastleRoomId, CastleState } from '@/lib/castle-service';
import { getLocalDateKey } from '@/lib/castle-service';

interface CastleCourtyardRoomProps {
  castleState: CastleState;
  completedTodayCount: number;
  hasWellnessOrVitalityToday: boolean;
  onRingBell: (tier: 5 | 10 | 15) => void;
  onNavigateRoom: (room: Exclude<CastleRoomId, 'reading-room'>) => void;
  onTossFountainCoin: () => void;
}

const BELL_TIERS: Array<{ tier: 5 | 10 | 15; label: string; reward: string }> = [
  { tier: 5, label: 'Dawn bell', reward: '+100g & wakes citizens' },
  { tier: 10, label: 'Midday chime', reward: '+200g & +5% affection' },
  { tier: 15, label: 'Sovereign peal', reward: '+350g, +1 potion & virtue' },
];

export function CastleCourtyardRoom({
  castleState,
  completedTodayCount,
  hasWellnessOrVitalityToday,
  onRingBell,
  onNavigateRoom,
  onTossFountainCoin,
}: CastleCourtyardRoomProps) {
  const todayKey = getLocalDateKey();
  const claimedTiers =
    castleState.courtyardBellTiersClaimed?.date === todayKey
      ? castleState.courtyardBellTiersClaimed.tiers
      : castleState.courtyardBellLastRungDate === todayKey
        ? [5]
        : [];

  const nextUnclaimed = BELL_TIERS.find((t) => !claimedTiers.includes(t.tier)) || null;
  const canRingNext = Boolean(nextUnclaimed && completedTodayCount >= nextUnclaimed.tier);
  const targetHabits = nextUnclaimed ? nextUnclaimed.tier : 15;
  const bellProgress = Math.min(100, Math.round((completedTodayCount / targetHabits) * 100));

  const throneReady = !castleState.dailyDecree || castleState.dailyDecree.date !== todayKey;
  const astroReady =
    completedTodayCount >= 5 &&
    castleState.astronomy.lastLitDate !== todayKey &&
    castleState.astronomy.litStars < 12;
  const cellarReady = castleState.cellar.activeCasks.some(
    (c) =>
      c.agedDays >= c.targetDays ||
      (completedTodayCount >= 1 && c.lastTendedDate !== todayKey)
  );
  const kitchenReady =
    hasWellnessOrVitalityToday && castleState.kitchen.cookedTodayCount === 0;

  const wings: Array<{
    room: Exclude<CastleRoomId, 'reading-room'>;
    title: string;
    detail: string;
    ready: boolean;
    readyLabel?: string;
    icon: LucideIcon;
  }> = [
    {
      room: 'throne',
      title: 'Throne room',
      detail: throneReady
        ? 'Daily royal decree awaits proclamation.'
        : 'Royal decree active · petitions & hearth.',
      ready: throneReady,
      readyLabel: 'Decree ready',
      icon: Crown,
    },
    {
      room: 'astronomy',
      title: 'Astronomy tower',
      detail: astroReady
        ? 'Starlight charge ready to ignite.'
        : `${castleState.astronomy.litStars}/12 stars lit this month.`,
      ready: astroReady,
      readyLabel: 'Star ready',
      icon: Sparkles,
    },
    {
      room: 'cellar',
      title: 'Wine cellar',
      detail: cellarReady
        ? 'Casks ready to tend or uncork.'
        : `${castleState.cellar.activeCasks.length}/3 streak casks aging.`,
      ready: cellarReady,
      readyLabel: 'Cask ready',
      icon: Wine,
    },
    {
      room: 'kitchen',
      title: 'Kitchen',
      detail: kitchenReady
        ? 'Free Wellness dish ready to simmer.'
        : `${castleState.kitchen.cookedTodayCount}/3 dishes cooked today.`,
      ready: kitchenReady,
      readyLabel: 'Free dish',
      icon: UtensilsCrossed,
    },
  ];

  return (
    <div className="space-y-5">
      <CastleRoomArtwork
        imageSrc="/images/castle/room-courtyard.webp"
        roomTitle="Castle courtyard"
        roomSubtitle="The cobblestone heart of Valoreth Keep where citizens gather when the dawn bell rings."
        hiddenHotspots={[
          {
            id: 'fountain',
            label: 'Toss a coin into the fountain',
            x: 53,
            y: 72,
            widthPct: 26,
            heightPct: 26,
            usedToday: castleState.easterEggLastUsed['fountain'] === todayKey,
            onActivate: onTossFountainCoin,
          },
        ]}
      />

      {/* Tiered Daily Rally Bell */}
      <Card className="surface-card border-amber-500/35 p-5 rounded-2xl space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-base font-serif font-bold text-amber-200">
                {nextUnclaimed ? nextUnclaimed.label : 'All bells rung today'}
              </h3>
            </div>
            <p className="text-xs font-sans text-stone-400">
              {nextUnclaimed
                ? `Reach ${nextUnclaimed.tier} daily habits: ${nextUnclaimed.reward}.`
                : 'Dawn bell, midday chime, and sovereign peal all answered today.'}
            </p>
          </div>

          <Button
            type="button"
            variant={canRingNext ? 'default' : 'secondary'}
            disabled={!canRingNext}
            onClick={() => nextUnclaimed && onRingBell(nextUnclaimed.tier)}
            className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl shrink-0"
          >
            {!nextUnclaimed ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>All rung</span>
              </>
            ) : canRingNext ? (
              <span>Ring bell</span>
            ) : (
              <span>{completedTodayCount} / {nextUnclaimed.tier} habits</span>
            )}
          </Button>
        </div>

        {/* 3-Tier Strip + Inline Progress */}
        <div className="grid grid-cols-3 gap-2">
          {BELL_TIERS.map((t) => {
            const done = claimedTiers.includes(t.tier);
            const reached = completedTodayCount >= t.tier;
            return (
              <div
                key={t.tier}
                className={`rounded-xl px-3 py-2 border text-xs ${
                  done
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                    : reached
                      ? 'bg-amber-950/35 border-amber-400/60 text-amber-100'
                      : 'bg-zinc-950/70 border-stone-800 text-stone-400'
                }`}
              >
                <div className="font-serif font-bold flex items-center justify-between">
                  <span>{t.tier} habits</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div className="text-xs text-stone-400 truncate mt-0.5">{t.label}</div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Progress value={bellProgress} className="h-2 bg-stone-900 flex-1" />
          <span className="text-xs font-mono text-amber-300 shrink-0">
            {Math.min(targetHabits, completedTodayCount)} / {targetHabits}
          </span>
        </div>
      </Card>

      {/* Castle Wings Directory (Mobile snap-carousel, Desktop 2-col grid) */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 no-scrollbar sm:grid sm:grid-cols-2 sm:overflow-visible">
        {wings.map((wing) => {
          const Icon = wing.icon;
          return (
            <button
              key={wing.room}
              type="button"
              onClick={() => onNavigateRoom(wing.room)}
              className="snap-start shrink-0 w-[76vw] sm:w-auto text-left p-4 rounded-2xl surface-card border border-stone-800 hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-[0_6px_20px_rgba(245,158,11,0.12)] transition-all duration-200 flex items-start gap-3 group"
            >
              <span className="relative w-10 h-10 rounded-xl bg-amber-950/40 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0 group-hover:bg-amber-500/20">
                <Icon className="w-4 h-4" />
                {wing.ready && (
                  <span
                    aria-label={wing.readyLabel}
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-zinc-950"
                  />
                )}
              </span>
              <div className="min-w-0">
                <div className="font-serif font-bold text-sm text-stone-100 group-hover:text-amber-200 transition-colors">
                  {wing.title}
                </div>
                <p className="text-xs font-sans text-stone-400 mt-0.5">
                  {wing.detail}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
