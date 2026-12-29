'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Crown, Shield, Sparkles, Sword, Wind } from 'lucide-react';
import { getLocalDateKey } from '@/lib/castle-service';
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager';
import { addToInventory } from '@/lib/inventory-manager';
import { triggerFestivalBurst } from '@/lib/festival-celebration';
import { playSFX } from '@/lib/sound-manager';
import { hapticMedium } from '@/lib/haptics';
import { toast } from '@/components/ui/use-toast';

const STORAGE_KEY = 'thrivehaven_sword_in_stone_v1';
const PREF_KEY = 'sword_in_stone_state';

// Exact 1 in 1,000 chance per daily pull
const PULL_SUCCESS_CHANCE = 1 / 1000;

interface SwordInStoneState {
  lastAttemptDate: string | null;
  totalAttempts: number;
  claimedAt: string | null;
  claimedOnAttempt: number | null;
}

const DEFAULT_STATE: SwordInStoneState = {
  lastAttemptDate: null,
  totalAttempts: 0,
  claimedAt: null,
  claimedOnAttempt: null,
};

const STONE_INSCRIPTION = 'The smallest spark can enlighten the darkest forest.';

const STONE_HOLD_MESSAGES = [
  'The golden hilt warms beneath your palms, yet the ancient granite holds Sunspire fast. Return at dawn.',
  'Moss trembles around the carved inscription as you heave, but the legendary blade does not yield today.',
  'A faint chime rings through the clearing—not enough to free Sunspire, though the stone remembers your daily spark.',
  'You plant your boots and pull with all your might. The ancient seal remains unbroken for today.',
  'Sunbeams catch the pommel for a heartbeat, then settle back into quiet stillness. Try again tomorrow.',
  'The stone refuses to part with Sunspire today. Steady persistence is the spark that wakes the blade.',
];

interface SwordInStoneModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SwordInStoneModal({ open, onOpenChange }: SwordInStoneModalProps) {
  const [state, setState] = useState<SwordInStoneState>(DEFAULT_STATE);
  const [isPulling, setIsPulling] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [justClaimed, setJustClaimed] = useState(false);
  const [modalImgError, setModalImgError] = useState(false);
  const [swordImgError, setSwordImgError] = useState(false);

  const today = getLocalDateKey();
  const alreadyPulledToday = state.lastAttemptDate === today;
  const alreadyClaimed = Boolean(state.claimedAt);

  useEffect(() => {
    if (!open) return;
    setResultMessage(null);
    setJustClaimed(false);

    let localState: SwordInStoneState = DEFAULT_STATE;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          localState = { ...DEFAULT_STATE, ...parsed };
        }
      }
    } catch {}
    setState(localState);

    getUserPreference(PREF_KEY)
      .then((cloud: any) => {
        if (!cloud || typeof cloud !== 'object') return;
        const merged: SwordInStoneState = {
          lastAttemptDate:
            cloud.lastAttemptDate && (!localState.lastAttemptDate || cloud.lastAttemptDate > localState.lastAttemptDate)
              ? cloud.lastAttemptDate
              : localState.lastAttemptDate,
          totalAttempts: Math.max(Number(cloud.totalAttempts) || 0, localState.totalAttempts),
          claimedAt: cloud.claimedAt || localState.claimedAt,
          claimedOnAttempt: cloud.claimedOnAttempt || localState.claimedOnAttempt,
        };
        setState(merged);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {}
      })
      .catch(() => {});
  }, [open]);

  const persistState = (next: SwordInStoneState) => {
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    setUserPreference(PREF_KEY, next).catch(() => {});
  };

  const handlePull = () => {
    if (isPulling || alreadyPulledToday || alreadyClaimed) return;

    setIsPulling(true);
    setResultMessage(null);
    try {
      hapticMedium();
      playSFX('woodSlide');
    } catch {}

    setTimeout(() => {
      const nextAttempts = state.totalAttempts + 1;
      const won = Math.random() < PULL_SUCCESS_CHANCE;

      if (won) {
        const nowIso = new Date().toISOString();
        const nextState: SwordInStoneState = {
          lastAttemptDate: today,
          totalAttempts: nextAttempts,
          claimedAt: nowIso,
          claimedOnAttempt: nextAttempts,
        };
        persistState(nextState);

        addToInventory('sword-sunspire', {
          name: 'Sunspire',
          description:
            'The legendary royal blade of Valoreth, drawn from the stone bearing the inscription: "The smallest spark can enlighten the darkest forest."',
          type: 'weapon',
          category: 'weapon',
          rarity: 'legendary',
          stats: { attack: 32, defense: 10, movement: 6 },
          image: '/images/items/sword/sword-sunspire.webp',
          quantity: 1,
        });

        setJustClaimed(true);
        setResultMessage(
          `The granite splits with golden light—Sunspire slides free into your hands on attempt ${nextAttempts}.`
        );
        try {
          playSFX('success');
          triggerFestivalBurst('grand');
        } catch {}
        toast({
          title: 'Sunspire drawn from the stone!',
          description: 'The legendary royal blade has been placed in your inventory.',
          duration: 6000,
        });
      } else {
        const nextState: SwordInStoneState = {
          ...state,
          lastAttemptDate: today,
          totalAttempts: nextAttempts,
        };
        persistState(nextState);
        const msg =
          STONE_HOLD_MESSAGES[(nextAttempts - 1) % STONE_HOLD_MESSAGES.length] ||
          STONE_HOLD_MESSAGES[0]!;
        setResultMessage(msg);
      }

      setIsPulling(false);
    }, 900);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[94vw] sm:max-w-lg bg-zinc-950 border border-amber-500/40 text-zinc-100 rounded-2xl !p-0 overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col gap-0">
        {/* 16:9 Scene Header — flush top framing */}
        <div className="relative w-full aspect-[16/9] bg-zinc-900 border-b border-amber-900/35 overflow-hidden shrink-0">
          {!modalImgError ? (
            <Image
              src="/images/events/sword-in-stone-modal.webp"
              alt="Sword in the stone clearing"
              fill
              sizes="(max-width: 640px) 94vw, 512px"
              className="object-cover"
              unoptimized
              onError={() => setModalImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-amber-950/30 via-zinc-900 to-zinc-950 text-amber-300/80 gap-2 px-6 text-center">
              <Sword className="w-9 h-9" />
              <span className="text-xs font-serif italic text-amber-200/80">
                &ldquo;{STONE_INSCRIPTION}&rdquo;
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/25" />
          <div className="absolute bottom-3 left-5 right-5 flex items-baseline justify-between gap-3">
            <h2 className="font-serif font-bold text-xl sm:text-2xl text-amber-200 drop-shadow min-w-0">
              Sword in the stone
            </h2>
            <span className="text-xs font-mono text-amber-300/85 shrink-0">
              1 in 1,000 chance
            </span>
          </div>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto overflow-x-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Sword in the stone</DialogTitle>
            <DialogDescription>
              Attempt once per day to draw the legendary royal blade Sunspire from the stone.
            </DialogDescription>
          </DialogHeader>

          {/* Legendary Sword Preview & Inscription */}
          <div className="rounded-xl bg-zinc-900/75 border border-amber-900/35 p-3.5 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="relative w-16 h-16 rounded-xl bg-zinc-950 border border-amber-500/35 flex items-center justify-center shrink-0 overflow-hidden">
                {!swordImgError ? (
                  <Image
                    src="/images/items/sword/sword-sunspire.webp"
                    alt="Sunspire"
                    fill
                    sizes="64px"
                    className="object-contain p-1"
                    unoptimized
                    onError={() => setSwordImgError(true)}
                  />
                ) : (
                  <Sword className="w-7 h-7 text-amber-300" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-serif font-bold text-base text-amber-200">Sunspire</span>
                  <span className="text-xs text-amber-400/90">Legendary royal sword</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-zinc-200">
                  <span className="inline-flex items-center gap-1 text-orange-300">
                    <Sword className="w-3.5 h-3.5 shrink-0" />+32 ATK
                  </span>
                  <span className="inline-flex items-center gap-1 text-sky-300">
                    <Shield className="w-3.5 h-3.5 shrink-0" />+10 DEF
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Wind className="w-3.5 h-3.5 shrink-0" />+6 SPD
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-amber-900/25 pt-2.5">
              <p className="text-xs font-serif italic text-amber-200/85 leading-relaxed">
                &ldquo;{STONE_INSCRIPTION}&rdquo;
              </p>
            </div>
          </div>

          {alreadyClaimed ? (
            <div className="rounded-xl bg-amber-950/30 border border-amber-500/40 p-3.5 text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 font-serif font-bold text-amber-200">
                <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{justClaimed ? 'Sunspire is yours!' : 'The stone stands empty'}</span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {resultMessage ||
                  `You drew Sunspire from the stone on attempt ${state.claimedOnAttempt || state.totalAttempts}. Equip it from your Character page.`}
              </p>
            </div>
          ) : resultMessage ? (
            <p className="text-sm font-serif italic text-zinc-200 leading-relaxed px-1">
              &ldquo;{resultMessage}&rdquo;
            </p>
          ) : (
            <p className="text-sm text-zinc-300 leading-relaxed">
              Lost since Valoreth&apos;s darkest winter, the legendary blade <span className="text-amber-200 font-serif font-semibold">Sunspire</span> answers only to steady daily persistence. Return each day to test your pull.
            </p>
          )}

          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>Lifetime pulls attempted</span>
            <span className="text-amber-300 font-semibold">{state.totalAttempts.toLocaleString()}</span>
          </div>

          {alreadyClaimed ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              className="w-full min-h-[44px]"
            >
              Return to the realm
            </Button>
          ) : (
            <Button
              type="button"
              variant="default"
              disabled={isPulling || alreadyPulledToday}
              onClick={handlePull}
              className="w-full min-h-[44px] whitespace-normal text-center"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {isPulling
                  ? 'Grasping the hilt...'
                  : alreadyPulledToday
                    ? 'Already tested today — return tomorrow'
                    : 'Pull the sword'}
              </span>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
