'use client';

import React from 'react';
import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface InteractiveSceneFrameProps {
  imageSrc: string;
  imageAlt: string;
  priority?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Shared 16:9 uncropped interactive scene header frame used across Thrivehaven.
 */
export function InteractiveSceneFrame({
  imageSrc,
  imageAlt,
  priority = true,
  className,
  children,
}: InteractiveSceneFrameProps) {
  return (
    <div
      className={cn(
        'relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl border border-amber-800/45 bg-zinc-950 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden',
        className
      )}
    >
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority={priority}
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover select-none"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-zinc-950/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/30 via-transparent to-zinc-950/30" />
      {children}
    </div>
  );
}

export interface InteractiveSceneOrbProps {
  x: number;
  y: number;
  label: string;
  icon: LucideIcon;
  active?: boolean;
  tooltipSide?: 'top' | 'bottom';
  onClick: () => void;
}

/**
 * Standard interactive yellow orb hotspot with 44x44 mobile touch target and hover/focus tooltip.
 */
export function InteractiveSceneOrb({
  x,
  y,
  label,
  icon: Icon,
  active = false,
  tooltipSide = 'top',
  onClick,
}: InteractiveSceneOrbProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      style={{ left: `${x}%`, top: `${y}%` }}
      className="group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center z-20 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full"
    >
      <span
        className={cn(
          'pointer-events-none absolute -inset-1.5 sm:-inset-2 rounded-full transition-opacity duration-500',
          active
            ? 'bg-amber-400/35 blur-md opacity-100'
            : 'bg-amber-300/25 blur-sm opacity-75 group-hover:opacity-100'
        )}
      />
      <span
        className={cn(
          'relative flex items-center justify-center w-7 h-7 sm:w-10 sm:h-10 rounded-full border-2 transition-all duration-300 backdrop-blur-sm',
          active
            ? 'bg-amber-400 border-amber-100 text-zinc-950 scale-110 shadow-[0_0_24px_rgba(251,191,36,0.9)]'
            : 'bg-zinc-950/75 border-amber-300/85 text-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.45)] group-hover:bg-amber-400/90 group-hover:text-zinc-950 group-hover:border-amber-100 group-hover:scale-110'
        )}
      >
        <Icon className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px]" />
      </span>
      <span
        className={cn(
          'pointer-events-none absolute left-1/2 -translate-x-1/2 px-3 py-1 rounded-full border text-[11px] font-serif font-bold whitespace-nowrap shadow-xl transition-all duration-200 bg-zinc-950/92 text-amber-100 border-amber-400/50 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
          tooltipSide === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
        )}
      >
        {label}
      </span>
    </button>
  );
}
