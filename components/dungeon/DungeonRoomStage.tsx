'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  DUNGEON_ROOM_IMAGES,
  DUNGEON_ROOM_META,
  getDungeonFloorLore,
  type DungeonFloorRoom,
  type DungeonHabitPerks,
} from '@/lib/dungeon-rooms';
import { cn } from '@/lib/utils';
import {
  CheckCircle2,
  Coins,
  Footprints,
  Heart,
  LogOut,
  Search,
  ShieldAlert,
  Skull,
  Sparkles,
  Wrench,
} from 'lucide-react';

export interface RoomResolutionResult {
  outcomeTitle: string;
  outcomeText: string;
  tone: 'emerald' | 'amber' | 'rose' | 'zinc';
  goldDelta?: number;
  xpDelta?: number;
  healPercent?: number;
  damagePercent?: number;
  descendFloor?: boolean;
}

interface DungeonRoomStageProps {
  floor: number;
  totalFloors: number;
  rooms: DungeonFloorRoom[];
  currentRoomIndex: number;
  disarmChance: number;
  habitPerks: DungeonHabitPerks;
  healthPotionsCount?: number;
  maxPotionsCount?: number;
  lootMultiplier?: number | undefined;
  onDrinkPotion?: () => void;
  onExtractRun?: (() => void) | undefined;
  onResolveRoom: (result: RoomResolutionResult) => void;
  onAdvanceNext: (descendFloor?: boolean) => void;
}

export function DungeonRoomStage({
  floor,
  totalFloors,
  rooms,
  currentRoomIndex,
  disarmChance,
  habitPerks,
  healthPotionsCount = 0,
  maxPotionsCount = 0,
  lootMultiplier = 1,
  onDrinkPotion,
  onExtractRun,
  onResolveRoom,
  onAdvanceNext,
}: DungeonRoomStageProps) {
  const activeRoom = rooms[currentRoomIndex];
  const [resolution, setResolution] = useState<RoomResolutionResult | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  if (!activeRoom) return null;

  const meta = DUNGEON_ROOM_META[activeRoom.kind];
  const floorLore = getDungeonFloorLore(floor);
  const imageSrc = DUNGEON_ROOM_IMAGES[activeRoom.kind];
  const healPct = habitPerks.hasWellness ? 55 : 40;
  const roomSubtitle =
    activeRoom.kind === 'empty'
      ? floorLore.emptyWhisper
      : activeRoom.kind === 'stairs'
        ? floorLore.stairsWhisper
        : meta.subtitle;

  const triggerResolution = (res: RoomResolutionResult) => {
    setResolution(res);
    onResolveRoom(res);
  };

  const handleDisarmTrap = () => {
    if (isRolling || resolution) return;
    setIsRolling(true);
    setTimeout(() => {
      const roll = Math.floor(Math.random() * 100) + 1;
      const success = roll <= disarmChance;
      setIsRolling(false);
      if (success) {
        const gold = 35 + floor * 20;
        const xp = 25 + floor * 10;
        triggerResolution({
          outcomeTitle: 'Trap disarmed!',
          outcomeText: `Clean mechanism cut (rolled ${roll} vs ${disarmChance}%). Salvaged +${gold} gold and +${xp} exp.`,
          tone: 'emerald',
          goldDelta: gold,
          xpDelta: xp,
        });
      } else {
        triggerResolution({
          outcomeTitle: 'Trap sprung!',
          outcomeText: `A dart grazed your lead fighter (rolled ${roll} vs ${disarmChance}%). Active fighter took 12% HP damage.`,
          tone: 'rose',
          damagePercent: 12,
        });
      }
    }, 350);
  };

  const handleStepAroundTrap = () => {
    if (resolution) return;
    triggerResolution({
      outcomeTitle: 'Stepped past safely',
      outcomeText: 'Your squad hugged the damp stonework and avoided every pressure plate.',
      tone: 'zinc',
    });
  };

  const handleDrinkFountain = () => {
    if (resolution) return;
    triggerResolution({
      outcomeTitle: 'Squad restored',
      outcomeText: habitPerks.hasWellness
        ? `Wellness habit empowered the spring: +${healPct}% HP restored to your squad.`
        : `Cool spring water mends every wound: +${healPct}% HP restored to your squad.`,
      tone: 'emerald',
      healPercent: healPct,
    });
  };

  const handleOpenChest = () => {
    if (resolution) return;
    const gold = 60 + floor * 35 + Math.floor(Math.random() * 40);
    const xp = 30 + floor * 15;
    triggerResolution({
      outcomeTitle: 'Treasure claimed!',
      outcomeText: `Popped the rusted latch and recovered +${gold} gold and +${xp} exp.`,
      tone: 'amber',
      goldDelta: gold,
      xpDelta: xp,
    });
  };

  const handlePryHiddenCompartment = () => {
    if (resolution) return;
    const doubleGold = (60 + floor * 35 + Math.floor(Math.random() * 40)) * 2;
    const bonusXp = (30 + floor * 15) * 2;
    if (habitPerks.hasMight) {
      triggerResolution({
        outcomeTitle: 'Might forced the false bottom!',
        outcomeText: `Your Might habit snapped the iron bolt cleanly: +${doubleGold} gold and +${bonusXp} exp with zero injury.`,
        tone: 'emerald',
        goldDelta: doubleGold,
        xpDelta: bonusXp,
      });
      return;
    }
    const cleanPry = Math.random() < 0.55;
    if (cleanPry) {
      triggerResolution({
        outcomeTitle: 'Hidden cache unlocked!',
        outcomeText: `You pried open the secret compartment cleanly: +${doubleGold} gold and +${bonusXp} exp.`,
        tone: 'amber',
        goldDelta: doubleGold,
        xpDelta: bonusXp,
      });
    } else {
      triggerResolution({
        outcomeTitle: 'Needle latch triggered!',
        outcomeText: `Claimed +${doubleGold} gold and +${bonusXp} exp, but a spring needle dealt 15% HP damage to your lead fighter.`,
        tone: 'rose',
        goldDelta: doubleGold,
        xpDelta: bonusXp,
        damagePercent: 15,
      });
    }
  };

  const handleBreakCursedSeal = () => {
    if (resolution) return;
    const tripleGold = (60 + floor * 35 + Math.floor(Math.random() * 45)) * 3;
    const tripleXp = (30 + floor * 15) * 3;
    const won = Math.random() < 0.65;
    if (won) {
      triggerResolution({
        outcomeTitle: 'Cursed seal shattered!',
        outcomeText: `The hex dissolved into golden mist! Claimed +${tripleGold} gold and +${tripleXp} exp.`,
        tone: 'amber',
        goldDelta: tripleGold,
        xpDelta: tripleXp,
      });
    } else {
      const salvageGold = Math.round(tripleGold * 0.35);
      triggerResolution({
        outcomeTitle: 'Cursed backlash!',
        outcomeText: `A dark shockwave singed your lead fighter (20% HP), though you still grabbed +${salvageGold} gold.`,
        tone: 'rose',
        goldDelta: salvageGold,
        xpDelta: Math.round(tripleXp * 0.4),
        damagePercent: 20,
      });
    }
  };

  const handleSearchEmpty = () => {
    if (resolution) return;
    const found = Math.random() < 0.42;
    if (found) {
      const gold = 25 + floor * 15;
      triggerResolution({
        outcomeTitle: 'Hidden pouch found!',
        outcomeText: `Behind a loose flagstone you uncovered +${gold} forgotten gold.`,
        tone: 'amber',
        goldDelta: gold,
      });
    } else {
      triggerResolution({
        outcomeTitle: 'Nothing but dust',
        outcomeText: 'Only old torch stubs and silence. The path ahead is clear.',
        tone: 'zinc',
      });
    }
  };

  const handleProceed = () => {
    const shouldDescend = activeRoom.kind === 'stairs';
    setResolution(null);
    onAdvanceNext(shouldDescend);
  };

  return (
    <div className="space-y-4">
      {/* Fog-of-War Floor Corridor Strip */}
      <div className="rounded-xl border border-amber-900/40 bg-zinc-950/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-serif font-bold text-amber-300">
            Floor {floor} / {totalFloors}
          </span>
          <span className="text-xs font-sans text-zinc-400 hidden sm:inline">· {floorLore.name}</span>
          {habitPerks.hasKnowledge && (
            <span className="text-[11px] font-sans text-sky-300 bg-sky-950/60 border border-sky-500/30 px-2 py-0.5 rounded">
              Peek ahead
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {rooms.map((room, idx) => {
            const isCurrent = idx === currentRoomIndex;
            const knowledgePeek = habitPerks.hasKnowledge && idx === currentRoomIndex + 1;
            const showIcon = room.cleared || isCurrent || room.revealed || knowledgePeek;
            const shortCode: Record<string, string> = {
              monster: 'M',
              bonus_monster: 'M+',
              trap: 'T',
              fountain: 'H',
              chest: 'C',
              empty: 'E',
              stairs: 'S',
              boss: 'B',
            };
            const legendLabel: Record<string, string> = {
              monster: 'Monster chamber',
              bonus_monster: 'Bonus monster',
              trap: 'Trap chamber',
              fountain: 'Healing spring',
              chest: 'Treasure chest',
              empty: 'Empty chamber',
              stairs: 'Spiral stone stairs',
              boss: 'Keep boss',
            };
            const code = showIcon ? (shortCode[room.kind] || '?') : '?';
            const tooltipText = showIcon
              ? `${code}: ${legendLabel[room.kind] || room.label}${room.cleared ? ' (cleared)' : ''}`
              : '?: Unexplored chamber';
            return (
              <React.Fragment key={room.id}>
                <div
                  tabIndex={0}
                  title={tooltipText}
                  aria-label={tooltipText}
                  className={cn(
                    'group relative w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-mono transition-all cursor-help focus:outline-none focus:ring-2 focus:ring-amber-400/60',
                    isCurrent
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-2 ring-amber-400/40 scale-105'
                      : room.cleared
                        ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                        : 'border-zinc-800 bg-zinc-900/80 text-zinc-500'
                  )}
                >
                  {room.cleared ? '✓' : code}
                  <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-amber-500/40 bg-zinc-950/95 px-2 py-1 text-[11px] font-sans font-medium text-stone-100 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus:opacity-100 z-30">
                    {tooltipText}
                  </span>
                </div>
                {idx < rooms.length - 1 && (
                  <div
                    className={cn(
                      'w-3 h-0.5 rounded-full',
                      room.cleared ? 'bg-emerald-500/50' : 'bg-zinc-800'
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* 16:9 Dungeon Chamber Illustration */}
      <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-amber-500/35 bg-zinc-950 shadow-2xl">
        <Image
          src={imageSrc}
          alt={meta.title}
          fill
          sizes="(max-width: 1024px) 100vw, 900px"
          className="object-cover"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent" />

        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-amber-300 bg-zinc-950/80 border border-amber-500/35 px-2.5 py-0.5 rounded-full mb-1.5">
              <span>
                Room {currentRoomIndex + 1} of {rooms.length}
              </span>
            </span>
            <h3 className="text-lg sm:text-xl font-serif font-bold text-amber-100 drop-shadow">
              {meta.title}
            </h3>
            <p className="text-xs text-zinc-300 max-w-md">{roomSubtitle}</p>
          </div>
        </div>
      </div>

      {/* Interactive Decision Bar or Resolution Card */}
      {resolution ? (
        <div
          className={cn(
            'rounded-2xl border p-4 space-y-3',
            resolution.tone === 'emerald' && 'border-emerald-500/40 bg-emerald-950/30',
            resolution.tone === 'amber' && 'border-amber-500/40 bg-amber-950/30',
            resolution.tone === 'rose' && 'border-rose-500/40 bg-rose-950/30',
            resolution.tone === 'zinc' && 'border-zinc-700 bg-zinc-900/80'
          )}
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className={cn(
                'w-4 h-4 mt-0.5 shrink-0',
                resolution.tone === 'rose' ? 'text-rose-400' : 'text-emerald-400'
              )}
            />
            <div>
              <h4 className="text-sm font-serif font-bold text-white">
                {resolution.outcomeTitle}
              </h4>
              <p className="text-xs text-zinc-300 mt-0.5">{resolution.outcomeText}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="default"
            onClick={handleProceed}
            className="w-full h-11 rounded-xl"
          >
            Continue to next chamber
          </Button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-2.5 w-full">
          {activeRoom.kind === 'trap' && (
            <>
              <Button
                type="button"
                variant="default"
                disabled={isRolling}
                onClick={handleDisarmTrap}
                className="w-full sm:flex-1 h-11 rounded-xl gap-2"
              >
                <Wrench className="w-4 h-4 shrink-0" />
                <span>
                  {isRolling
                    ? 'Disarming...'
                    : `Disarm trap (${disarmChance}%${habitPerks.hasCastle ? ' · Castle bonus' : ''})`}
                </span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={isRolling}
                onClick={handleStepAroundTrap}
                className="w-full sm:flex-1 h-11 rounded-xl gap-2"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 text-zinc-400" />
                <span>Step carefully around</span>
              </Button>
            </>
          )}

          {activeRoom.kind === 'fountain' && (
            <Button
              type="button"
              variant="default"
              onClick={handleDrinkFountain}
              className="w-full h-11 rounded-xl gap-2"
            >
              <Heart className="w-4 h-4 shrink-0" />
              <span>
                Drink from healing spring (+{healPct}% squad HP{habitPerks.hasWellness ? ' · Wellness bonus' : ''})
              </span>
            </Button>
          )}

          {activeRoom.kind === 'chest' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
              <Button
                type="button"
                variant="default"
                onClick={handleOpenChest}
                className="w-full h-11 rounded-xl gap-2 text-xs"
              >
                <Coins className="w-4 h-4 shrink-0" />
                <span>Open safely</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handlePryHiddenCompartment}
                className="w-full h-11 rounded-xl gap-2 text-xs"
              >
                <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
                <span>
                  {habitPerks.hasMight ? 'False bottom (2x)' : 'Pry latch (2x · risk)'}
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleBreakCursedSeal}
                className="w-full h-11 rounded-xl gap-2 text-xs border-rose-500/40 text-rose-200 hover:bg-rose-950/40"
              >
                <Skull className="w-4 h-4 shrink-0 text-rose-400" />
                <span>Break cursed seal (3x)</span>
              </Button>
            </div>
          )}

          {activeRoom.kind === 'empty' && (
            <>
              <Button
                type="button"
                variant="default"
                onClick={handleSearchEmpty}
                className="w-full sm:flex-1 h-11 rounded-xl gap-2"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span>Search the stones</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => onAdvanceNext(false)}
                className="w-full sm:flex-1 h-11 rounded-xl gap-2"
              >
                <Footprints className="w-4 h-4 shrink-0 text-zinc-400" />
                <span>Press onward</span>
              </Button>
            </>
          )}

          {activeRoom.kind === 'stairs' && (
            <div className="flex flex-col sm:flex-row gap-2.5 w-full">
              <Button
                type="button"
                variant="default"
                onClick={() => onAdvanceNext(true)}
                className="w-full sm:flex-1 h-11 rounded-xl"
              >
                Push to floor {floor + 1} ({(lootMultiplier + 0.25).toFixed(2)}x loot)
              </Button>
              {onExtractRun && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onExtractRun}
                  className="w-full sm:w-auto h-11 px-4 rounded-xl gap-2"
                >
                  <LogOut className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>Extract safely</span>
                </Button>
              )}
              {onDrinkPotion && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={healthPotionsCount <= 0}
                  onClick={onDrinkPotion}
                  className="w-full sm:w-auto h-11 px-4 flex items-center justify-between gap-2 rounded-xl"
                >
                  <span>Potion</span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-black/50 border border-zinc-700 text-zinc-300">
                    {healthPotionsCount}/{Math.max(maxPotionsCount, healthPotionsCount)}
                  </span>
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
