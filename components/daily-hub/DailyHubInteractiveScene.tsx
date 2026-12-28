'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Castle,
  CheckSquare,
  Compass,
  Skull,
  Sword,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DailyHubHotspot {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  x: number;
  y: number;
  icon: LucideIcon;
  tooltipSide?: 'top' | 'bottom' | undefined;
}

const DAILY_HUB_HOTSPOTS: DailyHubHotspot[] = [
  {
    id: 'realm',
    label: 'Explore realm',
    subtitle: 'Visit settlements and discover tales',
    href: '/realm',
    x: 16,
    y: 47,
    icon: Compass,
    tooltipSide: 'top',
  },
  {
    id: 'dungeon',
    label: 'Dungeon keep',
    subtitle: "Descend into Necrion's vaults",
    href: '/dungeon',
    x: 37,
    y: 69,
    icon: Skull,
    tooltipSide: 'top',
  },
  {
    id: 'kingdom',
    label: 'Castle Valoreth',
    subtitle: 'Collect taxes and dispatch airships',
    href: '/kingdom',
    x: 49,
    y: 28,
    icon: Castle,
    tooltipSide: 'bottom',
  },
  {
    id: 'hero',
    label: 'Hero and strengths',
    subtitle: 'Log 0-100 masteries and gear',
    href: '/character',
    x: 65,
    y: 69,
    icon: Sword,
    tooltipSide: 'top',
  },
  {
    id: 'quests',
    label: 'Daily quests',
    subtitle: 'Check off habits and view insights',
    href: '/quests',
    x: 82,
    y: 57,
    icon: CheckSquare,
    tooltipSide: 'top',
  },
];

interface DailyHubInteractiveSceneProps {
  greeting: string;
  className?: string | undefined;
}

export function DailyHubInteractiveScene({
  greeting,
  className,
}: DailyHubInteractiveSceneProps) {
  return (
    <div className={cn('w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6', className)}>
      <div className="relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden">
        <Image
          src="/images/headers/daily-hub-hero.webp"
          alt="Thrivehaven Morning Overlook"
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover select-none"
        />

        {/* Soft vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-transparent to-zinc-950/35" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/30 via-transparent to-zinc-950/30" />

        {/* Interactive yellow lantern orbs */}
        {DAILY_HUB_HOTSPOTS.map((spot) => {
          const Icon = spot.icon;
          return (
            <Link
              key={spot.id}
              href={spot.href}
              aria-label={`Open ${spot.label}`}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full"
            >
              <span className="pointer-events-none absolute -inset-1.5 sm:-inset-2 rounded-full bg-amber-300/25 blur-sm opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 bg-zinc-950/80 border-amber-300/90 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.5)] group-hover:bg-amber-400 group-hover:text-zinc-950 group-hover:border-amber-100 group-hover:scale-110 transition-all duration-300 backdrop-blur-sm">
                <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </span>
              <span
                className={cn(
                  'pointer-events-none hidden sm:inline-flex flex-col items-center absolute left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-xl bg-zinc-950/95 border border-amber-400/65 text-[11px] font-serif font-semibold text-amber-100 shadow-xl opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-visible:opacity-100',
                  spot.tooltipSide === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'
                )}
              >
                <span>{spot.label}</span>
                <span className="text-[9px] font-sans font-normal text-amber-300/80">
                  {spot.subtitle}
                </span>
              </span>
            </Link>
          );
        })}

        {/* Bottom greeting nameplate */}
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="font-serif font-bold text-2xl sm:text-4xl text-amber-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] leading-tight">
              {greeting}
            </h1>
            <p className="hidden sm:block text-xs text-zinc-200/90 mt-1 max-w-xl drop-shadow">
              The quiet hearth of Valoreth, where each morning&apos;s small habits push back the fog of The Unfinished.
            </p>
          </div>
          <span className="hidden md:inline-block text-[11px] font-serif text-amber-200/85 bg-zinc-950/75 border border-amber-500/30 px-3 py-1 rounded-full backdrop-blur-sm shrink-0">
            Tap any lantern orb to begin your day
          </span>
        </div>
      </div>
    </div>
  );
}
