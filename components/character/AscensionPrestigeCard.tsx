"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles, Award, Crown, Star, Lock, ChevronDown, ChevronUp } from 'lucide-react';
import { getPrestigeData } from '@/lib/level-utils';
import { getPrestigeEndgameBonus } from '@/lib/economy-scaling';
import { toast } from '@/components/ui/use-toast';

interface AscensionPrestigeCardProps {
  level: number;
  experience: number;
}

export function AscensionPrestigeCard({ level }: AscensionPrestigeCardProps) {
  const [expanded, setExpanded] = useState(false);
  const prestige = getPrestigeData(level);
  const endgameBonus = getPrestigeEndgameBonus(level);

  const handleAscensionCelebration = () => {
    if (typeof window !== 'undefined') {
      import('canvas-confetti')
        .then((confetti) => {
          confetti.default({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
        })
        .catch(() => {});
    }
    toast({
      title: prestige.isPrestige
        ? `Ascension rank: ${prestige.title} (Prestige ${prestige.roman})`
        : 'Ascension path: Sovereign pioneer',
      description: prestige.isPrestige
        ? `Paragon crest active with ${prestige.multiplierLabel} across kingdom activities.`
        : 'Reach level 100 to unlock Prestige I and the Paragon crest.',
    });
  };

  return (
    <Card className="relative overflow-hidden bg-zinc-950/80 border border-amber-500/25 p-3.5 rounded-xl shadow-inner space-y-2.5 w-full min-w-0">
      {/* Compact single-row header */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-amber-950/60 border border-amber-500/35 flex items-center justify-center shrink-0">
            {prestige.isPrestige ? (
              <Crown className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <Star className="w-3.5 h-3.5 text-amber-300" />
            )}
          </div>
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <h4 className="text-xs sm:text-sm font-serif font-bold text-amber-200 truncate">
              {prestige.isPrestige
                ? `${prestige.title} (Prestige ${prestige.roman})`
                : 'Ascension and prestige'}
            </h4>
            <Badge
              className={
                prestige.isPrestige
                  ? 'text-[10px] font-sans bg-amber-950/80 text-amber-300 border-amber-500/40'
                  : 'text-[10px] font-sans bg-zinc-900 text-zinc-400 border-zinc-800'
              }
            >
              {prestige.isPrestige ? `Rank ${prestige.roman}` : 'Initiate'}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setExpanded((prev) => !prev)}
            className="h-7 px-2 text-[11px] text-zinc-400 hover:text-amber-200"
          >
            <span>Perks</span>
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5 ml-1" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 ml-1" />
            )}
          </Button>
          {prestige.isPrestige && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAscensionCelebration}
              className="border-amber-500/30 bg-amber-950/30 text-amber-300 hover:bg-amber-900/40 text-[11px] px-2.5 h-7 rounded-lg"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              Blessings
            </Button>
          )}
        </div>
      </div>

      {/* Slim progress track */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-zinc-400 font-sans flex items-center gap-1 truncate">
            <Award className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="truncate">
              {prestige.isPrestige
                ? `Next milestone: level ${prestige.nextPrestigeLevel}`
                : 'Prestige I at level 100'}
            </span>
          </span>
          <span className="text-amber-300 font-semibold shrink-0 ml-2">
            Lv {prestige.currentLevel} / {prestige.nextPrestigeLevel} ({Math.round(prestige.progressToNextPrestige)}%)
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/60 border border-amber-900/40">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 transition-all duration-500"
            style={{ width: `${prestige.progressToNextPrestige}%` }}
          />
        </div>
      </div>

      {/* Expandable 2x2 perks grid (only shown when user opens it) */}
      {expanded && (
        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          <div className="p-2.5 rounded-lg bg-zinc-900/90 border border-amber-500/20">
            <span className="text-[10px] text-zinc-400 block">Gold and EXP aura</span>
            <span className="text-amber-300 font-semibold text-xs">{prestige.multiplierLabel}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900/90 border border-amber-500/20">
            <span className="text-[10px] text-zinc-400 block">Ether and loot</span>
            <span className="text-amber-300 font-semibold text-xs">
              {endgameBonus.rank > 0 ? `+${endgameBonus.etherBonusPercent}% permanent` : '+5% at level 100'}
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900/90 border border-amber-500/20">
            <span className="text-[10px] text-zinc-400 block">Floating island</span>
            <span className={`font-semibold text-xs inline-flex items-center gap-1 ${prestige.rank >= 1 ? 'text-emerald-400' : 'text-zinc-500'}`}>
              {prestige.rank >= 1 ? 'Unlocked' : <><Lock className="w-3 h-3" /> Prestige I</>}
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900/90 border border-amber-500/20">
            <span className="text-[10px] text-zinc-400 block">Crystal cascade</span>
            <span className={`font-semibold text-xs inline-flex items-center gap-1 ${prestige.rank >= 2 ? 'text-emerald-400' : 'text-zinc-500'}`}>
              {prestige.rank >= 2 ? 'Unlocked' : <><Lock className="w-3 h-3" /> Prestige II</>}
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}
