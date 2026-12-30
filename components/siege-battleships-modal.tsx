"use client";

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { addToCharacterStat } from '@/lib/character-stats-service';
import { getLocalDateKey } from '@/lib/castle-service';
import { playSFX, SOUNDS } from '@/lib/sound-manager';
import { Bomb, Castle, Crosshair, Flame, Trophy, Waves } from 'lucide-react';

interface GridCell {
  x: number;
  y: number;
  hasTarget: boolean;
  targetType?: 'tower' | 'ram' | undefined;
  hit: boolean;
}

interface SiegeBattleshipModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const TOTAL_BOULDERS = 10;
const TOTAL_TARGETS = 6;
const DAILY_SIEGE_KEY = 'minigame_catapult_siege_date';

function generateRandomSiegeGrid(): GridCell[] {
  const occupied = new Set<number>();
  const targetTypes = new Map<number, 'tower' | 'ram'>();

  // Place two 2-cell siege batteries (horizontal or vertical) for genuine Battleship deduction
  for (let b = 0; b < 2; b++) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const horiz = Math.random() < 0.5;
      const x = Math.floor(Math.random() * (horiz ? 4 : 5));
      const y = Math.floor(Math.random() * (horiz ? 5 : 4));
      const i1 = y * 5 + x;
      const i2 = horiz ? y * 5 + (x + 1) : (y + 1) * 5 + x;
      if (!occupied.has(i1) && !occupied.has(i2)) {
        occupied.add(i1);
        occupied.add(i2);
        targetTypes.set(i1, 'ram');
        targetTypes.set(i2, 'ram');
        break;
      }
    }
  }

  // Fill remaining targets up to TOTAL_TARGETS as single watchtowers
  while (occupied.size < TOTAL_TARGETS) {
    const idx = Math.floor(Math.random() * 25);
    if (!occupied.has(idx)) {
      occupied.add(idx);
      targetTypes.set(idx, 'tower');
    }
  }

  return Array.from({ length: 25 }, (_, i) => ({
    x: i % 5,
    y: Math.floor(i / 5),
    hasTarget: occupied.has(i),
    targetType: targetTypes.get(i),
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
  const [score, setScore] = useState(0);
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
      setScore(0);
    }
  }, [isOpen]);

  const finishRound = (finalScore: number) => {
    setRoundFinished(true);
    const today = getLocalDateKey();
    localStorage.setItem(DAILY_SIEGE_KEY, today);
    setAlreadyPlayedToday(true);

    if (finalScore >= TOTAL_TARGETS) {
      addToCharacterStat('gold', 300, 'catapult-siege-clear');
      playSFX(SOUNDS.ACHIEVEMENT);
      toast({
        title: "Fortress cleared",
        description: "All 6 targets destroyed! Bonus +300 gold.",
      });
    }
  };

  const handleLaunchCatapult = (index: number) => {
    if (alreadyPlayedToday || roundFinished || boulders <= 0 || !grid[index] || grid[index]!.hit) return;

    const nextGrid = grid.map((c, idx) => (idx === index ? { ...c, hit: true } : c));
    const nextBoulders = boulders - 1;
    const isHit = Boolean(nextGrid[index]?.hasTarget);
    const nextScore = isHit ? score + 1 : score;

    setGrid(nextGrid);
    setBoulders(nextBoulders);
    setScore(nextScore);

    if (isHit) {
      addToCharacterStat('gold', 120, 'catapult-siege-hit');
      if (nextScore === 3 || nextScore === TOTAL_TARGETS) {
        addToCharacterStat('build_tokens', 1, 'catapult-siege-token');
      }
      playSFX(SOUNDS.DUNGEON_CHALLENGE);
    } else {
      playSFX(SOUNDS.BUTTON_CLICK);
    }

    if (nextScore >= TOTAL_TARGETS || nextBoulders <= 0) {
      finishRound(nextScore);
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

      <DialogContent className="w-[94vw] sm:max-w-md bg-zinc-950 border border-amber-500/35 text-zinc-100 p-5 sm:p-6 rounded-2xl shadow-2xl space-y-4 max-h-[88dvh] overflow-y-auto overflow-x-hidden">
        <DialogHeader className="pr-8">
          <DialogTitle className="flex items-center gap-2 font-serif text-amber-200 text-xl">
            <Castle className="w-5 h-5 text-amber-400 shrink-0" />
            <span>Catapult siege</span>
          </DialogTitle>
          <DialogDescription className="sr-only">
            Fire up to 10 boulders at the 5x5 fortress grid to destroy 6 hidden siege targets once per day.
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
              <span>Destroyed: <strong className="text-amber-300">{score}/{TOTAL_TARGETS}</strong></span>
              <span>Boulders: <strong className="text-amber-300">{boulders}</strong></span>
            </div>

            {/* 5x5 Randomized Siege Grid */}
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2 p-2.5 bg-zinc-900/80 rounded-xl border border-amber-900/30 w-full">
              {grid.map((cell, idx) => {
                const revealMissedTarget = roundFinished && cell.hasTarget && !cell.hit;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleLaunchCatapult(idx)}
                    disabled={cell.hit || roundFinished || boulders <= 0}
                    aria-label={`Target tile ${cell.x + 1}, ${cell.y + 1}`}
                    className={`aspect-square min-h-[44px] rounded-lg border flex items-center justify-center transition-colors ${
                      cell.hit
                        ? cell.hasTarget
                          ? 'bg-amber-950/80 border-amber-500/70 text-amber-300'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-600'
                        : revealMissedTarget
                          ? 'bg-red-950/40 border-red-500/40 text-red-300/70'
                          : 'bg-zinc-800/80 border-amber-900/30 text-zinc-400 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer'
                    }`}
                  >
                    {cell.hit ? (
                      cell.hasTarget ? <Flame className="w-4 h-4" /> : <Waves className="w-4 h-4" />
                    ) : revealMissedTarget ? (
                      <Castle className="w-4 h-4" />
                    ) : (
                      <Crosshair className="w-4 h-4 opacity-70" />
                    )}
                  </button>
                );
              })}
            </div>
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
