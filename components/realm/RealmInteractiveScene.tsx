'use client';

import React from 'react';
import Image from 'next/image';
import { Castle, Compass, Hammer, Layers, Move, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type RealmHotspotAction = 'kingdom' | 'explore' | 'build' | 'tiles' | 'expeditions';

interface RealmHotspot {
  action: RealmHotspotAction;
  label: string;
  x: number; // percentage from left
  y: number; // percentage from top
  icon: LucideIcon;
  tooltipSide?: 'top' | 'bottom';
  ownerOnly?: boolean;
}

export const REALM_HOTSPOTS: RealmHotspot[] = [
  {
    action: 'kingdom',
    label: 'Kingdom',
    x: 23,
    y: 27,
    icon: Castle,
    tooltipSide: 'bottom',
  },
  {
    action: 'explore',
    label: 'Explore',
    x: 22,
    y: 78,
    icon: Move,
    tooltipSide: 'top',
  },
  {
    action: 'build',
    label: 'Build',
    x: 47,
    y: 82,
    icon: Hammer,
    tooltipSide: 'top',
    ownerOnly: true,
  },
  {
    action: 'tiles',
    label: 'Tiles',
    x: 88,
    y: 56,
    icon: Layers,
    tooltipSide: 'top',
    ownerOnly: true,
  },
  {
    action: 'expeditions',
    label: 'Expeditions',
    x: 81,
    y: 24,
    icon: Compass,
    tooltipSide: 'bottom',
    ownerOnly: true,
  },
];

interface RealmInteractiveSceneProps {
  gameMode: 'build' | 'move' | 'destroy';
  inventoryOpen: boolean;
  isVisiting?: boolean;
  expeditionReady?: boolean;
  onAction: (action: RealmHotspotAction) => void;
  className?: string;
}

export function RealmInteractiveScene({
  gameMode,
  inventoryOpen,
  isVisiting = false,
  expeditionReady = false,
  onAction,
  className,
}: RealmInteractiveSceneProps) {
  const visibleHotspots = REALM_HOTSPOTS.filter((spot) => !spot.ownerOnly || !isVisiting);

  return (
    <div
      className={cn(
        'relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden',
        className
      )}
    >
      <Image
        src="/images/headers/realm-header.webp"
        alt="The Realm frontier below Castle Valoreth"
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover select-none"
      />

      {/* Soft vignette so the landscape blends cleanly into the dark frame */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/65 via-transparent to-zinc-950/20" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/25 via-transparent to-zinc-950/25" />

      {/* Interactive yellow orb hotspots */}
      {visibleHotspots.map((spot) => {
        const isActive =
          (spot.action === 'explore' && gameMode === 'move' && !inventoryOpen) ||
          (spot.action === 'build' && gameMode === 'build' && !inventoryOpen) ||
          (spot.action === 'tiles' && inventoryOpen);
        const Icon = spot.icon;
        const showPip = spot.action === 'expeditions' && expeditionReady;

        return (
          <button
            key={spot.action}
            type="button"
            aria-label={spot.label}
            aria-pressed={isActive}
            onClick={() => onAction(spot.action)}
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
