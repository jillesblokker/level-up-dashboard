"use client";

import React, { useState, useEffect, useRef } from 'react';
import {
  isPlacementCollected,
  collectRune,
  getRuneVirtue,
  RUNE_COLLECTED_EVENT,
} from '@/lib/runes-service';
import { hapticLight, hapticMedium, hapticSuccess } from '@/lib/haptics';
import { playSFX } from '@/lib/sound-manager';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

interface CollectibleRuneProps {
  id: string; // unique placement identifier, e.g. "raidho_momentum"
  runeId: string; // rune identifier, e.g. "raidho"
  symbol: string; // e.g. "ᚱ"
  name: string; // e.g. "Raidho"
  meaning: string; // e.g. "Journey, rhythm & momentum"
  className?: string;
}

export function CollectibleRune({
  id,
  runeId,
  symbol,
  name,
  meaning,
  className,
}: CollectibleRuneProps) {
  const [collected, setCollected] = useState<boolean>(true); // start true during SSR to avoid flash
  const [clicks, setClicks] = useState<number>(0);
  const [isDissolving, setIsDissolving] = useState<boolean>(false);
  const clicksRef = useRef<number>(0);
  const lastTapAtRef = useRef<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Check local collected state on mount
    setCollected(isPlacementCollected(id));

    const handleRuneEvent = () => {
      setCollected(isPlacementCollected(id));
    };

    window.addEventListener(RUNE_COLLECTED_EVENT, handleRuneEvent);
    return () => {
      window.removeEventListener(RUNE_COLLECTED_EVENT, handleRuneEvent);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [id]);

  if (collected && !isDissolving) {
    return null;
  }

  const registerTap = async () => {
    if (isDissolving) return;

    // Guard against duplicate synthetic pointer/click events within 60ms
    const now = Date.now();
    if (now - lastTapAtRef.current < 60) return;
    lastTapAtRef.current = now;

    // Reset click timer (generous 4.5s window for mobile tapping)
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      clicksRef.current = 0;
      setClicks(0);
    }, 4500);

    const nextClicks = clicksRef.current + 1;
    clicksRef.current = nextClicks;

    if (nextClicks === 1) {
      setClicks(1);
      hapticLight();
    } else if (nextClicks === 2) {
      setClicks(2);
      hapticMedium();
    } else if (nextClicks >= 3) {
      // 3rd tap: Collected!
      setClicks(3);
      setIsDissolving(true);
      hapticSuccess();
      playSFX('achievement');

      const res = await collectRune(id, runeId);

      if (res.isFirstRune) {
        toast({
          title: `Ancient resonance awakened: ${symbol} ${name}`,
          description: `The whisper of an Elder Rune stirs within your soul. Seek the Codex under Achievements.`,
        });
      } else if (res.unlockedRunesCount === res.totalRunes) {
        toast({
          title: `Elder Runic Master`,
          description: `All ${res.totalRunes} sacred Elder Runes have answered your call!`,
        });
      } else {
        const virtue = getRuneVirtue(runeId);
        const virtueLabel = virtue.charAt(0).toUpperCase() + virtue.slice(1);
        toast({
          title: `Rune awakened: ${symbol} ${name}`,
          description: `${meaning}. +2 ${virtueLabel} House Cup virtue per matching habit (${res.unlockedRunesCount}/${res.totalRunes}).`,
        });
      }

      setTimeout(() => {
        setCollected(true);
        setIsDissolving(false);
        clicksRef.current = 0;
      }, 450);
    }
  };

  // Intercept pointerDown so Radix TabsTrigger / parent buttons never steal mobile taps
  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    void registerTap();
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.stopPropagation();
      e.preventDefault();
      void registerTap();
    }
  };

  return (
    <span
      role="button"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      title={`${symbol} (${name}): ${meaning}`}
      className={cn(
        'cursor-pointer select-none font-mono transition-all duration-200 inline-flex items-center justify-center min-w-[28px] min-h-[28px] px-1 rounded-md touch-manipulation',
        clicks === 0 && 'text-amber-500/85 hover:text-amber-300 hover:scale-110 active:scale-95',
        clicks === 1 && 'text-amber-300 scale-125 bg-amber-500/15 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]',
        clicks === 2 && 'text-amber-100 scale-150 bg-amber-500/25 drop-shadow-[0_0_12px_rgba(251,191,36,1)]',
        isDissolving && 'scale-150 opacity-0 -translate-y-2 blur-[1px]',
        className
      )}
    >
      {symbol}
    </span>
  );
}
