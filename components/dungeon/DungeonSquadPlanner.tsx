"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  CreatureDef,
  DUNGEON_TIERS,
  DungeonForecast,
  DungeonTierId,
  getCreaturePassive,
  getElementalComboBuff,
  getScaledFighterStats,
} from "@/app/dungeon/game-logic";
import { Check, Sparkles, ShieldAlert, Users } from "lucide-react";

interface DungeonSquadPlannerProps {
  unlockedCreatures: CreatureDef[];
  selectedSquadIds: string[];
  onToggleCreature: (creatureId: string) => void;
  selectedTierId: DungeonTierId;
  onSelectTier: (tierId: DungeonTierId) => void;
  forecast: DungeonForecast;
  getCreatureImage: (id?: string, filename?: string, isMythic?: boolean) => string;
}

export function DungeonSquadPlanner({
  unlockedCreatures,
  selectedSquadIds,
  onToggleCreature,
  selectedTierId,
  onSelectTier,
  forecast,
  getCreatureImage,
}: DungeonSquadPlannerProps) {
  const selectedCreatures = selectedSquadIds
    .map((id) => unlockedCreatures.find((c) => c.id === id))
    .filter((c): c is CreatureDef => Boolean(c));

  const squadAvgLevel =
    selectedCreatures.length > 0
      ? Math.round(
          selectedCreatures.reduce((sum, c) => sum + (c.level || 1), 0) /
            selectedCreatures.length
        )
      : 1;

  const activeTier =
    DUNGEON_TIERS.find((t) => t.id === selectedTierId) || DUNGEON_TIERS[0]!;
  const isUnderdog = squadAvgLevel < activeTier.recommendedMinLevel;

  // Detect any active elemental combo across the selected 3-creature squad
  const squadCombo = (() => {
    for (const member of selectedCreatures) {
      const benchTypes = selectedCreatures
        .filter((other) => other.id !== member.id)
        .map((other) => other.type);
      const combo = getElementalComboBuff(member.type, benchTypes);
      if (combo) return combo;
    }
    return null;
  })();

  return (
    <div className="bg-zinc-900/80 border border-amber-500/25 rounded-2xl p-4 sm:p-5 space-y-5 shadow-xl font-sans">
      {/* 1. Dungeon Tier Selector */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-base font-serif font-bold text-amber-300">
            Depth tier
          </h3>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className="text-xs font-mono border-zinc-700 text-zinc-300 bg-zinc-950"
            >
              Squad avg Lv. {squadAvgLevel}
            </Badge>
            {isUnderdog && (
              <Badge
                variant="outline"
                className="text-xs font-mono border-emerald-500/40 text-emerald-300 bg-emerald-950/40"
              >
                +35% underdog bonus
              </Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {DUNGEON_TIERS.map((tier) => {
            const selected = tier.id === selectedTierId;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onSelectTier(tier.id)}
                className={cn(
                  "text-left p-3 rounded-xl border transition-all flex flex-col justify-between gap-1",
                  selected
                    ? "bg-amber-950/35 border-amber-400/70 shadow-md ring-1 ring-amber-400/40"
                    : "bg-zinc-950/80 border-white/10 hover:border-amber-500/40"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-serif font-bold text-white">
                    {tier.name}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-mono font-bold px-1.5 py-0.5 rounded-md border",
                      tier.badgeColor
                    )}
                  >
                    {tier.rewardMultiplier}×
                  </span>
                </div>
                <p className="text-xs text-zinc-400">{tier.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Scouted Floor Element Forecast */}
      <div className="rounded-xl bg-zinc-950/90 border border-amber-900/30 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-zinc-400">Enemies:</span>
          <span className="text-amber-200 font-medium">
            {forecast.dominantElements.join(", ")}
          </span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-400">
            Boss: <strong className="text-stone-100 font-semibold">{forecast.bossName}</strong> ({forecast.bossElement})
          </span>
        </div>
        <span className="text-xs text-emerald-300 font-medium shrink-0">
          Best counter: {forecast.recommendedCounter}
        </span>
      </div>

      {/* 3. Tactical 3-Creature Squad Picker */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-400" />
            <h3 className="text-base font-serif font-bold text-amber-300">
              Squad ({selectedCreatures.length}/3)
            </h3>
            <span className="text-xs font-mono text-zinc-400">
              · {unlockedCreatures.length} available
            </span>
          </div>
          {squadCombo && (
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-purple-950/60 border border-purple-500/40 text-purple-200">
              <Sparkles className="w-3.5 h-3.5 text-purple-300 shrink-0" />
              <strong>{squadCombo.name}</strong>
            </span>
          )}
        </div>

        <div className="rounded-xl border border-white/10 bg-zinc-950/50 p-2.5 max-h-[340px] overflow-y-scroll overscroll-contain pr-2 [scrollbar-width:thin] [scrollbar-color:rgba(245,158,11,0.5)_rgba(24,24,27,0.8)]">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 pb-1">
          {unlockedCreatures.map((creature) => {
            const isSelected = selectedSquadIds.includes(creature.id);
            const scaled = getScaledFighterStats(creature);
            const passive = getCreaturePassive(creature);
            const isCounter = creature.type === forecast.recommendedCounter;

            return (
              <button
                key={creature.id}
                type="button"
                onClick={() => onToggleCreature(creature.id)}
                title={`${passive.name}: ${passive.description}`}
                className={cn(
                  "p-2.5 rounded-xl border text-left transition-all relative flex flex-col gap-1.5",
                  isSelected
                    ? "bg-amber-950/40 border-amber-400/70 ring-1 ring-amber-400/40 shadow-md"
                    : "bg-zinc-950/80 border-white/10 hover:border-amber-500/40"
                )}
              >
                {isSelected && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-500 text-black flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
                <div className="flex items-center gap-2">
                  <img
                    src={getCreatureImage(
                      creature.id,
                      creature.filename,
                      creature.isMythic
                    )}
                    alt={creature.name}
                    className="w-10 h-10 rounded-lg object-cover border border-white/10 bg-black shrink-0"
                  />
                  <div className="min-w-0 pr-4">
                    <div className="text-xs font-serif font-bold text-white truncate">
                      {creature.name}
                    </div>
                    <div className="text-xs text-zinc-400 truncate">
                      {creature.type} · Lv.{scaled.level}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 pt-1 border-t border-white/5">
                  <span>ATK {scaled.atk}</span>
                  <span>HP {scaled.maxHp}</span>
                  {isCounter && (
                    <span className="text-emerald-400 font-bold">2×</span>
                  )}
                </div>
              </button>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
}
