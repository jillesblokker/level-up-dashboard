'use client';

import React, { useEffect, useRef } from 'react';
import { CastleRoomArtwork } from './CastleRoomArtwork';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Sparkles, CheckCircle2, BookMarked } from 'lucide-react';
import {
  getCurrentMonthlyConstellation,
  MONTHLY_CONSTELLATIONS,
} from '@/lib/castle-constellations';
import { getLocalDateKey, type CastleState } from '@/lib/castle-service';

interface CastleAstronomyTowerProps {
  castleState: CastleState;
  completedTodayCount: number;
  onLightNextStar: (constellationId: string, newStarCount: number) => void;
  onPeerTelescope: () => void;
}

export function CastleAstronomyTower({
  castleState,
  completedTodayCount,
  onLightNextStar,
  onPeerTelescope,
}: CastleAstronomyTowerProps) {
  const now = new Date();
  const currentMonthIdx = now.getMonth();
  const nextMonthIdx = (currentMonthIdx + 1) % 12;
  const constellation = getCurrentMonthlyConstellation(now);
  const todayKey = getLocalDateKey();
  const activeMonthRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeMonthRef.current && typeof window !== 'undefined' && window.innerWidth < 640) {
      activeMonthRef.current.scrollIntoView({
        behavior: 'instant' as ScrollBehavior,
        inline: 'start',
        block: 'nearest',
      });
    }
  }, []);

  const litStars = castleState.astronomy.litStars;
  const litToday = castleState.astronomy.lastLitDate === todayKey;
  const isComplete = litStars >= constellation.stars.length;
  const hasChargeToday = completedTodayCount >= 5 && !litToday && !isComplete;

  return (
    <div className="space-y-5">
      <CastleRoomArtwork
        imageSrc="/images/castle/room-astronomy.webp"
        roomTitle="The astronomy tower"
        roomSubtitle="Trace the monthly constellation star by star — each 5-habit day ignites one point of light."
        painting={{
          characterName: 'Dolphio',
          paintingTitle: 'Navigator of the Ether Tides',
          inscription:
            'Dolphio charted the upper sky with a brass sextant and stubborn optimism, proving that steady bearings outlast every storm.',
          x: 15,
          y: 38,
        }}
        hiddenHotspots={[
          {
            id: 'telescope',
            label: 'Peer through the brass telescope',
            x: 70,
            y: 47,
            widthPct: 18,
            heightPct: 24,
            usedToday: castleState.easterEggLastUsed['telescope'] === todayKey,
            onActivate: onPeerTelescope,
          },
        ]}
      />

      {/* Interactive Constellation Star-Chart */}
      <Card className="surface-card border-amber-500/35 p-5 rounded-2xl space-y-4 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-amber-400">
              {constellation.title}
            </div>
            <h3 className="text-lg font-serif font-bold text-amber-100">
              {constellation.name}
            </h3>
            <p className="text-xs font-sans text-stone-400 mt-0.5">
              {constellation.lore}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-mono font-bold text-amber-300 bg-amber-950/50 border border-amber-500/35 px-2.5 py-1 rounded-lg">
              {litStars} / 12 stars
            </span>
            <span className="text-xs font-mono text-stone-400 bg-zinc-950/80 border border-zinc-800 px-2.5 py-1 rounded-lg">
              {castleState.astronomy.completedAtlas.length} / 12 charted
            </span>
          </div>
        </div>

        {/* SVG Night Sky Canvas */}
        <div className="relative w-full aspect-[16/9] max-h-[300px] rounded-xl border border-indigo-500/25 bg-[radial-gradient(ellipse_at_top,#162044_0%,#070a14_75%)] overflow-hidden">
          <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
            {/* Background faint starfield */}
            {[
              [8, 14], [15, 28], [24, 12], [62, 16], [78, 22], [90, 18],
              [12, 82], [28, 88], [68, 86], [88, 78], [93, 44], [6, 52],
            ].map(([bx, by], i) => (
              <circle key={i} cx={bx} cy={by} r="0.45" fill="#cbd5e1" opacity="0.35" />
            ))}

            {/* Constellation connecting lines */}
            {constellation.edges.map(([a, b], idx) => {
              const starA = constellation.stars[a];
              const starB = constellation.stars[b];
              if (!starA || !starB) return null;
              const bothLit = a < litStars && b < litStars;
              return (
                <line
                  key={idx}
                  x1={starA.x}
                  y1={starA.y}
                  x2={starB.x}
                  y2={starB.y}
                  stroke={bothLit ? '#fbbf24' : '#475569'}
                  strokeWidth={bothLit ? '0.65' : '0.35'}
                  strokeDasharray={bothLit ? undefined : '1.4,1.4'}
                  opacity={bothLit ? 0.9 : 0.35}
                />
              );
            })}

            {/* 12 Stars */}
            {constellation.stars.map((star, idx) => {
              const isLit = idx < litStars;
              const isNext = idx === litStars && hasChargeToday;
              return (
                <g
                  key={star.name}
                  onClick={() => {
                    if (isNext) {
                      onLightNextStar(constellation.id, litStars + 1);
                    }
                  }}
                  className={isNext ? 'cursor-pointer' : undefined}
                >
                  <title>{`${idx + 1}. ${star.name}${isLit ? ' (lit)' : isNext ? ' (tap to ignite)' : ''}`}</title>
                  {isLit && (
                    <circle cx={star.x} cy={star.y} r="3.4" fill="#f59e0b" opacity="0.22" />
                  )}
                  {isNext && (
                    <circle
                      cx={star.x}
                      cy={star.y}
                      r="4.2"
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="0.6"
                      className="animate-pulse"
                    />
                  )}
                  <circle
                    cx={star.x}
                    cy={star.y}
                    r={isLit ? '1.7' : isNext ? '1.9' : '1.15'}
                    fill={isLit ? '#fef08a' : isNext ? '#fbbf24' : '#64748b'}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Action & Blessing Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="text-xs font-sans text-stone-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {litToday
                ? `Active stargazer blessing: ${constellation.blessingLabel}`
                : isComplete
                  ? 'Monthly constellation inscribed in your Celestial Atlas.'
                  : 'Complete 5 habits today to earn 1 Starlight Charge.'}
            </span>
          </div>

          <Button
            type="button"
            variant={hasChargeToday ? 'default' : 'secondary'}
            disabled={!hasChargeToday}
            onClick={() => onLightNextStar(constellation.id, litStars + 1)}
            className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl shrink-0"
          >
            {isComplete ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Charted</span>
              </>
            ) : litToday ? (
              <span>Lit today</span>
            ) : hasChargeToday ? (
              <span>Ignite star {litStars + 1}</span>
            ) : (
              <span>{completedTodayCount} / 5 habits</span>
            )}
          </Button>
        </div>

        {/* 4 / 8 / 12 Star Celestial Milestone Chests */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {[
            { stars: 4, label: '4 stars', reward: '+150g · 1 Astral shard' },
            { stars: 8, label: '8 stars', reward: '+300g · 1 Tactical scroll' },
            { stars: 12, label: '12 stars', reward: '+600g · +2% Atlas XP' },
          ].map((m) => {
            const reached = litStars >= m.stars;
            return (
              <div
                key={m.stars}
                className={`rounded-xl px-3 py-2 border text-xs ${
                  reached
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                    : 'bg-zinc-950/80 border-stone-800 text-stone-400'
                }`}
              >
                <div className="font-serif font-bold flex items-center justify-between">
                  <span>{m.label}</span>
                  {reached && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div className="text-xs text-stone-400 truncate mt-0.5">{m.reward}</div>
              </div>
            );
          })}
        </div>

        {/* Always-visible 12-Month Celestial Atlas (other months dimmed cleanly so player sees what comes next) */}
        <div className="pt-4 border-t border-white/10 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-serif font-bold text-amber-200">
              <BookMarked className="w-3.5 h-3.5 text-amber-400" />
              <span>
                Celestial atlas · +{castleState.astronomy.completedAtlas.length * 2}% passive XP
              </span>
            </div>
            <span className="text-xs font-sans text-stone-400">
              Next up: <strong className="text-stone-200">{MONTHLY_CONSTELLATIONS[nextMonthIdx]?.name}</strong>
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 no-scrollbar sm:grid sm:grid-cols-3 lg:grid-cols-4 sm:overflow-visible">
            {MONTHLY_CONSTELLATIONS.map((c) => {
              const isCurrent = c.monthIndex === currentMonthIdx;
              const isNext = c.monthIndex === nextMonthIdx;
              const isCharted = castleState.astronomy.completedAtlas.includes(c.id);
              const isInactive = !isCurrent && !isCharted;
              const monthShort = c.title.replace('Constellation of ', '');

              return (
                <div
                  key={c.id}
                  ref={isCurrent ? activeMonthRef : undefined}
                  className={`snap-start shrink-0 w-[72vw] sm:w-auto p-2.5 rounded-xl border transition-all flex items-center gap-2.5 ${
                    isCurrent
                      ? 'bg-amber-950/40 border-amber-400/75 ring-1 ring-amber-400/35 text-amber-100'
                      : isCharted
                        ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-200'
                        : 'bg-zinc-900/75 border-zinc-800 text-zinc-400'
                  }`}
                >
                  {/* Mini Constellation Preview SVG */}
                  <div className="w-10 h-10 rounded-lg bg-[#070a14] border border-white/10 shrink-0 p-1 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      {c.edges.map(([a, b], i) => {
                        const sA = c.stars[a];
                        const sB = c.stars[b];
                        if (!sA || !sB) return null;
                        return (
                          <line
                            key={i}
                            x1={sA.x}
                            y1={sA.y}
                            x2={sB.x}
                            y2={sB.y}
                            stroke={isCurrent || isCharted ? '#fbbf24' : '#71717a'}
                            strokeWidth="2.2"
                            opacity={isInactive ? 0.45 : 0.85}
                          />
                        );
                      })}
                      {c.stars.map((s, i) => (
                        <circle
                          key={i}
                          cx={s.x}
                          cy={s.y}
                          r="3.2"
                          fill={isCurrent || isCharted ? '#fef08a' : '#71717a'}
                        />
                      ))}
                    </svg>
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-serif font-bold truncate">
                      {c.name}
                    </div>
                    <div className="text-[11px] font-mono truncate">
                      {isCurrent
                        ? `${monthShort} · Active`
                        : isCharted
                          ? `${monthShort} · Charted`
                          : isNext
                            ? `${monthShort} · Next`
                            : monthShort}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
