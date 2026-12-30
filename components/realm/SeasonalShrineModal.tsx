'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { RareTile } from '@/lib/rare-tiles-manager';
import {
  SeasonalHuntManager,
  SEASONAL_ITEM_POSITIONS,
  type SeasonalProgress,
} from '@/lib/seasonal-hunt-manager';
import { gainGold, spendGold } from '@/lib/gold-manager';
import { triggerFestivalBurst } from '@/lib/festival-celebration';
import { CheckCircle2, Coins, Compass, Eye, RotateCcw, Sparkles } from 'lucide-react';

interface SeasonalShrineModalProps {
  shrine: RareTile | null;
  onClose: () => void;
}

const HUNT_ITEM_PLURAL: Record<string, string> = {
  christmas: 'presents',
  easter: 'eggs',
  newyear: 'fireworks',
  valentine: 'hearts',
  solstice: 'sun crests',
  harvest: 'wheat sheaves',
};

function getTodayLocalKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function SeasonalShrineModal({ shrine, onClose }: SeasonalShrineModalProps) {
  const { user } = useUser();
  const [claimedToday, setClaimedToday] = useState(false);
  const [activeOverride, setActiveOverride] = useState<string>('auto');
  const [huntProgress, setHuntProgress] = useState<SeasonalProgress | null>(null);
  const [nextSpot, setNextSpot] = useState<{ itemId: number; page: string; pageName: string } | null>(null);
  const [revealedItemId, setRevealedItemId] = useState<number | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealError, setRevealError] = useState<string | null>(null);

  const CLUE_REVEAL_COST = 50;

  const refreshProgressState = () => {
    const prog = SeasonalHuntManager.getProgress();
    setHuntProgress(prog);
    const allItems = SeasonalHuntManager.getAllItems();
    const firstUnfound = allItems.find((i) => !i.found);
    if (firstUnfound) {
      const spot = SEASONAL_ITEM_POSITIONS.find((p) => p.itemId === firstUnfound.item_id);
      setNextSpot(spot ? { itemId: spot.itemId, page: spot.page, pageName: spot.pageName } : null);
    } else {
      setNextSpot(null);
    }
  };

  useEffect(() => {
    if (!shrine || typeof window === 'undefined') return;
    const todayKey = getTodayLocalKey();
    const lastClaim = localStorage.getItem(`shrine-gift-${shrine.id}`);
    setClaimedToday(lastClaim === todayKey);
    setActiveOverride(localStorage.getItem('active-seasonal-event-override') || 'auto');

    let active = true;
    const loadProgress = async () => {
      if (!user?.id) return;
      try {
        await SeasonalHuntManager.initialize(user.id);
        if (!active) return;
        refreshProgressState();
      } catch {
        // Ignore if unauthenticated
      }
    };
    loadProgress();
    return () => {
      active = false;
    };
  }, [shrine, user?.id, activeOverride]);

  if (!shrine) return null;

  const currentMonth = new Date().getMonth() + 1;
  const isInSeason = currentMonth === shrine.unlockDate.month;
  const giftGold = isInSeason ? 70 : 35;
  const isHuntActive =
    activeOverride === shrine.huntEventKey ||
    (activeOverride === 'auto' && SeasonalHuntManager.getCurrentEvent() === shrine.huntEventKey);
  const itemNoun = HUNT_ITEM_PLURAL[shrine.huntEventKey] || 'items';
  const totalCount = huntProgress?.total || SEASONAL_ITEM_POSITIONS.length;
  const foundCount = isHuntActive ? (huntProgress?.found ?? 0) : 0;
  const progressPct = totalCount > 0 ? Math.min(100, Math.round((foundCount / totalCount) * 100)) : 0;

  const handleClaimDailyGift = async () => {
    if (claimedToday) return;
    const todayKey = getTodayLocalKey();
    try {
      localStorage.setItem(`shrine-gift-${shrine.id}`, todayKey);
    } catch {}
    setClaimedToday(true);
    await gainGold(giftGold, `shrine-${shrine.type}`, { silent: true });
    triggerFestivalBurst('small');
  };

  const handleReplayHunt = async () => {
    if (!user?.id || isResetting) return;
    setIsResetting(true);
    try {
      await SeasonalHuntManager.resetItems(user.id, shrine.huntEventKey);
      refreshProgressState();
      triggerFestivalBurst('small');
    } catch {
      // Fallback already handled inside resetItems
      refreshProgressState();
    } finally {
      setIsResetting(false);
    }
  };

  const handleRevealClue = async () => {
    if (!nextSpot || isRevealing) return;
    setIsRevealing(true);
    setRevealError(null);
    try {
      const ok = await spendGold(CLUE_REVEAL_COST, `seasonal-clue-${shrine.huntEventKey}-${nextSpot.itemId}`, { silent: true });
      if (!ok) {
        setRevealError(`Need ${CLUE_REVEAL_COST} gold to reveal a clue.`);
        return;
      }
      setRevealedItemId(nextSpot.itemId);
    } finally {
      setIsRevealing(false);
    }
  };

  const handleToggleSeasonalHunt = async () => {
    if (typeof window === 'undefined') return;
    const nextValue = activeOverride === shrine.huntEventKey ? 'auto' : shrine.huntEventKey;
    try {
      localStorage.setItem('active-seasonal-event-override', nextValue);
    } catch {}
    setActiveOverride(nextValue);

    if (nextValue !== 'auto' && user?.id) {
      setIsResetting(true);
      try {
        await SeasonalHuntManager.initialize(user.id);
        const prog = SeasonalHuntManager.getProgress();
        if (prog.total > 0 && prog.found >= prog.total) {
          await SeasonalHuntManager.resetItems(user.id, shrine.huntEventKey);
        }
        refreshProgressState();
      } catch {
        // Ignore
      } finally {
        setIsResetting(false);
      }
      triggerFestivalBurst('grand');
    }

    try {
      window.dispatchEvent(new Event('seasonal-hunt:updated'));
      window.dispatchEvent(new Event('storage'));
    } catch {}
  };

  return (
    <Dialog open={Boolean(shrine)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-zinc-950/95 border border-amber-500/45 text-slate-100 max-w-md max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="space-y-3">
          <div className="relative w-32 h-32 mx-auto rounded-2xl overflow-hidden border-2 border-amber-400/60 shadow-[0_0_24px_rgba(245,158,11,0.25)]">
            <Image
              src={shrine.image}
              alt={shrine.name}
              fill
              sizes="128px"
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <DialogTitle className="font-serif text-xl text-amber-200">
                {shrine.name}
              </DialogTitle>
              {isHuntActive && (
                <Badge className="bg-emerald-950/80 border border-emerald-400/50 text-emerald-300 text-[10px]">
                  Hunt active
                </Badge>
              )}
            </div>
            <DialogDescription className="text-xs text-slate-300 italic leading-relaxed">
              &ldquo;{shrine.blessing}&rdquo;
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="space-y-3 py-1">
          {/* Action 1: Trigger the matching Seasonal Hunt + Live X/Y Progress */}
          <div className="p-3.5 rounded-xl bg-slate-950/75 border border-amber-500/30 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-serif font-bold text-amber-200">
                {shrine.huntTitle}
              </div>
              <span className="text-xs font-mono font-bold text-amber-300">
                {foundCount} / {totalCount} {itemNoun} found
              </span>
            </div>

            {/* Live Progress Bar */}
            <div className="h-2 w-full rounded-full bg-slate-900 border border-amber-900/40 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {isHuntActive && nextSpot && foundCount < totalCount && (
              revealedItemId === nextSpot.itemId ? (
                <div className="flex items-center justify-between gap-2 text-[11px] bg-slate-900/80 border border-amber-500/35 rounded-lg px-2.5 py-1.5">
                  <span className="text-slate-300 truncate">
                    Hiding spot: <strong className="text-amber-200">{nextSpot.pageName}</strong>
                  </span>
                  <Link
                    href={nextSpot.page}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-medium shrink-0"
                  >
                    <Compass className="w-3 h-3" />
                    <span>Go</span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-1">
                  <button
                    type="button"
                    disabled={isRevealing}
                    onClick={handleRevealClue}
                    className="w-full flex items-center justify-between gap-2 text-[11px] bg-slate-900/80 hover:bg-slate-800/80 border border-slate-700 hover:border-amber-500/40 rounded-lg px-2.5 py-1.5 text-slate-300 transition-colors disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Stuck? Reveal next hiding spot</span>
                    </span>
                    <span className="font-mono font-bold text-amber-300 shrink-0">
                      {CLUE_REVEAL_COST}g
                    </span>
                  </button>
                  {revealError && (
                    <p className="text-[10px] text-rose-400 px-1">{revealError}</p>
                  )}
                </div>
              )
            )}

            {isHuntActive && foundCount >= totalCount && totalCount > 0 && (
              <Button
                type="button"
                size="sm"
                disabled={isResetting}
                onClick={handleReplayHunt}
                className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-serif font-bold"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                {isResetting ? 'Resetting hunt...' : `Replay hunt (reset 0 / ${totalCount})`}
              </Button>
            )}

            <Button
              type="button"
              size="sm"
              disabled={isResetting}
              onClick={handleToggleSeasonalHunt}
              className={
                activeOverride === shrine.huntEventKey
                  ? 'w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600'
                  : 'w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-serif font-bold'
              }
            >
              {activeOverride === shrine.huntEventKey ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Return to automatic calendar
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  Start {shrine.huntTitle.toLowerCase()}
                </>
              )}
            </Button>
          </div>

          {/* Action 2: Daily Festival Gift */}
          <div className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-xs font-medium text-slate-200">
                Daily festival gift
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                +{giftGold} gold {isInSeason ? '(in-season double)' : ''}
              </div>
            </div>
            {claimedToday ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Claimed today
              </span>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleClaimDailyGift}
                className="w-full sm:w-auto border-amber-500/40 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50"
              >
                <Coins className="w-3.5 h-3.5 mr-1.5" />
                Claim +{giftGold}g
              </Button>
            )}
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          {shrine.type === 'christmas' && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                onClose();
                window.dispatchEvent(new CustomEvent('open-penguin-minigame'));
              }}
              className="w-full sm:flex-1 min-h-[44px]"
            >
              Ice slide
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="w-full sm:flex-1 min-h-[44px] text-xs text-slate-400 hover:text-white"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
