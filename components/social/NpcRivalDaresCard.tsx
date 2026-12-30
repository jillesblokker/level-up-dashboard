'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Swords } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { addToCharacterStat } from '@/lib/character-stats-service';
import { getLocalDateKey } from '@/lib/castle-service';
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager';

interface NpcRivalDare {
  id: string;
  npcName: string;
  npcTitle: string;
  avatar: string;
  dareText: string;
  rewardGold: number;
  rewardXp: number;
  virtueType: 'wellness' | 'might' | 'honor';
}

const NPC_RIVAL_DARES: NpcRivalDare[] = [
  {
    id: 'dare-turtoisy',
    npcName: 'Turtoisy',
    npcTitle: 'Ancient sage',
    avatar: '/images/creatures/Turtoisy.webp',
    dareText: 'Complete 3 habits at a calm, unhurried pace today.',
    rewardGold: 100,
    rewardXp: 60,
    virtueType: 'wellness',
  },
  {
    id: 'dare-sparky',
    npcName: 'Sparky',
    npcTitle: 'Ether dynamo',
    avatar: '/images/creatures/Sparky.webp',
    dareText: 'Clear 5 daily habits before dusk without breaking stride.',
    rewardGold: 150,
    rewardXp: 90,
    virtueType: 'might',
  },
  {
    id: 'dare-valandriel',
    npcName: 'Queen Valandriel',
    npcTitle: 'Sunspire sovereign',
    avatar: '/images/creatures/valandriel.webp',
    dareText: 'Hold the line: finish 10 habits today for the crown.',
    rewardGold: 260,
    rewardXp: 150,
    virtueType: 'honor',
  },
];

export function NpcRivalDaresCard() {
  const { toast } = useToast();
  const todayKey = getLocalDateKey();
  const [acceptedIds, setAcceptedIds] = useState<string[]>([]);
  const [claimedIds, setClaimedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`npc_rival_dares_${todayKey}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        setAcceptedIds(Array.isArray(parsed.accepted) ? parsed.accepted : []);
        setClaimedIds(Array.isArray(parsed.claimed) ? parsed.claimed : []);
      }
    } catch {}
  }, [todayKey]);

  const persist = (accepted: string[], claimed: string[]) => {
    try {
      localStorage.setItem(
        `npc_rival_dares_${todayKey}`,
        JSON.stringify({ accepted, claimed })
      );
    } catch {}
  };

  const handleAccept = (dare: NpcRivalDare) => {
    if (acceptedIds.includes(dare.id)) return;
    const next = [...acceptedIds, dare.id];
    setAcceptedIds(next);
    persist(next, claimedIds);
    toast({
      title: `Dare accepted · ${dare.npcName}`,
      description: dare.dareText,
    });
  };

  const handleClaim = async (dare: NpcRivalDare) => {
    if (claimedIds.includes(dare.id)) return;
    const nextClaimed = [...claimedIds, dare.id];
    setClaimedIds(nextClaimed);
    persist(acceptedIds, nextClaimed);

    await addToCharacterStat('gold', dare.rewardGold, `npc-${dare.id}`);
    await addToCharacterStat('experience', dare.rewardXp, `npc-${dare.id}`);
    try {
      const virtues =
        ((await getUserPreference('house_cup_virtues')) as Record<string, number> | null) || {};
      virtues[dare.virtueType] = (virtues[dare.virtueType] || 0) + 10;
      await setUserPreference('house_cup_virtues', virtues);
    } catch {}
    window.dispatchEvent(new Event('character-stats-update'));

    toast({
      title: `Dare conquered · ${dare.npcName}`,
      description: `Earned +${dare.rewardGold} gold, +${dare.rewardXp} XP & +10 House Cup virtue.`,
    });
  };

  return (
    <Card className="surface-card border-amber-500/30 p-5 rounded-2xl space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Swords className="w-4 h-4 text-amber-400 shrink-0" />
          <h4 className="font-serif font-bold text-base text-amber-200">
            Realm rival dares
          </h4>
        </div>
        <span className="text-xs font-mono text-zinc-400">
          {claimedIds.length} / {NPC_RIVAL_DARES.length} today
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {NPC_RIVAL_DARES.map((dare) => {
          const accepted = acceptedIds.includes(dare.id);
          const claimed = claimedIds.includes(dare.id);
          return (
            <div
              key={dare.id}
              className={`p-4 rounded-xl border flex flex-col justify-between gap-3 h-full ${
                claimed
                  ? 'bg-emerald-950/25 border-emerald-500/40'
                  : accepted
                    ? 'bg-amber-950/30 border-amber-400/60'
                    : 'bg-zinc-950/80 border-zinc-800'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border border-amber-500/40 bg-zinc-900 shrink-0">
                    <Image
                      src={dare.avatar}
                      alt={dare.npcName}
                      fill
                      sizes="40px"
                      className="object-contain p-0.5"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-serif font-bold text-sm text-stone-100 truncate">
                      {dare.npcName}
                    </div>
                    <div className="text-xs text-zinc-400 truncate">{dare.npcTitle}</div>
                  </div>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{dare.dareText}</p>
                <div className="text-xs font-mono text-amber-300">
                  +{dare.rewardGold}g · +{dare.rewardXp} XP
                </div>
              </div>

              {claimed ? (
                <Button size="sm" variant="secondary" disabled className="w-full min-h-[40px] text-xs mt-auto">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Done</span>
                </Button>
              ) : accepted ? (
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => handleClaim(dare)}
                  className="w-full min-h-[40px] text-xs mt-auto"
                >
                  Claim
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAccept(dare)}
                  className="w-full min-h-[40px] text-xs mt-auto"
                >
                  Accept
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
