'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, BookOpen, Compass, ArrowRight, CheckCircle2, AlertTriangle, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  StoryAdventure,
  StoryChoice,
  StoryOutcomeTier,
  resolveStoryAdventure,
  CompletedStoryRecord,
} from '@/lib/storybook-manager';
import { playSFX, SOUNDS } from '@/lib/sound-manager';
import { hapticSuccess, hapticLight } from '@/lib/haptics';

interface StorybookModalProps {
  isOpen: boolean;
  onClose: () => void;
  story: StoryAdventure | null;
  onCompleted?: (record: CompletedStoryRecord) => void;
}

const OUTCOME_META: Record<StoryOutcomeTier, { label: string; badgeClass: string; icon: any }> = {
  great: {
    label: 'Great outcome',
    badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50',
    icon: Sparkles,
  },
  good: {
    label: 'Good outcome',
    badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-500/50',
    icon: CheckCircle2,
  },
  bad: {
    label: 'Bit of a mishap',
    badgeClass: 'bg-zinc-900 text-zinc-300 border-zinc-600/60',
    icon: AlertTriangle,
  },
  disaster: {
    label: 'Splendid disaster',
    badgeClass: 'bg-red-950/80 text-red-300 border-red-500/50',
    icon: Flame,
  },
};

export function StorybookModal({ isOpen, onClose, story, onCompleted }: StorybookModalProps) {
  const [selectedChoice, setSelectedChoice] = useState<StoryChoice | null>(null);
  const [resolvedRecord, setResolvedRecord] = useState<CompletedStoryRecord | null>(null);
  const [isResolving, setIsResolving] = useState(false);

  if (!story) return null;

  const handleSelectChoice = async (choice: StoryChoice) => {
    setSelectedChoice(choice);
    setIsResolving(true);
    hapticLight();
    playSFX(SOUNDS.BUTTON_CLICK);

    setTimeout(async () => {
      const record = await resolveStoryAdventure(story, choice);
      setResolvedRecord(record);
      setIsResolving(false);

      if (record.outcomeTier === 'great' || record.outcomeTier === 'good') {
        hapticSuccess();
        playSFX(SOUNDS.BATTLE_WIN);
        if (record.outcomeTier === 'great' && typeof window !== 'undefined') {
          import('canvas-confetti').then(confetti => {
            confetti.default({
              particleCount: 55,
              spread: 55,
              origin: { y: 0.6 },
              colors: ['#f59e0b', '#10b981', '#3b82f6']
            });
          }).catch(() => {});
        }
      }

      if (onCompleted) {
        onCompleted(record);
      }
    }, 350);
  };

  const handleClose = () => {
    setSelectedChoice(null);
    setResolvedRecord(null);
    setIsResolving(false);
    onClose();
  };

  const outcomeTier: StoryOutcomeTier = resolvedRecord?.outcomeTier || selectedChoice?.outcomeTier || 'good';
  const outcomeMeta = OUTCOME_META[outcomeTier];
  const OutcomeIcon = outcomeMeta.icon;
  const displayResolution = resolvedRecord?.resolutionText || selectedChoice?.resolutionText || '';
  const displayMoral = resolvedRecord?.lessonMoral || selectedChoice?.lessonMoral || '';
  const displayGold = resolvedRecord?.goldReward ?? selectedChoice?.goldReward ?? 0;
  const displayVirtue = resolvedRecord?.virtuePoints ?? selectedChoice?.virtuePoints ?? 0;

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && handleClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] max-h-[90dvh] p-0 overflow-hidden flex flex-col border-2 border-amber-700/60 rounded-2xl shadow-2xl bg-[#0e131f] text-zinc-100 font-serif storybook-modal">
        {/* Parchment Storybook Cover Header */}
        <div className="relative shrink-0 bg-gradient-to-b from-[#1b140d] via-[#15100a] to-[#0e131f] p-5 pb-4 border-b border-amber-900/40">
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5 pr-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="border-amber-500/60 text-amber-300 bg-amber-950/70 font-mono text-xs px-2.5 py-0.5 font-bold shrink-0">
                {story.storyNumber}
              </Badge>
              <span className="text-xs text-amber-200/80 font-mono flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0" /> {story.locationName}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-400 shrink-0">
              <BookOpen className="w-3.5 h-3.5 text-amber-400" /> Book of tales
            </div>
          </div>

          <DialogHeader className="text-left">
            <DialogTitle
              className="story-title text-xl sm:text-2xl font-bold text-amber-200"
              style={{
                fontFamily: 'var(--font-libre-baskerville), Georgia, serif',
                textTransform: 'none',
                fontVariant: 'normal',
                letterSpacing: 'normal'
              }}
            >
              {story.title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Interactive creature storybook encounter
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Story Body Content Container */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 pb-24 sm:pb-28 space-y-6">
          {!selectedChoice ? (
            /* STAGE 1: Narrative Scene & Completely Blind Choices (zero outcome spoilers) */
            <div className="space-y-5">
              <div className="parchment-container storybook-parchment p-4 sm:p-5 rounded-2xl bg-[#fdfaf3] shadow-inner border border-amber-300/40 space-y-3 font-serif">
                {(story.dialogue && story.dialogue.length > 0
                  ? story.dialogue
                  : story.narrativeText.split('\n\n').map(para => {
                      const matched = story.characters.find(c =>
                        para.toLowerCase().includes(c.name.toLowerCase())
                      );
                      return {
                        speaker: matched ? matched.name : story.characters[0]?.name || 'Narrator',
                        speakerImage: matched ? matched.image : story.avatarImage,
                        text: para
                      };
                    })
                ).map((beat, bIdx) => (
                  <div
                    key={bIdx}
                    className="flex items-start gap-3 p-3 rounded-xl bg-[#f7f2e7] border border-amber-900/10 shadow-xs"
                  >
                    <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 border border-amber-700/40 shadow-xs overflow-hidden shrink-0 mt-0.5">
                      <Image
                        src={beat.speakerImage || story.avatarImage}
                        alt={beat.speaker}
                        fill
                        className="object-contain p-0.5"
                        unoptimized
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <span className="text-xs font-bold text-amber-950 font-serif block tracking-wide">
                        {beat.speaker}
                      </span>
                      <p
                        className="text-[#1c140d] font-serif text-sm sm:text-[15px] leading-relaxed"
                        style={{ color: '#1c140d', textShadow: 'none' }}
                      >
                        {beat.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Blind Action Choices (no virtue, coin, or risk spoilers) */}
              <div className="space-y-2.5 pt-1">
                <span className="text-xs font-mono tracking-wide font-bold text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> What do you do?
                </span>

                <div className="flex flex-col gap-2.5 pb-6">
                  {story.choices.map(choice => {
                    const choiceImg = choice.characterImage || (
                      story.characters.find(c =>
                        choice.verb.toLowerCase().includes(c.name.toLowerCase()) ||
                        choice.label.toLowerCase().includes(c.name.toLowerCase())
                      )?.image || story.avatarImage
                    );
                    const choiceName = choice.characterName || (
                      story.characters.find(c =>
                        choice.verb.toLowerCase().includes(c.name.toLowerCase()) ||
                        choice.label.toLowerCase().includes(c.name.toLowerCase())
                      )?.name || 'Creature'
                    );

                    return (
                      <button
                        key={choice.id}
                        onClick={() => handleSelectChoice(choice)}
                        disabled={isResolving}
                        className={cn(
                          "w-full text-left p-3 rounded-xl border transition-all flex items-center gap-3.5 group cursor-pointer",
                          "bg-zinc-950/90 border-amber-700/40 hover:border-amber-400 hover:bg-amber-950/20 hover:shadow-[0_0_15px_rgba(245,158,11,0.2)]",
                          isResolving && "opacity-50 pointer-events-none"
                        )}
                      >
                        <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-amber-900/90 via-amber-950 to-zinc-950 border-2 border-amber-400/80 shadow-[0_2px_10px_rgba(0,0,0,0.7)] flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 group-hover:border-amber-300 transition-all p-0.5">
                          <div className="relative w-full h-full rounded-lg overflow-hidden bg-zinc-950/80">
                            <Image
                              src={choiceImg}
                              alt={choiceName}
                              fill
                              className="object-contain p-0.5"
                              unoptimized
                            />
                          </div>
                        </div>

                        <div className="space-y-0.5 flex-1 min-w-0">
                          <span className="font-bold text-sm text-amber-300 font-serif group-hover:text-amber-200 block">
                            {choice.verb}
                          </span>
                          <p className="text-xs text-zinc-300 font-sans leading-snug">
                            {choice.label}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 text-[11px] font-mono text-amber-400 shrink-0 self-center">
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* STAGE 2: Outcome Reveal & Dry Humor Resolution */
            <div className="space-y-5 animate-in fade-in zoom-in-95 duration-300 pb-6">
              <div className="flex items-center justify-between p-2.5 px-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-zinc-950 border border-amber-400/60 shadow-xs shrink-0">
                    <Image
                      src={selectedChoice.characterImage || story.avatarImage}
                      alt={selectedChoice.characterName || 'Creature'}
                      fill
                      className="object-contain p-0.5"
                      unoptimized
                    />
                  </div>
                  <span className="text-xs text-zinc-300 font-sans truncate">
                    You chose: <strong className="text-amber-300 font-serif">{selectedChoice.verb}</strong>
                  </span>
                </div>
                {!isResolving && (
                  <Badge variant="outline" className={cn("text-[10px] font-mono font-bold shrink-0 inline-flex items-center gap-1", outcomeMeta.badgeClass)}>
                    <OutcomeIcon className="w-3 h-3" />
                    {outcomeMeta.label}
                  </Badge>
                )}
              </div>

              {/* Resolution Text (Parchment) */}
              <div className="parchment-container storybook-parchment p-5 sm:p-6 rounded-xl bg-[#fdfaf3] shadow-inner border border-amber-300/40 space-y-3 font-serif text-sm sm:text-base leading-relaxed">
                {displayResolution.split('\n\n').map((paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-[#1c140d] font-serif leading-relaxed"
                    style={{ color: '#1c140d', textShadow: 'none' }}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Moral Callout */}
              {displayMoral && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/50 via-zinc-950 to-zinc-950 border border-amber-600/35 space-y-1 shadow-md">
                  <span className="text-[10px] font-mono font-bold text-amber-400 block">
                    Note in the margin
                  </span>
                  <p className="text-xs text-amber-100/90 font-sans italic leading-relaxed">
                    &ldquo;{displayMoral}&rdquo;
                  </p>
                </div>
              )}

              {/* Outcome Rewards / Penalty Summary */}
              {!isResolving && (
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-amber-700/40 flex items-center justify-around text-center">
                  <div>
                    <span className="text-[10px] font-mono text-zinc-400 block">House cup virtue</span>
                    <span className={cn("text-sm font-bold font-mono", displayVirtue > 0 ? "text-emerald-400" : "text-zinc-500")}>
                      {displayVirtue > 0 ? `+${displayVirtue} ${selectedChoice.virtueType}` : 'None gained'}
                    </span>
                  </div>
                  <div className="h-7 w-px bg-zinc-800" />
                  <div>
                    <span className="text-[10px] font-mono text-zinc-400 block">Realm treasury</span>
                    <span className={cn(
                      "text-sm font-bold font-mono",
                      displayGold > 0 ? "text-amber-400" : displayGold < 0 ? "text-red-400" : "text-zinc-500"
                    )}>
                      {displayGold > 0 ? `+${displayGold} gold` : displayGold < 0 ? `${displayGold} gold` : '0 gold'}
                    </span>
                  </div>
                </div>
              )}

              <Button
                onClick={handleClose}
                disabled={isResolving}
                className="w-full h-11 btn-rpg-emerald font-serif font-bold text-sm rounded-xl shadow-lg transition-all"
              >
                Save to book of tales
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
