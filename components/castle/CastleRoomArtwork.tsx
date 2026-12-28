'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Frame } from 'lucide-react';

export interface PaintingPlaque {
  characterName: string;
  paintingTitle: string;
  inscription: string;
  x: number; // % center on room image
  y: number; // % center on room image
}

export interface HiddenHotspot {
  id: string;
  label: string;
  x: number; // % center
  y: number; // % center
  widthPct?: number; // % width of invisible hit zone (default 14)
  heightPct?: number; // % height of invisible hit zone (default 20)
  usedToday?: boolean;
  onActivate: () => void;
}

interface CastleRoomArtworkProps {
  imageSrc: string;
  roomTitle: string;
  roomSubtitle: string;
  painting?: PaintingPlaque;
  hiddenHotspots?: HiddenHotspot[];
  topRightBadge?: React.ReactNode;
}

export function CastleRoomArtwork({
  imageSrc,
  roomTitle,
  roomSubtitle,
  painting,
  hiddenHotspots = [],
  topRightBadge,
}: CastleRoomArtworkProps) {
  const [paintingOpen, setPaintingOpen] = useState(false);
  const [pressedId, setPressedId] = useState<string | null>(null);

  const handleSpotClick = (spot: HiddenHotspot) => {
    if (spot.usedToday || pressedId === spot.id) return;
    setPressedId(spot.id);
    spot.onActivate();
    setTimeout(() => {
      setPressedId((curr) => (curr === spot.id ? null : curr));
    }, 420);
  };

  return (
    <>
      <div className="relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden border border-stone-700/80 bg-zinc-950 shadow-2xl">
        <Image
          src={imageSrc}
          alt={roomTitle}
          fill
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover select-none"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/15 to-transparent pointer-events-none" />

        {topRightBadge && (
          <div className="absolute top-3 right-3 z-20">{topRightBadge}</div>
        )}

        {/* Subtle Character Painting Hover/Tap Zone (invisible at rest — revealed on hover/focus) */}
        {painting && (
          <button
            type="button"
            onClick={() => setPaintingOpen(true)}
            aria-label={`Inspect painting: ${painting.paintingTitle}`}
            style={{
              left: `${painting.x}%`,
              top: `${painting.y}%`,
              width: '15%',
              height: '24%',
            }}
            className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center rounded-xl focus:outline-none cursor-pointer"
          >
            <span className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-zinc-950/90 px-2.5 py-1 text-xs font-serif text-amber-100 shadow-lg whitespace-nowrap">
              <Frame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{painting.characterName}</span>
            </span>
          </button>
        )}

        {/* Completely Invisible Secret & Easter Egg Zones (pressed feedback on click, then hidden until tomorrow if usedToday) */}
        {hiddenHotspots.map((spot) => {
          const isPressed = pressedId === spot.id;
          if (spot.usedToday && !isPressed) return null;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => handleSpotClick(spot)}
              aria-label={spot.label}
              style={{
                left: `${spot.x}%`,
                top: `${spot.y}%`,
                width: `${spot.widthPct || 14}%`,
                height: `${spot.heightPct || 20}%`,
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center focus:outline-none cursor-pointer"
            >
              <span
                className={`pointer-events-none transition-all duration-200 rounded-md px-2.5 py-1 text-xs font-serif shadow-lg whitespace-nowrap ${
                  isPressed
                    ? 'opacity-100 scale-95 bg-amber-600 text-zinc-950 font-semibold'
                    : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:scale-95 bg-zinc-950/85 text-stone-100'
                }`}
              >
                Interact
              </span>
            </button>
          );
        })}

        {/* Room Title & Plaque Quick Trigger */}
        <div className="absolute bottom-3 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2 z-10 pointer-events-none">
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
              className="pointer-events-auto self-start sm:self-end inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950/85 border border-amber-500/35 text-xs font-serif text-amber-200 hover:border-amber-400 transition-colors shrink-0"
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
