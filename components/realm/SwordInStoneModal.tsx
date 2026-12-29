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

const STONE_HOLD_MESSAGES = [
  'The golden hilt warms beneath your palms, yet the ancient granite holds Sunspire fast. Return at dawn.',
  'Moss trembles around the runes as you heave, but the blade does not yield today.',
  'A faint chime rings through the clearing—not enough to free Sunspire, though the stone remembers your hand.',
  'You plant your boots and pull with all your might. The ancient seal remains unbroken for today.',
  'Sunbeams catch the lion pommel for a heartbeat, then settle back into quiet stillness. Try again tomorrow.',
  'The stone refuses to part with Sunspire today. Only steady persistence earns the right to test it again at dawn.',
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
            'The mythic royal blade pulled from the ancient stone of Valoreth. Fewer than one in a thousand pulls ever stir its hilt.',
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
      <DialogContent className="w-[94vw] sm:max-w-lg bg-zinc-950 border border-amber-500/40 text-zinc-100 rounded-2xl p-0 overflow-hidden shadow-2xl max-h-[88dvh] flex flex-col">
        {/* 16:9 Scene Header */}
        <div className="relative w-full aspect-[16/9] bg-zinc-900 border-b border-amber-900/40 overflow-hidden shrink-0">
          {!modalImgError ? (
            <Image
              src="/images/events/sword-in-stone-modal.webp"
              alt="Sword in the stone clearing"
              fill
              sizes="(max-width: 640px) 94vw, 512px"
              className="object-cover"
              onError={() => setModalImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-amber-950/35 via-zinc-900 to-zinc-950 text-amber-300/80 gap-2">
              <Sword className="w-10 h-10" />
              <span className="text-xs font-serif text-amber-200/80">Ancient clearing of Sunspire</span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/30" />
          <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-2">
            <h2 className="font-serif font-bold text-xl sm:text-2xl text-amber-200 drop-shadow">
              Sword in the stone
            </h2>
            <span className="text-xs font-mono text-amber-300/90 bg-zinc-950/80 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
              1 / 1,000 odds
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar">
          <DialogHeader className="sr-only">
            <DialogTitle>Sword in the stone</DialogTitle>
            <DialogDescription>
              Attempt once per day to draw the legendary royal blade Sunspire from the stone.
            </DialogDescription>
          </DialogHeader>

          {/* Legendary Reward Preview */}
          <div className="rounded-xl bg-zinc-900/80 border border-amber-500/30 p-3.5 flex items-center gap-3.5">
            <div className="relative w-16 h-16 rounded-xl bg-zinc-950 border border-amber-500/40 flex items-center justify-center shrink-0 overflow-hidden">
              {!swordImgError ? (
                <Image
                  src="/images/items/sword/sword-sunspire.webp"
                  alt="Sunspire"
                  fill
                  sizes="64px"
                  className="object-contain p-1"
                  onError={() => setSwordImgError(true)}
                />
              ) : (
                <Sword className="w-7 h-7 text-amber-300" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-serif font-bold text-base text-amber-200">Sunspire</span>
                <span className="text-[11px] font-mono text-amber-400">Legendary royal sword</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-zinc-200">
                <span className="inline-flex items-center gap-1 text-orange-300">
                  <Sword className="w-3.5 h-3.5" />+32 ATK
                </span>
                <span className="inline-flex items-center gap-1 text-sky-300">
                  <Shield className="w-3.5 h-3.5" />+10 DEF
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <Wind className="w-3.5 h-3.5" />+6 SPD
                </span>
              </div>
            </div>
          </div>

          {alreadyClaimed ? (
            <div className="rounded-xl bg-amber-950/35 border border-amber-400/50 p-4 text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-serif font-bold text-amber-200">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>{justClaimed ? 'Sunspire is yours!' : 'The stone stands empty'}</span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {resultMessage ||
                  `You drew Sunspire from the stone on attempt ${state.claimedOnAttempt || state.totalAttempts}. Equip it from your Character page.`}
              </p>
            </div>
          ) : resultMessage ? (
            <div className="rounded-xl bg-zinc-900/90 border border-amber-900/40 p-4 text-sm font-serif italic text-zinc-200 leading-relaxed">
              &ldquo;{resultMessage}&rdquo;
            </div>
          ) : (
            <p className="text-sm text-zinc-300 leading-relaxed">
              Embedded in ancient Valoreth granite, the royal blade <span className="text-amber-200 font-serif font-semibold">Sunspire</span> tests every sovereign once per day. Only the rarest pull frees it from the stone.
            </p>
          )}

          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 pt-1">
            <span>Lifetime pulls attempted</span>
            <span className="text-amber-300 font-semibold">{state.totalAttempts.toLocaleString()}</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            {!alreadyClaimed && (
              <Button
                type="button"
                variant="default"
                disabled={isPulling || alreadyPulledToday}
                onClick={handlePull}
                className="flex-1 h-11 rounded-xl"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {isPulling
                    ? 'Grasping the hilt...'
                    : alreadyPulledToday
                      ? 'Already tested today — return tomorrow'
                      : 'Pull the sword'}
                </span>
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              className={alreadyClaimed ? 'w-full h-11 rounded-xl' : 'sm:w-auto h-11 rounded-xl'}
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
