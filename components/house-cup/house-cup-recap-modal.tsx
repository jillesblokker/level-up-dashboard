"use client"

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trophy, Crown, Sparkles, Award, Coins, Flame, Star, Shield, Users } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { addToCharacterStat } from '@/lib/character-stats-service';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

interface HouseCupRecapModalProps {
  isOpen: boolean;
  onClose: () => void;
  type?: 'monthly' | 'annual';
}

export function HouseCupRecapModal({ isOpen, onClose, type = 'monthly' }: HouseCupRecapModalProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [recapData, setRecapData] = useState<any>(null);
  const [claimed, setClaimed] = useState(false);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const fetchRecap = async () => {
      setLoading(true);
      try {
        const res = await fetchWithAuth(`/api/house-cup/recap?type=${type}`);
        if (res.ok) {
          const data = await res.json();
          setRecapData(data);
        }
      } catch (err) {
        // ignore
      } finally {
        setLoading(false);
      }
    };

    fetchRecap();
  }, [isOpen, type]);

  const handleClaim = async () => {
    if (!recapData || claimed) return;
    setClaiming(true);

    try {
      const gold = recapData.rewards.gold || 500;
      const essence = recapData.rewards.essence || 15;

      await addToCharacterStat('gold', gold, 'house-cup-recap');
      await addToCharacterStat('build_tokens', essence, 'house-cup-recap');

      // Award Paragon title and glowing Paragon border unlock
      try {
        await fetchWithAuth('/api/titles/unlock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Paragon of virtue' })
        });
      } catch {}

      try {
        const currentBorders = JSON.parse(localStorage.getItem('thrivehaven_unlocked_borders') || '[]');
        if (!currentBorders.includes('border-paragon-gold')) {
          currentBorders.push('border-paragon-gold');
          localStorage.setItem('thrivehaven_unlocked_borders', JSON.stringify(currentBorders));
        }
      } catch {}

      setClaimed(true);
      toast({
        title: "Rewards claimed",
        description: `+${gold.toLocaleString()} gold and ${essence} essences. Title unlocked: Paragon of virtue.`,
      });

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      toast({
        title: "Claim error",
        description: "Failed to claim house cup rewards.",
        variant: "destructive",
      });
    } finally {
      setClaiming(false);
    }
  };

  if (!recapData && loading) {
    return (
      <Dialog open={isOpen} onOpenChange={(op) => { if (!op) onClose(); }}>
        <DialogContent className="max-w-md bg-zinc-950 border border-amber-900/40 text-amber-100 p-8 text-center">
          <DialogHeader className="sr-only">
            <DialogTitle>House cup recap</DialogTitle>
          </DialogHeader>
          <Sparkles className="w-8 h-8 text-amber-400 animate-spin mx-auto mb-3" />
          <p className="font-medieval text-lg">Gathering standings...</p>
        </DialogContent>
      </Dialog>
    );
  }

  const champion = recapData?.champion || { display_name: 'You', total_points: 0 };
  const viewerStanding = recapData?.viewerStanding || { total_points: 0 };
  const allyCount = recapData?.allyCount || 0;
  const isAnnual = type === 'annual';

  return (
    <Dialog open={isOpen} onOpenChange={(op) => { if (!op) onClose(); }}>
      <DialogContent className="max-w-md w-full bg-gradient-to-b from-amber-950 via-zinc-950 to-zinc-950 border border-amber-500/50 text-amber-100 p-6 rounded-2xl shadow-2xl overflow-y-auto max-h-[88dvh] font-serif">
        {/* Header */}
        <DialogHeader className="text-center space-y-1">
          <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/40 flex items-center justify-center mb-1 shadow-[0_0_20px_rgba(245,158,11,0.3)]">
            <Trophy className="w-6 h-6 text-amber-400 animate-bounce" />
          </div>
          <DialogTitle className="font-medieval text-2xl text-amber-300 tracking-wide">
            House cup recap
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400 italic">
            Virtue energy standings across the realm.
          </DialogDescription>
        </DialogHeader>

        {/* Champion Showcase Banner */}
        <div className="my-4 p-4 rounded-2xl bg-gradient-to-r from-amber-900/40 via-zinc-900 to-amber-900/40 border border-amber-500/30 text-center relative overflow-hidden">
          <div className="absolute -top-3 -right-3 w-16 h-16 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-400 mb-1">
            <Crown className="w-4 h-4 text-amber-300" />
            House champion
          </div>
          <h3 className="font-medieval text-xl text-amber-200">{champion.display_name}</h3>
          <p className="text-xs text-amber-400/80 font-mono mt-0.5">
            {champion.total_points.toLocaleString()} total virtue energy
          </p>
        </div>

        {/* User Stats & Ally Scaling Info */}
        <div className="grid grid-cols-2 gap-2 mb-4 text-center">
          <div className="p-3 bg-zinc-950/80 rounded-2xl border border-amber-900/30">
            <div className="text-[10px] text-zinc-400 font-semibold">Your score</div>
            <div className="font-medieval text-lg text-amber-300 mt-0.5">
              {viewerStanding.total_points.toLocaleString()} pts
            </div>
          </div>
          <div className="p-3 bg-zinc-950/80 rounded-2xl border border-amber-900/30">
            <div className="text-[10px] text-zinc-400 font-semibold flex items-center justify-center gap-1">
              <Users className="w-3 h-3 text-amber-400" /> Participating friends
            </div>
            <div className="font-medieval text-lg text-amber-300 mt-0.5">
              {allyCount} {allyCount === 1 ? 'friend' : 'friends'}
            </div>
          </div>
        </div>

        {/* Season Calendar Tracker (Real current-year months) */}
        {(() => {
          const now = new Date();
          const currentMonthIdx = now.getMonth();
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          return (
            <div className="p-3.5 bg-zinc-950/90 rounded-xl border border-amber-500/30 space-y-2 mb-4 font-sans">
              <div className="flex items-center justify-between text-xs font-serif font-bold text-amber-200">
                <span>Season ledger ({now.getFullYear()})</span>
                <span className="text-[11px] text-amber-300 font-mono">
                  Month {currentMonthIdx + 1} / 12
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[11px] font-mono text-center">
                {months.map((m, i) => {
                  const isCurrent = i === currentMonthIdx;
                  const isPast = i < currentMonthIdx;
                  return (
                    <div
                      key={m}
                      className={`py-1 px-1 rounded border ${
                        isCurrent
                          ? 'bg-amber-950/70 border-amber-400/70 text-amber-200 font-bold'
                          : isPast
                            ? 'bg-stone-900 border-stone-700 text-stone-300'
                            : 'bg-zinc-950 border-zinc-800/70 text-zinc-600'
                      }`}
                    >
                      {m}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Scaling Rewards Box */}
        <div className="p-3.5 bg-zinc-950/90 rounded-xl border border-amber-500/30 space-y-2 mb-4 font-sans">
          <div className="text-xs font-serif font-bold text-amber-200 text-center">
            Scaled sovereign rewards
          </div>
          <div className="flex justify-around items-center pt-1 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-amber-200">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-amber-300">+{(recapData?.rewards?.gold || 500).toLocaleString()} gold</span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-200">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-amber-200">+{recapData?.rewards?.essence || 15} essences</span>
            </div>
          </div>
          <div className="text-xs text-center text-zinc-400">
            Rewards scaled +{(allyCount * 25)}% from {allyCount} active {allyCount === 1 ? 'ally' : 'allies'}. Title: <span className="text-amber-300 font-semibold">Paragon of virtue</span>.
          </div>
        </div>

        {/* Action Claim Button */}
        <Button
          type="button"
          variant={claimed ? "secondary" : "default"}
          onClick={handleClaim}
          disabled={claimed || claiming}
          className="w-full h-11 rounded-xl"
        >
          {claiming ? "Claiming..." : claimed ? "Rewards claimed" : "Claim rewards"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
