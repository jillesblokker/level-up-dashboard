'use client';

import React, { useState } from 'react';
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
}

export function CastleAstronomyTower({
  castleState,
  completedTodayCount,
  onLightNextStar,
}: CastleAstronomyTowerProps) {
  const [showAtlas, setShowAtlas] = useState(false);
  const constellation = getCurrentMonthlyConstellation();
  const todayKey = getLocalDateKey();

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
          x: 18,
          y: 44,
        }}
      />

      {/* Interactive Constellation Star-Chart */}
      <Card className="bg-gradient-to-b from-[#0b1020] via-[#090d18] to-[#070a12] border-amber-500/35 p-5 rounded-2xl space-y-4 shadow-2xl">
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
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAtlas((v) => !v)}
              className="h-8 px-3 text-xs rounded-lg"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>Atlas ({castleState.astronomy.completedAtlas.length})</span>
            </Button>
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
            className="w-full sm:w-auto h-10 px-5 rounded-xl shrink-0"
          >
            {isComplete ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Constellation complete</span>
              </>
            ) : litToday ? (
              <span>Star lit today</span>
            ) : hasChargeToday ? (
              <span>Ignite star {litStars + 1}</span>
            ) : (
              <span>{completedTodayCount} / 5 habits today</span>
            )}
          </Button>
        </div>

        {/* Expandable Celestial Atlas */}
        {showAtlas && (
          <div className="pt-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {MONTHLY_CONSTELLATIONS.map((c) => {
              const unlocked = castleState.astronomy.completedAtlas.includes(c.id);
              return (
                <div
                  key={c.id}
                  className={`p-2.5 rounded-xl border text-xs ${
                    unlocked
                      ? 'bg-amber-950/35 border-amber-500/45 text-amber-200'
                      : 'bg-zinc-950/70 border-zinc-800 text-zinc-500'
                  }`}
                >
                  <div className="font-serif font-bold truncate">{c.name}</div>
                  <div className="text-[11px] font-mono">
                    {unlocked ? 'Charted' : c.title.replace('Constellation of ', '')}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
