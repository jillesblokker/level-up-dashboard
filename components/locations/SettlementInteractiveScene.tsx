'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { SettlementKind } from '@/lib/settlement-lore';

export interface SettlementHotspot {
  id: string;
  label: string;
  subtitle?: string | undefined;
  href?: string | undefined;
  onClick?: (() => void) | undefined;
  icon: LucideIcon;
  x: number; // percentage from left
  y: number; // percentage from top
  tooltipSide?: 'top' | 'bottom' | undefined;
}

const DEFAULT_SCENE_IMAGE: Record<SettlementKind, string> = {
  settlement: '/images/locations/settlement-panorama.webp',
  town: '/images/locations/town-panorama.webp',
  abbey: '/images/locations/abbey-panorama.webp',
  city: '/images/locations/city-panorama.webp',
  megapolis: '/images/locations/megapolis-panorama.webp',
};

const KIND_BADGE_LABEL: Record<SettlementKind, string> = {
  settlement: 'Frontier settlement',
  town: 'Market town',
  abbey: 'Sanctuary abbey',
  city: 'Walled city',
  megapolis: 'Grand megapolis',
};

interface SettlementInteractiveSceneProps {
  kind: SettlementKind;
  title: string;
  subtitle?: string | undefined;
  imageSrc?: string | undefined;
  hotspots: SettlementHotspot[];
  highlightedId?: string | null | undefined;
  onHoverHotspot?: ((id: string | null) => void) | undefined;
  backHref?: string | undefined;
  backLabel?: string | undefined;
  onBack?: (() => void) | undefined;
  className?: string | undefined;
}

export function SettlementInteractiveScene({
  kind,
  title,
  subtitle,
  imageSrc,
  hotspots,
  highlightedId,
  onHoverHotspot,
  backHref = '/realm',
  backLabel = 'Back to realm',
  onBack,
  className,
}: SettlementInteractiveSceneProps) {
  const resolvedImage = imageSrc || DEFAULT_SCENE_IMAGE[kind];

  const renderOrbContent = (spot: SettlementHotspot) => {
    const Icon = spot.icon;
    const isHighlighted = highlightedId === spot.id;
    return (
      <>
        <span
          className={cn(
            'pointer-events-none absolute -inset-1.5 sm:-inset-2 rounded-full transition-opacity duration-300',
            isHighlighted
              ? 'bg-amber-400/45 blur-md opacity-100'
              : 'bg-amber-300/25 blur-sm opacity-80 group-hover:opacity-100'
          )}
        />
        <span
          className={cn(
            'relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-300 backdrop-blur-sm',
            isHighlighted
              ? 'bg-amber-400 text-zinc-950 border-amber-100 scale-115 shadow-[0_0_24px_rgba(251,191,36,0.9)]'
              : 'bg-zinc-950/80 border-amber-300/90 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.5)] group-hover:bg-amber-400 group-hover:text-zinc-950 group-hover:border-amber-100 group-hover:scale-110'
          )}
        >
          <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
        </span>
        <span
          className={cn(
            'pointer-events-none hidden sm:inline-flex flex-col items-center absolute left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-xl bg-zinc-950/95 border border-amber-400/65 text-[11px] font-serif font-semibold text-amber-100 shadow-xl transition-all duration-200',
            isHighlighted
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
            spot.tooltipSide === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'
          )}
        >
          <span>{spot.label}</span>
          {spot.subtitle && (
            <span className="text-[9px] font-sans font-normal text-amber-300/80">
              {spot.subtitle}
            </span>
          )}
        </span>
      </>
    );
  };

  return (
    <div className={cn('w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6', className)}>
      <div className="relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.7)] overflow-hidden">
        <Image
          src={resolvedImage}
          alt={title}
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover select-none"
        />

        {/* Soft vignette for legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-transparent to-zinc-950/45" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/35 via-transparent to-zinc-950/35" />

        {/* Top-left Back to Realm button */}
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-30">
          {onBack ? (
            <Button
              type="button"
              onClick={onBack}
              variant="outline"
              size="sm"
              className="bg-black/70 backdrop-blur-md border border-amber-500/40 text-amber-200 hover:bg-black/90 hover:text-amber-100 text-xs font-serif shadow-lg rounded-xl h-9 px-3 gap-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{backLabel}</span>
            </Button>
          ) : (
            <Link href={backHref}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="bg-black/70 backdrop-blur-md border border-amber-500/40 text-amber-200 hover:bg-black/90 hover:text-amber-100 text-xs font-serif shadow-lg rounded-xl h-9 px-3 gap-1.5"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{backLabel}</span>
              </Button>
            </Link>
          )}
        </div>

        {/* Interactive shop / district orbs */}
        {hotspots.map((spot) => {
          const commonClass =
            'group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full';

          if (spot.href) {
            return (
              <Link
                key={spot.id}
                href={spot.href}
                aria-label={`Enter ${spot.label}`}
                onMouseEnter={() => onHoverHotspot?.(spot.id)}
                onMouseLeave={() => onHoverHotspot?.(null)}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                className={commonClass}
              >
                {renderOrbContent(spot)}
              </Link>
            );
          }

          return (
            <button
              key={spot.id}
              type="button"
              aria-label={`Open ${spot.label}`}
              onClick={spot.onClick}
              onMouseEnter={() => onHoverHotspot?.(spot.id)}
              onMouseLeave={() => onHoverHotspot?.(null)}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              className={commonClass}
            >
              {renderOrbContent(spot)}
            </button>
          );
        })}

        {/* Bottom-left medieval nameplate */}
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="inline-block text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-amber-950/85 border border-amber-500/40 text-amber-300 mb-1.5 backdrop-blur-sm">
              {KIND_BADGE_LABEL[kind]}
            </span>
            <h1 className="font-serif font-bold text-2xl sm:text-4xl text-amber-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden sm:block text-xs text-zinc-200/90 mt-1 max-w-xl drop-shadow">
                {subtitle}
              </p>
            )}
          </div>
          <span className="hidden md:inline-block text-[11px] font-serif text-amber-200/85 bg-zinc-950/75 border border-amber-500/30 px-3 py-1 rounded-full backdrop-blur-sm shrink-0">
            Tap any lantern orb to enter a shop
          </span>
        </div>
      </div>
    </div>
  );
}
