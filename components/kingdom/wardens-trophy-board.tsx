'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Award, CheckCircle2, Coins, Lock, Skull, Swords } from 'lucide-react';
import { cn } from '@/lib/utils';
import { comprehensiveItems } from '@/app/lib/comprehensive-items';
import { gainGold } from '@/lib/gold-manager';
import { addToInventory } from '@/lib/inventory-manager';
import { toast } from '@/components/ui/use-toast';
import { getLocalDateKey } from '@/lib/realm-wandering-encounters';
import {
  computeVaultMasteries,
  resolveLootVisual,
  hasClaimedScavengerSweepToday,
  markScavengerSweepClaimedToday,
  buildScavengerSweepResult,
  type DungeonConquestSummary,
  type ValorethVaultDefinition,
  type VaultCrestTier,
  type ResolvedLootVisual,
  type ScavengerSweepResult,
} from '@/lib/warden-trophy-board';

interface DungeonRunRecord {
  id: string;
  dungeon_id?: string;
  completed_at: string;
  gold_earned: number;
  xp_earned: number;
  loot_obtained?: Array<{
    type?: string;
    itemId?: string;
    name?: string;
    quantity?: number;
    image?: string;
  }>;
}

interface WardensTrophyBoardProps {
  runs: DungeonRunRecord[];
  userId?: string | undefined;
}

const TIER_BADGES: Record<VaultCrestTier, { label: string; className: string }> = {
  gold: {
    label: 'Gold trophy',
    className: 'border-amber-400/70 bg-amber-950/60 text-amber-200',
  },
  silver: {
    label: 'Silver trophy',
    className: 'border-zinc-300/60 bg-zinc-800/70 text-zinc-100',
  },
  bronze: {
    label: 'Conquered',
    className: 'border-emerald-600/60 bg-emerald-950/50 text-emerald-300',
  },
  none: {
    label: 'Unconquered',
    className: 'border-zinc-800 bg-zinc-900/70 text-zinc-500',
  },
};

export function WardensTrophyBoard({ runs, userId }: WardensTrophyBoardProps) {
  const [claimedToday, setClaimedToday] = useState<boolean>(false);
  const [lastClaim, setLastClaim] = useState<ScavengerSweepResult | null>(null);
  const [selectedDungeon, setSelectedDungeon] = useState<{
    summary: DungeonConquestSummary;
    uniqueLoot: ResolvedLootVisual[];
  } | null>(null);

  useEffect(() => {
    setClaimedToday(hasClaimedScavengerSweepToday(getLocalDateKey()));
  }, []);

  const conquests = useMemo(() => computeVaultMasteries(runs), [runs]);
  const conqueredCount = conquests.filter((c) => c.clears > 0).length;

  const getUniqueLootForDungeon = (summary: DungeonConquestSummary): ResolvedLootVisual[] => {
    const byName = new Map<string, ResolvedLootVisual>();
    for (const run of summary.runs) {
      const items = (run.loot_obtained || []).filter((l) => l.type === 'item');
      for (const loot of items) {
        const resolved = resolveLootVisual(loot, comprehensiveItems);
        const existing = byName.get(resolved.name);
        if (existing) {
          existing.quantity += resolved.quantity;
        } else {
          byName.set(resolved.name, { ...resolved });
        }
      }
    }
    return Array.from(byName.values());
  };

  const handleClaimSpoils = (vault: ValorethVaultDefinition, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const todayKey = getLocalDateKey();
    if (hasClaimedScavengerSweepToday(todayKey)) {
      setClaimedToday(true);
      return;
    }

    const result = buildScavengerSweepResult(vault, userId || 'sovereign', todayKey);
    markScavengerSweepClaimedToday(todayKey);
    setClaimedToday(true);
    setLastClaim(result);

    gainGold(result.gold, 'warden-scavenger-sweep');
    if (userId) {
      addToInventory(userId, {
        id: result.reagent.id,
        name: result.reagent.name,
        description: result.reagent.description,
        quantity: 1,
        type: 'material',
        category: 'material',
        rarity: result.reagent.rarity,
        image: result.reagent.image,
        stats: {},
      });
    }

    toast({
      title: 'Dungeon spoils claimed',
      description: result.note,
      duration: 4000,
    });
  };

  return (
    <Card className="bg-gradient-to-br from-[#16100a] via-zinc-950 to-zinc-950 border-amber-800/40 shadow-xl overflow-hidden">
      <CardHeader className="p-5 pb-4 border-b border-amber-900/30 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-amber-400">
            <Skull className="w-5 h-5 shrink-0" />
            <CardTitle className="text-lg sm:text-xl font-serif font-bold text-amber-200">
              Conquered dungeons
            </CardTitle>
          </div>
          <Badge variant="outline" className="border-amber-500/50 bg-amber-950/40 text-amber-200 text-xs font-mono">
            {conqueredCount} / {conquests.length} bosses slain
          </Badge>
        </div>
        <CardDescription className="text-xs text-zinc-400">
          Dungeons you cleared and the bosses you brought down.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-4">
        {/* Inline confirmation banner after claiming today's conquered lair spoils */}
        {lastClaim && (
          <div className="rounded-xl border border-emerald-600/40 bg-emerald-950/25 p-3 flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-lg border border-emerald-500/40 bg-zinc-950 shrink-0 overflow-hidden">
              <Image
                src={lastClaim.reagent.image}
                alt={lastClaim.reagent.name}
                fill
                unoptimized
                className="object-contain p-1"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Daily spoils claimed
              </div>
              <p className="text-xs text-zinc-300 mt-0.5">{lastClaim.note}</p>
            </div>
          </div>
        )}

        {/* 5 Dungeon Boss Trophy Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {conquests.map((summary) => {
            const isConquered = summary.clears > 0;
            const badge = TIER_BADGES[summary.tier];
            const uniqueLoot = isConquered ? getUniqueLootForDungeon(summary) : [];

            return (
              <div
                key={summary.vault.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (isConquered) {
                    setSelectedDungeon({ summary, uniqueLoot });
                  }
                }}
                onKeyDown={(e) => {
                  if (isConquered && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    setSelectedDungeon({ summary, uniqueLoot });
                  }
                }}
                className={cn(
                  'relative rounded-xl border bg-gradient-to-br p-4 transition-all duration-200 flex flex-col justify-between gap-3',
                  isConquered
                    ? cn(
                        summary.vault.accentClass,
                        'cursor-pointer hover:border-amber-400/70 hover:shadow-[0_4px_18px_rgba(180,120,30,0.18)]'
                      )
                    : 'border-zinc-800/80 from-zinc-950 to-zinc-950 opacity-75'
                )}
              >
                {/* Boss Trophy Portrait + Dungeon Info */}
                <div className="flex items-start gap-3.5">
                  <div
                    className={cn(
                      'relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 bg-zinc-950/90 shrink-0 overflow-hidden shadow-inner',
                      isConquered ? 'border-amber-600/60' : 'border-zinc-800'
                    )}
                  >
                    <Image
                      src={summary.vault.bossImage}
                      alt={summary.vault.bossName}
                      fill
                      unoptimized
                      className={cn(
                        'object-contain p-1.5',
                        !isConquered && 'opacity-25 grayscale brightness-50'
                      )}
                    />
                    {!isConquered && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-zinc-500" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4
                          className={cn(
                            'font-serif font-bold text-sm sm:text-base truncate',
                            isConquered ? 'text-amber-100' : 'text-zinc-400'
                          )}
                        >
                          {summary.vault.name}
                        </h4>
                        <p className="text-xs text-zinc-400">
                          Boss: <span className={isConquered ? 'text-amber-300/90 font-medium' : 'text-zinc-500'}>{summary.vault.bossName}</span>
                        </p>
                      </div>
                      <Badge variant="outline" className={cn('text-[11px] shrink-0', badge.className)}>
                        {isConquered ? `Slain ${summary.clears}×` : badge.label}
                      </Badge>
                    </div>

                    {isConquered ? (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-mono pt-1">
                        <span className="text-zinc-400">Best haul:</span>
                        <span className="text-amber-400">+{summary.bestGold.toLocaleString()}g</span>
                        <span className="text-sky-400">+{summary.bestXp.toLocaleString()} exp</span>
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-500 pt-1">
                        Defeat the {summary.vault.bossName.toLowerCase()} in the dungeon to claim this trophy.
                      </p>
                    )}
                  </div>
                </div>

                {/* Bottom Row: Painted Spoils + Daily Claim or Challenge Button */}
                <div className="pt-2.5 border-t border-amber-900/25 flex flex-wrap items-center justify-between gap-2">
                  {isConquered ? (
                    <>
                      <div className="flex items-center gap-1.5 min-w-0">
                        {uniqueLoot.length > 0 ? (
                          <>
                            {uniqueLoot.slice(0, 5).map((item, idx) => (
                              <div
                                key={idx}
                                className="relative w-7 h-7 rounded-lg border border-amber-700/50 bg-zinc-950 overflow-hidden shrink-0"
                                title={item.name}
                              >
                                <Image
                                  src={item.image}
                                  alt={item.name}
                                  fill
                                  unoptimized
                                  className="object-contain p-0.5"
                                />
                              </div>
                            ))}
                            {uniqueLoot.length > 5 && (
                              <span className="text-[11px] text-zinc-400 font-mono pl-0.5">
                                +{uniqueLoot.length - 5}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-[11px] text-zinc-500">
                            {summary.lastClearedAt
                              ? `Last cleared ${new Date(summary.lastClearedAt).toLocaleDateString()}`
                              : 'Boss defeated'}
                          </span>
                        )}
                      </div>

                      {!claimedToday ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={(e) => handleClaimSpoils(summary.vault, e)}
                          className="h-7 px-2.5 text-[11px] border-amber-600/50 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50 hover:text-white gap-1"
                        >
                          <Coins className="w-3 h-3" />
                          Claim spoils
                        </Button>
                      ) : (
                        <span className="text-[11px] text-amber-300/75 inline-flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          View trophy
                        </span>
                      )}
                    </>
                  ) : (
                    <div className="w-full flex justify-end">
                      <Link href="/dungeon" onClick={(e) => e.stopPropagation()}>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2.5 text-[11px] border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white gap-1"
                        >
                          <Swords className="w-3 h-3" />
                          Hunt boss
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>

      {/* Boss Conquest Trophy Modal */}
      <Dialog
        open={Boolean(selectedDungeon)}
        onOpenChange={(open) => !open && setSelectedDungeon(null)}
      >
        <DialogContent className="max-w-lg bg-[#140f0a] border-2 border-amber-700/60 text-zinc-100 rounded-2xl p-5 sm:p-6">
          {selectedDungeon && (
            <div className="space-y-4">
              <DialogHeader className="space-y-2 text-left">
                <div className="flex items-center gap-3.5">
                  <div className="relative w-16 h-16 rounded-xl border-2 border-amber-600/60 bg-zinc-950 shrink-0 overflow-hidden">
                    <Image
                      src={selectedDungeon.summary.vault.bossImage}
                      alt={selectedDungeon.summary.vault.bossName}
                      fill
                      unoptimized
                      className="object-contain p-1.5"
                    />
                  </div>
                  <div>
                    <DialogTitle className="font-serif text-xl text-amber-200">
                      {selectedDungeon.summary.vault.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-zinc-400">
                      Boss: {selectedDungeon.summary.vault.bossName} · Slain {selectedDungeon.summary.clears}×
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {/* Best Conquest Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-amber-900/40 bg-zinc-950/80 p-3 text-center">
                  <div className="text-[11px] text-zinc-400">Best gold haul</div>
                  <div className="text-lg font-mono font-bold text-amber-400 mt-0.5">
                    +{selectedDungeon.summary.bestGold.toLocaleString()}g
                  </div>
                </div>
                <div className="rounded-xl border border-sky-900/40 bg-zinc-950/80 p-3 text-center">
                  <div className="text-[11px] text-zinc-400">Best exp haul</div>
                  <div className="text-lg font-mono font-bold text-sky-400 mt-0.5">
                    +{selectedDungeon.summary.bestXp.toLocaleString()} exp
                  </div>
                </div>
              </div>

              {/* Painted Loot Claimed From This Boss */}
              {selectedDungeon.uniqueLoot.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-serif font-semibold text-amber-300">
                    Spoils claimed
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                    {selectedDungeon.uniqueLoot.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 rounded-lg border border-amber-900/35 bg-zinc-950/80 p-2"
                      >
                        <div className="relative w-8 h-8 rounded-md border border-amber-800/40 bg-zinc-900 shrink-0 overflow-hidden">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            unoptimized
                            className="object-contain p-0.5"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-amber-100 truncate">
                            {item.name}
                          </div>
                          {item.quantity > 1 && (
                            <div className="text-[11px] text-zinc-400 font-mono">
                              ×{item.quantity}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mobile-safe Stacked Action Buttons */}
              <div className="flex flex-col sm:flex-row w-full gap-2.5 pt-2">
                {!claimedToday && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      handleClaimSpoils(selectedDungeon.summary.vault);
                      setSelectedDungeon(null);
                    }}
                    className="w-full sm:flex-1 border-amber-600/60 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50 gap-1.5 text-xs"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    Claim daily spoils
                  </Button>
                )}
                <Link href="/dungeon" className="w-full sm:flex-1">
                  <Button className="w-full btn-rpg-emerald text-white font-serif text-xs gap-1.5">
                    <Swords className="w-3.5 h-3.5" />
                    Challenge again
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
