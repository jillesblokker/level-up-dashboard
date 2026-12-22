'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Award, Compass, Shield, Sparkles, Swords, CheckCircle2, ScrollText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { comprehensiveItems } from '@/app/lib/comprehensive-items';
import { gainGold } from '@/lib/gold-manager';
import { addToInventory } from '@/lib/inventory-manager';
import { toast } from '@/components/ui/use-toast';
import { getLocalDateKey } from '@/lib/realm-wandering-encounters';
import {
  resolveVaultForRun,
  getFieldNoteForRun,
  computeVaultMasteries,
  resolveLootVisual,
  hasClaimedScavengerSweepToday,
  markScavengerSweepClaimedToday,
  buildScavengerSweepResult,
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

const CREST_STYLES: Record<VaultCrestTier, { label: string; ring: string; badge: string }> = {
  gold: {
    label: 'Gold seal',
    ring: 'border-amber-400/80 bg-amber-950/50 text-amber-200',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
  },
  silver: {
    label: 'Silver seal',
    ring: 'border-zinc-300/60 bg-zinc-900/80 text-zinc-100',
    badge: 'bg-zinc-500/20 text-zinc-200 border-zinc-400/40',
  },
  bronze: {
    label: 'Bronze seal',
    ring: 'border-amber-700/70 bg-amber-950/25 text-amber-300/90',
    badge: 'bg-amber-900/30 text-amber-300 border-amber-700/50',
  },
  none: {
    label: 'Uncharted',
    ring: 'border-zinc-800 bg-zinc-950/60 text-zinc-500 opacity-65',
    badge: 'bg-zinc-900 text-zinc-500 border-zinc-800',
  },
};

export function WardensTrophyBoard({ runs, userId }: WardensTrophyBoardProps) {
  const [sweptToday, setSweptToday] = useState<boolean>(false);
  const [lastSweep, setLastSweep] = useState<ScavengerSweepResult | null>(null);
  const [selectedDossier, setSelectedDossier] = useState<{
    run: DungeonRunRecord;
    vault: ValorethVaultDefinition;
    fieldNote: string;
    lootVisuals: ResolvedLootVisual[];
    isBestHaul: boolean;
  } | null>(null);

  useEffect(() => {
    setSweptToday(hasClaimedScavengerSweepToday(getLocalDateKey()));
  }, []);

  const masteries = useMemo(() => computeVaultMasteries(runs), [runs]);

  const bestGoldRunId = useMemo(() => {
    let bestId: string | null = null;
    let bestGold = -1;
    for (const r of runs) {
      if ((r.gold_earned || 0) > bestGold) {
        bestGold = r.gold_earned || 0;
        bestId = r.id;
      }
    }
    return bestId;
  }, [runs]);

  const handleScavengerSweep = (vault: ValorethVaultDefinition, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const todayKey = getLocalDateKey();
    if (hasClaimedScavengerSweepToday(todayKey)) {
      setSweptToday(true);
      return;
    }

    const result = buildScavengerSweepResult(vault, userId || 'sovereign', todayKey);
    markScavengerSweepClaimedToday(todayKey);
    setSweptToday(true);
    setLastSweep(result);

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
      title: 'Scavenger sweep complete',
      description: result.note,
      duration: 4500,
    });
  };

  return (
    <Card className="bg-gradient-to-br from-[#16100a] via-zinc-950 to-zinc-950 border-amber-800/40 shadow-xl overflow-hidden">
      {/* Oak & Brass Expedition Board Header */}
      <CardHeader className="p-5 pb-4 border-b border-amber-900/30 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-amber-400">
            <Award className="w-5 h-5 shrink-0" />
            <CardTitle className="text-lg sm:text-xl font-serif font-bold text-amber-200">
              Warden&apos;s trophy board
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {runs.length > 0 && (
              <Badge
                variant="outline"
                className={cn(
                  'text-xs font-mono',
                  sweptToday
                    ? 'border-emerald-700/50 bg-emerald-950/30 text-emerald-300'
                    : 'border-amber-500/60 bg-amber-950/50 text-amber-200'
                )}
              >
                {sweptToday ? 'Daily sweep claimed' : 'Daily scavenger ready'}
              </Badge>
            )}
          </div>
        </div>
        <CardDescription className="text-xs text-zinc-400">
          Wax-sealed dispatches from Castle Valoreth&apos;s lower vaults, kept by Buldour and Drakon. Tap any dispatch to inspect its full dossier or send a daily scavenger sweep.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-5">
        {/* Vault Mastery Crest Rack */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="font-serif text-amber-300/90 font-semibold flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              Vault mastery seals
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {runs.length} {runs.length === 1 ? 'expedition' : 'expeditions'} logged
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {masteries.map((m) => {
              const style = CREST_STYLES[m.tier];
              return (
                <div
                  key={m.vault.id}
                  className={cn(
                    'rounded-xl border p-2.5 flex items-center gap-2.5 transition-colors',
                    style.ring
                  )}
                >
                  <div className="relative w-9 h-9 rounded-lg border border-amber-700/40 bg-zinc-950/80 shrink-0 overflow-hidden">
                    <Image
                      src={m.vault.wardenImage}
                      alt={m.vault.wardenName}
                      fill
                      unoptimized
                      className={cn(
                        'object-contain p-1',
                        m.tier === 'none' && 'opacity-35 grayscale'
                      )}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-serif font-semibold truncate text-amber-100">
                      {m.vault.name}
                    </div>
                    <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5">
                      <span>{m.clears} {m.clears === 1 ? 'clear' : 'clears'}</span>
                      <span className="text-zinc-600">·</span>
                      <span className="truncate">{style.label}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Inline confirmation banner after today's Scavenger Sweep */}
        {lastSweep && (
          <div className="rounded-xl border border-emerald-600/40 bg-emerald-950/25 p-3.5 flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-lg border border-emerald-500/40 bg-zinc-950 shrink-0 overflow-hidden">
              <Image
                src={lastSweep.reagent.image}
                alt={lastSweep.reagent.name}
                fill
                unoptimized
                className="object-contain p-1"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Scavenger report from {lastSweep.vaultName}
              </div>
              <p className="text-xs text-zinc-300 mt-0.5">{lastSweep.note}</p>
            </div>
          </div>
        )}

        {/* Pinned Expedition Dispatches */}
        {runs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {runs.map((run) => {
              const vault = resolveVaultForRun(run);
              const fieldNote = getFieldNoteForRun(run, vault);
              const isBestHaul = run.id === bestGoldRunId && runs.length > 1;
              const itemLoot = (run.loot_obtained || []).filter((l) => l.type === 'item');
              const lootVisuals = itemLoot.map((l) => resolveLootVisual(l, comprehensiveItems));

              return (
                <div
                  key={run.id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setSelectedDossier({ run, vault, fieldNote, lootVisuals, isBestHaul })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDossier({ run, vault, fieldNote, lootVisuals, isBestHaul });
                    }
                  }}
                  className={cn(
                    'group relative rounded-xl border bg-gradient-to-br p-4 text-left transition-all duration-200 cursor-pointer hover:border-amber-500/70 hover:shadow-[0_4px_18px_rgba(180,120,30,0.18)]',
                    vault.accentClass
                  )}
                >
                  {/* Top Row: Warden Portrait + Vault Title + Victory / Record Seal */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-11 h-11 rounded-xl border border-amber-700/50 bg-zinc-950/90 shrink-0 overflow-hidden shadow-inner">
                        <Image
                          src={vault.wardenImage}
                          alt={vault.wardenName}
                          fill
                          unoptimized
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-serif font-bold text-sm sm:text-base text-amber-100 truncate">
                          {vault.name}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {new Date(run.completed_at).toLocaleDateString()} at{' '}
                          {new Date(run.completed_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {isBestHaul ? (
                        <Badge
                          variant="outline"
                          className="text-[11px] border-amber-400/60 bg-amber-950/60 text-amber-200 gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          Record haul
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-[11px] text-emerald-300 border-emerald-800/60 bg-emerald-950/40"
                        >
                          Victory
                        </Badge>
                      )}
                      <div className="flex items-center gap-2 text-xs font-mono">
                        <span className="text-amber-400">+{run.gold_earned}g</span>
                        <span className="text-sky-400">+{run.xp_earned} exp</span>
                      </div>
                    </div>
                  </div>

                  {/* Dry Valoreth Field Note */}
                  <p className="text-xs italic text-zinc-300/90 font-serif mt-2.5 leading-relaxed">
                    &ldquo;{fieldNote}&rdquo;
                  </p>

                  {/* Bottom Row: Real Painted Loot Thumbnails + Scavenger Sweep Action */}
                  <div className="mt-3 pt-2.5 border-t border-amber-900/25 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {lootVisuals.length > 0 ? (
                        <>
                          {lootVisuals.slice(0, 5).map((item, idx) => (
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
                          {lootVisuals.length > 5 && (
                            <span className="text-[11px] text-zinc-400 font-mono pl-0.5">
                              +{lootVisuals.length - 5}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-[11px] text-zinc-500 italic">
                          Coin &amp; experience haul
                        </span>
                      )}
                    </div>

                    {!sweptToday ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={(e) => handleScavengerSweep(vault, e)}
                        className="h-7 px-2.5 text-[11px] border-amber-600/50 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50 hover:text-white gap-1"
                      >
                        <Compass className="w-3 h-3" />
                        Send scavenger
                      </Button>
                    ) : (
                      <span className="text-[11px] text-amber-300/70 group-hover:text-amber-200 inline-flex items-center gap-1">
                        <ScrollText className="w-3 h-3" />
                        View dossier
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty Parchment Dispatch State */
          <div className="rounded-xl border border-amber-900/30 bg-zinc-900/50 p-6 text-center space-y-3">
            <div className="relative w-16 h-16 mx-auto rounded-2xl border border-amber-700/40 bg-zinc-950 overflow-hidden">
              <Image
                src="/images/creatures/Drakon.webp"
                alt="Drakon"
                fill
                unoptimized
                className="object-contain p-1.5 opacity-80"
              />
            </div>
            <div className="space-y-1">
              <p className="font-serif text-sm font-semibold text-amber-200">
                No vault dispatches pinned yet
              </p>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                Clear your first battle beneath Castle Valoreth to pin a wax-sealed dispatch here and unlock daily scavenger sweeps.
              </p>
            </div>
            <div className="pt-1">
              <Link href="/dungeon">
                <Button size="sm" className="btn-rpg-emerald text-white font-serif text-xs gap-1.5">
                  <Swords className="w-3.5 h-3.5" />
                  Enter the dungeon
                </Button>
              </Link>
            </div>
          </div>
        )}
      </CardContent>

      {/* Expedition Dossier Modal */}
      <Dialog
        open={Boolean(selectedDossier)}
        onOpenChange={(open) => !open && setSelectedDossier(null)}
      >
        <DialogContent className="max-w-lg bg-[#140f0a] border-2 border-amber-700/60 text-zinc-100 rounded-2xl p-5 sm:p-6">
          {selectedDossier && (
            <div className="space-y-4">
              <DialogHeader className="space-y-2 text-left">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-xl border border-amber-600/50 bg-zinc-950 shrink-0 overflow-hidden">
                    <Image
                      src={selectedDossier.vault.wardenImage}
                      alt={selectedDossier.vault.wardenName}
                      fill
                      unoptimized
                      className="object-contain p-1"
                    />
                  </div>
                  <div>
                    <DialogTitle className="font-serif text-xl text-amber-200">
                      {selectedDossier.vault.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-zinc-400">
                      {selectedDossier.vault.subtitle} ·{' '}
                      {new Date(selectedDossier.run.completed_at).toLocaleDateString()}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {/* Parchment Field Report */}
              <div className="rounded-xl border border-[#b58b4c]/40 bg-gradient-to-br from-[#fdfbf7] via-[#f7f0e3] to-[#ebdcb9] p-4 parchment-container">
                <p
                  className="font-serif text-sm italic leading-relaxed"
                  style={{ color: '#2b1b0e', textShadow: 'none' }}
                >
                  &ldquo;{selectedDossier.fieldNote}&rdquo;
                </p>
              </div>

              {/* Haul Totals */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-amber-900/40 bg-zinc-950/80 p-3 text-center">
                  <div className="text-[11px] text-zinc-400">Gold hauled</div>
                  <div className="text-lg font-mono font-bold text-amber-400 mt-0.5">
                    +{selectedDossier.run.gold_earned}g
                  </div>
                </div>
                <div className="rounded-xl border border-sky-900/40 bg-zinc-950/80 p-3 text-center">
                  <div className="text-[11px] text-zinc-400">Experience earned</div>
                  <div className="text-lg font-mono font-bold text-sky-400 mt-0.5">
                    +{selectedDossier.run.xp_earned} exp
                  </div>
                </div>
              </div>

              {/* Painted Loot Grid */}
              {selectedDossier.lootVisuals.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-serif font-semibold text-amber-300">
                    Recovered spoils
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                    {selectedDossier.lootVisuals.map((item, idx) => (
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
                              x{item.quantity}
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
                {!sweptToday && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      handleScavengerSweep(selectedDossier.vault);
                      setSelectedDossier(null);
                    }}
                    className="w-full sm:flex-1 border-amber-600/60 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50 gap-1.5 text-xs"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Send daily scavenger
                  </Button>
                )}
                <Link href="/dungeon" className="w-full sm:flex-1">
                  <Button className="w-full btn-rpg-emerald text-white font-serif text-xs gap-1.5">
                    <Swords className="w-3.5 h-3.5" />
                    Return to dungeon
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
