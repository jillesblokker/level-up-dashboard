'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  FlaskConical,
  Package,
  ScrollText,
  Sword,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type VaultCategoryFilter = 'all' | 'gear' | 'food' | 'potions' | 'materials' | 'relics';

interface VaultHotspot {
  id: Exclude<VaultCategoryFilter, 'all'>;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  icon: LucideIcon;
}

const VAULT_HOTSPOTS: VaultHotspot[] = [
  {
    id: 'gear',
    label: 'Equipment and gear',
    subtitle: 'Weapons, shields, armor, and mounts',
    x: 18,
    y: 56,
    icon: Sword,
  },
  {
    id: 'potions',
    label: 'Potions and elixirs',
    subtitle: 'Brews from the Grand Apotheca',
    x: 40,
    y: 54,
    icon: FlaskConical,
  },
  {
    id: 'materials',
    label: 'Building materials',
    subtitle: 'Timber, stone, ingots, and crystals',
    x: 62,
    y: 58,
    icon: Package,
  },
  {
    id: 'relics',
    label: 'Relics and scrolls',
    subtitle: 'Charters, treats, and curiosities',
    x: 83,
    y: 55,
    icon: ScrollText,
  },
];

interface RoyalVaultInteractiveSceneProps {
  activeFilter: VaultCategoryFilter;
  onSelectFilter: (filter: VaultCategoryFilter) => void;
  totalItems: number;
  className?: string | undefined;
}

export function RoyalVaultInteractiveScene({
  activeFilter,
  onSelectFilter,
  totalItems,
  className,
}: RoyalVaultInteractiveSceneProps) {
  return (
    <div
      className={cn(
        'relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.7)] overflow-hidden',
        className
      )}
    >
      <Image
        src="/images/locations/royal-vault-interior.webp"
        alt="The Royal Armory and Vault of Thrivehaven"
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover select-none"
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-transparent to-zinc-950/45" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/30 via-transparent to-zinc-950/30" />

      {/* Top-left Back to Hero */}
      <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-30 flex items-center gap-2">
        <Link href="/character">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="bg-black/70 backdrop-blur-md border border-amber-500/40 text-amber-200 hover:bg-black/90 hover:text-amber-100 text-xs font-serif shadow-lg rounded-xl h-9 px-3 gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to hero</span>
          </Button>
        </Link>
      </div>

      {/* Interactive glowing orbs */}
      {VAULT_HOTSPOTS.map((spot) => {
        const Icon = spot.icon;
        const isActive = activeFilter === spot.id;
        return (
          <button
            key={spot.id}
            type="button"
            aria-label={`Filter by ${spot.label}`}
            aria-pressed={isActive}
            onClick={() => onSelectFilter(isActive ? 'all' : spot.id)}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full"
          >
            <span
              className={cn(
                'pointer-events-none absolute -inset-1.5 sm:-inset-2 rounded-full transition-opacity duration-300',
                isActive
                  ? 'bg-amber-400/40 blur-md opacity-100'
                  : 'bg-amber-300/25 blur-sm opacity-80 group-hover:opacity-100'
              )}
            />
            <span
              className={cn(
                'relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-300 backdrop-blur-sm',
                isActive
                  ? 'bg-amber-400 border-amber-100 text-zinc-950 scale-110 shadow-[0_0_24px_rgba(251,191,36,0.9)]'
                  : 'bg-zinc-950/80 border-amber-300/90 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.5)] group-hover:bg-amber-400 group-hover:text-zinc-950 group-hover:border-amber-100 group-hover:scale-110'
              )}
            >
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
            Royal armory and vault
          </h1>
          <p className="hidden sm:block text-xs text-zinc-200/90 mt-1 max-w-xl drop-shadow">
            Inspect your forged gear, potions, building materials, and relics gathered across Thrivehaven.
          </p>
        </div>
        <span className="hidden sm:inline-block text-xs font-mono text-amber-200 bg-zinc-950/75 border border-amber-500/35 px-3 py-1 rounded-full backdrop-blur-sm shrink-0">
          {totalItems} {totalItems === 1 ? 'item' : 'items'} stored
        </span>
      </div>
    </div>
  );
}
