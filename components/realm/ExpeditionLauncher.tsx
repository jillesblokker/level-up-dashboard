'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ExpeditionDestination = 'woods' | 'caves' | 'ruins' | 'weekly-abyss';

interface ExpeditionLauncherProps {
  citizens: any[];
  gold: number;
  gems: number;
  onLaunch: (scout: any, destination: ExpeditionDestination) => void;
}

const EXPEDITION_DESTINATIONS = [
  { id: 'woods', name: 'Whispering woods', duration: '1 min', cost: 10, gemCost: 0, reward: 'Wood logs', desc: 'Quick patrol through nearby woods to gather timber.' },
  { id: 'caves', name: 'Shimmering caves', duration: '4 hrs', cost: 25, gemCost: 0, reward: 'Stone & steel', desc: 'Delve into abandoned mines to excavate stone and ore.' },
  { id: 'ruins', name: 'Forgotten ruins', duration: '8 hrs', cost: 50, gemCost: 0, reward: 'Crystals & steel', desc: 'Search ancient ruins for crystals and rare materials.' },
  { id: 'weekly-abyss', name: 'Realm core abyss', duration: '7 days', cost: 0, gemCost: 5, reward: 'Void crystals', desc: 'Weekly deep-core expedition with a 15% double reward chance.' },
] as const;

export function ExpeditionLauncher({
  citizens,
  gold,
  gems,
  onLaunch,
}: ExpeditionLauncherProps) {
  const [selectedScoutId, setSelectedScoutId] = useState<string>(() => citizens[0]?.id || '');
  const [selectedDestination, setSelectedDestination] = useState<ExpeditionDestination>('woods');

  const selectedScout = citizens.find((c) => c.id === selectedScoutId) || citizens[0] || null;
  const activeDest = EXPEDITION_DESTINATIONS.find((d) => d.id === selectedDestination)!;

  const hasEnoughCurrency =
    activeDest.id === 'weekly-abyss'
      ? gems >= (activeDest.gemCost || 0)
      : gold >= activeDest.cost;

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Scrollable 2-Column Body */}
      <div className="p-5 overflow-y-auto flex-1">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 text-left">
          {/* Column 1: Choose a scout */}
          <div className="sm:col-span-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-amber-200/90">1. Choose a scout</label>
              <span className="text-[11px] text-zinc-500 font-mono">{citizens.length} ready</span>
            </div>
            {citizens.length === 0 ? (
              <div className="bg-zinc-950/60 p-4 border border-zinc-800 rounded-xl text-center text-xs text-zinc-400">
                No citizens available. Unlock citizens in the Kingdom page first.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 max-h-[168px] sm:max-h-[304px] overflow-y-auto pr-1 custom-scrollbar">
                {citizens.map((scout) => {
                  const selected = selectedScout?.id === scout.id;
                  return (
                    <button
                      key={scout.id}
                      type="button"
                      onClick={() => setSelectedScoutId(scout.id)}
                      className={cn(
                        'flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all',
                        selected
                          ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_12px_rgba(245,158,11,0.18)]'
                          : 'border-zinc-800/90 bg-zinc-950/40 hover:border-zinc-700 hover:bg-zinc-900/60'
                      )}
                    >
                      <div
                        className={cn(
                          'relative w-9 h-9 rounded-full bg-zinc-900 border p-1 flex items-center justify-center shrink-0 overflow-hidden',
                          selected ? 'border-amber-400/70' : 'border-zinc-700/80'
                        )}
                      >
                        <Image
                          src={
                            scout.isMythic
                              ? `/images/Mythics/${scout.filename}?v=7`
                              : `/images/creatures/${scout.filename}`
                          }
                          alt={scout.name}
                          fill
                          sizes="36px"
                          className="object-contain"
                        />
                      </div>
                      <span
                        className={cn(
                          'text-xs font-semibold truncate flex-1',
                          selected ? 'text-amber-200' : 'text-zinc-200'
                        )}
                      >
                        {scout.name}
                      </span>
                      {selected && (
                        <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 mr-1" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Column 2: Select destination */}
          <div className="sm:col-span-7 flex flex-col gap-2">
            <label className="text-xs font-semibold text-amber-200/90">2. Select destination</label>
            <div className="space-y-2">
              {EXPEDITION_DESTINATIONS.map((dest) => {
                const selected = selectedDestination === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => setSelectedDestination(dest.id)}
                    className={cn(
                      'w-full p-3 rounded-xl border text-left flex justify-between items-start gap-3 transition-all',
                      selected
                        ? 'border-amber-400 bg-amber-500/10 shadow-[0_0_14px_rgba(245,158,11,0.14)]'
                        : 'border-zinc-800/90 bg-zinc-950/40 hover:border-zinc-700 hover:bg-zinc-900/60'
                    )}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={cn(
                            'text-sm font-serif font-bold',
                            selected ? 'text-amber-200' : 'text-zinc-100'
                          )}
                        >
                          {dest.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700/80 text-emerald-300 font-medium">
                          {dest.reward}
                        </span>
                      </div>
                      <span className="text-xs text-zinc-400 block leading-snug">{dest.desc}</span>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1 shrink-0 pt-0.5">
                      <span className="text-[11px] font-mono text-zinc-400">{dest.duration}</span>
                      <span
                        className={cn(
                          'text-xs font-mono font-bold',
                          dest.id === 'weekly-abyss' ? 'text-fuchsia-300' : 'text-amber-400'
                        )}
                      >
                        {dest.id === 'weekly-abyss' ? `${dest.gemCost} gems` : `${dest.cost} gold`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Launch Footer */}
      <div className="px-5 py-3.5 border-t border-amber-900/30 bg-zinc-950/85 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-zinc-400 truncate">
          {selectedScout ? (
            <>
              Dispatching <span className="text-amber-200 font-semibold">{selectedScout.name}</span> to{' '}
              <span className="text-zinc-200 font-semibold">{activeDest.name}</span>
            </>
          ) : (
            'Select a scout to begin'
          )}
        </div>
        <Button
          onClick={() => selectedScout && onLaunch(selectedScout, selectedDestination)}
          disabled={!selectedScout || !hasEnoughCurrency}
          className="w-full sm:w-auto sm:min-w-[210px] h-10 font-serif font-bold text-sm rounded-xl shadow-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-zinc-950 disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80 disabled:cursor-not-allowed transition-all"
        >
          {!selectedScout
            ? 'Select a scout'
            : !hasEnoughCurrency
              ? activeDest.id === 'weekly-abyss'
                ? 'Not enough gems'
                : 'Not enough gold'
              : `Launch scout (${activeDest.id === 'weekly-abyss' ? `${activeDest.gemCost} gems` : `${activeDest.cost} gold`})`}
        </Button>
      </div>
    </div>
  );
}
