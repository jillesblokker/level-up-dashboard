"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { addToCharacterStat, getCharacterStats } from '@/lib/character-stats-service';
import { getLocalDateKey } from '@/lib/castle-service';
import { playSFX, SOUNDS } from '@/lib/sound-manager';
import { Trophy, Swords, Shield, BookOpen, Heart, Hammer, type LucideIcon } from 'lucide-react';

export interface JoustCategory {
  id: 'might' | 'knowledge' | 'wellness' | 'craft' | 'honor';
  name: string;
  icon: LucideIcon;
  playerStat: number;
  rivalStat: number;
}

interface RivalProfile {
  name: string;
  title: string;
  biases: Record<JoustCategory['id'], number>;
}

const RIVALS: RivalProfile[] = [
  { name: 'Sir Cedric', title: 'Iron Vanguard', biases: { might: 4, knowledge: -3, wellness: -1, craft: 2, honor: 2 } },
  { name: 'Lady Rowan', title: 'Archive Duelist', biases: { might: -3, knowledge: 5, wellness: 2, craft: -1, honor: 1 } },
  { name: 'Baron Vance', title: 'Gilded Smith', biases: { might: 1, knowledge: -2, wellness: -3, craft: 5, honor: 2 } },
  { name: 'Dame Isolde', title: 'Sunward Knight', biases: { might: 2, knowledge: 1, wellness: 4, craft: -3, honor: 0 } },
  { name: 'Master Gareth', title: 'Crown Steward', biases: { might: -2, knowledge: 3, wellness: -1, craft: 2, honor: 4 } },
  { name: 'Warden Orin', title: 'Frostpeak Ranger', biases: { might: 3, knowledge: -1, wellness: 3, craft: -2, honor: -1 } },
  { name: 'Envoy Lyra', title: 'Herald of Dawn', biases: { might: -3, knowledge: 4, wellness: 3, craft: 0, honor: 1 } },
  { name: 'Champion Torin', title: 'Anvil Breaker', biases: { might: 5, knowledge: -4, wellness: 0, craft: 4, honor: -1 } },
];

const DAILY_JOUST_KEY = 'minigame_ally_joust_date';
const JOUST_RIVAL_KEY = 'minigame_ally_joust_rival_v2';

interface JoustingTournamentModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

function getDailyRival(todayKey: string): RivalProfile {
  try {
    const raw = localStorage.getItem(JOUST_RIVAL_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed?.date === todayKey && typeof parsed.index === 'number' && RIVALS[parsed.index]) {
      return RIVALS[parsed.index]!;
    }
    const prevIdx = typeof parsed?.index === 'number' ? parsed.index : -1;
    const nextIdx = (prevIdx + 1 + Math.floor(Math.random() * (RIVALS.length - 1))) % RIVALS.length;
    localStorage.setItem(JOUST_RIVAL_KEY, JSON.stringify({ date: todayKey, index: nextIdx }));
    return RIVALS[nextIdx]!;
  } catch {
    return RIVALS[0]!;
  }
}

export function JoustingTournamentModal({ isOpen: controlledIsOpen, onClose }: JoustingTournamentModalProps = {}) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const handleOpenChange = (open: boolean) => {
    if (!open && onClose) onClose();
    if (!isControlled) setInternalIsOpen(open);
  };

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [battleState, setBattleState] = useState<'selecting' | 'jousting' | 'result' | 'locked'>('selecting');
  const [joustResults, setJoustResults] = useState<{ wins: number; ties: number; losses: number; netGold: number } | null>(null);
  const [rival, setRival] = useState<RivalProfile>(RIVALS[0]!);
  const [playerVirtues, setPlayerVirtues] = useState<Record<JoustCategory['id'], number>>({
    might: 10,
    knowledge: 10,
    wellness: 10,
    craft: 10,
    honor: 10,
  });

  useEffect(() => {
    if (!isOpen) return;
    const today = getLocalDateKey();
    const lastPlayed = localStorage.getItem(DAILY_JOUST_KEY);
    setRival(getDailyRival(today));
    setSelectedCategories([]);
    setJoustResults(null);

    // Compute real player virtue scores from character stats (with baseline floor so new players can compete)
    const stats = getCharacterStats() as Record<string, any>;
    const lvl = Math.max(1, Number(stats['level']) || 1);
    const base = 8 + Math.min(20, Math.floor(lvl / 2));
    setPlayerVirtues({
      might: base + Math.min(18, Number(stats['strength'] || stats['might'] || 0)),
      knowledge: base + Math.min(18, Number(stats['intelligence'] || stats['knowledge'] || 0)),
      wellness: base + Math.min(18, Number(stats['vitality'] || stats['wellness'] || 0)),
      craft: base + Math.min(18, Number(stats['dexterity'] || stats['craft'] || 0)),
      honor: base + Math.min(18, Number(stats['defense'] || stats['honor'] || 0)),
    });

    setBattleState(lastPlayed === today ? 'locked' : 'selecting');
  }, [isOpen]);

  const categories: JoustCategory[] = useMemo(() => {
    const avgPlayer = Math.round(
      (playerVirtues.might + playerVirtues.knowledge + playerVirtues.wellness + playerVirtues.craft + playerVirtues.honor) / 5
    );
    const defs: Array<{ id: JoustCategory['id']; name: string; icon: LucideIcon }> = [
      { id: 'might', name: 'Might', icon: Swords },
      { id: 'knowledge', name: 'Knowledge', icon: BookOpen },
      { id: 'wellness', name: 'Wellness', icon: Heart },
      { id: 'craft', name: 'Craft', icon: Hammer },
      { id: 'honor', name: 'Honor', icon: Shield },
    ];
    return defs.map((d) => ({
      ...d,
      playerStat: playerVirtues[d.id],
      rivalStat: Math.max(5, avgPlayer + rival.biases[d.id]),
    }));
  }, [playerVirtues, rival]);

  const toggleCategory = (id: string) => {
    if (selectedCategories.includes(id)) {
      setSelectedCategories(selectedCategories.filter(c => c !== id));
    } else if (selectedCategories.length < 3) {
      setSelectedCategories([...selectedCategories, id]);
    }
  };

  const handleStartJoust = () => {
    if (selectedCategories.length !== 3 || battleState !== 'selecting') return;
    setBattleState('jousting');
    playSFX(SOUNDS.BUTTON_CLICK);

    setTimeout(() => {
      let wins = 0;
      let ties = 0;
      let losses = 0;

      selectedCategories.forEach(catId => {
        const cat = categories.find(c => c.id === catId);
        if (!cat) return;
        if (cat.playerStat > cat.rivalStat) wins++;
        else if (cat.playerStat === cat.rivalStat) ties++;
        else losses++;
      });

      const today = getLocalDateKey();
      localStorage.setItem(DAILY_JOUST_KEY, today);

      let netGold = 0;
      let toastMsg = '';

      if (wins > losses) {
        netGold = 450;
        addToCharacterStat('gold', netGold, 'ally-joust-win');
        addToCharacterStat('experience', 100, 'ally-joust-win');
        toastMsg = `+${netGold} gold & +100 XP`;
      } else if (wins === losses) {
        netGold = 200;
        addToCharacterStat('gold', netGold, 'ally-joust-tie');
        toastMsg = `+${netGold} gold tie reward`;
      } else {
        netGold = 75;
        addToCharacterStat('gold', netGold, 'ally-joust-attempt');
        toastMsg = `+${netGold} gold participation reward`;
      }

      setJoustResults({ wins, ties, losses, netGold });
      setBattleState('result');
      playSFX(SOUNDS.BATTLE_WIN);

      toast({
        title: "Joust complete",
        description: toastMsg,
      });
    }, 1800);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {!isControlled && (
        <DialogTrigger asChild>
          <Button variant="default" size="sm">
            <Swords className="w-4 h-4" />
            <span>Ally joust</span>
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="w-[94vw] sm:max-w-lg bg-zinc-950 border border-amber-500/35 text-zinc-100 p-5 sm:p-6 rounded-2xl shadow-2xl space-y-4 max-h-[88dvh] overflow-y-auto overflow-x-hidden">
        <DialogHeader className="pr-8">
          <DialogTitle className="flex items-center gap-2 font-serif text-amber-200 text-xl">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <span>Tournament joust</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Today&apos;s challenger: <span className="text-amber-300 font-medium">{rival.name}</span> · {rival.title}
          </DialogDescription>
        </DialogHeader>

        {battleState === 'locked' && (
          <div className="space-y-4">
            <div className="rounded-xl bg-zinc-900/75 border border-amber-900/35 p-5 text-center space-y-2">
              <Trophy className="w-8 h-8 text-amber-400 mx-auto" />
              <p className="font-serif text-base text-amber-200">Tilt yard closed for today</p>
              <p className="text-xs text-zinc-400">A new challenger rides into Valoreth at midnight.</p>
            </div>
            <Button variant="secondary" onClick={() => handleOpenChange(false)} className="w-full min-h-[44px]">
              Done
            </Button>
          </div>
        )}

        {battleState === 'selecting' && (
          <div className="space-y-3.5">
            <div className="flex justify-between items-center text-xs text-zinc-400">
              <span>Choose 3 virtues</span>
              <span className="font-mono text-amber-300 font-semibold">{selectedCategories.length}/3</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {categories.map(c => {
                const Icon = c.icon;
                const isSelected = selectedCategories.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCategory(c.id)}
                    className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-colors min-h-[44px] cursor-pointer ${
                      isSelected
                        ? 'border-amber-400/80 bg-amber-950/35 text-amber-100'
                        : 'border-amber-900/25 bg-zinc-900/60 text-zinc-300 hover:border-amber-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="font-semibold">{c.name}</span>
                    </div>
                    <div className="flex items-center gap-2.5 font-mono text-xs">
                      <span className="text-amber-300 font-semibold">You {c.playerStat}</span>
                      <span className="text-zinc-600">vs</span>
                      <span className="text-zinc-400">Rival {c.rivalStat}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <Button
              type="button"
              variant="default"
              onClick={handleStartJoust}
              disabled={selectedCategories.length !== 3}
              className="w-full min-h-[44px]"
            >
              Joust
            </Button>
          </div>
        )}

        {battleState === 'jousting' && (
          <div className="flex flex-col items-center justify-center py-4 space-y-4">
            <div className="relative w-full h-40 rounded-xl bg-gradient-to-r from-amber-950/50 via-zinc-950 to-zinc-900 border border-amber-500/35 overflow-hidden flex items-center justify-between px-4 sm:px-8">
              <div className="relative z-10 flex flex-col items-center">
                <div className="relative w-16 h-20 rounded-xl border border-amber-400/70 overflow-hidden bg-zinc-900">
                  <Image src="/images/character/knight.webp" alt="Your knight" fill className="object-cover" unoptimized />
                </div>
                <span className="mt-1 text-[11px] font-mono text-amber-300">You</span>
              </div>

              <div className="relative z-20 w-11 h-11 rounded-full bg-amber-950/90 border border-amber-400 flex items-center justify-center animate-pulse">
                <Swords className="w-5 h-5 text-amber-300" />
              </div>

              <div className="relative z-10 flex flex-col items-center">
                <div className="relative w-16 h-20 rounded-xl border border-zinc-600 overflow-hidden bg-zinc-900">
                  <Image src="/images/character/duke.webp" alt={rival.name} fill className="object-cover -scale-x-100" unoptimized />
                </div>
                <span className="mt-1 text-[11px] font-mono text-zinc-300">{rival.name}</span>
              </div>
            </div>
            <p className="font-serif text-amber-200 text-sm animate-pulse">Comparing virtues...</p>
          </div>
        )}

        {battleState === 'result' && joustResults && (
          <div className="space-y-4 text-center py-1">
            <Trophy className="w-9 h-9 text-amber-400 mx-auto" />
            <h3 className="font-serif text-amber-200 text-xl font-bold">
              {joustResults.wins > joustResults.losses ? 'Joust victory' : joustResults.wins === joustResults.losses ? 'Honorable tie' : 'Rival prevailed'}
            </h3>

            <div className="bg-zinc-900/75 p-4 rounded-xl border border-amber-900/30 space-y-2 text-xs">
              <div className="flex justify-around font-mono font-semibold">
                <span className="text-emerald-400">Wins {joustResults.wins}</span>
                <span className="text-amber-400">Ties {joustResults.ties}</span>
                <span className="text-red-400">Losses {joustResults.losses}</span>
              </div>
              <div className="pt-2 border-t border-amber-900/25 text-amber-300 font-mono font-bold text-sm">
                +{joustResults.netGold} gold
              </div>
            </div>

            <Button
              type="button"
              variant="default"
              onClick={() => handleOpenChange(false)}
              className="w-full min-h-[44px]"
            >
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
