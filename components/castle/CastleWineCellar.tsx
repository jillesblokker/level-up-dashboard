'use client';

import React from 'react';
import { CastleRoomArtwork } from './CastleRoomArtwork';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Wine, Sparkles, CheckCircle2 } from 'lucide-react';
import {
  CASK_BLUEPRINTS,
  getLocalDateKey,
  type CastleCask,
  type CastleState,
} from '@/lib/castle-service';

interface CastleWineCellarProps {
  castleState: CastleState;
  playerGold: number;
  completedTodayCount: number;
  onSealCask: (tier: 'amber' | 'reserve' | 'vintage') => void;
  onUncorkCask: (caskId: string) => void;
  onKnockOldBarrel: () => void;
}

export function CastleWineCellar({
  castleState,
  playerGold,
  completedTodayCount,
  onSealCask,
  onUncorkCask,
  onKnockOldBarrel,
}: CastleWineCellarProps) {
  const activeCasks = castleState.cellar.activeCasks;
  const maxCasks = 3;

  return (
    <div className="space-y-5">
      <CastleRoomArtwork
        imageSrc="/images/castle/room-cellar.webp"
        roomTitle="The wine cellar"
        roomSubtitle="Seal oak casks that age only on days you complete habits. Hit 10+ habits for double aging speed."
        painting={{
          characterName: 'Buldour',
          paintingTitle: 'Cellar Master of the Deep Vaults',
          inscription:
            'Buldour taught every impatient lord the same lesson: a cask never spoils when you pause, but it only ripens on the days you show up.',
          x: 60,
          y: 42,
        }}
        hiddenHotspots={[
          {
            id: 'barrel',
            label: 'Knock on the dusty corner barrel',
            x: 11,
            y: 78,
            widthPct: 18,
            heightPct: 28,
            usedToday: castleState.easterEggLastUsed['barrel'] === getLocalDateKey(),
            onActivate: onKnockOldBarrel,
          },
        ]}
      />

      {/* Active Aging Casks */}
      <Card className="bg-zinc-950/85 border-amber-500/30 p-5 rounded-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wine className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-base font-serif font-bold text-amber-200">
              Active streak casks ({activeCasks.length}/{maxCasks})
            </h3>
          </div>
          <span className="text-xs font-mono text-stone-400">
            {completedTodayCount >= 10
              ? 'Today: 2× aging speed active'
              : completedTodayCount >= 1
                ? 'Today: +1 day aged'
                : 'Complete 1 habit today to age casks'}
          </span>
        </div>

        {activeCasks.length === 0 ? (
          <p className="text-xs font-sans text-stone-400 py-2">
            No casks sealed yet. Pick an aging tier below to stake gold and start maturing a vintage with your daily habits.
          </p>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 no-scrollbar md:grid md:grid-cols-3 md:overflow-visible">
            {activeCasks.map((cask: CastleCask) => {
              const ready = cask.agedDays >= cask.targetDays;
              const pct = Math.min(100, Math.round((cask.agedDays / cask.targetDays) * 100));
              return (
                <div
                  key={cask.id}
                  className={`snap-start shrink-0 w-[80vw] md:w-auto p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                    ready
                      ? 'bg-amber-950/35 border-amber-400/70'
                      : 'bg-stone-950 border-stone-800'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif font-bold text-sm text-stone-100">
                        {cask.name}
                      </span>
                      <span className="text-xs font-mono text-amber-300">
                        {cask.agedDays}/{cask.targetDays}d
                      </span>
                    </div>
                    <Progress value={pct} className="h-2 bg-stone-900" />
                    <div className="text-[11px] font-mono text-stone-400">
                      Payout: {cask.rewardGold}g · {cask.rewardEssence} ess · {cask.rewardPotions} pot
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant={ready ? 'default' : 'secondary'}
                    disabled={!ready}
                    onClick={() => onUncorkCask(cask.id)}
                    className="w-full h-9 rounded-lg text-xs"
                  >
                    {ready ? (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Uncork vintage</span>
                      </>
                    ) : (
                      <span>Aging...</span>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Seal New Cask Blueprints (Mobile snap-carousel, Desktop 3-col grid) */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 no-scrollbar md:grid md:grid-cols-3 md:overflow-visible">
        {CASK_BLUEPRINTS.map((bp) => {
          const canAfford = playerGold >= bp.stakeGold;
          const rackFull = activeCasks.length >= maxCasks;
          return (
            <Card
              key={bp.tier}
              className="snap-start shrink-0 w-[80vw] md:w-auto bg-zinc-950/80 border-stone-800 p-4 rounded-2xl flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-serif font-bold text-sm text-amber-200">
                    {bp.name}
                  </h4>
                  <span className="text-xs font-mono text-stone-400">
                    {bp.targetDays} days
                  </span>
                </div>
                <p className="text-xs font-sans text-stone-400">{bp.description}</p>
                <div className="text-xs font-mono text-emerald-300 pt-1">
                  Mature: +{bp.rewardGold}g, +{bp.rewardEssence} essences, +{bp.rewardPotions} potion
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={rackFull || !canAfford}
                onClick={() => onSealCask(bp.tier)}
                className="w-full h-9 rounded-lg text-xs"
              >
                {rackFull
                  ? 'Cellar rack full'
                  : `Seal cask (${bp.stakeGold} gold)`}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Permanent Vintage Shelf */}
      {castleState.cellar.uncorkedVintages.length > 0 && (
        <Card className="bg-zinc-950/80 border-stone-800 p-4 rounded-2xl space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-serif font-bold text-amber-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Uncorked vintage shelf ({castleState.cellar.uncorkedVintages.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {castleState.cellar.uncorkedVintages.slice(0, 8).map((v) => (
              <span
                key={v.id}
                className="text-xs font-mono px-2.5 py-1 rounded-lg bg-stone-900 border border-amber-500/30 text-stone-200"
              >
                {v.name} · {v.startedAt} to {v.uncorkedAt}
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
