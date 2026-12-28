'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Castle, Compass, FlaskConical, LayoutGrid, Sword, Users, Wind, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type KingdomTabId = 'thrivehaven' | 'journey' | 'citizens' | 'barracks' | 'alchemy' | 'airship';

interface KingdomHotspot {
  tabId: KingdomTabId;
  label: string;
  x: number; // percentage from left
  y: number; // percentage from top
  icon: LucideIcon;
  tooltipSide?: 'top' | 'bottom';
}

export const KINGDOM_HOTSPOTS: KingdomHotspot[] = [
  {
    tabId: 'journey',
    label: 'Journey',
    x: 15,
    y: 60,
    icon: Compass,
    tooltipSide: 'top',
  },
  {
    tabId: 'citizens',
    label: 'Citizens',
    x: 31,
    y: 74,
    icon: Users,
    tooltipSide: 'top',
  },
  {
    tabId: 'thrivehaven',
    label: 'Thrivehaven',
    x: 50,
    y: 46,
    icon: LayoutGrid,
    tooltipSide: 'bottom',
  },
  {
    tabId: 'barracks',
    label: 'Barracks',
    x: 61,
    y: 83,
    icon: Sword,
    tooltipSide: 'top',
  },
  {
    tabId: 'alchemy',
    label: 'Enhanced',
    x: 84,
    y: 64,
    icon: FlaskConical,
    tooltipSide: 'top',
  },
  {
    tabId: 'airship',
    label: 'Airship harbor',
    x: 84,
    y: 31,
    icon: Wind,
    tooltipSide: 'bottom',
  },
];

interface KingdomInteractiveSceneProps {
  activeTab: string;
  onSelectTab: (tabId: KingdomTabId) => void;
  citizensNeedAttention?: boolean;
  airshipReady?: boolean;
  className?: string;
}

export function KingdomInteractiveScene({
  activeTab,
  onSelectTab,
  citizensNeedAttention = false,
  airshipReady = false,
  className,
}: KingdomInteractiveSceneProps) {
  return (
    <div
      className={cn(
        'relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden',
        className
      )}
    >
      <Image
        src="/images/locations/kingdom-panorama.webp"
        alt="Castle Valoreth and the walled Kingdom bailey"
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover select-none"
      />

      {/* Soft vignette so the panorama blends cleanly into the dark frame */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/65 via-transparent to-zinc-950/20" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/25 via-transparent to-zinc-950/25" />

      {/* Direct Castle of Valoreth waypoint orb on the upper keep */}
      <Link
        href="/castle"
        aria-label="Enter Castle of Valoreth"
        style={{ left: '50%', top: '22%' }}
        className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 p-2 focus:outline-none"
      >
        <span className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-amber-400/90 bg-zinc-950/85 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.55)] transition-all duration-200 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-zinc-950">
          <Castle className="w-4 h-4" />
        </span>
        <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-11 whitespace-nowrap rounded-lg border border-amber-500/50 bg-zinc-950/95 px-2.5 py-1 text-xs font-serif font-semibold text-amber-100 opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
          Enter castle
        </span>
      </Link>

      {/* Interactive yellow orb hotspots */}
      {KINGDOM_HOTSPOTS.map((spot) => {
        const isActive = activeTab === spot.tabId;
        const Icon = spot.icon;
        const showPip =
          (spot.tabId === 'citizens' && citizensNeedAttention) ||
          (spot.tabId === 'airship' && airshipReady);

        return (
          <button
            key={spot.tabId}
            type="button"
            aria-label={`Open ${spot.label} tab`}
            aria-pressed={isActive}
            onClick={() => onSelectTab(spot.tabId)}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full"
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
              {showPip && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-zinc-950 shadow-sm" />
              )}
            </span>

            {/* Hover/focus-only tooltip pill */}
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
