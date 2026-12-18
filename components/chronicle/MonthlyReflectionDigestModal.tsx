"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, BookOpen, Copy, Check, Heart, Brain, Sword, Crown } from 'lucide-react';
import { GildedCornerBrackets } from '@/components/ui/gilded-corner-brackets';
import { toast } from '@/components/ui/use-toast';

interface MonthlyReflectionDigestModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: any[];
  monthlyCategoryCounts?: Record<string, number>;
}

export function MonthlyReflectionDigestModal({
  isOpen,
  onClose,
  entries,
  monthlyCategoryCounts = {},
}: MonthlyReflectionDigestModalProps) {
  const [copied, setCopied] = useState(false);

  const now = new Date();
  const currentMonthName = now.toLocaleString('en-US', { month: 'long' });
  const currentYear = now.getFullYear();

  // Filter entries for current month
  const monthlyEntries = entries.filter(e => {
    if (!e.entry_date) return false;
    const d = new Date(e.entry_date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalWords = monthlyEntries.reduce((acc, curr) => acc + (curr.content ? curr.content.split(/\s+/).length : 0), 0);
  const avgMood = monthlyEntries.length > 0
    ? (monthlyEntries.reduce((acc, curr) => acc + (curr.mood_score || 3), 0) / monthlyEntries.length).toFixed(1)
    : '—';

  const getDominantMoodLabel = () => {
    if (monthlyEntries.length === 0) return 'Unwritten parchment 🕯️';
    const avg = parseFloat(avgMood);
    if (avg >= 4.2) return 'Radiant energy ⚡';
    if (avg >= 3.4) return 'Focused balance 🎯';
    if (avg >= 2.6) return 'Calm steady 🌿';
    return 'Resilient spirit 🕯️';
  };

  const countFor = (...keys: string[]) =>
    keys.reduce((sum, k) => sum + (monthlyCategoryCounts[k] || 0), 0);

  const knowledgeCount = countFor('knowledge', 'intelligence');
  const mightCount = countFor('might', 'agility');
  const vitalityCount = countFor('vitality', 'wellness', 'spiritual');
  const honorCount = countFor('honor', 'castle', 'craft');
  const totalMonthlyHabits = Object.values(monthlyCategoryCounts).reduce((a, b) => a + b, 0);

  const starRadius = (count: number) => Math.min(11, 5 + Math.round(count / 3));
  const starOpacity = (count: number) => (count > 0 ? 1 : 0.35);

  const handleCopySummary = () => {
    const text = `# Thrivehaven Monthly Reflection — ${currentMonthName} ${currentYear}
- Inscriptions logged: ${monthlyEntries.length} reflections (${totalWords} words)
- Dominant spirit: ${getDominantMoodLabel()} (Avg ${avgMood} / 5.0)
- Growth focus: Consistent daily habit practice across Kingdom virtues

"The world of Thrivehaven grows as you grow with persistency."`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: "Digest copied", description: "Monthly reflection digest copied in markdown format." });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[88dvh] bg-[#0f0c08] border-2 border-[#5c3e21] text-amber-50 p-0 overflow-hidden flex flex-col shadow-[0_25px_60px_rgba(0,0,0,0.98)] rounded-3xl">
        <GildedCornerBrackets size="sm" inset="inset-1.5" />

        {/* Stitched leather inner border */}
        <div className="absolute inset-2.5 rounded-2xl border border-dashed border-[#8c6d48]/30 pointer-events-none z-10" />

        <div className="relative z-10 flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 scrollbar-hide">
          {/* Header */}
          <DialogHeader className="text-center items-center pb-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/40 border border-amber-500/30 text-xs font-sans font-medium text-amber-300 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Monthly synthesis
            </div>
            <DialogTitle className="text-2xl sm:text-3xl font-serif text-amber-200 tracking-tight mt-2">
              {currentMonthName} {currentYear} reflection digest
            </DialogTitle>
            <DialogDescription className="text-zinc-400 text-xs sm:text-sm max-w-md font-serif italic">
              &quot;An illuminated synthesis of your mindset, habit milestones, and spirit across the realm.&quot;
            </DialogDescription>
          </DialogHeader>

          {/* 3 Stats Overview Cards with Generous Whitespace */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 sm:p-6 rounded-2xl bg-zinc-950/80 border border-amber-900/40 text-center flex flex-col items-center justify-center min-h-[120px] shadow-sm space-y-1.5">
              <span className="text-xs text-zinc-400 font-sans font-medium">Reflections</span>
              <span className="text-2xl sm:text-3xl font-bold font-serif text-amber-300">
                {monthlyEntries.length}
              </span>
              <span className="text-xs text-zinc-500">{totalWords} total words</span>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-zinc-950/80 border border-amber-900/40 text-center flex flex-col items-center justify-center min-h-[120px] shadow-sm space-y-1.5">
              <span className="text-xs text-zinc-400 font-sans font-medium">Spirit aura</span>
              <span className="text-2xl sm:text-3xl font-bold font-serif text-emerald-400">
                {avgMood} <span className="text-xs font-normal text-zinc-500">/ 5</span>
              </span>
              <span className="text-xs text-emerald-400/80">Mood resonance</span>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-zinc-950/80 border border-amber-900/40 text-center flex flex-col items-center justify-center min-h-[120px] shadow-sm space-y-1.5">
              <span className="text-xs text-zinc-400 font-sans font-medium">Primary state</span>
              <span className="text-base sm:text-lg font-bold font-serif text-purple-300 leading-snug px-1">
                {getDominantMoodLabel()}
              </span>
              <span className="text-xs text-purple-400/80">Dominant mood</span>
            </div>
          </div>

          {/* Synthesis Narrative Parchment */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1a130c] via-[#120d08] to-zinc-950 border border-amber-500/30 space-y-3 shadow-inner">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-serif font-bold">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Chronicler&apos;s monthly decree</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-300 font-serif leading-relaxed italic">
              {monthlyEntries.length >= 5
                ? `You have maintained an exceptional reflective cadence this month with ${monthlyEntries.length} recorded entries. Your spirit maintained a steady average of ${avgMood}/5, demonstrating calm focus and persistent IRL momentum.`
                : monthlyEntries.length > 0
                  ? `You have inscribed ${monthlyEntries.length} reflections into your Chronicle this month. Each entry solidifies the mental foundation required to sustain your daily habit streaks and kingdom expansion.`
                  : `Your parchment for ${currentMonthName} is ready to be written. Inscribe your first daily reflection to begin synthesizing your monthly mindset trends!`
              }
            </p>
          </div>

          {/* Monthly Habit Constellation Chart */}
          <div className="p-4 rounded-2xl bg-[#080705] border border-amber-500/30 space-y-2 relative overflow-hidden shadow-inner">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-amber-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Monthly habit constellation</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded-full">
                {monthlyEntries.length >= 10 ? "⭐ The paragon astrolabe" : monthlyEntries.length >= 4 ? "✨ The titan's blade" : "🌟 The novice star"}
              </span>
            </div>

            {/* SVG Interactive Constellation Diagram */}
            <div className="w-full h-36 relative flex items-center justify-center bg-gradient-to-b from-indigo-950/20 via-zinc-950 to-black rounded-xl border border-amber-900/20 overflow-hidden">
              <svg viewBox="0 0 400 140" className="w-full h-full">
                {/* Background Cosmic Starfield */}
                <circle cx="45" cy="25" r="1" fill="#fde68a" opacity="0.4" />
                <circle cx="120" cy="85" r="1.5" fill="#ffffff" opacity="0.6" />
                <circle cx="280" cy="30" r="1" fill="#fde68a" opacity="0.5" />
                <circle cx="340" cy="110" r="1.2" fill="#67e8f9" opacity="0.7" />
                <circle cx="190" cy="15" r="1" fill="#ffffff" opacity="0.3" />

                {/* Constellation Lines connecting Virtue Stars */}
                <line x1="60" y1="70" x2="150" y2="35" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
                <line x1="150" y1="35" x2="250" y2="40" stroke="#06b6d4" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
                <line x1="250" y1="40" x2="340" y2="75" stroke="#10b981" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
                <line x1="150" y1="35" x2="200" y2="105" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
                <line x1="200" y1="105" x2="250" y2="40" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />

                {/* Star Nodes */}
                {/* 1. Knowledge Star */}
                <g className="cursor-pointer" opacity={starOpacity(knowledgeCount)}>
                  <circle cx="150" cy="35" r={starRadius(knowledgeCount)} fill="#083344" stroke="#06b6d4" strokeWidth="2" />
                  <circle cx="150" cy="35" r="3" fill="#67e8f9" />
                  <text x="150" y="20" fill="#67e8f9" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="serif">
                    Knowledge ({knowledgeCount})
                  </text>
                </g>

                {/* 2. Might Star */}
                <g className="cursor-pointer" opacity={starOpacity(mightCount)}>
                  <circle cx="60" cy="70" r={starRadius(mightCount)} fill="#451a03" stroke="#f59e0b" strokeWidth="2" />
                  <circle cx="60" cy="70" r="3" fill="#fbbf24" />
                  <text x="60" y="94" fill="#fde68a" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="serif">
                    Might ({mightCount})
                  </text>
                </g>

                {/* 3. Vitality & Wellness Star */}
                <g className="cursor-pointer" opacity={starOpacity(vitalityCount)}>
                  <circle cx="340" cy="75" r={starRadius(vitalityCount)} fill="#064e3b" stroke="#10b981" strokeWidth="2" />
                  <circle cx="340" cy="75" r="3" fill="#6ee7b7" />
                  <text x="340" y="99" fill="#6ee7b7" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="serif">
                    Vitality ({vitalityCount})
                  </text>
                </g>

                {/* 4. Honor, Castle & Craft Star */}
                <g className="cursor-pointer" opacity={starOpacity(honorCount)}>
                  <circle cx="200" cy="105" r={starRadius(honorCount)} fill="#3b0764" stroke="#a855f7" strokeWidth="2" />
                  <circle cx="200" cy="105" r="3" fill="#d8b4fe" />
                  <text x="200" y="127" fill="#d8b4fe" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="serif">
                    Honor &amp; Craft ({honorCount})
                  </text>
                </g>

                {/* 5. Central Zenith Star */}
                <g className="cursor-pointer" opacity={monthlyEntries.length > 0 || totalMonthlyHabits > 0 ? 1 : 0.45}>
                  <circle cx="250" cy="40" r={starRadius(monthlyEntries.length + Math.round(totalMonthlyHabits / 5))} fill="#1c1917" stroke="#fbbf24" strokeWidth="2.5" />
                  <circle cx="250" cy="40" r="4" fill="#ffffff" />
                  <text x="250" y="22" fill="#fef08a" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="serif">
                    30d Habits ({totalMonthlyHabits})
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* Habit Virtues Synergy Breakdown */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-serif font-bold text-amber-200">Virtue alignment & habits</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
                <Brain className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <div className="font-bold text-zinc-200">Knowledge</div>
                  <div className="text-[10px] text-zinc-400">Study & reading</div>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
                <Sword className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-bold text-zinc-200">Might</div>
                  <div className="text-[10px] text-zinc-400">Workouts & physical</div>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
                <Heart className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-bold text-zinc-200">Vitality</div>
                  <div className="text-[10px] text-zinc-400">Health & sleep</div>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800">
                <Crown className="w-4 h-4 text-purple-400 shrink-0" />
                <div>
                  <div className="font-bold text-zinc-200">Honor</div>
                  <div className="text-[10px] text-zinc-400">Social & reflection</div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              variant="outline"
              onClick={handleCopySummary}
              className="border-amber-500/40 bg-amber-950/40 text-amber-300 hover:bg-amber-900/50 text-xs rounded-xl flex items-center gap-2"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy digest'}</span>
            </Button>

            <Button
              onClick={onClose}
              className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-serif font-bold text-xs rounded-xl px-5"
            >
              Return to chronicle
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
