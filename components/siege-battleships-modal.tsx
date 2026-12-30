"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { addToCharacterStat } from '@/lib/character-stats-service';
import { getLocalDateKey } from '@/lib/castle-service';
import { playSFX, SOUNDS } from '@/lib/sound-manager';
import { Bomb, Castle, CheckCircle2, Crosshair, Flame, Trophy, Waves } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FortificationDef {
  id: string;
  name: string;
  length: number;
}

interface GridCell {
  x: number;
  y: number;
  fortificationId: string | null;
  hit: boolean;
}

interface SiegeBattleshipModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const GRID_SIZE = 6;
const TOTAL_BOULDERS = 18; // 11 target cells + 7 misses of tactical margin
const DAILY_SIEGE_KEY = 'minigame_catapult_siege_date';

const FORTIFICATIONS: FortificationDef[] = [
  { id: 'citadel', name: 'Citadel wall', length: 4 },
  { id: 'rampart', name: 'Siege rampart', length: 3 },
  { id: 'town-a', name: 'East watch', length: 2 },
  { id: 'town-b', name: 'West watch', length: 2 },
];

const TOTAL_TARGET_CELLS = FORTIFICATIONS.reduce((sum, f) => sum + f.length, 0); // 11

function generateRandomSiegeGrid(): GridCell[] {
  // Retry until all 4 connected fortifications place cleanly without overlapping
  for (let boardTry = 0; boardTry < 50; boardTry++) {
    const cellToFort = new Map<number, string>();
    let allPlaced = true;

    for (const fort of FORTIFICATIONS) {
      let placed = false;
      for (let attempt = 0; attempt < 60; attempt++) {
        const horiz = Math.random() < 0.5;
        const startX = Math.floor(Math.random() * (horiz ? GRID_SIZE - fort.length + 1 : GRID_SIZE));
        const startY = Math.floor(Math.random() * (horiz ? GRID_SIZE : GRID_SIZE - fort.length + 1));

        const indices: number[] = [];
        let conflict = false;
        for (let k = 0; k < fort.length; k++) {
          const cx = horiz ? startX + k : startX;
          const cy = horiz ? startY : startY + k;
          const idx = cy * GRID_SIZE + cx;
          if (cellToFort.has(idx)) {
            conflict = true;
            break;
          }
          indices.push(idx);
        }

        if (!conflict) {
          indices.forEach((idx) => cellToFort.set(idx, fort.id));
          placed = true;
          break;
        }
      }
      if (!placed) {
        allPlaced = false;
        break;
      }
    }

    if (allPlaced) {
      return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
        x: i % GRID_SIZE,
        y: Math.floor(i / GRID_SIZE),
        fortificationId: cellToFort.get(i) ?? null,
        hit: false,
      }));
    }
  }

  // Deterministic fallback layout (guaranteed 4 non-overlapping structures)
  const fallback = new Map<number, string>([
    [1, 'citadel'], [2, 'citadel'], [3, 'citadel'], [4, 'citadel'],
    [12, 'rampart'], [18, 'rampart'], [24, 'rampart'],
    [15, 'town-a'], [16, 'town-a'],
    [28, 'town-b'], [34, 'town-b'],
  ]);
  return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({
    x: i % GRID_SIZE,
    y: Math.floor(i / GRID_SIZE),
    fortificationId: fallback.get(i) ?? null,
    hit: false,
  }));
}

export function SiegeBattleshipModal({ isOpen: controlledIsOpen, onClose }: SiegeBattleshipModalProps = {}) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const handleOpenChange = (open: boolean) => {
    if (!open && onClose) onClose();
    if (!isControlled) setInternalIsOpen(open);
  };

  const [boulders, setBoulders] = useState(TOTAL_BOULDERS);
  const [grid, setGrid] = useState<GridCell[]>(() => generateRandomSiegeGrid());
  const [alreadyPlayedToday, setAlreadyPlayedToday] = useState(false);
  const [roundFinished, setRoundFinished] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const today = getLocalDateKey();
    const lastPlayed = localStorage.getItem(DAILY_SIEGE_KEY);
    if (lastPlayed === today) {
      setAlreadyPlayedToday(true);
      setRoundFinished(true);
    } else {
      setAlreadyPlayedToday(false);
      setRoundFinished(false);
      setGrid(generateRandomSiegeGrid());
      setBoulders(TOTAL_BOULDERS);
    }
  }, [isOpen]);

  const fortificationStatus = useMemo(() => {
    return FORTIFICATIONS.map((fort) => {
      const cells = grid.filter((c) => c.fortificationId === fort.id);
      const hits = cells.filter((c) => c.hit).length;
      return {
        ...fort,
        hits,
        destroyed: cells.length > 0 && hits >= fort.length,
      };
    });
  }, [grid]);

  const totalHits = useMemo(() => grid.filter((c) => c.hit && c.fortificationId !== null).length, [grid]);
  const destroyedCount = useMemo(() => fortificationStatus.filter((f) => f.destroyed).length, [fortificationStatus]);

  const finishRound = (clearedAll: boolean) => {
    setRoundFinished(true);
    const today = getLocalDateKey();
    localStorage.setItem(DAILY_SIEGE_KEY, today);
    setAlreadyPlayedToday(true);

    if (clearedAll) {
      addToCharacterStat('gold', 300, 'catapult-siege-clear');
      addToCharacterStat('build_tokens', 2, 'catapult-siege-clear');
      playSFX(SOUNDS.ACHIEVEMENT);
      toast({
        title: "Fortress cleared",
        description: "All 4 fortifications destroyed! Bonus +300 gold & +2 build tokens.",
      });
    }
  };

  const handleLaunchCatapult = (index: number) => {
    if (alreadyPlayedToday || roundFinished || boulders <= 0 || !grid[index] || grid[index]!.hit) return;

    const nextGrid = grid.map((c, idx) => (idx === index ? { ...c, hit: true } : c));
    const nextBoulders = boulders - 1;
    const hitFortId = nextGrid[index]!.fortificationId;
    const nextTotalHits = nextGrid.filter((c) => c.hit && c.fortificationId !== null).length;

    setGrid(nextGrid);
    setBoulders(nextBoulders);

    if (hitFortId) {
      addToCharacterStat('gold', 60, 'catapult-siege-hit');
      playSFX(SOUNDS.DUNGEON_CHALLENGE);

      const fortDef = FORTIFICATIONS.find((f) => f.id === hitFortId);
      const fortHits = nextGrid.filter((c) => c.fortificationId === hitFortId && c.hit).length;
      if (fortDef && fortHits === fortDef.length && nextTotalHits < TOTAL_TARGET_CELLS) {
        addToCharacterStat('gold', 100, 'catapult-siege-destroy');
        toast({
          title: `${fortDef.name} destroyed`,
          description: "+100 bonus gold.",
        });
      }
    } else {
      playSFX(SOUNDS.BUTTON_CLICK);
    }

    if (nextTotalHits >= TOTAL_TARGET_CELLS) {
      finishRound(true);
    } else if (nextBoulders <= 0) {
      finishRound(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {!isControlled && (
        <DialogTrigger asChild>
          <Button variant="default" size="sm">
            <Bomb className="w-4 h-4" />
            <span>Catapult siege</span>
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="w-[94vw] sm:max-w-md bg-zinc-950 border border-amber-500/35 text-zinc-100 p-5 sm:p-6 rounded-2xl shadow-2xl space-y-3.5 max-h-[90dvh] overflow-y-auto overflow-x-hidden">
        <DialogHeader className="pr-8">
          <DialogTitle className="flex items-center gap-2 font-serif text-amber-200 text-xl">
            <Castle className="w-5 h-5 text-amber-400 shrink-0" />
            <span>Catapult siege</span>
          </DialogTitle>
          <DialogDescription className="sr-only">
            Fire up to 18 boulders across the 6x6 grid to destroy 4 connected enemy fortifications.
          </DialogDescription>
        </DialogHeader>

        {alreadyPlayedToday && !grid.some((c) => c.hit) ? (
          <div className="rounded-xl bg-zinc-900/75 border border-amber-900/35 p-5 text-center space-y-2">
            <Trophy className="w-8 h-8 text-amber-400 mx-auto" />
            <p className="font-serif text-base text-amber-200">Siege complete for today</p>
            <p className="text-xs text-zinc-400">The enemy fortress rebuilds at midnight. Return tomorrow for a fresh volley.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs font-mono text-zinc-300">
              <span>Fortifications: <strong className="text-amber-300">{destroyedCount}/{FORTIFICATIONS.length}</strong></span>
              <span>Boulders: <strong className="text-amber-300">{boulders}/{TOTAL_BOULDERS}</strong></span>
            </div>

            {/* Fortification Targets Legend (lengths 4, 3, 2, 2) */}
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {fortificationStatus.map((fort) => (
                <div
                  key={fort.id}
                  className={cn(
                    "flex items-center justify-between px-2.5 py-1.5 rounded-lg border font-mono text-[11px]",
                    fort.destroyed
                      ? "bg-amber-950/35 border-amber-500/45 text-amber-300 line-through opacity-80"
                      : "bg-zinc-900/70 border-amber-900/25 text-zinc-300"
                  )}
                >
                  <span className="truncate font-sans">{fort.name}</span>
                  <span className="inline-flex items-center gap-1 shrink-0 ml-1.5">
                    {fort.destroyed ? <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> : `${fort.length} tiles`}
                  </span>
                </div>
              ))}
            </div>

            {/* 6x6 Battleship Grid */}
            <div className="grid grid-cols-6 gap-1.5 p-2 bg-zinc-900/80 rounded-xl border border-amber-900/30 w-full">
              {grid.map((cell, idx) => {
                const isDestroyedFort = cell.fortificationId !== null && fortificationStatus.find((f) => f.id === cell.fortificationId)?.destroyed;
                const revealMissedTarget = roundFinished && cell.fortificationId !== null && !cell.hit;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleLaunchCatapult(idx)}
                    disabled={cell.hit || roundFinished || boulders <= 0}
                    aria-label={`Grid ${cell.x + 1}, ${cell.y + 1}`}
                    className={cn(
                      "aspect-square min-h-[40px] rounded-lg border flex items-center justify-center transition-colors",
                      cell.hit
                        ? cell.fortificationId !== null
                          ? isDestroyedFort
                            ? "bg-amber-600/35 border-amber-400/80 text-amber-200"
                            : "bg-amber-950/80 border-amber-500/70 text-amber-300"
                          : "bg-zinc-950 border-zinc-800 text-zinc-600"
                        : revealMissedTarget
                          ? "bg-red-950/40 border-red-500/40 text-red-300/75"
                          : "bg-zinc-800/80 border-amber-900/30 text-zinc-400 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer"
                    )}
                  >
                    {cell.hit ? (
                      cell.fortificationId !== null ? <Flame className="w-4 h-4" /> : <Waves className="w-3.5 h-3.5" />
                    ) : revealMissedTarget ? (
                      <Castle className="w-4 h-4" />
                    ) : (
                      <Crosshair className="w-3.5 h-3.5 opacity-65" />
                    )}
                  </button>
                );
              })}
            </div>

            {roundFinished && (
              <div className="text-center text-xs font-mono text-amber-300">
                {totalHits >= TOTAL_TARGET_CELLS
                  ? 'All enemy fortifications destroyed!'
                  : `Volley finished · ${totalHits}/${TOTAL_TARGET_CELLS} hits`}
              </div>
            )}
          </>
        )}

        <Button
          type="button"
          variant={roundFinished ? "default" : "secondary"}
          onClick={() => handleOpenChange(false)}
          className="w-full min-h-[44px]"
        >
          {roundFinished ? 'Done' : 'Close'}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
