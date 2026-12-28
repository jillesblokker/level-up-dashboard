'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Frame, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PaintingPlaque {
  characterName: string;
  paintingTitle: string;
  inscription: string;
  x: number; // % hotspot on room image
  y: number; // % hotspot on room image
}

export interface SecretHotspot {
  label: string;
  x: number;
  y: number;
  onActivate: () => void;
}

interface CastleRoomArtworkProps {
  imageSrc: string;
  roomTitle: string;
  roomSubtitle: string;
  painting?: PaintingPlaque;
  secretHotspot?: SecretHotspot;
  topRightBadge?: React.ReactNode;
}

export function CastleRoomArtwork({
  imageSrc,
  roomTitle,
  roomSubtitle,
  painting,
  secretHotspot,
  topRightBadge,
}: CastleRoomArtworkProps) {
  const [paintingOpen, setPaintingOpen] = useState(false);

  return (
    <>
      <div className="relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden border border-stone-700/80 bg-zinc-950 shadow-2xl">
        <Image
          src={imageSrc}
          alt={roomTitle}
          fill
          sizes="(max-width: 1280px) 100vw, 1100px"
          className="object-cover"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/15 to-transparent pointer-events-none" />

        {topRightBadge && (
          <div className="absolute top-3 right-3 z-20">{topRightBadge}</div>
        )}

        {/* Interactive Character Painting Plaque Hotspot */}
        {painting && (
          <button
            type="button"
            onClick={() => setPaintingOpen(true)}
            aria-label={`Inspect painting: ${painting.paintingTitle}`}
            style={{ left: `${painting.x}%`, top: `${painting.y}%` }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 p-2 focus:outline-none"
          >
            <span className="flex items-center justify-center w-9 h-9 rounded-full bg-zinc-950/80 border border-amber-400/80 text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.4)] transition-transform group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-zinc-950">
              <Frame className="w-4 h-4" />
            </span>
            <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-10 whitespace-nowrap rounded-lg border border-amber-500/45 bg-zinc-950/95 px-2.5 py-1 text-xs font-serif text-amber-100 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {painting.characterName}
            </span>
          </button>
        )}

        {/* Subtle Secret Interactive Hotspot (e.g. Throne Room Fireplace) */}
        {secretHotspot && (
          <button
            type="button"
            onClick={secretHotspot.onActivate}
            aria-label={secretHotspot.label}
            style={{ left: `${secretHotspot.x}%`, top: `${secretHotspot.y}%` }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 p-2.5 focus:outline-none"
          >
            <span
              className={cn(
                'flex items-center justify-center w-10 h-10 rounded-full bg-amber-950/55 border border-amber-500/50 text-amber-300/90 shadow-[0_0_22px_rgba(245,158,11,0.45)] transition-all duration-300',
                'group-hover:scale-115 group-hover:bg-amber-600/80 group-hover:text-zinc-950 group-hover:border-amber-200'
              )}
            >
              <Flame className="w-4 h-4 animate-pulse" />
            </span>
            <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-10 whitespace-nowrap rounded-lg border border-amber-500/45 bg-zinc-950/95 px-2.5 py-1 text-xs font-serif text-amber-100 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {secretHotspot.label}
            </span>
          </button>
        )}

        {/* Room Title & Plaque Quick Trigger */}
        <div className="absolute bottom-3 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2 z-10">
          <div>
            <h2 className="text-lg sm:text-2xl font-serif font-bold text-amber-100 drop-shadow">
              {roomTitle}
            </h2>
            <p className="text-xs sm:text-sm font-sans text-stone-300 max-w-xl">
              {roomSubtitle}
            </p>
          </div>

          {painting && (
            <button
              type="button"
              onClick={() => setPaintingOpen(true)}
              className="self-start sm:self-end inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950/85 border border-amber-500/35 text-xs font-serif text-amber-200 hover:border-amber-400 transition-colors shrink-0"
            >
              <Frame className="w-3.5 h-3.5 text-amber-400" />
              <span>Portrait: {painting.characterName}</span>
            </button>
          )}
        </div>
      </div>

      {/* Character Painting Lore Modal */}
      {painting && (
        <Dialog open={paintingOpen} onOpenChange={setPaintingOpen}>
          <DialogContent className="bg-zinc-950 border-amber-500/40 text-stone-100 max-w-md p-6 rounded-2xl">
            <DialogHeader className="space-y-1.5">
              <div className="text-xs font-mono text-amber-400">
                Royal gallery plaque
              </div>
              <DialogTitle className="font-serif text-xl text-amber-200">
                {painting.paintingTitle}
              </DialogTitle>
              <DialogDescription className="text-xs text-stone-400">
                Portrait of {painting.characterName}
              </DialogDescription>
            </DialogHeader>

            <p className="text-sm font-serif italic text-stone-200 leading-relaxed py-3 px-4 rounded-xl bg-stone-900/70 border border-stone-800">
              &ldquo;{painting.inscription}&rdquo;
            </p>

            <Button
              type="button"
              variant="secondary"
              onClick={() => setPaintingOpen(false)}
              className="w-full h-10 rounded-xl"
            >
              Close plaque
            </Button>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
