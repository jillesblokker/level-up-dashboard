"use client"

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Clock, Castle, Compass, Flame, Sparkles, CheckCircle2, ChevronRight, Zap } from "lucide-react";
import Link from 'next/link';
import Image from 'next/image';

interface ActiveTimerItem {
  id: string;
  name: string;
  category: 'kingdom' | 'expedition' | 'buff' | 'pet' | 'activity' | 'tax-producer';
  icon: string;
  endTime: number;
  location: string;
  linkHref: string;
}

export function ActiveTimersLedger() {
  const [activeTimers, setActiveTimers] = useState<ActiveTimerItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTimers = async () => {
      try {
        const items: ActiveTimerItem[] = [];

        // 1. Fetch kingdom property timers
        const kingdomRes = await fetch('/api/property-timers');
        if (kingdomRes.ok) {
          const data = await kingdomRes.json();
          const timersMap = data.timers || {};
          Object.values(timersMap).forEach((t: any) => {
            const rawName = (t.tileId || 'Property').toLowerCase();
            const isMinigame = ['dungeon', 'labyrinth', 'fortune', 'zen'].some(k => rawName.includes(k));

            if (t.endTime && t.endTime > Date.now()) {
              items.push({
                id: `kingdom-${t.x}-${t.y}`,
                name: (t.tileId || 'Property').replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
                category: isMinigame ? 'activity' : 'tax-producer',
                icon: isMinigame ? (rawName.includes('dungeon') ? '⚔️' : rawName.includes('labyrinth') ? '🧩' : rawName.includes('fortune') ? '🔮' : '🧘') : '🪙',
                endTime: t.endTime,
                location: isMinigame ? 'Daily Attempts Ready' : `Tax Producer (${t.x},${t.y})`,
                linkHref: '/kingdom'
              });
            }
          });
        }

        // 2. Fetch active expeditions from local storage / preferences
        const expPref = localStorage.getItem('active_expeditions');
        if (expPref) {
          try {
            const exp = JSON.parse(expPref);
            if (exp.active && exp.endTime && exp.endTime > Date.now()) {
              items.push({
                id: 'expedition-active',
                name: `${exp.name || 'Airship Voyage'} (${exp.category || 'Might'})`,
                category: 'expedition',
                icon: '⚓',
                endTime: exp.endTime,
                location: 'Airship Harbor',
                linkHref: '/kingdom'
              });
            }
          } catch (e) { }
        }

        // Sort by ending soonest
        items.sort((a, b) => a.endTime - b.endTime);
        setActiveTimers(items);
      } catch (e) {
        // Fallback gracefully
      } finally {
        setLoading(false);
      }
    };

    loadTimers();
    const interval = setInterval(loadTimers, 10000);
    return () => clearInterval(interval);
  }, []);

  const formatRemaining = (endTime: number) => {
    const diffMs = endTime - Date.now();
    if (diffMs <= 0) return 'Ready to Collect!';
    const mins = Math.floor(diffMs / (60 * 1000));
    const secs = Math.floor((diffMs % (60 * 1000)) / 1000);
    if (mins >= 60) {
      const hrs = Math.floor(mins / 60);
      return `${hrs}h ${mins % 60}m remaining`;
    }
    return `${mins}m ${secs}s remaining`;
  };

  return (
    <Card className="bg-zinc-950/95 border border-amber-900/40 rounded-2xl shadow-xl overflow-hidden relative">
      <CardHeader className="p-4 sm:p-5 pb-3 flex flex-row items-center justify-between gap-3 border-b border-white/5">
        <div className="min-w-0">
          <CardTitle className="text-base font-serif font-bold text-amber-300 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">Active timers</span>
          </CardTitle>
          <CardDescription className="text-zinc-400 text-xs font-sans mt-0.5">
            Property timers and airship voyages
          </CardDescription>
        </div>
        <Link href="/kingdom" className="shrink-0">
          <Button size="sm" variant="outline" className="text-xs border-amber-500/40 text-amber-200 bg-amber-950/40 hover:bg-amber-900/60 rounded-xl gap-1">
            <span>Manage kingdom</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-4">
        {loading ? (
          <div className="py-6 text-center text-xs text-amber-500/60 font-serif animate-pulse">Reading kingdom sundials...</div>
        ) : activeTimers.length === 0 ? (
          <div className="py-5 px-4 text-center bg-zinc-900/60 rounded-xl border border-white/5 space-y-2.5">
            <div className="flex items-center justify-center">
              <div className="relative w-12 h-12 rounded-xl border border-blue-500/30 bg-zinc-950 overflow-hidden shrink-0">
                <Image
                  src="/images/creatures/Divero.webp"
                  alt="Divero"
                  fill
                  className="object-contain p-1"
                  unoptimized
                />
              </div>
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <div className="text-sm font-serif font-bold text-amber-200">All timers ready or inactive</div>
              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                Divero inspects the harbor slips: &quot;All airships are moored and workshops quiet. Open your kingdom to place tiles or dispatch a crew.&quot;
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeTimers.slice(0, 4).map(timer => {
              const isReady = Date.now() >= timer.endTime;
              return (
                <div key={timer.id} className="flex items-center justify-between p-3 rounded-xl bg-[#1b140e]/90 border border-amber-800/40 hover:border-amber-500/50 transition-all shadow-md text-xs">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{timer.icon}</span>
                    <div>
                      <div className="font-serif font-bold text-amber-200 flex items-center gap-2">
                        {timer.name}
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-amber-700/50 text-amber-300/80 bg-amber-950/40 font-mono">
                          {timer.category}
                        </Badge>
                      </div>
                      <div className="text-[10px] text-amber-400/60 font-sans">{timer.location}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={isReady ? "text-emerald-400 font-serif font-bold animate-pulse" : "text-amber-300 font-mono font-bold"}>
                      {isReady ? '✨ Ready!' : formatRemaining(timer.endTime)}
                    </span>
                    <Link href={timer.linkHref} className="block text-[10px] text-amber-400/70 hover:text-amber-200 underline font-serif">
                      Inspect ↗
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
