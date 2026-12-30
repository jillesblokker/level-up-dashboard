'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  CASTLE_ROOM_UNLOCKS,
  isCastleRoomUnlocked,
  type CastleRoomId,
} from '@/lib/castle-service';
import {
  Castle,
  Crown,
  Lock,
  Sparkles,
  Vault,
  Wine,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';

interface CastleHotspot {
  room: Exclude<CastleRoomId, 'reading-room'>;
  label: string;
  subtitle: string;
  x: number; // %
  y: number; // %
  icon: LucideIcon;
}

const CASTLE_HOTSPOTS: CastleHotspot[] = [
  {
    room: 'astronomy',
    label: 'Astronomy tower',
    subtitle: 'Constellations of persistence',
    x: 20,
    y: 26,
    icon: Sparkles,
  },
  {
    room: 'throne',
    label: 'Throne room',
    subtitle: 'Royal seat and hearth',
    x: 50,
    y: 36,
    icon: Crown,
  },
  {
    room: 'courtyard',
    label: 'Courtyard',
    subtitle: 'Dawn rally bell and grounds',
    x: 50,
    y: 74,
    icon: Castle,
  },
  {
    room: 'cellar',
    label: 'Wine cellar',
    subtitle: 'Habit-aged streak casks',
    x: 22,
    y: 72,
    icon: Wine,
  },
  {
    room: 'kitchen',
    label: 'Kitchen',
    subtitle: 'Hearth cooking and rations',
    x: 79,
    y: 64,
    icon: UtensilsCrossed,
  },
];

interface CastleInteractiveSceneProps {
  activeRoom: CastleRoomId;
  playerLevel: number;
  onSelectRoom: (room: Exclude<CastleRoomId, 'reading-room'>) => void;
}

export function CastleInteractiveScene({
  activeRoom,
  playerLevel,
  onSelectRoom,
}: CastleInteractiveSceneProps) {
  return (
    <div className="space-y-3">
      {/* Wide 16:9 Interactive Castle Header (matches Kingdom & Character header aspect/rounding with zero cropping) */}
      <div className="relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        <Image
          src="/images/castle/castle-exterior.webp"
          alt="Castle of Valoreth"
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover select-none"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/10 to-zinc-950/20 pointer-events-none" />

        {/* Glowing Amber Lantern Hotspots (5 public wings — locked wings show sealed stone lock) */}
        {CASTLE_HOTSPOTS.map((spot) => {
          const Icon = spot.icon;
          const unlocked = isCastleRoomUnlocked(spot.room, playerLevel);
          const unlockRule = CASTLE_ROOM_UNLOCKS[spot.room];
          const isActive =
            activeRoom === spot.room ||
            (activeRoom === 'reading-room' && spot.room === 'throne');
          return (
            <button
              key={spot.room}
              type="button"
              onClick={() => onSelectRoom(spot.room)}
              aria-label={
                unlocked
                  ? `Enter ${spot.label}`
                  : `${spot.label} (unlocks at Chapter ${unlockRule.chapterId}, Level ${unlockRule.requiredLevel})`
              }
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center focus:outline-none"
            >
              <span
                className={cn(
                  'relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-200',
                  !unlocked
                    ? 'bg-zinc-950/85 border-stone-600/80 text-stone-400 shadow-md group-hover:border-amber-500/60 group-hover:text-stone-200'
                    : isActive
                      ? 'bg-amber-500 border-amber-200 text-zinc-950 scale-110 ring-4 ring-amber-400/35 shadow-[0_0_20px_rgba(245,158,11,0.55)]'
                      : 'bg-zinc-950/85 border-amber-400/90 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.55)] group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-zinc-950'
                )}
              >
                {unlocked ? (
                  <Icon className="w-4 h-4" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
              </span>

              {/* Hover Tooltip */}
              <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-11 whitespace-nowrap rounded-lg border border-amber-500/50 bg-zinc-950/95 px-2.5 py-1 text-xs font-serif font-semibold text-amber-100 opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                {unlocked
                  ? spot.label
                  : `${spot.label} · Ch. ${unlockRule.chapterId} (Lvl ${unlockRule.requiredLevel})`}
              </span>
            </button>
          );
        })}

        {/* Royal vault orb (positioned in the stone wing directly above the Wine cellar) */}
        <Link
          href="/inventory"
          aria-label="Open Royal vault"
          style={{ left: '20%', top: '54%' }}
          className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <span className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-200 bg-zinc-950/85 border-amber-400/90 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.55)] group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-zinc-950">
            <Vault className="w-4 h-4" />
          </span>
          <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-11 whitespace-nowrap rounded-lg border border-amber-500/50 bg-zinc-950/95 px-2.5 py-1 text-xs font-serif font-semibold text-amber-100 opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
            Royal vault
          </span>
        </Link>

        {/* Bottom Caption Overlay */}
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 pointer-events-none">
          <div>
            <h1 className="text-xl sm:text-3xl font-serif font-bold text-amber-100 drop-shadow">
              Castle of Valoreth
            </h1>
            <p className="text-xs sm:text-sm font-sans text-stone-300 hidden sm:block">
              Restore each wing of the keep as you advance through the story.
            </p>
          </div>
          {activeRoom === 'reading-room' && (
            <span className="text-xs font-serif text-amber-200 bg-zinc-950/85 border border-amber-500/40 px-3 py-1 rounded-full">
              Hidden reading room
            </span>
          )}
        </div>
      </div>

      {/* Clean Room Pill Bar (Mobile & Desktop accessible, never reveals the secret room) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CASTLE_HOTSPOTS.map((spot) => {
          const Icon = spot.icon;
          const unlocked = isCastleRoomUnlocked(spot.room, playerLevel);
          const unlockRule = CASTLE_ROOM_UNLOCKS[spot.room];
          const isActive = activeRoom === spot.room;
          return (
            <button
              key={spot.room}
              type="button"
              onClick={() => onSelectRoom(spot.room)}
              className={cn(
                'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-serif font-semibold whitespace-nowrap transition-all min-h-[40px]',
                isActive
                  ? 'bg-amber-950/60 border-amber-400/70 text-amber-200 shadow-md'
                  : unlocked
                    ? 'bg-zinc-950/85 border-zinc-800 text-stone-300 hover:border-amber-500/40 hover:text-amber-200'
                    : 'bg-zinc-950/60 border-zinc-800/80 text-stone-500 hover:border-stone-700'
              )}
            >
              {unlocked ? (
                <Icon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              ) : (
                <Lock className="w-3 h-3 text-stone-500 shrink-0" />
              )}
              <span>{spot.label}</span>
              {!unlocked && (
                <span className="text-[10px] font-mono text-stone-500">
                  Ch. {unlockRule.chapterId}
                </span>
              )}
            </button>
          );
        })}
        <Link
          href="/inventory"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-serif font-semibold whitespace-nowrap transition-all min-h-[40px] bg-zinc-950/85 border-zinc-800 text-stone-300 hover:border-amber-500/40 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <Vault className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Royal vault</span>
        </Link>
      </div>
    </div>
  );
}
