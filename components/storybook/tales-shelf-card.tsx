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
  RotateCcw,
} from 'lucide-react';
import { STORY_ADVENTURES } from './stories-data';
import {
  StoryAdventure,
  getCompletedStories,
  syncCompletedStoriesFromCloud,
  CompletedStoryRecord,
} from '@/lib/storybook-manager';
import { buildTaleBookPages } from '@/lib/storybook-pagination';
import { StorybookModal } from './storybook-modal';
import { cn } from '@/lib/utils';

function DropCapParagraph({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  const firstChar = text.charAt(0);
  const restOfText = text.slice(1);
  return (
    <p
      className={cn(
        'font-serif leading-relaxed text-[15px] sm:text-base md:text-[17px] text-justify font-medium',
        className
      )}
      style={{ color: '#1c140d', textShadow: 'none' }}
    >
      <span
        className="chronicle-dropcap float-left text-4xl md:text-5xl font-extrabold font-serif text-white mr-3.5 mt-0.5 select-none border-2 border-amber-500/80 rounded-xl px-3 py-1 bg-gradient-to-br from-amber-950 via-amber-900 to-zinc-950 shadow-[0_4px_12px_rgba(0,0,0,0.6)] leading-none uppercase"
        style={{ textShadow: 'none' }}
      >
        {firstChar}
      </span>
      {restOfText}
    </p>
  );
}

export function TalesShelfCard({ className }: { className?: string } = {}) {
  const [completedRecords, setCompletedRecords] = useState<CompletedStoryRecord[]>([]);
  const [activeStory, setActiveStory] = useState<StoryAdventure | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [pageIndex, setPageIndex] = useState<number>(0);

  useEffect(() => {
    const refreshRecords = () => {
      const records = getCompletedStories();
      setCompletedRecords(records);
    };

    refreshRecords();
    syncCompletedStoriesFromCloud()
      .then((records) => {
        setCompletedRecords(records);
        if (records.length > 0) {
          const latestIdx = STORY_ADVENTURES.findIndex((s) => s.id === records[0]?.storyId);
          if (latestIdx >= 0) {
            setCurrentIndex(latestIdx);
            setPageIndex(0);
          }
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

  const bookPages = useMemo(() => {
    if (!isDiscovered) return [];
    const resolutionText = currentRecord?.resolutionText || chosenChoice?.resolutionText || '';
    const choiceVerb = currentRecord?.choiceVerb || chosenChoice?.verb;
    const lessonMoral = currentRecord?.lessonMoral || chosenChoice?.lessonMoral;
    return buildTaleBookPages(
      currentStory.narrativeText,
      resolutionText,
      choiceVerb,
      lessonMoral
    );
  }, [isDiscovered, currentStory.narrativeText, currentRecord, chosenChoice]);

  const safePageIndex = Math.min(pageIndex, Math.max(0, bookPages.length - 1));
  const activePage = bookPages[safePageIndex];

  const rumorText =
    currentStory.rumorHint ||
    `Rumor has it ${currentStory.characters[0]?.name || 'a wandering friend'} is waiting somewhere out in your Realm with a story to share.`;

  const goToTale = (idx: number) => {
    setCurrentIndex(idx);
    setPageIndex(0);
  };

  const handlePrevTale = () => {
    const prevIdx = currentIndex > 0 ? currentIndex - 1 : STORY_ADVENTURES.length - 1;
    goToTale(prevIdx);
  };

  const handleNextTale = () => {
    const nextIdx = currentIndex < STORY_ADVENTURES.length - 1 ? currentIndex + 1 : 0;
    goToTale(nextIdx);
  };

  const handlePrevPage = () => {
    if (isDiscovered && safePageIndex > 0) {
      setPageIndex(safePageIndex - 1);
    } else {
      handlePrevTale();
    }
  };

  const handleNextPage = () => {
    if (isDiscovered && safePageIndex < bookPages.length - 1) {
      setPageIndex(safePageIndex + 1);
    } else {
      handleNextTale();
    }
  };

  return (
    <Card className={cn("bg-gradient-to-br from-[#120d09] via-zinc-950 to-zinc-950 border-amber-900/40 shadow-xl overflow-hidden font-serif", className)}>
      {/* Leather Book Spine Header */}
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
          Meet wandering creatures across your Realm to discover their stories. Every tale you experience is bound onto these pages.
        </CardDescription>

        {/* Chapter Switcher + Book Navigation (no "Tale X" numbering) */}
        <div className="flex items-center gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrevTale}
            aria-label="Previous tale"
            className="h-9 w-9 p-0 border-amber-800/40 bg-zinc-900/80 text-amber-300 hover:bg-amber-950/50 shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <Select
            value={currentStory.id}
            onValueChange={(val) => {
              const idx = STORY_ADVENTURES.findIndex((s) => s.id === val);
              if (idx >= 0) goToTale(idx);
            }}
          >
            <SelectTrigger className="h-9 bg-zinc-900/80 border-amber-800/40 text-amber-100 text-xs sm:text-sm font-serif flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-950 border-amber-800/50 text-amber-100 font-serif max-h-72">
              {STORY_ADVENTURES.map((s) => {
                const unlocked = Boolean(recordByStoryId[s.id]);
                return (
                  <SelectItem key={s.id} value={s.id} className="text-xs sm:text-sm">
                    {unlocked ? s.title : `Unwritten page (${s.locationName})`}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleNextTale}
            aria-label="Next tale"
            className="h-9 w-9 p-0 border-amber-800/40 bg-zinc-900/80 text-amber-300 hover:bg-amber-950/50 shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      {/* Illuminated Weathered Parchment Leaf (Book Page Proportions, Never a Long Scroll) */}
      <CardContent className="p-4 sm:p-6">
        <div className="relative bg-gradient-to-br from-[#fdfbf7] via-[#f7f0e3] to-[#ebdcb9] text-[#1c140d] rounded-2xl p-5 sm:p-8 md:p-9 shadow-[inset_0_0_24px_rgba(92,59,20,0.22),0_8px_24px_rgba(0,0,0,0.35)] border-2 border-[#b58b4c]/40 max-w-2xl mx-auto w-full min-h-[390px] sm:min-h-[440px] flex flex-col justify-between parchment-container overflow-hidden">
          {/* Subtle aged inner page border */}
          <div className="absolute inset-2.5 pointer-events-none border border-[#b58b4c]/25 rounded-xl" />

          <div className="relative z-10 space-y-5 flex-1 flex flex-col justify-start">
            {!isDiscovered ? (
              /* UNWRITTEN PARCHMENT LEAF */
              <>
                <div className="text-center space-y-2">
                  <p
                    className="text-xs font-serif italic tracking-wide"
                    style={{ color: '#6b4c2a', textShadow: 'none' }}
                  >
                    {currentStory.locationName}
                  </p>

                  <h3
                    className="text-2xl sm:text-3xl font-serif font-bold tracking-tight"
                    style={{
                      color: '#1c140d',
                      fontFamily: 'var(--font-libre-baskerville), Georgia, serif',
                      textTransform: 'none',
                      textShadow: 'none',
                    }}
                  >
                    A page awaiting its tale
                  </h3>

                  <div className="flex items-center justify-center gap-3 pt-1 max-w-xs mx-auto">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#b58b4c]/70" />
                    <span className="text-xs select-none" style={{ color: '#8a6230', textShadow: 'none' }}>◆</span>
                    <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#b58b4c]/70" />
                  </div>
                </div>

                {/* Faded Sepia Creature Sketch Vignette */}
                <div className="flex justify-center pt-1">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-[#b58b4c]/45 bg-[#f4e8d1]/70 shadow-inner overflow-hidden p-2">
                    <Image
                      src={currentStory.avatarImage}
                      alt={currentStory.characters[0]?.name || 'Wandering creature'}
                      fill
                      unoptimized
                      className="object-contain p-2 opacity-30 sepia contrast-125 pointer-events-none"
                    />
                  </div>
                </div>

                {/* Illuminated Drop-Cap Rumor Hint Inked on the Page */}
                <div className="space-y-4">
                  <DropCapParagraph text={rumorText} />
                  <p
                    className="font-serif text-sm italic text-center"
                    style={{ color: '#5c4022', textShadow: 'none' }}
                  >
                    Meet this creature while exploring your Realm to bind their story onto this page.
                  </p>
                </div>

                {/* High-Contrast White-on-Emerald Action Button */}
                <div className="flex justify-center pt-2">
                  <Link href="/realm">
                    <Button
                      className="btn-rpg-emerald !text-white font-serif font-bold text-xs px-5 gap-1.5 shadow-md"
                      style={{ color: '#ffffff' }}
                    >
                      <Compass className="w-4 h-4 text-white" style={{ color: '#ffffff' }} />
                      <span className="text-white" style={{ color: '#ffffff' }}>Explore the realm</span>
                    </Button>
                  </Link>
                </div>
              </>
            ) : activePage?.kind === 'opening' ? (
              /* PAGE 1: OPENING LEAF (Title + Illustrated Portraits + Drop-Cap Start) */
              <>
                <div className="text-center space-y-2">
                  <p
                    className="text-xs font-serif italic tracking-wide"
                    style={{ color: '#6b4c2a', textShadow: 'none' }}
                  >
                    {currentStory.locationName}
                  </p>

                  <h3
                    className="text-2xl sm:text-3xl font-serif font-bold tracking-tight"
                    style={{
                      color: '#1c140d',
                      fontFamily: 'var(--font-libre-baskerville), Georgia, serif',
                      textTransform: 'none',
                      textShadow: 'none',
                    }}
                  >
                    {currentStory.title}
                  </h3>

                  <div className="flex items-center justify-center gap-3 pt-1 max-w-xs mx-auto">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#b58b4c]/70" />
                    <span className="text-xs select-none" style={{ color: '#8a6230', textShadow: 'none' }}>◆</span>
                    <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#b58b4c]/70" />
                  </div>
                </div>

                {/* Illustrated Character Portraits Right on the Parchment */}
                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                  {currentStory.characters.map((c, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1.5">
                      <div className="relative w-14 h-14 sm:w-18 sm:h-18 rounded-xl border-2 border-[#b58b4c]/60 bg-gradient-to-b from-[#faf3e4] to-[#ecdab9] shadow-[0_3px_10px_rgba(92,59,20,0.18)] overflow-hidden">
                        <Image
                          src={c.image}
                          alt={c.name}
                          fill
                          unoptimized
                          className="object-contain p-1.5"
                        />
                      </div>
                      <span
                        className="text-xs font-serif font-semibold"
                        style={{ color: '#3b2410', textShadow: 'none' }}
                      >
                        {c.name}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Opening Paragraphs with Illuminated Drop-Cap */}
                <div className="space-y-4">
                  {activePage.paragraphs.map((para, idx) =>
                    idx === 0 ? (
                      <DropCapParagraph key={`open-${idx}`} text={para} />
                    ) : (
                      <p
                        key={`open-${idx}`}
                        className="font-serif leading-relaxed text-[15px] sm:text-base md:text-[17px] text-justify font-medium"
                        style={{ color: '#1c140d', textShadow: 'none' }}
                      >
                        {para}
                      </p>
                    )
                  )}
                </div>
              </>
            ) : activePage?.kind === 'story' ? (
              /* MIDDLE LEAF: STORY CONTINUATION */
              <>
                <div className="text-center space-y-1.5">
                  <p
                    className="text-xs font-serif italic tracking-wide"
                    style={{ color: '#6b4c2a', textShadow: 'none' }}
                  >
                    {currentStory.title}
                  </p>
                  <div className="flex items-center justify-center gap-3 max-w-[180px] mx-auto">
                    <div className="flex-1 h-px bg-[#b58b4c]/45" />
                    <span className="text-[10px] select-none" style={{ color: '#8a6230', textShadow: 'none' }}>✦</span>
                    <div className="flex-1 h-px bg-[#b58b4c]/45" />
                  </div>
                </div>

                <div className="space-y-4 pt-1">
                  {activePage.paragraphs.map((para, idx) => (
                    <p
                      key={`story-${idx}`}
                      className="font-serif leading-relaxed text-[15px] sm:text-base md:text-[17px] text-justify font-medium"
                      style={{ color: '#1c140d', textShadow: 'none' }}
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </>
            ) : (
              /* FINAL LEAF: DEDICATED OUTCOME PAGE */
              <>
                <div className="text-center space-y-2">
                  <p
                    className="text-xs font-serif italic tracking-wide"
                    style={{ color: '#6b4c2a', textShadow: 'none' }}
                  >
                    {currentStory.title}
                  </p>

                  <h4
                    className="text-xl sm:text-2xl font-serif font-bold tracking-tight"
                    style={{
                      color: '#1c140d',
                      fontFamily: 'var(--font-libre-baskerville), Georgia, serif',
                      textTransform: 'none',
                      textShadow: 'none',
                    }}
                  >
                    Outcome
                  </h4>

                  <div className="flex items-center justify-center gap-3 pt-0.5 max-w-xs mx-auto">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#b58b4c]/70" />
                    <span className="text-xs select-none" style={{ color: '#8a6230', textShadow: 'none' }}>✦</span>
                    <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#b58b4c]/70" />
                  </div>
                </div>

                {activePage?.choiceVerb && (
                  <p
                    className="font-serif text-sm italic font-semibold text-center"
                    style={{ color: '#6b3f16', textShadow: 'none' }}
                  >
                    {activePage.choiceVerb}
                  </p>
                )}

                <div className="space-y-4">
                  {(activePage?.paragraphs || []).map((para, idx) =>
                    idx === 0 ? (
                      <DropCapParagraph key={`res-${idx}`} text={para} />
                    ) : (
                      <p
                        key={`res-${idx}`}
                        className="font-serif leading-relaxed text-[15px] sm:text-base md:text-[17px] text-justify font-medium"
                        style={{ color: '#1c140d', textShadow: 'none' }}
                      >
                        {para}
                      </p>
                    )
                  )}
                </div>

                {activePage?.lessonMoral && (
                  <div className="border-t border-[#b58b4c]/35 pt-4 text-center">
                    <p
                      className="font-serif text-xs sm:text-sm italic max-w-lg mx-auto leading-relaxed"
                      style={{ color: '#5c4022', textShadow: 'none' }}
                    >
                      &ldquo;{activePage.lessonMoral}&rdquo;
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Classic Book Leaf Footer: Turn Pages + Folio Number + Subtle Replay */}
          <div className="relative z-10 mt-6 pt-4 border-t border-[#b58b4c]/30 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevPage}
              className="inline-flex items-center gap-1 text-xs font-serif font-semibold hover:underline cursor-pointer opacity-80 hover:opacity-100"
              style={{ color: '#5c3310', textShadow: 'none' }}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {isDiscovered && safePageIndex > 0 ? 'Previous page' : 'Previous tale'}
            </button>

            <span
              className="text-xs font-serif italic"
              style={{ color: '#6b4c2a', textShadow: 'none' }}
            >
              {isDiscovered
                ? `Page ${safePageIndex + 1} of ${bookPages.length}`
                : 'Unwritten page'}
            </span>

            <div className="flex items-center gap-3">
              {isDiscovered && activePage?.kind === 'outcome' && (
                <button
                  type="button"
                  onClick={() => setActiveStory(currentStory)}
                  className="inline-flex items-center gap-1 text-xs font-serif font-semibold hover:underline cursor-pointer opacity-80 hover:opacity-100"
                  style={{ color: '#5c3310', textShadow: 'none' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Replay
                </button>
              )}

              <button
                type="button"
                onClick={handleNextPage}
                className="inline-flex items-center gap-1 text-xs font-serif font-semibold hover:underline cursor-pointer opacity-80 hover:opacity-100"
                style={{ color: '#5c3310', textShadow: 'none' }}
              >
                {isDiscovered && safePageIndex < bookPages.length - 1 ? 'Next page' : 'Next tale'}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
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
