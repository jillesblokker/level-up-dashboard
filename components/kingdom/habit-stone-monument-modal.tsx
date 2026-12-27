"use client";

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Scroll, Sparkles, Award, Shield, ChevronRight, MapPin, CheckCircle2 } from 'lucide-react';
import { MasteredHabit, getMasteredHabits } from '@/lib/habit-mastery-service';

interface HabitStoneMonumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedHabit?: MasteredHabit | null;
}

export function HabitStoneMonumentModal({
  isOpen,
  onClose,
  selectedHabit: propSelected
}: HabitStoneMonumentModalProps) {
  const [masteredList, setMasteredList] = useState<MasteredHabit[]>([]);
  const [activeHabit, setActiveHabit] = useState<MasteredHabit | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const list = getMasteredHabits();
    setMasteredList(list);
    if (propSelected) {
      setActiveHabit(propSelected);
    } else if (list.length > 0) {
      setActiveHabit(list[0]!);
    } else {
      setActiveHabit(null);
    }
  }, [isOpen, propSelected]);

  return (
    <Dialog open={isOpen} onOpenChange={(op) => { if (!op) onClose(); }}>
      <DialogContent className="w-[94vw] max-w-lg bg-[#0a180f] border-2 border-emerald-600/40 text-emerald-100 p-0 rounded-2xl shadow-[0_0_50px_rgba(16,185,129,0.25)] font-serif overflow-hidden flex flex-col max-h-[88dvh]">
        {/* Compact Monument Header */}
        <div className="relative bg-gradient-to-b from-emerald-900/50 via-[#0e2718] to-[#0a180f] px-5 py-4 border-b border-emerald-500/30 shrink-0 pr-12">
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-cyan-950 to-emerald-950 border border-cyan-400/50 flex items-center justify-center text-xl shrink-0">
              🗿
            </div>
            <div className="min-w-0 text-left">
              <DialogTitle className="text-lg sm:text-xl font-medieval text-cyan-200 leading-tight">
                Sacred habit monument
              </DialogTitle>
              <DialogDescription className="text-xs text-emerald-300/80">
                Carved in bedrock after 66 consecutive days of a habit.
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {activeHabit ? (
            <div className="space-y-4">
              {/* The Carved Stone Slab */}
              <div className="relative rounded-2xl bg-gradient-to-b from-zinc-900 via-[#101b13] to-zinc-950 border-2 border-cyan-500/50 p-5 shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400/60 mb-3">
                  <span>᚛ᚚᚐᚈᚆ ᚑᚃ ᚋᚐᚄᚈᚓᚏ᚜</span>
                  <span>66 days</span>
                </div>

                <div className="text-center space-y-3">
                  <blockquote className="text-sm sm:text-base text-zinc-100 font-serif italic leading-relaxed px-3 py-3 border-y border-cyan-500/20 bg-cyan-950/20 rounded-lg">
                    &ldquo;On <strong className="text-cyan-300 font-normal">{activeHabit.dayName}</strong> ({activeHabit.formattedDate}) you mastered the habit of <strong className="text-amber-300 font-bold underline decoration-amber-500/50 decoration-2 underline-offset-4">{activeHabit.title}</strong>. It seems you got it into your system. Well done and keep it up.&rdquo;
                  </blockquote>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Mastered into permanent instinct</span>
                  </div>
                </div>
              </div>

              {/* Multi-monument switcher */}
              {masteredList.length > 1 && (
                <div className="space-y-2">
                  <span className="text-xs font-mono text-emerald-400/80 block">
                    Other mastered monuments ({masteredList.length})
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {masteredList.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setActiveHabit(m)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-serif whitespace-nowrap border transition-all ${
                          activeHabit.id === m.id
                            ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 shadow-md font-bold'
                            : 'bg-zinc-950/60 border-emerald-900/40 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        🗿 {m.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Empty State: Explaining the 66-day mastery bar */
            <div className="p-8 text-center space-y-3 rounded-2xl bg-zinc-950/60 border border-emerald-900/40">
              <div className="w-12 h-12 mx-auto rounded-full bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-2xl">
                🌱
              </div>
              <h4 className="text-sm font-serif font-bold text-emerald-200">
                No stone monuments carved yet
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
                Neuroscience and habit formation show that <strong className="text-amber-300">66 consecutive days</strong> wires a routine into automaticity.
              </p>
              <p className="text-xs text-emerald-300/80 italic">
                Nurture any habit to 66 days to carve your eternal monument into the realm!
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={onClose}
              className="w-full font-serif font-bold py-2.5 rounded-xl shadow-lg text-xs"
            >
              Honor the monument
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
