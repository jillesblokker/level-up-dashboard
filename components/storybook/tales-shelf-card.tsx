'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { hapticLight } from '@/lib/haptics';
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

type BookEntry =
  | { kind: 'discovered'; id: string; story: StoryAdventure; record: CompletedStoryRecord }
  | { kind: 'unwritten'; id: '__unwritten__' };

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
  const [currentEntryIndex, setCurrentEntryIndex] = useState<number>(0);
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [rumorOffset, setRumorOffset] = useState<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const refreshRecords = () => {
      const records = getCompletedStories();
      setCompletedRecords(records);
    };

    refreshRecords();
    syncCompletedStoriesFromCloud()
      .then((records) => {
        setCompletedRecords(records);
      })
      .catch(() => {});

    window.addEventListener('thrivehaven_story_completed', refreshRecords);
    return () => {
      window.removeEventListener('thrivehaven_story_completed', refreshRecords);
    };
  }, []);

  const { bookEntries, undiscoveredStories, discoveredCount } = useMemo(() => {
    const storyById = new Map<string, StoryAdventure>();
    for (const s of STORY_ADVENTURES) {
      storyById.set(s.id, s);
    }

    // Sort discovered tales in the player's own chronological discovery order (oldest first)
    const uniqueByStory = new Map<string, CompletedStoryRecord>();
    for (const r of completedRecords) {
      if (!r?.storyId || !storyById.has(r.storyId)) continue;
      if (!uniqueByStory.has(r.storyId)) {
        uniqueByStory.set(r.storyId, r);
      }
    }

    const sortedDiscovered = Array.from(uniqueByStory.values()).sort((a, b) => {
      const ta = Date.parse(a.completedAt || '') || 0;
      const tb = Date.parse(b.completedAt || '') || 0;
      return ta - tb;
    });

    const entries: BookEntry[] = sortedDiscovered.map((record) => ({
      kind: 'discovered',
      id: record.storyId,
      story: storyById.get(record.storyId)!,
      record,
    }));

    const undiscovered = STORY_ADVENTURES.filter((s) => !uniqueByStory.has(s.id));

    // Undiscovered tales sit at the back of the book as 1 single unwritten page
    if (undiscovered.length > 0) {
      entries.push({ kind: 'unwritten', id: '__unwritten__' });
    }

    return {
      bookEntries: entries,
      undiscoveredStories: undiscovered,
      discoveredCount: sortedDiscovered.length,
    };
  }, [completedRecords]);

  const safeEntryIndex = Math.min(currentEntryIndex, Math.max(0, bookEntries.length - 1));
  const currentEntry = bookEntries[safeEntryIndex] || { kind: 'unwritten' as const, id: '__unwritten__' as const };
  const isDiscovered = currentEntry.kind === 'discovered';

  const chosenChoice =
    currentEntry.kind === 'discovered'
      ? currentEntry.story.choices.find((c) => c.id === currentEntry.record.chosenChoiceId)
      : undefined;

  const bookPages = useMemo(() => {
    if (currentEntry.kind !== 'discovered') return [];
    const resolutionText = currentEntry.record.resolutionText || chosenChoice?.resolutionText || '';
    const choiceVerb = currentEntry.record.choiceVerb || chosenChoice?.verb;
    const lessonMoral = currentEntry.record.lessonMoral || chosenChoice?.lessonMoral;
    return buildTaleBookPages(
      currentEntry.story.narrativeText,
      resolutionText,
      choiceVerb,
      lessonMoral
    );
  }, [currentEntry, chosenChoice]);

  const safePageIndex = Math.min(pageIndex, Math.max(0, bookPages.length - 1));
  const activePage = bookPages[safePageIndex];

  // Featured rumor shown on the single unwritten page at the back of the book
  const featuredUndiscovered =
    undiscoveredStories.length > 0
      ? undiscoveredStories[rumorOffset % undiscoveredStories.length]!
      : STORY_ADVENTURES[0]!;

  const rumorText =
    featuredUndiscovered.rumorHint ||
    `Rumor has it ${featuredUndiscovered.characters[0]?.name || 'a wandering friend'} is waiting somewhere out in your Realm with a story to share.`;

  const goToEntry = (idx: number) => {
    setCurrentEntryIndex(idx);
    setPageIndex(0);
  };

  const handlePrevEntry = () => {
    if (bookEntries.length <= 1) return;
    const prevIdx = safeEntryIndex > 0 ? safeEntryIndex - 1 : bookEntries.length - 1;
    goToEntry(prevIdx);
  };

  const handleNextEntry = () => {
    if (bookEntries.length <= 1) return;
    const nextIdx = safeEntryIndex < bookEntries.length - 1 ? safeEntryIndex + 1 : 0;
    goToEntry(nextIdx);
  };

  const handlePrevPage = () => {
    if (isDiscovered && safePageIndex > 0) {
      setPageIndex(safePageIndex - 1);
    } else {
      handlePrevEntry();
    }
  };

  const handleNextPage = () => {
    if (isDiscovered && safePageIndex < bookPages.length - 1) {
      setPageIndex(safePageIndex + 1);
    } else {
      handleNextEntry();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;
    if (dx < 0) {
      hapticLight();
      handleNextPage();
    } else {
      hapticLight();
      handlePrevPage();
    }
  };

  return (
    <Card className={cn("bg-gradient-to-br from-[#120d09] via-zinc-950 to-zinc-950 border-amber-900/40 shadow-xl overflow-hidden font-serif flex flex-col", className)}>
      {/* Leather Book Spine Header */}
      <CardHeader className="p-5 pb-4 border-b border-amber-900/30 space-y-3 shrink-0">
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
          Meet wandering creatures across your Realm to discover their stories. Every tale you experience is bound onto these pages in the order you find them.
        </CardDescription>

        {/* Chapter Switcher (Discovered tales in your order + 1 Unwritten pages entry at the back) */}
        <div className="flex items-center gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrevEntry}
            disabled={bookEntries.length <= 1}
            aria-label="Previous tale"
            className="h-9 w-9 p-0 border-amber-800/40 bg-zinc-900/80 text-amber-300 hover:bg-amber-950/50 shrink-0 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <Select
            value={currentEntry.id}
            onValueChange={(val) => {
              const idx = bookEntries.findIndex((e) => e.id === val);
              if (idx >= 0) goToEntry(idx);
            }}
          >
            <SelectTrigger className="h-9 bg-zinc-900/80 border-amber-800/40 text-amber-100 text-xs sm:text-sm font-serif flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-950 border-amber-800/50 text-amber-100 font-serif max-h-72">
              {bookEntries.map((entry) =>
                entry.kind === 'discovered' ? (
                  <SelectItem key={entry.id} value={entry.id} className="text-xs sm:text-sm">
                    {entry.story.title}
                  </SelectItem>
                ) : (
                  <SelectItem key={entry.id} value={entry.id} className="text-xs sm:text-sm italic text-amber-300/80">
                    Unwritten pages ({undiscoveredStories.length} remaining)
                  </SelectItem>
                )
              )}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleNextEntry}
            disabled={bookEntries.length <= 1}
            aria-label="Next tale"
            className="h-9 w-9 p-0 border-amber-800/40 bg-zinc-900/80 text-amber-300 hover:bg-amber-950/50 shrink-0 disabled:opacity-40"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      {/* Illuminated Weathered Parchment Leaf (Full width, 2-column spread on desktop, swipeable on mobile) */}
      <CardContent className="p-4 sm:p-6 flex-1 flex flex-col">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative bg-gradient-to-br from-[#fdfbf7] via-[#f7f0e3] to-[#ebdcb9] text-[#1c140d] rounded-2xl p-5 sm:p-8 md:p-9 shadow-[inset_0_0_24px_rgba(92,59,20,0.22),0_8px_24px_rgba(0,0,0,0.35)] border-2 border-[#b58b4c]/40 w-full flex-1 min-h-[480px] sm:min-h-[520px] flex flex-col justify-between parchment-container overflow-hidden touch-pan-y"
        >
          {/* Subtle aged inner page border */}
          <div className="absolute inset-2.5 pointer-events-none border border-[#b58b4c]/25 rounded-xl" />

          <div className="relative z-10 space-y-5 flex-1 flex flex-col justify-start">
            {currentEntry.kind === 'unwritten' ? (
              /* SINGLE UNWRITTEN PAGE AT THE BACK OF THE BOOK */
              <>
                <div className="text-center space-y-2">
                  <p
                    className="text-xs font-serif italic tracking-wide"
                    style={{ color: '#6b4c2a', textShadow: 'none' }}
                  >
                    {featuredUndiscovered.locationName}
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
                    Pages awaiting their tales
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
                      src={featuredUndiscovered.avatarImage}
                      alt={featuredUndiscovered.characters[0]?.name || 'Wandering creature'}
                      fill
                      unoptimized
                      className="object-contain p-2 opacity-30 sepia contrast-125 pointer-events-none"
                    />
                  </div>
                </div>

                {/* Illuminated Drop-Cap Rumor Hint Inked on the Page */}
                <div className="space-y-4 max-w-2xl mx-auto">
                  <DropCapParagraph text={rumorText} />
                  <p
                    className="font-serif text-sm italic text-center"
                    style={{ color: '#5c4022', textShadow: 'none' }}
                  >
                    {undiscoveredStories.length === 1
                      ? 'One final tale is still waiting to be discovered in your Realm.'
                      : `${undiscoveredStories.length} tales are still waiting to be discovered across your Realm.`}
                  </p>
                </div>

                {/* High-Contrast White-on-Emerald Action Button (White Text + White Icon) */}
                <div className="flex flex-col items-center gap-2.5 pt-2">
                  <Link href="/realm">
                    <Button
                      className="btn-rpg-emerald !text-white font-serif font-bold text-xs px-5 gap-1.5 shadow-md"
                      style={{ color: '#ffffff' }}
                    >
                      <Compass className="w-4 h-4 !text-white" stroke="#ffffff" style={{ color: '#ffffff', stroke: '#ffffff' }} />
                      <span className="!text-white" style={{ color: '#ffffff' }}>Explore the realm</span>
                    </Button>
                  </Link>

                  {undiscoveredStories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setRumorOffset((prev) => (prev + 1) % undiscoveredStories.length)}
                      className="text-xs font-serif italic hover:underline cursor-pointer opacity-75 hover:opacity-100"
                      style={{ color: '#5c3310', textShadow: 'none' }}
                    >
                      Hear another rumor
                    </button>
                  )}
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
                    {currentEntry.story.locationName}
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
                    {currentEntry.story.title}
                  </h3>

                  <div className="flex items-center justify-center gap-3 pt-1 max-w-xs mx-auto">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#b58b4c]/70" />
                    <span className="text-xs select-none" style={{ color: '#8a6230', textShadow: 'none' }}>◆</span>
                    <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#b58b4c]/70" />
                  </div>
                </div>

                {/* Illustrated Character Portraits Right on the Parchment */}
                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                  {currentEntry.story.characters.map((c, idx) => (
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
                <div className="md:columns-2 md:gap-8 space-y-4 md:space-y-0">
                  {activePage.paragraphs.map((para, idx) =>
                    idx === 0 ? (
                      <DropCapParagraph key={`open-${idx}`} text={para} className="mb-4 break-inside-avoid" />
                    ) : (
                      <p
                        key={`open-${idx}`}
                        className="font-serif leading-relaxed text-[15px] sm:text-base md:text-[17px] text-justify font-medium mb-4 break-inside-avoid"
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
                    {currentEntry.story.title}
                  </p>
                  <div className="flex items-center justify-center gap-3 max-w-[180px] mx-auto">
                    <div className="flex-1 h-px bg-[#b58b4c]/45" />
                    <span className="text-[10px] select-none" style={{ color: '#8a6230', textShadow: 'none' }}>✦</span>
                    <div className="flex-1 h-px bg-[#b58b4c]/45" />
                  </div>
                </div>

                <div className="md:columns-2 md:gap-8 space-y-4 md:space-y-0 pt-1">
                  {activePage.paragraphs.map((para, idx) => (
                    <p
                      key={`story-${idx}`}
                      className="font-serif leading-relaxed text-[15px] sm:text-base md:text-[17px] text-justify font-medium mb-4 break-inside-avoid"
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
                    {currentEntry.story.title}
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

                <div className="md:columns-2 md:gap-8 space-y-4 md:space-y-0">
                  {(activePage?.paragraphs || []).map((para, idx) =>
                    idx === 0 ? (
                      <DropCapParagraph key={`res-${idx}`} text={para} className="mb-4 break-inside-avoid" />
                    ) : (
                      <p
                        key={`res-${idx}`}
                        className="font-serif leading-relaxed text-[15px] sm:text-base md:text-[17px] text-justify font-medium mb-4 break-inside-avoid"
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

          {/* Classic Book Leaf Footer Pinned to Bottom */}
          <div className="relative z-10 mt-auto pt-4 border-t border-[#b58b4c]/30 flex flex-wrap items-center justify-between gap-2">
            {bookEntries.length > 1 || (isDiscovered && safePageIndex > 0) ? (
              <button
                type="button"
                onClick={handlePrevPage}
                className="inline-flex items-center gap-1 text-xs font-serif font-semibold hover:underline cursor-pointer opacity-80 hover:opacity-100"
                style={{ color: '#5c3310', textShadow: 'none' }}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                {isDiscovered && safePageIndex > 0 ? 'Previous page' : 'Previous tale'}
              </button>
            ) : (
              <span className="w-16" />
            )}

            <span
              className="text-xs font-serif italic"
              style={{ color: '#6b4c2a', textShadow: 'none' }}
            >
              {isDiscovered
                ? `Page ${safePageIndex + 1} of ${bookPages.length}`
                : 'Unwritten page'}
            </span>

            <div className="flex items-center gap-3">
              {currentEntry.kind === 'discovered' && activePage?.kind === 'outcome' && (
                <button
                  type="button"
                  onClick={() => setActiveStory(currentEntry.story)}
                  className="inline-flex items-center gap-1 text-xs font-serif font-semibold hover:underline cursor-pointer opacity-80 hover:opacity-100"
                  style={{ color: '#5c3310', textShadow: 'none' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Replay
                </button>
              )}

              {bookEntries.length > 1 || (isDiscovered && safePageIndex < bookPages.length - 1) ? (
                <button
                  type="button"
                  onClick={handleNextPage}
                  className="inline-flex items-center gap-1 text-xs font-serif font-semibold hover:underline cursor-pointer opacity-80 hover:opacity-100"
                  style={{ color: '#5c3310', textShadow: 'none' }}
                >
                  {isDiscovered && safePageIndex < bookPages.length - 1 ? 'Next page' : 'Next tale'}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="w-16" />
              )}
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
