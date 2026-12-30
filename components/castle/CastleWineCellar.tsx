'use client';

import React from 'react';
import { CastleRoomArtwork } from './CastleRoomArtwork';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Wine, Sparkles, CheckCircle2, Wind, FlaskConical } from 'lucide-react';
import {
  CASK_BLUEPRINTS,
  CELLAR_INFUSION_REAGENTS,
  getCaskQualityMultiplier,
  getLocalDateKey,
  type CastleCask,
  type CastleState,
} from '@/lib/castle-service';

interface CastleWineCellarProps {
  castleState: CastleState;
  playerGold: number;
  playerLevel: number;
  completedTodayCount: number;
  pantryCounts: Record<string, number>;
  onSealCask: (tier: 'amber' | 'reserve' | 'vintage') => void;
  onUncorkCask: (caskId: string) => void;
  onAerateCask: (caskId: string) => void;
  onInfuseCask: (caskId: string, reagentId: string) => void;
  onKnockOldBarrel: () => void;
}

export function CastleWineCellar({
  castleState,
  playerGold,
  playerLevel,
  completedTodayCount,
  pantryCounts,
  onSealCask,
  onUncorkCask,
  onAerateCask,
  onInfuseCask,
  onKnockOldBarrel,
}: CastleWineCellarProps) {
  const todayKey = getLocalDateKey();
  const activeCasks = castleState.cellar.activeCasks;
  const maxCasks = 3;
  const levelScale = 1 + Math.max(0, playerLevel - 1) * 0.04;
  const availableReagent = CELLAR_INFUSION_REAGENTS.find(
    (r) => (pantryCounts[r.id] || 0) > 0
  );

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
            usedToday: castleState.easterEggLastUsed['barrel'] === todayKey,
            onActivate: onKnockOldBarrel,
          },
        ]}
      />

      {/* Active Aging Casks */}
      <Card className="surface-card border-amber-500/30 p-5 rounded-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wine className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-base font-serif font-bold text-amber-200">
              Active streak casks ({activeCasks.length}/{maxCasks})
            </h3>
          </div>
          <span className="text-xs font-mono text-stone-400">
            {completedTodayCount >= 10
              ? 'Today: 2x aging speed'
              : completedTodayCount >= 1
                ? 'Today: +1 day aged'
                : 'Complete 1 habit to age casks'}
          </span>
        </div>

        {activeCasks.length === 0 ? (
          <p className="text-xs font-sans text-stone-400 py-2">
            No casks sealed yet. Pick an aging tier below to stake gold and mature a vintage with your daily habits.
          </p>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 no-scrollbar md:grid md:grid-cols-3 md:overflow-visible">
            {activeCasks.map((cask: CastleCask) => {
              const ready = cask.agedDays >= cask.targetDays;
              const pct = Math.min(100, Math.round((cask.agedDays / cask.targetDays) * 100));
              const quality = cask.qualityTier || 'standard';
              const qMult = getCaskQualityMultiplier(quality);
              const projectedGold = Math.round(cask.rewardGold * qMult * levelScale);
              const tendedToday = cask.lastTendedDate === todayKey;
              const canAerate = !ready && !tendedToday && completedTodayCount >= 5;
              const canInfuse = !ready && quality !== 'royal' && Boolean(availableReagent);
              const scrolls = cask.tier === 'vintage' ? 3 : cask.tier === 'reserve' ? 1 : 0;

              return (
                <div
                  key={cask.id}
                  className={`snap-start shrink-0 w-[80vw] md:w-auto p-4 rounded-xl border flex flex-col justify-between gap-3 h-full ${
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
                    <div className="text-xs font-mono text-emerald-300">
                      {quality === 'royal'
                        ? 'Royal vintage (2.5x)'
                        : quality === 'spiced'
                          ? 'Spiced reserve (1.5x)'
                          : 'Standard oak (1.0x)'}
                    </div>
                    <Progress value={pct} className="h-2 bg-stone-900" />
                    <div className="text-xs font-mono text-stone-400">
                      {projectedGold.toLocaleString()}g · {cask.rewardEssence} ess · {cask.rewardPotions} pot
                      {scrolls > 0 ? ` · ${scrolls} scroll${scrolls > 1 ? 's' : ''}` : ''}
                    </div>
                  </div>

                  {ready ? (
                    <Button
                      type="button"
                      variant="default"
                      onClick={() => onUncorkCask(cask.id)}
                      className="w-full min-h-[40px] rounded-lg text-xs mt-auto"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Uncork</span>
                    </Button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 mt-auto">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={!canAerate}
                        onClick={() => onAerateCask(cask.id)}
                        className="w-full min-h-[40px] rounded-lg text-xs"
                        title="Requires 5+ habits today (+1 bonus day)"
                      >
                        <Wind className="w-3.5 h-3.5" />
                        <span>{tendedToday ? 'Tended' : 'Aerate'}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={!canInfuse}
                        onClick={() => availableReagent && onInfuseCask(cask.id, availableReagent.id)}
                        className="w-full min-h-[40px] rounded-lg text-xs"
                        title={
                          quality === 'royal'
                            ? 'Maximum quality reached'
                            : availableReagent
                              ? `Infuse 1x ${availableReagent.name}`
                              : 'Requires an alchemy reagent'
                        }
                      >
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>{quality === 'royal' ? 'Maxed' : 'Infuse'}</span>
                      </Button>
                    </div>
                  )}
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
          const scaledGold = Math.round(bp.rewardGold * levelScale);
          const scrolls = bp.tier === 'vintage' ? 3 : bp.tier === 'reserve' ? 1 : 0;
          return (
            <Card
              key={bp.tier}
              className="snap-start shrink-0 w-[80vw] md:w-auto surface-card border-stone-800 p-4 rounded-2xl flex flex-col justify-between gap-3 h-full"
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
                  +{scaledGold.toLocaleString()}g, +{bp.rewardEssence} ess, +{bp.rewardPotions} pot
                  {scrolls > 0 ? `, +${scrolls} Tactical scroll` : ''}
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={rackFull || !canAfford}
                onClick={() => onSealCask(bp.tier)}
                className="w-full min-h-[40px] rounded-lg text-xs mt-auto"
              >
                {rackFull ? 'Rack full' : `Seal (${bp.stakeGold}g)`}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Permanent Vintage Shelf */}
      {castleState.cellar.uncorkedVintages.length > 0 && (
        <Card className="surface-card border-stone-800 p-4 rounded-2xl space-y-2.5">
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
