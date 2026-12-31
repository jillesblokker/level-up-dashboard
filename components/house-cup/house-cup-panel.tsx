'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Hourglass } from './hourglass';
import { CategoryBreakdownModal } from './category-breakdown-modal';
import { HouseCupRecapModal } from './house-cup-recap-modal';
import { FriendDareModal } from '@/components/social/FriendDareModal';
import {
  HOUSE_CUP_VIRTUES,
  HOUSE_CUP_VIRTUE_ORDER,
  fillNpcHouseCupRivals,
  getLeadingVirtueIdentity,
  getNextVirtueNotch,
  getSeasonCountdown,
  getWeeklyVirtueSpotlight,
  type HouseCupStandings,
} from '@/lib/house-cup-utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  Trophy,
  Crown,
  Users,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Swords,
  Calendar,
} from 'lucide-react';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { unwrapApiResponse } from '@/lib/api-response-unwrapper';
import { logger } from '@/lib/logger';
import { motion, AnimatePresence } from 'framer-motion';

function AllyCarouselCard({
  ally,
  rank,
  isHouseLeader,
  onSelect,
  onSendDare,
  onCategoryClick,
}: {
  ally: HouseCupStandings;
  rank: number;
  isHouseLeader: boolean;
  onSelect: (ally: HouseCupStandings) => void;
  onSendDare: (ally: HouseCupStandings) => void;
  onCategoryClick?: (catKey: string, ally: HouseCupStandings) => void;
}) {
  const [frame, setFrame] = useState<'info' | 'virtues'>('info');

  const toggleFrame = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFrame((prev) => (prev === 'info' ? 'virtues' : 'info'));
  };

  // Real top 3 virtues sorted by actual points
  const topVirtues = useMemo(() => {
    return HOUSE_CUP_VIRTUE_ORDER.map((key) => ({
      key,
      meta: HOUSE_CUP_VIRTUES[key]!,
      points: ally.categories?.[key]?.points || 0,
    }))
      .sort((a, b) => b.points - a.points)
      .slice(0, 3);
  }, [ally.categories]);

  const leadingIdentity = useMemo(
    () => getLeadingVirtueIdentity(ally.categories),
    [ally.categories]
  );

  return (
    <Card className="border-stone-700/70 bg-gradient-to-b from-[#171412] to-[#0f0d0c] hover:border-amber-500/45 p-4 transition-all group hover:shadow-lg relative overflow-hidden flex flex-col justify-between h-[450px] min-h-[450px] max-h-[450px]">
      {/* Top Header bar with Frame Switcher */}
      <div className="flex items-center justify-between mb-2 pb-2.5 border-b border-stone-800 shrink-0 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-10 h-10 rounded-full bg-amber-950/50 border border-amber-500/40 flex items-center justify-center text-amber-300 font-serif font-bold text-sm select-none shrink-0 shadow-inner">
            {ally.display_name.slice(0, 2).toUpperCase()}
            <span className="absolute -bottom-1 -right-1 text-[10px] font-mono font-bold px-1 rounded bg-stone-950 border border-stone-700 text-stone-200">
              #{rank}
            </span>
          </div>
          <div className="min-w-0">
            <div className="font-serif font-semibold text-base text-stone-100 group-hover:text-amber-300 transition-colors truncate">
              {ally.display_name}
            </div>
            <div className="text-xs font-sans text-zinc-400 truncate">
              {ally.is_npc ? ally.title : leadingIdentity?.epithet || ally.title}
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={toggleFrame}
          className="h-8 px-2.5 text-xs shrink-0 rounded-lg"
        >
          {frame === 'info' ? 'Hourglasses' : 'Summary'}
        </Button>
      </div>

      {/* Frame Content */}
      <div className="flex-1 my-1 flex flex-col justify-between overflow-hidden">
        <AnimatePresence mode="wait">
          {frame === 'info' ? (
            <motion.div
              key="info"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col justify-between h-full space-y-3 py-1"
            >
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-stone-950/75 border border-stone-800 space-y-1">
                    <div className="text-xs font-sans text-zinc-400">Total score</div>
                    <div className="font-mono font-bold text-amber-300 text-lg">
                      {ally.total_points.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-stone-950/75 border border-stone-800 space-y-1">
                    <div className="text-xs font-sans text-zinc-400">Virtues led</div>
                    <div className="font-mono font-bold text-stone-100 text-lg">
                      {ally.categories_won} / 9
                    </div>
                  </div>
                </div>

                {isHouseLeader && (
                  <div className="px-3 py-2 rounded-xl bg-amber-950/35 border border-amber-500/40 flex items-center justify-center gap-2 text-xs font-serif font-semibold text-amber-200">
                    <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Current house cup leader</span>
                  </div>
                )}

                {ally.npc_banter && (
                  <p className="text-xs text-stone-300 italic leading-relaxed px-1">
                    {ally.npc_banter}
                  </p>
                )}

                <div className="p-3 rounded-xl bg-stone-950/60 border border-stone-800/80 space-y-2">
                  <div className="text-xs font-sans font-medium text-zinc-400">
                    Strongest virtues
                  </div>
                  <div className="space-y-1.5">
                    {topVirtues.map((v, i) => (
                      <div
                        key={v.key}
                        className="flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                            style={{ backgroundColor: v.meta.stainedMain }}
                          />
                          <span className="font-serif text-stone-200 truncate">
                            {i + 1}. {v.meta.name}
                          </span>
                        </div>
                        <span className="font-mono text-amber-300 font-semibold">
                          {v.points.toLocaleString()} pts
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className={ally.is_npc ? 'pt-1' : 'grid grid-cols-2 gap-2 pt-1'}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => onSelect(ally)}
                  className="w-full h-9 rounded-lg text-xs"
                >
                  Inspect virtues
                </Button>
                {!ally.is_npc && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onSendDare(ally)}
                    className="h-9 rounded-lg text-xs"
                  >
                    Send dare
                  </Button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="virtues"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              className="h-full flex flex-col justify-center py-1 overflow-hidden"
            >
              <div className="grid grid-cols-3 gap-1.5">
                {HOUSE_CUP_VIRTUE_ORDER.map((catKey, idx) => {
                  const meta = HOUSE_CUP_VIRTUES[catKey]!;
                  const pts = ally.categories?.[catKey]?.points || 0;
                  return (
                    <Hourglass
                      key={catKey}
                      categoryId={catKey}
                      categoryName={meta.name}
                      color={meta.stainedMain}
                      points={pts}
                      staggerDelayMs={idx * 45}
                      variant="compact"
                      onClick={() =>
                        onCategoryClick ? onCategoryClick(catKey, ally) : onSelect(ally)
                      }
                    />
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Frame Indicators */}
      <div className="flex justify-center items-center gap-1.5 pt-2 shrink-0 border-t border-stone-800/70">
        <button
          type="button"
          aria-label="Summary view"
          onClick={() => setFrame('info')}
          className={`h-2 rounded-full transition-all ${
            frame === 'info' ? 'bg-amber-400 w-5' : 'bg-stone-700 w-2'
          }`}
        />
        <button
          type="button"
          aria-label="Hourglasses view"
          onClick={() => setFrame('virtues')}
          className={`h-2 rounded-full transition-all ${
            frame === 'virtues' ? 'bg-amber-400 w-5' : 'bg-stone-700 w-2'
          }`}
        />
      </div>
    </Card>
  );
}

export function HouseCupPanel() {
  const [standings, setStandings] = useState<HouseCupStandings[]>([]);
  const [seenMap, setSeenMap] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<HouseCupStandings | null>(null);
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string | null>(null);
  const [selectedCategoryUserId, setSelectedCategoryUserId] = useState<string | undefined>(undefined);
  const [recapOpen, setRecapOpen] = useState(false);
  const [dareTarget, setDareTarget] = useState<string | null>(null);
  const allyCarouselRef = React.useRef<HTMLDivElement>(null);

  const scrollAllyCarousel = (direction: 'left' | 'right') => {
    if (allyCarouselRef.current) {
      const scrollAmount = allyCarouselRef.current.clientWidth * 0.8;
      allyCarouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    const loadStandings = async () => {
      try {
        setLoading(true);
        const [resStandings, resSeen] = await Promise.all([
          fetchWithAuth('/api/house-cup/standings'),
          fetchWithAuth('/api/house-cup/seen'),
        ]);

        if (resStandings.ok) {
          const raw = await resStandings.json();
          const data = unwrapApiResponse<any>(raw);
          const standingsList: HouseCupStandings[] =
            data?.standings || raw?.standings || [];
          setStandings(standingsList);

          if (resSeen.ok) {
            const rawSeen = await resSeen.json();
            const seenData = unwrapApiResponse<any>(rawSeen);
            setSeenMap(seenData?.seen || rawSeen?.seen || {});

            const viewerObj = standingsList.find((s) => s.is_viewer);
            if (viewerObj && viewerObj.categories) {
              const updatedSeenPayload: Record<string, number> = {};
              Object.keys(viewerObj.categories).forEach((cat) => {
                updatedSeenPayload[cat] = viewerObj.categories[cat]?.points || 0;
              });
              setTimeout(() => {
                fetchWithAuth('/api/house-cup/seen', {
                  method: 'POST',
                  body: JSON.stringify({ seenMap: updatedSeenPayload }),
                }).catch(() => {});
              }, 2600);
            }
          }
        }
      } catch (err) {
        logger.error('[HouseCupPanel] Error loading standings:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStandings();
  }, []);

  const effectiveStandings = useMemo(
    () => fillNpcHouseCupRivals(standings, 5),
    [standings]
  );

  const rankedStandings = useMemo(
    () => [...effectiveStandings].sort((a, b) => b.total_points - a.total_points),
    [effectiveStandings]
  );

  const viewerStanding =
    effectiveStandings.find((s) => s.is_viewer) || rankedStandings[0] || null;
  const alliesStandings = rankedStandings.filter((s) => !s.is_viewer);
  const currentYear = new Date().getFullYear();

  const seasonCountdown = useMemo(() => getSeasonCountdown(), []);
  const weeklySpotlight = useMemo(() => getWeeklyVirtueSpotlight(), []);
  const leadingIdentity = useMemo(
    () => getLeadingVirtueIdentity(viewerStanding?.categories),
    [viewerStanding?.categories]
  );

  // Per-virtue circle leader map (only shown as rivalry crowns when 2+ players exist)
  const circleVirtueLeaders = useMemo(() => {
    const map: Record<string, { userId: string; name: string; points: number }> = {};
    if (effectiveStandings.length < 2) return map;
    for (const key of HOUSE_CUP_VIRTUE_ORDER) {
      let best: { userId: string; name: string; points: number } | null = null;
      for (const s of effectiveStandings) {
        const pts = s.categories?.[key]?.points || 0;
        if (!best || pts > best.points) {
          best = { userId: s.user_id, name: s.display_name, points: pts };
        }
      }
      if (best && best.points > 0) {
        map[key] = best;
      }
    }
    return map;
  }, [effectiveStandings]);

  const viewerRank = viewerStanding
    ? rankedStandings.findIndex((s) => s.user_id === viewerStanding.user_id) + 1
    : 1;

  const soloNotch = getNextVirtueNotch(viewerStanding?.total_points || 0);
  const soloProgressPct = soloNotch.nextTier
    ? Math.min(
        100,
        Math.round(((viewerStanding?.total_points || 0) / soloNotch.nextTarget) * 100)
      )
    : 100;

  const selectedLeaderInfo = selectedCategoryKey
    ? circleVirtueLeaders[selectedCategoryKey]
    : undefined;

  return (
    <div className="space-y-6 font-sans">
      {/* GRAND GOTHIC STONE HOURGLASS MONUMENT */}
      <div className="relative rounded-2xl border-2 border-stone-700/80 bg-gradient-to-b from-[#1e1a16] via-[#14110f] to-[#0c0a09] shadow-[0_16px_50px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Warm candlelight & Gothic arch radial atmosphere */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(217,119,6,0.22), transparent 72%)',
          }}
        />

        {/* Carved Stone Arch Crown Ornament */}
        <div className="relative z-10 px-4 sm:px-6 pt-5 pb-4 border-b border-stone-800/90">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-stone-950/90 border border-amber-500/40 flex items-center justify-center shrink-0 shadow-inner">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-200 tracking-wide">
                    The House Cup {currentYear}
                  </h2>
                  {standings.length >= 2 && (
                    <span className="text-xs font-mono font-semibold text-amber-300 bg-amber-950/60 border border-amber-500/35 px-2 py-0.5 rounded-md">
                      Rank #{viewerRank}
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-400">
                  {leadingIdentity
                    ? `${leadingIdentity.epithet} · ${leadingIdentity.greeting}`
                    : 'Every habit pours stained-glass virtue sand into the hall monument.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap sm:justify-end">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-stone-300 bg-stone-950/85 border border-stone-700/80 px-2.5 py-1.5 rounded-lg">
                <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>
                  {seasonCountdown.daysLeftInMonth}d left in {seasonCountdown.monthName}
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRecapOpen(true)}
                className="h-8 px-3 rounded-lg text-xs"
              >
                Monthly recap
              </Button>
            </div>
          </div>

          {/* Weekly Virtue Spotlight & Monument Summary Strip */}
          <div className="mt-4 pt-3 border-t border-stone-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-950/90 border border-amber-500/35 text-amber-200 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Weekly spotlight: {weeklySpotlight.name}</span>
              </span>
              <span className="text-stone-400">
                Tap any hourglass to inspect sources and tier progress
              </span>
            </div>
            {viewerStanding && (
              <div className="flex items-center gap-3 font-mono text-xs text-stone-300 shrink-0">
                <span>
                  Total:{' '}
                  <strong className="text-amber-300">
                    {viewerStanding.total_points.toLocaleString()} pts
                  </strong>
                </span>
                <span className="text-stone-600">·</span>
                <span>
                  {viewerStanding.categories_won} / 9 led
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Recessed Gothic Stone Alcoves Housing the 9 Hourglasses */}
        <div className="relative z-10 p-3.5 sm:p-6">
          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 py-4">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-36 sm:h-48 rounded-xl bg-stone-900/60 border border-stone-800 animate-pulse"
                />
              ))}
            </div>
          ) : viewerStanding ? (
            <>
              {/* Mobile (< 640px): 3x3 Carved Stone Niches */}
              <div className="grid grid-cols-3 gap-2 sm:hidden">
                {HOUSE_CUP_VIRTUE_ORDER.map((catKey, idx) => {
                  const meta = HOUSE_CUP_VIRTUES[catKey]!;
                  const pts = viewerStanding.categories?.[catKey]?.points || 0;
                  const seenPts = seenMap[catKey] !== undefined ? seenMap[catKey] : pts;
                  const isLeader =
                    circleVirtueLeaders[catKey]?.userId === viewerStanding.user_id;
                  return (
                    <Hourglass
                      key={catKey}
                      categoryId={catKey}
                      categoryName={meta.name}
                      color={meta.stainedMain}
                      points={pts}
                      seenPoints={seenPts}
                      staggerDelayMs={90 + idx * 70}
                      variant="compact"
                      isCircleLeader={isLeader}
                      isWeeklySpotlight={weeklySpotlight.id === catKey}
                      onClick={() => {
                        setSelectedCategoryKey(catKey);
                        setSelectedCategoryUserId(viewerStanding.user_id);
                      }}
                    />
                  );
                })}
              </div>

              {/* Desktop (>= 640px): 5 Upper Arches + 4 Lower Arches in One Unified Monument */}
              <div className="hidden sm:block space-y-3.5">
                <div className="grid grid-cols-5 gap-3">
                  {HOUSE_CUP_VIRTUE_ORDER.slice(0, 5).map((catKey, idx) => {
                    const meta = HOUSE_CUP_VIRTUES[catKey]!;
                    const pts = viewerStanding.categories?.[catKey]?.points || 0;
                    const seenPts = seenMap[catKey] !== undefined ? seenMap[catKey] : pts;
                    const isLeader =
                      circleVirtueLeaders[catKey]?.userId === viewerStanding.user_id;
                    return (
                      <Hourglass
                        key={catKey}
                        categoryId={catKey}
                        categoryName={meta.name}
                        color={meta.stainedMain}
                        points={pts}
                        seenPoints={seenPts}
                        staggerDelayMs={100 + idx * 90}
                        variant="large"
                        isCircleLeader={isLeader}
                        isWeeklySpotlight={weeklySpotlight.id === catKey}
                        onClick={() => {
                          setSelectedCategoryKey(catKey);
                          setSelectedCategoryUserId(viewerStanding.user_id);
                        }}
                      />
                    );
                  })}
                </div>

                {/* Carved Stone Molding Divider */}
                <div className="h-px w-full bg-gradient-to-r from-transparent via-stone-700/80 to-transparent" />

                <div className="grid grid-cols-4 gap-3 max-w-[82%] mx-auto">
                  {HOUSE_CUP_VIRTUE_ORDER.slice(5).map((catKey, idx) => {
                    const meta = HOUSE_CUP_VIRTUES[catKey]!;
                    const pts = viewerStanding.categories?.[catKey]?.points || 0;
                    const seenPts = seenMap[catKey] !== undefined ? seenMap[catKey] : pts;
                    const isLeader =
                      circleVirtueLeaders[catKey]?.userId === viewerStanding.user_id;
                    return (
                      <Hourglass
                        key={catKey}
                        categoryId={catKey}
                        categoryName={meta.name}
                        color={meta.stainedMain}
                        points={pts}
                        seenPoints={seenPts}
                        staggerDelayMs={100 + (idx + 5) * 90}
                        variant="large"
                        isCircleLeader={isLeader}
                        isWeeklySpotlight={weeklySpotlight.id === catKey}
                        onClick={() => {
                          setSelectedCategoryKey(catKey);
                          setSelectedCategoryUserId(viewerStanding.user_id);
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* ACTIONABLE 1v1 VIRTUE DUEL RACE WIDGET */}
      <div className="rounded-2xl border border-stone-700/70 bg-gradient-to-r from-[#181411] via-[#12100e] to-[#181411] p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Swords className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-serif font-bold text-amber-200">
              1v1 virtue duel race
            </h3>
            <span className="text-xs font-mono text-emerald-300 bg-emerald-950/60 border border-emerald-500/35 px-2 py-0.5 rounded">
              +10 virtue pts
            </span>
          </div>
          <p className="text-xs text-stone-400 leading-relaxed max-w-xl">
            Race a friend to today&apos;s 5-habit sweet spot. Both allies earn +10 House Cup virtue points, +150 gold, and the Duel victor title.
          </p>
        </div>
        <Button
          type="button"
          variant="default"
          size="default"
          onClick={() =>
            setDareTarget(alliesStandings[0]?.display_name || 'Fellowship ally')
          }
          className="w-full sm:w-auto shrink-0 rounded-xl"
        >
          Challenge a friend
        </Button>
      </div>

      {/* TOP-3 VISUAL PODIUM & PINNED GAP BAR */}
      {!loading && rankedStandings.length >= 3 && (() => {
        const first = rankedStandings[0]!;
        const second = rankedStandings[1]!;
        const third = rankedStandings[2]!;
        const podiumOrder = [
          { entry: second, rank: 2, heightClass: 'pt-4', ringClass: 'border-stone-400/60 bg-stone-900/80', badgeClass: 'bg-stone-300 text-zinc-950' },
          { entry: first, rank: 1, heightClass: 'pt-0', ringClass: 'border-amber-400 bg-amber-950/50 shadow-[0_0_24px_rgba(245,158,11,0.22)]', badgeClass: 'bg-amber-400 text-zinc-950' },
          { entry: third, rank: 3, heightClass: 'pt-6', ringClass: 'border-amber-700/60 bg-amber-950/30', badgeClass: 'bg-amber-700 text-amber-50' },
        ];
        const nextHouseAbove = viewerRank > 1 ? rankedStandings[viewerRank - 2] : null;
        const ptsToPass =
          nextHouseAbove && viewerStanding
            ? Math.max(1, nextHouseAbove.total_points - viewerStanding.total_points + 1)
            : 0;

        return (
          <section className="surface-card rounded-2xl border border-stone-700/70 p-4 sm:p-6 space-y-5 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="text-base font-serif font-bold text-amber-200 truncate">
                  House Cup podium
                </h3>
              </div>
              <span className="text-xs font-mono text-zinc-400 shrink-0">
                {rankedStandings.length} houses competing
              </span>
            </div>

            {/* 3-Column Podium — responsive from mobile to desktop with zero overflow */}
            <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
              {podiumOrder.map(({ entry, rank, heightClass, ringClass, badgeClass }) => (
                <button
                  key={entry.user_id}
                  type="button"
                  onClick={() => setSelectedUser(entry)}
                  className={`group flex flex-col items-center text-center min-w-0 ${heightClass} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl p-1.5 transition-transform hover:-translate-y-0.5`}
                >
                  <div
                    className={`relative flex items-center justify-center rounded-full border-2 font-serif font-bold text-amber-100 shrink-0 ${
                      rank === 1 ? 'w-14 h-14 sm:w-18 sm:h-18 text-base sm:text-lg' : 'w-11 h-11 sm:w-14 sm:h-14 text-sm sm:text-base'
                    } ${ringClass}`}
                  >
                    {entry.display_name.slice(0, 2).toUpperCase()}
                    <span
                      className={`absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full text-xs font-mono font-bold flex items-center justify-center border border-zinc-950 ${badgeClass}`}
                    >
                      {rank}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs sm:text-sm font-serif font-semibold text-stone-100 group-hover:text-amber-200 w-full truncate">
                    {entry.is_viewer ? 'You' : entry.display_name}
                  </p>
                  <p className="text-xs font-mono text-amber-300 font-semibold">
                    {entry.total_points.toLocaleString()} pts
                  </p>
                </button>
              ))}
            </div>

            {/* Pinned "Your Rank & Gap" Strip */}
            {viewerStanding && (
              <div className="rounded-xl surface-well border border-amber-500/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 text-xs font-mono font-bold text-amber-200 shrink-0">
                    #{viewerRank}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-serif font-semibold text-stone-100 truncate">
                      You · {viewerStanding.total_points.toLocaleString()} pts
                    </p>
                  </div>
                </div>
                <p className="text-xs font-mono text-amber-300 sm:text-right">
                  {nextHouseAbove
                    ? `${ptsToPass.toLocaleString()} pts to pass ${nextHouseAbove.display_name}`
                    : 'Leading the House Cup'}
                </p>
              </div>
            )}
          </section>
        );
      })()}

      {/* FRIENDS RANKINGS OR SOLO PACE TRACKER */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-serif font-semibold text-amber-200 flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-400" />
            <span>{alliesStandings.length > 0 ? 'Circle standings' : 'Solo season pace'}</span>
          </h3>
          {alliesStandings.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-stone-400">
                {alliesStandings.length} {alliesStandings.length === 1 ? 'ally' : 'allies'}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => scrollAllyCarousel('left')}
                  className="h-8 w-8 rounded-lg"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => scrollAllyCarousel('right')}
                  className="h-8 w-8 rounded-lg"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {alliesStandings.length === 0 ? (
          <Card className="border-stone-700/70 bg-stone-950/85 p-5 sm:p-6 rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h4 className="font-serif text-amber-200 font-bold text-base">
                  {soloNotch.nextTier
                    ? `Climbing toward ${soloNotch.nextTier} seal`
                    : 'Paragon seal achieved'}
                </h4>
                <p className="text-xs text-stone-400">
                  {soloNotch.nextTier
                    ? `${soloNotch.remaining.toLocaleString()} pts remaining to reach ${soloNotch.nextTarget.toLocaleString()} total virtue points. Invite friends in the Fellowship tab to unlock head-to-head crowns.`
                    : 'You have reached the highest annual tier. Invite allies in the Fellowship tab to defend your crown.'}
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-amber-300 bg-amber-950/50 border border-amber-500/35 px-3 py-1 rounded-lg self-start sm:self-center shrink-0">
                {soloNotch.currentTier} tier
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono text-stone-400">
                <span>{(viewerStanding?.total_points || 0).toLocaleString()} pts</span>
                <span>{soloNotch.nextTarget.toLocaleString()} pts</span>
              </div>
              <Progress value={soloProgressPct} className="h-2 bg-stone-900" />
            </div>
          </Card>
        ) : (
          <div
            ref={allyCarouselRef}
            className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2"
          >
            {alliesStandings.map((ally) => {
              const rank =
                rankedStandings.findIndex((s) => s.user_id === ally.user_id) + 1;
              return (
                <div
                  key={ally.user_id}
                  className="snap-start shrink-0 w-full sm:w-[calc(44%-8px)] min-w-full sm:min-w-[320px] max-w-full sm:max-w-[380px]"
                >
                  <AllyCarouselCard
                    ally={ally}
                    rank={rank}
                    isHouseLeader={rank === 1}
                    onSelect={setSelectedUser}
                    onSendDare={(a) => setDareTarget(a.display_name)}
                    onCategoryClick={(catKey, a) => {
                      setSelectedCategoryKey(catKey);
                      setSelectedCategoryUserId(a.user_id);
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Ally Detail Modal */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        {selectedUser && (
          <DialogContent className="bg-zinc-950 border-amber-900/50 text-zinc-100 max-w-md max-h-[88dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-serif text-amber-200">
                <Trophy className="w-5 h-5 text-amber-400" />
                {selectedUser.display_name}&apos;s House Cup virtues
              </DialogTitle>
              <DialogDescription className="text-zinc-400 text-xs">
                {selectedUser.title} · {selectedUser.total_points.toLocaleString()} total points in {currentYear}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2 pt-2">
              {HOUSE_CUP_VIRTUE_ORDER.map((catKey) => {
                const meta = HOUSE_CUP_VIRTUES[catKey]!;
                const pts = selectedUser.categories?.[catKey]?.points || 0;
                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => {
                      setSelectedCategoryKey(catKey);
                      setSelectedCategoryUserId(selectedUser.user_id);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-lg bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-amber-500/40 cursor-pointer transition-all text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                        style={{ backgroundColor: meta.stainedMain }}
                      />
                      <span className="font-serif font-medium text-stone-200 text-sm">
                        {meta.name}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-amber-300 text-xs">
                      {pts.toLocaleString()} pts
                    </span>
                  </button>
                );
              })}
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Focused Virtue Category Breakdown Modal */}
      <CategoryBreakdownModal
        isOpen={!!selectedCategoryKey}
        onClose={() => {
          setSelectedCategoryKey(null);
          setSelectedCategoryUserId(undefined);
        }}
        categoryId={selectedCategoryKey}
        userId={selectedCategoryUserId}
        categoryName={
          selectedCategoryKey ? HOUSE_CUP_VIRTUES[selectedCategoryKey]?.name : undefined
        }
        color={
          selectedCategoryKey
            ? HOUSE_CUP_VIRTUES[selectedCategoryKey]?.stainedMain
            : undefined
        }
        points={
          selectedCategoryKey && viewerStanding
            ? viewerStanding.categories?.[selectedCategoryKey]?.points
            : undefined
        }
        circleLeaderName={selectedLeaderInfo?.name}
        circleLeaderPoints={selectedLeaderInfo?.points}
        isViewerLeader={
          Boolean(
            selectedLeaderInfo &&
              viewerStanding &&
              selectedLeaderInfo.userId === viewerStanding.user_id
          )
        }
      />

      {/* Monthly House Cup Recap Modal */}
      <HouseCupRecapModal
        isOpen={recapOpen}
        onClose={() => setRecapOpen(false)}
        type="monthly"
      />

      {/* 1v1 Friend Virtue Duel Modal */}
      <FriendDareModal
        isOpen={!!dareTarget}
        onClose={() => setDareTarget(null)}
        friendName={dareTarget || 'Friend'}
      />
    </div>
  );
}
