'use client';

import React from 'react';
import Image from 'next/image';
import { Flame, Scroll, Sword, Trophy, Zap, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type QuestsTabId = 'quests' | 'challenges' | 'milestones' | 'petitions' | 'recovery';

interface PamphletHotspot {
  tabId: QuestsTabId;
  label: string;
  /** Pamphlet bounding box in percentage of the 16:9 board image */
  left: number;
  top: number;
  width: number;
  height: number;
  icon: LucideIcon;
  tooltipSide?: 'top' | 'bottom';
}

export const QUEST_PAMPHLET_HOTSPOTS: PamphletHotspot[] = [
  {
    tabId: 'quests',
    label: 'Daily quests',
    left: 38.2,
    top: 36.5,
    width: 6.8,
    height: 18.2,
    icon: Sword,
    tooltipSide: 'top',
  },
  {
    tabId: 'challenges',
    label: 'Challenges',
    left: 37.8,
    top: 57.0,
    width: 5.0,
    height: 13.8,
    icon: Zap,
    tooltipSide: 'bottom',
  },
  {
    tabId: 'milestones',
    label: 'Milestones',
    left: 45.6,
    top: 50.0,
    width: 6.2,
    height: 18.5,
    icon: Trophy,
    tooltipSide: 'bottom',
  },
  {
    tabId: 'petitions',
    label: 'Petitions',
    left: 52.3,
    top: 38.5,
    width: 6.2,
    height: 19.0,
    icon: Scroll,
    tooltipSide: 'top',
  },
  {
    tabId: 'recovery',
    label: 'Streaks',
    left: 52.7,
    top: 59.0,
    width: 5.2,
    height: 13.5,
    icon: Flame,
    tooltipSide: 'bottom',
  },
];

interface QuestsNoticeBoardSceneProps {
  activeTab: QuestsTabId;
  onSelectTab: (tabId: QuestsTabId) => void;
  streakDays?: number;
  className?: string;
}

export function QuestsNoticeBoardScene({
  activeTab,
  onSelectTab,
  streakDays = 0,
  className,
}: QuestsNoticeBoardSceneProps) {
  return (
    <div
      className={cn(
        'relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden',
        className
      )}
    >
      <Image
        src="/images/headers/quests-header.webp"
        alt="The Valoreth notice board"
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover select-none"
      />

      {/* Soft vignette so the notice board blends cleanly into the dark frame */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/65 via-transparent to-zinc-950/25" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/25 via-transparent to-zinc-950/25" />

      {/* Interactive pamphlet hotspots + compact glowing amber orbs */}
      {QUEST_PAMPHLET_HOTSPOTS.map((spot) => {
        const isActive = activeTab === spot.tabId;
        const Icon = spot.icon;
        const tooltipLabel =
          spot.tabId === 'recovery' && streakDays > 0
            ? `${spot.label} (${streakDays}d)`
            : spot.label;

        return (
          <button
            key={spot.tabId}
            type="button"
            aria-label={`Open ${spot.label} tab`}
            aria-pressed={isActive}
            onClick={() => onSelectTab(spot.tabId)}
            style={{
              left: `${spot.left}%`,
              top: `${spot.top}%`,
              width: `${spot.width}%`,
              height: `${spot.height}%`,
            }}
            className={cn(
              'group absolute z-20 flex items-center justify-center rounded-md cursor-pointer transition-all duration-200 min-w-[44px] min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
              isActive
                ? 'bg-amber-400/15 ring-1 ring-amber-300/75 shadow-[0_0_16px_rgba(251,191,36,0.4)]'
                : 'hover:bg-amber-300/15 hover:ring-1 hover:ring-amber-300/60'
            )}
          >
            {/* Compact glowing yellow orb centered on the pamphlet */}
            <span
              className={cn(
                'relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 transition-all duration-300 backdrop-blur-sm',
                isActive
                  ? 'bg-amber-400 border-amber-100 text-zinc-950 scale-110 shadow-[0_0_18px_rgba(251,191,36,0.95)]'
                  : 'bg-zinc-950/75 border-amber-300/85 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.45)] group-hover:bg-amber-400/95 group-hover:text-zinc-950 group-hover:border-amber-100 group-hover:scale-110'
              )}
            >
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </span>

            {/* Tooltip pill — visible on active tab on mobile, hover/focus on desktop */}
            <span
              className={cn(
                'pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full border text-xs font-serif font-bold whitespace-nowrap shadow-xl transition-all duration-200 bg-zinc-950/92 text-amber-100 border-amber-400/50',
                isActive ? 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
                spot.tooltipSide === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
              )}
            >
              {tooltipLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
