'use client';

import React from 'react';
import Image from 'next/image';
import { Crown, PawPrint, Shield, Sparkles, Sword, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type CharacterTabId = 'gear' | 'titles' | 'perks' | 'strengths' | 'pets';

interface CharacterHotspot {
  tabId: CharacterTabId;
  label: string;
  x: number; // percentage from left
  y: number; // percentage from top
  icon: LucideIcon;
  tooltipSide?: 'top' | 'bottom';
}

export const CHARACTER_HOTSPOTS: CharacterHotspot[] = [
  {
    tabId: 'gear',
    label: 'Gear',
    x: 24,
    y: 63,
    icon: Shield,
    tooltipSide: 'top',
  },
  {
    tabId: 'titles',
    label: 'Titles',
    x: 31,
    y: 34,
    icon: Crown,
    tooltipSide: 'bottom',
  },
  {
    tabId: 'perks',
    label: 'Perks',
    x: 50,
    y: 49,
    icon: Sparkles,
    tooltipSide: 'bottom',
  },
  {
    tabId: 'strengths',
    label: 'Strengths',
    x: 68,
    y: 50,
    icon: Sword,
    tooltipSide: 'top',
  },
  {
    tabId: 'pets',
    label: 'Pets',
    x: 85,
    y: 84,
    icon: PawPrint,
    tooltipSide: 'top',
  },
];

interface CharacterInteractiveSceneProps {
  activeTab: string;
  onSelectTab: (tabId: CharacterTabId) => void;
  className?: string;
}

export function CharacterInteractiveScene({
  activeTab,
  onSelectTab,
  className,
}: CharacterInteractiveSceneProps) {
  return (
    <div
      className={cn(
        'relative w-full aspect-[16/9] max-h-[520px] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden',
        className
      )}
    >
      <Image
        src="/images/locations/character-chamber-interior.webp"
        alt="The Hero's Chamber of Valoreth"
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover select-none"
      />

      {/* Soft vignette so the painted chamber blends into the dark frame */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-zinc-950/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/30 via-transparent to-zinc-950/30" />

      {/* Interactive yellow orb hotspots */}
      {CHARACTER_HOTSPOTS.map((spot) => {
        const isActive = activeTab === spot.tabId;
        const Icon = spot.icon;

        return (
          <button
            key={spot.tabId}
            type="button"
            aria-label={`Open ${spot.label} tab`}
            aria-pressed={isActive}
            onClick={() => onSelectTab(spot.tabId)}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full"
          >
            {/* Soft glow halo */}
            <span
              className={cn(
                'pointer-events-none absolute -inset-1.5 sm:-inset-2 rounded-full transition-opacity duration-500',
                isActive
                  ? 'bg-amber-400/35 blur-md opacity-100'
                  : 'bg-amber-300/25 blur-sm opacity-75 group-hover:opacity-100'
              )}
            />

            {/* Core yellow orb */}
            <span
              className={cn(
                'relative flex items-center justify-center w-7 h-7 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-300 backdrop-blur-sm',
                isActive
                  ? 'bg-amber-400 border-amber-100 text-zinc-950 scale-110 shadow-[0_0_24px_rgba(251,191,36,0.9)]'
                  : 'bg-zinc-950/75 border-amber-300/85 text-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.45)] group-hover:bg-amber-400/90 group-hover:text-zinc-950 group-hover:border-amber-100 group-hover:scale-110'
              )}
            >
              <Icon className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px]" />
            </span>

            {/* Tooltip pill on hover/focus only */}
            <span
              className={cn(
                'pointer-events-none absolute left-1/2 -translate-x-1/2 px-3 py-1 rounded-full border text-[11px] font-serif font-bold whitespace-nowrap shadow-xl transition-all duration-200 bg-zinc-950/92 text-amber-100 border-amber-400/50 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
                spot.tooltipSide === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
              )}
            >
              {spot.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
