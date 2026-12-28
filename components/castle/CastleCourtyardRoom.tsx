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
  onRingBell: () => void;
  onNavigateRoom: (room: Exclude<CastleRoomId, 'reading-room'>) => void;
  onTossFountainCoin: () => void;
}

export function CastleCourtyardRoom({
  castleState,
  completedTodayCount,
  onRingBell,
  onNavigateRoom,
  onTossFountainCoin,
}: CastleCourtyardRoomProps) {
  const todayKey = getLocalDateKey();
  const bellRungToday = castleState.courtyardBellLastRungDate === todayKey;
  const canRingBell = completedTodayCount >= 5 && !bellRungToday;
  const bellProgress = Math.min(100, Math.round((completedTodayCount / 5) * 100));

  const wings: Array<{
    room: Exclude<CastleRoomId, 'reading-room'>;
    title: string;
    detail: string;
    icon: LucideIcon;
  }> = [
    {
      room: 'throne',
      title: 'Throne room',
      detail: 'Hear citizen petitions and inspect the royal hearth.',
      icon: Crown,
    },
    {
      room: 'astronomy',
      title: 'Astronomy tower',
      detail: `${castleState.astronomy.litStars}/12 stars lit this month.`,
      icon: Sparkles,
    },
    {
      room: 'cellar',
      title: 'Wine cellar',
      detail: `${castleState.cellar.activeCasks.length}/3 streak casks aging.`,
      icon: Wine,
    },
    {
      room: 'kitchen',
      title: 'Kitchen',
      detail: 'Cook hearth dishes for pets, dungeon, and fellowship.',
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

      {/* Daily Dawn Rally Bell */}
      <Card className="bg-zinc-950/85 border-amber-500/35 p-5 rounded-2xl space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-base font-serif font-bold text-amber-200">
                Dawn rally bell
              </h3>
            </div>
            <p className="text-xs font-sans text-stone-400">
              Complete 5 daily habits to ring the courtyard bell for +75 gold and a kingdom morale cheer.
            </p>
          </div>

          <Button
            type="button"
            variant={bellRungToday ? 'secondary' : 'default'}
            disabled={!canRingBell}
            onClick={onRingBell}
            className="w-full sm:w-auto h-10 px-5 rounded-xl shrink-0"
          >
            {bellRungToday ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Bell rung today</span>
              </>
            ) : canRingBell ? (
              <span>Ring the dawn bell</span>
            ) : (
              <span>{completedTodayCount} / 5 habits today</span>
            )}
          </Button>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs font-mono text-stone-400">
            <span>Today&apos;s habits</span>
            <span className="text-amber-300">{Math.min(5, completedTodayCount)} / 5</span>
          </div>
          <Progress value={bellProgress} className="h-2 bg-stone-900" />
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
              className="snap-start shrink-0 w-[76vw] sm:w-auto text-left p-4 rounded-2xl bg-zinc-950/80 border border-stone-800 hover:border-amber-500/50 transition-all flex items-start gap-3 group"
            >
              <span className="w-10 h-10 rounded-xl bg-amber-950/40 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0 group-hover:bg-amber-500/20">
                <Icon className="w-4 h-4" />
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
