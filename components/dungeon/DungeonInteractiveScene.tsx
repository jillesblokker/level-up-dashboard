'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowLeft, Shield, Skull, Trophy, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type DungeonSceneAction = 'squad' | 'depths' | 'bounties';

interface DungeonHotspot {
  id: DungeonSceneAction;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  icon: LucideIcon;
}

const DUNGEON_HOTSPOTS: DungeonHotspot[] = [
  {
    id: 'squad',
    label: 'Warband and squad',
    subtitle: 'Manage your 3v3 fighters in the Barracks',
    x: 22,
    y: 58,
    icon: Shield,
  },
  {
    id: 'depths',
    label: 'Enter the depths',
    subtitle: 'Begin your daily dungeon descent',
    x: 50,
    y: 52,
    icon: Skull,
  },
  {
    id: 'bounties',
    label: 'Boss loot and bounties',
    subtitle: 'Inspect floor rewards and rare drops',
    x: 78,
    y: 58,
    icon: Trophy,
  },
];

interface DungeonInteractiveSceneProps {
  entriesRemaining: number;
  onBack: () => void;
  onSelectAction: (action: DungeonSceneAction) => void;
  className?: string | undefined;
}

export function DungeonInteractiveScene({
  entriesRemaining,
  onBack,
  onSelectAction,
  className,
}: DungeonInteractiveSceneProps) {
  return (
    <div
      className={cn(
        'relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.7)] overflow-hidden',
        className
      )}
    >
      <Image
        src="/images/locations/dungeon-keep-antechamber.webp"
        alt="The Dungeon Keep Antechamber"
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover select-none"
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-transparent to-zinc-950/45" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/35 via-transparent to-zinc-950/35" />

      {/* Top bar: Back to Kingdom + Daily Entries badge */}
      <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-30 flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBack}
          className="bg-black/70 backdrop-blur-md border border-amber-500/40 text-amber-200 hover:bg-black/90 hover:text-amber-100 text-xs font-serif shadow-lg rounded-xl h-9 px-3 gap-1.5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to kingdom</span>
        </Button>

        <Badge
          variant="outline"
          className="px-3 py-1.5 text-xs border-amber-500/45 text-amber-200 bg-black/70 backdrop-blur-md font-mono"
        >
          Daily entries: {entriesRemaining} / 3 left
        </Badge>
      </div>

      {/* Interactive glowing orbs */}
      {DUNGEON_HOTSPOTS.map((spot) => {
        const Icon = spot.icon;
        return (
          <button
            key={spot.id}
            type="button"
            aria-label={spot.label}
            onClick={() => onSelectAction(spot.id)}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full"
          >
            <span className="pointer-events-none absolute -inset-1.5 sm:-inset-2 rounded-full bg-amber-300/25 blur-sm opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 bg-zinc-950/80 border-amber-300/90 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.5)] group-hover:bg-amber-400 group-hover:text-zinc-950 group-hover:border-amber-100 group-hover:scale-110 transition-all duration-300 backdrop-blur-sm">
              <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </span>
            <span className="pointer-events-none hidden sm:inline-flex flex-col items-center absolute left-1/2 -translate-x-1/2 bottom-full mb-2 whitespace-nowrap px-3 py-1 rounded-xl bg-zinc-950/95 border border-amber-400/65 text-[11px] font-serif font-semibold text-amber-100 shadow-xl opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              <span>{spot.label}</span>
              <span className="text-[9px] font-sans font-normal text-amber-300/80">
                {spot.subtitle}
              </span>
            </span>
          </button>
        );
      })}

      {/* Bottom nameplate */}
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="font-serif font-bold text-2xl sm:text-4xl text-amber-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] leading-tight">
            Dungeon keep
          </h1>
          <p className="hidden sm:block text-xs text-zinc-200/90 mt-1 max-w-xl drop-shadow">
            Brave the elemental depths beneath Castle Valoreth, earn rare blueprints, and test your habit-powered squad.
          </p>
        </div>
      </div>
    </div>
  );
}
