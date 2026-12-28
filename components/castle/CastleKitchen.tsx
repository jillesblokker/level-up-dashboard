'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CastleRoomArtwork } from './CastleRoomArtwork';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Flame, UtensilsCrossed, Sparkles } from 'lucide-react';
import {
  getLocalDateKey,
  KITCHEN_RECIPES,
  type CastleState,
  type KitchenRecipe,
} from '@/lib/castle-service';

interface CastleKitchenProps {
  castleState: CastleState;
  playerGold: number;
  hasWellnessOrVitalityToday: boolean;
  onCookDish: (recipe: KitchenRecipe, isMasterwork: boolean, freeWithWellness: boolean) => void;
  onPeekCauldron: () => void;
}

export function CastleKitchen({
  castleState,
  playerGold,
  hasWellnessOrVitalityToday,
  onCookDish,
  onPeekCauldron,
}: CastleKitchenProps) {
  const [selectedRecipe, setSelectedRecipe] = useState<KitchenRecipe>(KITCHEN_RECIPES[0]!);
  const [isSimmering, setIsSimmering] = useState(false);
  const [markerPos, setMarkerPos] = useState(15); // 0..100
  const [lastResult, setLastResult] = useState<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const posRef = useRef<number>(15);
  const dirRef = useRef<number>(1);

  const cookedToday = castleState.kitchen.cookedTodayCount;
  const maxDailyCooks = 3;
  const isFree =
    selectedRecipe.freeWithWellness &&
    hasWellnessOrVitalityToday &&
    cookedToday === 0;
  const effectiveCost = isFree ? 0 : selectedRecipe.costGold;
  const canCook = cookedToday < maxDailyCooks && playerGold >= effectiveCost;

  useEffect(() => {
    if (!isSimmering) return undefined;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      // Smooth 1.3s sweep across the bar
      let next = posRef.current + dirRef.current * dt * 115;
      if (next >= 96) {
        next = 96;
        dirRef.current = -1;
      } else if (next <= 4) {
        next = 4;
        dirRef.current = 1;
      }
      posRef.current = next;
      setMarkerPos(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isSimmering]);

  const handleStartSimmer = () => {
    if (!canCook || isSimmering) return;
    setLastResult(null);
    posRef.current = 10;
    dirRef.current = 1;
    setMarkerPos(10);
    setIsSimmering(true);
  };

  const handlePullFromHearth = () => {
    if (!isSimmering) return;
    setIsSimmering(false);
    const pos = posRef.current;
    // Golden sweet spot is 38..62
    const isMasterwork = pos >= 38 && pos <= 62;
    setLastResult(
      isMasterwork
        ? `Masterwork ${selectedRecipe.name.toLowerCase()}! Bonus hearth yield earned.`
        : `Warm ${selectedRecipe.name.toLowerCase()} served cleanly.`
    );
    onCookDish(selectedRecipe, isMasterwork, isFree);
  };

  return (
    <div className="space-y-5">
      <CastleRoomArtwork
        imageSrc="/images/castle/room-kitchen.webp"
        roomTitle="The castle kitchen"
        roomSubtitle="Simmer hearty dishes over the brick hearth for your guardian pet, dungeon squad, or fellowship."
        painting={{
          characterName: 'Turtoisy',
          paintingTitle: 'Keeper of the Warm Hearth',
          inscription:
            'Turtoisy kept the brick oven lit even in the leanest winter, reminding the realm that a steady meal is half the battle.',
          x: 19,
          y: 40,
        }}
        hiddenHotspots={[
          {
            id: 'cauldron',
            label: 'Lift the copper cauldron lid',
            x: 75,
            y: 62,
            widthPct: 16,
            heightPct: 22,
            usedToday: castleState.easterEggLastUsed['cauldron'] === getLocalDateKey(),
            onActivate: onPeekCauldron,
          },
        ]}
      />

      {/* Recipe Selector (Mobile snap-carousel, Desktop 2-col grid) */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 no-scrollbar sm:grid sm:grid-cols-2 sm:overflow-visible">
        {KITCHEN_RECIPES.map((recipe) => {
          const isSelected = selectedRecipe.id === recipe.id;
          const freeBadge =
            recipe.freeWithWellness && hasWellnessOrVitalityToday && cookedToday === 0;
          return (
            <button
              key={recipe.id}
              type="button"
              disabled={isSimmering}
              onClick={() => setSelectedRecipe(recipe)}
              className={`snap-start shrink-0 w-[78vw] sm:w-auto text-left p-4 rounded-2xl border transition-all flex flex-col justify-between gap-1.5 ${
                isSelected
                  ? 'bg-amber-950/35 border-amber-400/70 ring-1 ring-amber-400/40'
                  : 'bg-zinc-950/80 border-stone-800 hover:border-amber-500/45'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif font-bold text-sm text-stone-100">
                  {recipe.name}
                </span>
                <span className="text-xs font-mono text-amber-300">
                  {freeBadge ? 'Free (Wellness)' : `${recipe.costGold}g`}
                </span>
              </div>
              <p className="text-xs font-sans text-stone-400">
                {recipe.rewardSummary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Interactive Hearth Simmer Timing Bar */}
      <Card className="bg-zinc-950/85 border-amber-500/35 p-5 rounded-2xl space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-base font-serif font-bold text-amber-200">
              Hearth simmering · {selectedRecipe.name}
            </h3>
          </div>
          <span className="text-xs font-mono text-stone-400">
            {cookedToday} / {maxDailyCooks} dishes today
          </span>
        </div>

        {/* Timing Gauge */}
        <div className="space-y-1.5">
          <div className="relative h-6 w-full rounded-full bg-stone-900 border border-stone-700 overflow-hidden">
            {/* Golden Masterwork Sweet Spot (38% to 62%) */}
            <div
              className="absolute inset-y-0 bg-amber-500/35 border-x border-amber-400/80"
              style={{ left: '38%', width: '24%' }}
            />
            {/* Sliding Ladle / Flame Marker */}
            <div
              className="absolute top-0.5 bottom-0.5 w-2.5 -ml-1.5 rounded-full bg-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.9)]"
              style={{ left: `${markerPos}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-sans text-stone-400">
            <span>Tap when the ember reaches the golden center for a Masterwork bonus</span>
            <span className="font-mono text-amber-300">
              {effectiveCost === 0 ? 'Free' : `${effectiveCost} gold`}
            </span>
          </div>
        </div>

        {lastResult && (
          <div className="flex items-center gap-2 text-xs text-amber-200 bg-amber-950/35 border border-amber-500/35 rounded-xl px-3 py-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{lastResult}</span>
          </div>
        )}

        <Button
          type="button"
          variant="default"
          disabled={!isSimmering && !canCook}
          onClick={isSimmering ? handlePullFromHearth : handleStartSimmer}
          className="w-full h-11 rounded-xl"
        >
          <Flame className="w-4 h-4" />
          <span>
            {isSimmering
              ? 'Pull from hearth now'
              : cookedToday >= maxDailyCooks
                ? 'Daily hearth limit reached'
                : `Cook ${selectedRecipe.name.toLowerCase()}`}
          </span>
        </Button>
      </Card>
    </div>
  );
}
