'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Crown, Dices, Shield, Trophy, Users, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type TavernTabId = 'house-cup' | 'alliances' | 'allies' | 'legends' | 'tavern-dice';

interface TavernHotspot {
  tabId: TavernTabId;
  label: string;
  x: number; // percentage from left
  y: number; // percentage from top
  icon: LucideIcon;
  tooltipSide?: 'top' | 'bottom';
}

export const TAVERN_HOTSPOTS: TavernHotspot[] = [
  {
    tabId: 'legends',
    label: 'Legends',
    x: 17,
    y: 35,
    icon: Crown,
    tooltipSide: 'top',
  },
  {
    tabId: 'allies',
    label: 'Friends',
    x: 27,
    y: 72,
    icon: Users,
    tooltipSide: 'bottom',
  },
  {
    tabId: 'house-cup',
    label: 'House cup',
    x: 54,
    y: 36,
    icon: Trophy,
    tooltipSide: 'bottom',
  },
  {
    tabId: 'alliances',
    label: 'Fellowships',
    x: 67,
    y: 43,
    icon: Shield,
    tooltipSide: 'top',
  },
  {
    tabId: 'tavern-dice',
    label: 'Tavern dice',
    x: 82,
    y: 83,
    icon: Dices,
    tooltipSide: 'top',
  },
];

interface TavernInteractiveSceneProps {
  activeTab: string;
  onSelectTab: (tabId: TavernTabId) => void;
  friendsCount?: number;
  className?: string;
}

export function TavernInteractiveScene({
  activeTab,
  onSelectTab,
  friendsCount = 0,
  className,
}: TavernInteractiveSceneProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const container = scrollContainerRef.current;
    const pin = pinRefs.current[activeTab];
    if (!container || !pin) return;
    if (container.scrollWidth <= container.clientWidth) return;

    const targetLeft = pin.offsetLeft - container.clientWidth / 2 + pin.offsetWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeTab]);

  return (
    <div
      className={cn(
        'relative w-full rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden',
        className
      )}
    >
      <div
        ref={scrollContainerRef}
        className="w-full overflow-x-auto overflow-y-hidden no-scrollbar sm:overflow-visible touch-pan-x"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className="relative min-w-[680px] sm:min-w-0 w-full aspect-[16/9] max-h-[540px]">
          <Image
            src="/images/locations/tavern-interior.webp"
            alt="The Valoreth tavern interior"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover select-none"
          />

          {/* Soft vignette so the painted room blends into the dark frame */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-zinc-950/35" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/30 via-transparent to-zinc-950/30" />

          {/* Interactive yellow orb hotspots */}
          {TAVERN_HOTSPOTS.map((spot) => {
            const isActive = activeTab === spot.tabId;
            const Icon = spot.icon;
            const tooltipLabel =
              spot.tabId === 'allies' && friendsCount > 0
                ? `${spot.label} (${friendsCount})`
                : spot.label;

            return (
              <button
                key={spot.tabId}
                ref={(el) => {
                  pinRefs.current[spot.tabId] = el;
                }}
                type="button"
                aria-label={`Open ${spot.label} tab`}
                aria-pressed={isActive}
                onClick={() => onSelectTab(spot.tabId)}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full"
              >
                {/* Slow soft glow halo */}
                <span
                  className={cn(
                    'pointer-events-none absolute -inset-2 rounded-full transition-opacity duration-500',
                    isActive
                      ? 'bg-amber-400/35 blur-md opacity-100'
                      : 'bg-amber-300/25 blur-sm opacity-75 group-hover:opacity-100'
                  )}
                />

                {/* Core yellow orb */}
                <span
                  className={cn(
                    'relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-300 backdrop-blur-sm',
                    isActive
                      ? 'bg-amber-400 border-amber-100 text-zinc-950 scale-110 shadow-[0_0_24px_rgba(251,191,36,0.9)]'
                      : 'bg-zinc-950/75 border-amber-300/85 text-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.45)] group-hover:bg-amber-400/90 group-hover:text-zinc-950 group-hover:border-amber-100 group-hover:scale-110'
                  )}
                >
                  <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                </span>

                {/* Tooltip pill on hover (always visible on active orb) */}
                <span
                  className={cn(
                    'pointer-events-none absolute left-1/2 -translate-x-1/2 px-3 py-1 rounded-full border text-[11px] font-serif font-bold whitespace-nowrap shadow-xl transition-all duration-200',
                    spot.tooltipSide === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
                    isActive
                      ? 'bg-amber-400 text-zinc-950 border-amber-100 opacity-100 translate-y-0'
                      : 'bg-zinc-950/92 text-amber-100 border-amber-400/50 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                  )}
                >
                  {tooltipLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
