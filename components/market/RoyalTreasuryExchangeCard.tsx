'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { getCharacterStats, addToCharacterStat } from '@/lib/character-stats-service';
import { spendGold, gainGold } from '@/lib/gold-manager';
import { generatePack } from '@/lib/pack-generator';
import { saveOwnedPack } from '@/lib/owned-packs-service';
import { triggerFestivalBurst } from '@/lib/festival-celebration';
import { Flame, Gem, Shield, Sparkles, Coins, FlaskConical } from 'lucide-react';

export function RoyalTreasuryExchangeCard() {
  const [stats, setStats] = useState(() => getCharacterStats());
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setStats(getCharacterStats());
    window.addEventListener('character-stats-update', sync);
    window.addEventListener('gold-updated', sync);
    return () => {
      window.removeEventListener('character-stats-update', sync);
      window.removeEventListener('gold-updated', sync);
    };
  }, []);

  const totalEssences =
    (stats.ember_essence || 0) +
    (stats.frost_essence || 0) +
    (stats.tide_essence || 0) +
    (stats.verdant_essence || 0);

  const deductSurplusEssences = (amount: number): boolean => {
    const current = getCharacterStats();
    const keys: Array<'ember_essence' | 'frost_essence' | 'tide_essence' | 'verdant_essence'> = [
      'ember_essence',
      'frost_essence',
      'tide_essence',
      'verdant_essence',
    ];
    const available = keys.reduce((sum, k) => sum + (current[k] || 0), 0);
    if (available < amount) return false;

    let remaining = amount;
    // Deduct proportionally from the largest essence pools first
    const sorted = [...keys].sort((a, b) => (current[b] || 0) - (current[a] || 0));
    for (const k of sorted) {
      if (remaining <= 0) break;
      const take = Math.min(current[k] || 0, remaining);
      if (take > 0) {
        addToCharacterStat(k, -take, 'essence-transmutation');
        remaining -= take;
      }
    }
    return true;
  };

  const handleTransmuteStreakFreeze = async () => {
    if (busyId) return;
    setBusyId('essence-freeze');
    try {
      if (!deductSurplusEssences(500)) {
        toast({ title: 'Not enough essences', description: 'Need 500 total essences to transmute.', variant: 'destructive' });
        return;
      }
      addToCharacterStat('streak_freeze_scrolls' as any, 1, 'essence-transmutation');
      window.dispatchEvent(new Event('character-stats-update'));
      triggerFestivalBurst('small');
      toast({ title: 'Essences transmuted', description: 'Crafted +1 streak freeze shield from 500 essences.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleTransmuteGoldCache = async () => {
    if (busyId) return;
    setBusyId('essence-gold');
    try {
      if (!deductSurplusEssences(1000)) {
        toast({ title: 'Not enough essences', description: 'Need 1,000 total essences to transmute.', variant: 'destructive' });
        return;
      }
      await gainGold(2500, 'essence-transmutation');
      addToCharacterStat('experience', 150, 'essence-transmutation');
      window.dispatchEvent(new Event('character-stats-update'));
      triggerFestivalBurst('small');
      toast({ title: 'Royal alchemy cache', description: 'Transmuted 1,000 essences into +2,500 gold and +150 exp.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleGemStreakFreeze = async () => {
    if (busyId) return;
    if ((stats.gems || 0) < 15) {
      toast({ title: 'Not enough gems', description: 'Requires 15 gems.', variant: 'destructive' });
      return;
    }
    setBusyId('gem-freeze');
    try {
      addToCharacterStat('gems', -15, 'gem-exchange-freeze');
      addToCharacterStat('streak_freeze_scrolls' as any, 1, 'gem-exchange-freeze');
      window.dispatchEvent(new Event('character-stats-update'));
      triggerFestivalBurst('small');
      toast({ title: 'Streak freeze shield acquired', description: 'Spent 15 gems for +1 streak freeze shield.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleGemMysticPack = async () => {
    if (busyId) return;
    if ((stats.gems || 0) < 25) {
      toast({ title: 'Not enough gems', description: 'Requires 25 gems.', variant: 'destructive' });
      return;
    }
    setBusyId('gem-pack');
    try {
      addToCharacterStat('gems', -25, 'gem-exchange-pack');
      const pack = generatePack('mystic');
      saveOwnedPack({
        id: `gem-pack-${Date.now()}`,
        packType: 'mystic',
        cards: pack.cards,
        acquiredAt: new Date().toISOString(),
      } as any);
      window.dispatchEvent(new Event('character-stats-update'));
      triggerFestivalBurst('small');
      toast({ title: 'Mystic card pack added', description: 'Check your Owned Packs above to open it!' });
    } finally {
      setBusyId(null);
    }
  };

  const handleGemFocusTonic = async () => {
    if (busyId) return;
    if ((stats.gems || 0) < 20) {
      toast({ title: 'Not enough gems', description: 'Requires 20 gems.', variant: 'destructive' });
      return;
    }
    setBusyId('gem-focus');
    try {
      addToCharacterStat('gems', -20, 'gem-exchange-focus');
      addToCharacterStat('focus_points', 15, 'gem-exchange-focus');
      window.dispatchEvent(new Event('character-stats-update'));
      triggerFestivalBurst('small');
      toast({ title: 'Focus tonic brewed', description: 'Spent 20 gems for +15 focus points.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleGoldEssenceCrate = async () => {
    if (busyId) return;
    if ((stats.gold || 0) < 5000) {
      toast({ title: 'Not enough gold', description: 'Requires 5,000 gold.', variant: 'destructive' });
      return;
    }
    setBusyId('gold-essences');
    try {
      const ok = await spendGold(5000, 'midgame-essence-crate', { silent: true });
      if (!ok) return;
      addToCharacterStat('ember_essence', 120, 'midgame-essence-crate');
      addToCharacterStat('frost_essence', 120, 'midgame-essence-crate');
      addToCharacterStat('tide_essence', 120, 'midgame-essence-crate');
      addToCharacterStat('verdant_essence', 120, 'midgame-essence-crate');
      window.dispatchEvent(new Event('character-stats-update'));
      triggerFestivalBurst('small');
      toast({ title: 'Essence crystal crate', description: 'Received +120 Ember, Frost, Tide, and Verdant essences.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleGoldFocusVault = async () => {
    if (busyId) return;
    if ((stats.gold || 0) < 15000) {
      toast({ title: 'Not enough gold', description: 'Requires 15,000 gold.', variant: 'destructive' });
      return;
    }
    setBusyId('gold-focus');
    try {
      const ok = await spendGold(15000, 'midgame-focus-vault', { silent: true });
      if (!ok) return;
      addToCharacterStat('focus_points', 20, 'midgame-focus-vault');
      addToCharacterStat('gems', 15, 'midgame-focus-vault');
      window.dispatchEvent(new Event('character-stats-update'));
      triggerFestivalBurst('small');
      toast({ title: 'Sovereign treasury bundle', description: 'Received +20 focus points and +15 gems.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-b from-zinc-950 via-[#120e0b] to-zinc-950 p-5 shadow-2xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-900/30 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
            <FlaskConical className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h3 className="text-base font-serif font-bold text-amber-200">
              Royal alchemy &amp; gem exchange
            </h3>
            <p className="text-xs text-zinc-400">
              Transmute surplus essences, spend gems, or invest mid-game gold.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono flex-wrap">
          <span className="px-2.5 py-1 rounded-lg bg-purple-950/60 border border-purple-500/30 text-purple-300">
            {totalEssences.toLocaleString()} essences
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-fuchsia-950/60 border border-fuchsia-500/30 text-fuchsia-300">
            {(stats.gems || 0).toLocaleString()} gems
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Column 1: Essence Transmutation */}
        <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-purple-900/40 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-purple-300">
            <Flame className="w-3.5 h-3.5" />
            <span>Essence transmutation</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={Boolean(busyId) || totalEssences < 500}
            onClick={handleTransmuteStreakFreeze}
            className="w-full justify-between text-xs h-10 border-purple-500/30 bg-zinc-950/80 hover:bg-purple-950/40 text-zinc-100"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              Streak freeze
            </span>
            <span className="font-mono text-[11px] text-purple-300 shrink-0">500 ess</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={Boolean(busyId) || totalEssences < 1000}
            onClick={handleTransmuteGoldCache}
            className="w-full justify-between text-xs h-10 border-purple-500/30 bg-zinc-950/80 hover:bg-purple-950/40 text-zinc-100"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              +2,500g &amp; 150 exp
            </span>
            <span className="font-mono text-[11px] text-purple-300 shrink-0">1,000 ess</span>
          </Button>
        </div>

        {/* Column 2: Gem Exchange */}
        <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-fuchsia-900/40 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-fuchsia-300">
            <Gem className="w-3.5 h-3.5" />
            <span>Gem exchange</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={Boolean(busyId) || (stats.gems || 0) < 15}
            onClick={handleGemStreakFreeze}
            className="w-full justify-between text-xs min-h-[40px] h-auto py-2 whitespace-normal text-left border-fuchsia-500/30 bg-zinc-950/80 hover:bg-fuchsia-950/40 text-zinc-100"
          >
            <span className="leading-snug">Streak freeze shield</span>
            <span className="font-mono text-[11px] text-fuchsia-300 shrink-0">15 gems</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={Boolean(busyId) || (stats.gems || 0) < 20}
            onClick={handleGemFocusTonic}
            className="w-full justify-between text-xs min-h-[40px] h-auto py-2 whitespace-normal text-left border-fuchsia-500/30 bg-zinc-950/80 hover:bg-fuchsia-950/40 text-zinc-100"
          >
            <span className="leading-snug">+15 focus points</span>
            <span className="font-mono text-[11px] text-fuchsia-300 shrink-0">20 gems</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={Boolean(busyId) || (stats.gems || 0) < 25}
            onClick={handleGemMysticPack}
            className="w-full justify-between text-xs min-h-[40px] h-auto py-2 whitespace-normal text-left border-fuchsia-500/30 bg-zinc-950/80 hover:bg-fuchsia-950/40 text-zinc-100"
          >
            <span className="inline-flex items-center gap-1 leading-snug">
              <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
              Mystic card pack
            </span>
            <span className="font-mono text-[11px] text-fuchsia-300 shrink-0">25 gems</span>
          </Button>
        </div>

        {/* Column 3: Mid-game Gold Sinks */}
        <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-amber-900/40 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-amber-300">
            <Coins className="w-3.5 h-3.5" />
            <span>Royal treasury crates</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={Boolean(busyId) || (stats.gold || 0) < 5000}
            onClick={handleGoldEssenceCrate}
            className="w-full justify-between text-xs min-h-[40px] h-auto py-2 whitespace-normal text-left border-amber-500/30 bg-zinc-950/80 hover:bg-amber-950/40 text-zinc-100"
          >
            <span className="leading-snug">+480 mixed essences</span>
            <span className="font-mono text-[11px] text-amber-300 shrink-0">5,000g</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={Boolean(busyId) || (stats.gold || 0) < 15000}
            onClick={handleGoldFocusVault}
            className="w-full justify-between text-xs min-h-[40px] h-auto py-2 whitespace-normal text-left border-amber-500/30 bg-zinc-950/80 hover:bg-amber-950/40 text-zinc-100"
          >
            <span className="leading-snug">+20 FP &amp; +15 gems</span>
            <span className="font-mono text-[11px] text-amber-300 shrink-0">15,000g</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
