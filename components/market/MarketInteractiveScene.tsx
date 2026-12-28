'use client';

import React from 'react';
import Image from 'next/image';
import {
  Coins,
  FlaskConical,
  Package,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type MarketSceneTarget = 'buy' | 'sell' | 'mystic-shop' | 'apotheca';

interface MarketHotspot {
  id: MarketSceneTarget;
  label: string;
  x: number;
  y: number;
  icon: LucideIcon;
  tooltipSide?: 'top' | 'bottom';
}

export const MARKET_HOTSPOTS: MarketHotspot[] = [
  {
    id: 'buy',
    label: 'Buy materials',
    x: 20,
    y: 58,
    icon: ShoppingBag,
    tooltipSide: 'top',
  },
  {
    id: 'sell',
    label: 'Sell goods',
    x: 38,
    y: 66,
    icon: Coins,
    tooltipSide: 'top',
  },
  {
    id: 'mystic-shop',
    label: 'Mystic bazaar',
    x: 60,
    y: 52,
    icon: Package,
    tooltipSide: 'top',
  },
  {
    id: 'apotheca',
    label: 'Apotheca glasshouse',
    x: 82,
    y: 56,
    icon: FlaskConical,
    tooltipSide: 'top',
  },
];

interface MarketInteractiveSceneProps {
  activeTab: string;
  onSelect: (target: MarketSceneTarget) => void;
  className?: string;
}

export function MarketInteractiveScene({
  activeTab,
  onSelect,
  className,
}: MarketInteractiveSceneProps) {
  return (
    <div
      className={cn(
        'relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden',
        className
      )}
    >
      <Image
        src="/images/headers/mystic-bazaar-header.jpg"
        alt="The Royal Bazaar and Grand Apotheca of Thrivehaven"
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover select-none"
      />

      {/* Soft vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-transparent to-zinc-950/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/30 via-transparent to-zinc-950/30" />

      {/* Interactive yellow orbs */}
      {MARKET_HOTSPOTS.map((spot) => {
        const isActive = activeTab === spot.id;
        const Icon = spot.icon;

        return (
          <button
            key={spot.id}
            type="button"
            aria-label={`Open ${spot.label}`}
            aria-pressed={isActive}
            onClick={() => onSelect(spot.id)}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full"
          >
            <span
              className={cn(
                'pointer-events-none absolute -inset-1.5 sm:-inset-2 rounded-full transition-opacity duration-500',
                isActive
                  ? 'bg-amber-400/35 blur-md opacity-100'
                  : 'bg-amber-300/25 blur-sm opacity-75 group-hover:opacity-100'
              )}
            />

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

            <span
              className={cn(
                'pointer-events-none hidden sm:inline-flex items-center gap-1.5 absolute left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-zinc-950/95 border border-amber-400/60 text-[11px] font-serif font-semibold text-amber-100 shadow-xl opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-visible:opacity-100',
                spot.tooltipSide === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'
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
