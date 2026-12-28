'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Zap, HelpCircle, Crown, Shield } from 'lucide-react';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { unwrapApiResponse } from '@/lib/api-response-unwrapper';
import {
  calculateFillCurve,
  getNextVirtueNotch,
  HOUSE_CUP_VIRTUES,
} from '@/lib/house-cup-utils';
import { logger } from '@/lib/logger';

interface CategoryBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoryId: string | null;
  userId?: string | undefined;
  categoryName?: string | undefined;
  emoji?: string | undefined;
  color?: string | undefined;
  points?: number | undefined;
  circleLeaderName?: string | undefined;
  circleLeaderPoints?: number | undefined;
  isViewerLeader?: boolean | undefined;
}

export function CategoryBreakdownModal({
  isOpen,
  onClose,
  categoryId,
  userId,
  categoryName,
  color,
  points,
  circleLeaderName,
  circleLeaderPoints,
  isViewerLeader,
}: CategoryBreakdownModalProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (!isOpen || !categoryId) return;

    const fetchBreakdown = async () => {
      try {
        setLoading(true);
        let url = `/api/house-cup/category-breakdown?category=${categoryId}`;
        if (userId) url += `&userId=${userId}`;

        const res = await fetchWithAuth(url);
        if (res.ok) {
          const raw = await res.json();
          const parsed = unwrapApiResponse<any>(raw);
          setData(parsed);
        }
      } catch (err) {
        logger.error('[CategoryBreakdownModal] Error fetching breakdown:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBreakdown();
  }, [isOpen, categoryId, userId]);

  if (!categoryId) return null;

  const stained = HOUSE_CUP_VIRTUES[categoryId];
  const displayName = data?.categoryName || stained?.name || categoryName || 'Virtue';
  const displayColor = stained?.stainedMain || data?.color || color || '#966d14';
  const displayGlint = stained?.stainedGlint || '#deb752';
  const totalPts = data?.totalPoints !== undefined ? data.totalPoints : points || 0;
  // Use the exact same power curve as the hourglass so percentages always match
  const fillPct = Math.round(calculateFillCurve(totalPts) * 100);
  const notch = getNextVirtueNotch(totalPts);
  const trailGap =
    !isViewerLeader && circleLeaderPoints !== undefined && circleLeaderPoints > totalPts
      ? circleLeaderPoints - totalPts
      : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-950 border-stone-700/80 text-zinc-100 max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6 font-sans">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-b-xl rounded-t-md flex items-center justify-center shadow-lg border shrink-0"
              style={{
                backgroundColor: stained?.shieldBg || `${displayColor}25`,
                borderColor: stained?.shieldBorder || displayColor,
                color: displayGlint,
              }}
            >
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-serif font-bold text-amber-200">
                {displayName} virtue breakdown
              </DialogTitle>
              <DialogDescription className="text-zinc-400 text-xs">
                Hourglass tier progress and point sources
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Main Total Stat Card */}
          <div
            className="p-4 rounded-xl border space-y-3"
            style={{
              backgroundColor: `${displayColor}18`,
              borderColor: `${displayColor}55`,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-medium text-stone-300 block">
                  Total virtue energy
                </span>
                <span className="text-xs font-mono text-amber-300/90">
                  {notch.currentTier} tier
                </span>
              </div>
              <span className="text-2xl font-mono font-bold text-amber-200">
                {totalPts.toLocaleString()} pts
              </span>
            </div>

            {/* Hourglass Fill Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-400">Hourglass fill level</span>
                <span className="font-mono font-bold text-amber-300">{fillPct}% full</span>
              </div>
              <Progress value={fillPct} className="h-2 bg-stone-900" />
              {notch.nextTier && (
                <div className="text-xs font-mono text-stone-400">
                  Next glass notch: <span className="text-stone-200">{notch.nextTier}</span> in{' '}
                  <span className="text-amber-300">{notch.remaining.toLocaleString()} pts</span>
                </div>
              )}
            </div>

            {/* Circle rivalry indicator */}
            {isViewerLeader ? (
              <div className="flex items-center gap-1.5 text-xs text-amber-200 pt-2 border-t border-white/10">
                <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>You currently lead your circle in {displayName}.</span>
              </div>
            ) : trailGap > 0 && circleLeaderName ? (
              <div className="text-xs text-stone-300 pt-2 border-t border-white/10">
                Trail <strong className="text-amber-200">{circleLeaderName}</strong> by{' '}
                <span className="font-mono text-amber-300">{trailGap.toLocaleString()} pts</span> for this crown.
              </div>
            ) : null}

            {data?.description && (
              <p className="text-xs text-stone-300 leading-relaxed pt-2 border-t border-white/10">
                {data.description}
              </p>
            )}
          </div>

          {/* Point Sources Breakdown Grid */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {categoryId === 'conquest'
                  ? 'Dungeon conquest sources'
                  : 'Point sources breakdown'}
              </span>
            </div>

            {categoryId === 'conquest' ? (
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 bg-stone-900/80 rounded-lg border border-stone-800 space-y-1">
                  <span className="text-[11px] text-stone-400 block">Floor clears</span>
                  <span className="font-mono font-bold text-amber-300">
                    {loading
                      ? '...'
                      : (data?.breakdown?.floorBasePoints || Math.round(totalPts * 0.5)).toLocaleString()}
                  </span>
                </div>

                <div className="p-2.5 bg-stone-900/80 rounded-lg border border-stone-800 space-y-1">
                  <span className="text-[11px] text-stone-400 block">Boss bonuses</span>
                  <span className="font-mono font-bold text-amber-300">
                    {loading
                      ? '...'
                      : (data?.breakdown?.bossMultiplierPoints || Math.round(totalPts * 0.35)).toLocaleString()}
                  </span>
                </div>

                <div className="p-2.5 bg-stone-900/80 rounded-lg border border-stone-800 space-y-1">
                  <span className="text-[11px] text-stone-400 block">Pet strikers</span>
                  <span className="font-mono font-bold text-amber-300">
                    {loading
                      ? '...'
                      : (data?.breakdown?.petStrikerPoints || Math.round(totalPts * 0.15)).toLocaleString()}
                  </span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 bg-stone-900/80 rounded-lg border border-stone-800 space-y-1">
                  <span className="text-[11px] text-stone-400 block">Daily quests</span>
                  <span className="font-mono font-bold text-amber-300">
                    {loading ? '...' : (data?.breakdown?.questsPoints || 0).toLocaleString()}
                  </span>
                </div>

                <div className="p-2.5 bg-stone-900/80 rounded-lg border border-stone-800 space-y-1">
                  <span className="text-[11px] text-stone-400 block">Mastery</span>
                  <span className="font-mono font-bold text-amber-300">
                    {loading ? '...' : (data?.breakdown?.challengesPoints || 0).toLocaleString()}
                  </span>
                </div>

                <div className="p-2.5 bg-stone-900/80 rounded-lg border border-stone-800 space-y-1">
                  <span className="text-[11px] text-stone-400 block">Milestones</span>
                  <span className="font-mono font-bold text-amber-300">
                    {loading ? '...' : (data?.breakdown?.milestonesPoints || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* How To Earn Guidance Section */}
          {data?.howToEarn && data.howToEarn.length > 0 && (
            <div className="space-y-2 bg-stone-900/60 p-3.5 rounded-xl border border-stone-800">
              <div className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>How to earn more {displayName} energy</span>
              </div>
              <ul className="space-y-1.5 text-xs text-stone-300">
                {data.howToEarn.map((tip: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Dismiss Button */}
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="w-full h-10 rounded-xl"
          >
            Close virtue breakdown
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
