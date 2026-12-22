'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BookOpen,
  Compass,
  ChevronLeft,
  ChevronRight,
  Lock,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { STORY_ADVENTURES } from './stories-data';
import {
  StoryAdventure,
  StoryOutcomeTier,
  getCompletedStories,
  syncCompletedStoriesFromCloud,
  CompletedStoryRecord,
} from '@/lib/storybook-manager';
import { StorybookModal } from './storybook-modal';
import { cn } from '@/lib/utils';

const OUTCOME_BADGE: Record<StoryOutcomeTier, { label: string; className: string; icon: any }> = {
  great: {
    label: 'Great outcome',
    className: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50',
    icon: Sparkles,
  },
  good: {
    label: 'Good outcome',
    className: 'bg-amber-950/90 text-amber-200 border-amber-500/50',
    icon: CheckCircle2,
  },
  bad: {
    label: 'Bit of a mishap',
    className: 'bg-zinc-900 text-zinc-300 border-zinc-600/60',
    icon: AlertTriangle,
  },
  disaster: {
    label: 'Splendid disaster',
    className: 'bg-red-950/90 text-red-300 border-red-500/50',
    icon: Flame,
  },
};

export function TalesShelfCard({ className }: { className?: string } = {}) {
  const [completedRecords, setCompletedRecords] = useState<CompletedStoryRecord[]>([]);
  const [activeStory, setActiveStory] = useState<StoryAdventure | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  useEffect(() => {
    const refreshRecords = () => {
      const records = getCompletedStories();
      setCompletedRecords(records);
    };

    refreshRecords();
    syncCompletedStoriesFromCloud()
      .then((records) => {
        setCompletedRecords(records);
        // Open on the most recently discovered tale if any exist
        if (records.length > 0) {
          const latestIdx = STORY_ADVENTURES.findIndex((s) => s.id === records[0]?.storyId);
          if (latestIdx >= 0) setCurrentIndex(latestIdx);
        }
      })
      .catch(() => {});

    window.addEventListener('thrivehaven_story_completed', refreshRecords);
    return () => {
      window.removeEventListener('thrivehaven_story_completed', refreshRecords);
    };
  }, []);

  const recordByStoryId = useMemo(() => {
    const map: Record<string, CompletedStoryRecord> = {};
    for (const r of completedRecords) {
      map[r.storyId] = r;
    }
    return map;
  }, [completedRecords]);

  const currentStory = STORY_ADVENTURES[currentIndex] || STORY_ADVENTURES[0]!;
  const currentRecord = recordByStoryId[currentStory.id];
  const isDiscovered = Boolean(currentRecord);
  const discoveredCount = Object.keys(recordByStoryId).length;

  const chosenChoice = currentRecord
    ? currentStory.choices.find((c) => c.id === currentRecord.chosenChoiceId)
    : undefined;
  const outcomeTier: StoryOutcomeTier = currentRecord?.outcomeTier || 'good';
  const outcomeMeta = OUTCOME_BADGE[outcomeTier];
  const OutcomeIcon = outcomeMeta.icon;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : STORY_ADVENTURES.length - 1));
  };
  const handleNext = () => {
    setCurrentIndex((prev) => (prev < STORY_ADVENTURES.length - 1 ? prev + 1 : 0));
  };

  return (
    <Card className={cn("bg-gradient-to-br from-[#120d09] via-zinc-950 to-zinc-950 border-amber-900/40 shadow-xl overflow-hidden font-serif", className)}>
      {/* Book Header */}
      <CardHeader className="p-5 pb-4 border-b border-amber-900/30 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-amber-400">
            <BookOpen className="w-5 h-5" />
            <CardTitle className="text-lg sm:text-xl font-bold font-serif text-amber-200">
              Book of tales
            </CardTitle>
          </div>
          <Badge variant="outline" className="border-amber-500/50 text-amber-300 bg-amber-950/40 text-xs font-mono">
            {discoveredCount} / {STORY_ADVENTURES.length} discovered
          </Badge>
        </div>
        <CardDescription className="text-xs text-zinc-400 font-sans">
          Meet wandering creatures across your Realm to discover their stories. Every tale you experience is bound here to reread.
        </CardDescription>

        {/* Chapter Switcher + Page Turn Controls (matching Chronicles Book) */}
        <div className="flex items-center gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrev}
            aria-label="Previous tale"
            className="h-9 w-9 p-0 border-amber-800/40 bg-zinc-900/80 text-amber-300 hover:bg-amber-950/50 shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <Select
            value={currentStory.id}
            onValueChange={(val) => {
              const idx = STORY_ADVENTURES.findIndex((s) => s.id === val);
              if (idx >= 0) setCurrentIndex(idx);
            }}
          >
            <SelectTrigger className="h-9 bg-zinc-900/80 border-amber-800/40 text-amber-100 text-xs sm:text-sm font-serif flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-950 border-amber-800/50 text-amber-100 font-serif">
              {STORY_ADVENTURES.map((s) => {
                const unlocked = Boolean(recordByStoryId[s.id]);
                return (
                  <SelectItem key={s.id} value={s.id} className="text-xs sm:text-sm">
                    {s.storyNumber}: {unlocked ? s.title : 'Undiscovered tale'}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleNext}
            aria-label="Next tale"
            className="h-9 w-9 p-0 border-amber-800/40 bg-zinc-900/80 text-amber-300 hover:bg-amber-950/50 shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      {/* Book Page Spread */}
      <CardContent className="p-4 sm:p-6">
        {!isDiscovered ? (
          /* Locked Parchment Page with Rumor Hint */
          <div className="rounded-2xl border border-dashed border-amber-800/45 bg-zinc-950/80 p-6 sm:p-8 text-center space-y-5">
            <div className="flex flex-col items-center gap-3">
              <div className="relative w-20 h-20 rounded-2xl border border-amber-800/40 bg-zinc-900/90 flex items-center justify-center overflow-hidden">
                <Image
                  src={currentStory.avatarImage}
                  alt="Undiscovered creature"
                  fill
                  unoptimized
                  className="object-contain p-2 opacity-20 grayscale brightness-50"
                />
                <Lock className="w-6 h-6 text-amber-400/70 relative z-10" />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-amber-400/80 block">
                  {currentStory.storyNumber} • {currentStory.locationName}
                </span>
                <h3 className="text-lg font-serif font-bold text-amber-100/90">
                  Page still unwritten
                </h3>
              </div>
            </div>

            <p className="text-sm text-zinc-300 font-serif italic max-w-md mx-auto leading-relaxed">
              &ldquo;{currentStory.rumorHint || `Look for ${currentStory.characters[0]?.name || 'a wandering friend'} out in your Realm to discover this tale.`}&rdquo;
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
              <Link href="/realm" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto btn-rpg-emerald font-serif font-bold text-xs px-5 gap-1.5">
                  <Compass className="w-4 h-4" />
                  Explore the realm
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          /* Discovered Parchment Book Page */
          <div className="space-y-5">
            {/* Title + Cast + Outcome Seal */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono text-amber-400/90">
                    {currentStory.storyNumber}
                  </span>
                  <span className="text-zinc-600">•</span>
                  <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1">
                    <Compass className="w-3 h-3 text-amber-500/70" />
                    {currentStory.locationName}
                  </span>
                </div>
                <h3
                  className="text-xl sm:text-2xl font-serif font-bold text-amber-200"
                  style={{
                    fontFamily: 'var(--font-libre-baskerville), Georgia, serif',
                    textTransform: 'none',
                  }}
                >
                  {currentStory.title}
                </h3>
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  {currentStory.characters.map((c, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 bg-zinc-900/90 border border-amber-500/35 px-2 py-0.5 rounded-full text-[11px] text-amber-200"
                    >
                      <div className="relative w-4 h-4 rounded-full overflow-hidden bg-amber-950/80 shrink-0">
                        <Image src={c.image} alt={c.name} fill className="object-contain p-0.5" unoptimized />
                      </div>
                      <span className="font-serif">{c.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Badge variant="outline" className={cn("text-[11px] font-mono font-bold inline-flex items-center gap-1 shrink-0", outcomeMeta.className)}>
                <OutcomeIcon className="w-3.5 h-3.5" />
                {outcomeMeta.label}
              </Badge>
            </div>

            {/* Parchment Story Spread */}
            <div className="parchment-container storybook-parchment p-5 sm:p-6 rounded-2xl bg-[#fdfaf3] shadow-inner border border-amber-300/40 space-y-4 font-serif">
              {currentStory.narrativeText.split('\n\n').map((para, idx) => (
                <p
                  key={`open-${idx}`}
                  className="text-[#1c140d] font-serif text-sm sm:text-[15px] leading-relaxed"
                  style={{ color: '#1c140d', textShadow: 'none' }}
                >
                  {para}
                </p>
              ))}

              <div className="border-t border-amber-900/20 pt-4 space-y-3">
                <p
                  className="text-xs font-mono font-bold text-amber-900"
                  style={{ color: '#78350f', textShadow: 'none' }}
                >
                  Your choice: {currentRecord?.choiceVerb || chosenChoice?.verb || 'Recorded'}
                </p>
                {(currentRecord?.resolutionText || chosenChoice?.resolutionText || '').split('\n\n').map((para, idx) => (
                  <p
                    key={`res-${idx}`}
                    className="text-[#1c140d] font-serif text-sm sm:text-[15px] leading-relaxed"
                    style={{ color: '#1c140d', textShadow: 'none' }}
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>

            {/* Margin Note + Replay Action */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
              {(currentRecord?.lessonMoral || chosenChoice?.lessonMoral) && (
                <p className="text-xs text-amber-200/80 italic font-sans leading-relaxed flex-1">
                  &ldquo;{currentRecord?.lessonMoral || chosenChoice?.lessonMoral}&rdquo;
                </p>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveStory(currentStory)}
                className="w-full sm:w-auto border-amber-700/40 text-amber-300 hover:bg-amber-950/50 font-serif text-xs gap-1.5 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Replay tale
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      {/* Storybook Modal (for replaying a discovered tale) */}
      <StorybookModal
        isOpen={Boolean(activeStory)}
        onClose={() => setActiveStory(null)}
        story={activeStory}
      />
    </Card>
  );
}
