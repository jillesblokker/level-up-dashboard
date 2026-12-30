'use client';

import React, { useState } from 'react';
import { CastleRoomArtwork } from './CastleRoomArtwork';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  KeyRound,
  Lock,
  Sparkles,
} from 'lucide-react';
import {
  getDailyVaultCipher,
  VAULT_CIPHERS,
} from '@/lib/castle-constellations';
import {
  getLocalDateKey,
  getWeekKey,
  type CastleState,
} from '@/lib/castle-service';

export interface SimpleQuestOption {
  id: string;
  title: string;
  category?: string;
  completedToday?: boolean;
}

interface CastleHiddenReadingRoomProps {
  castleState: CastleState;
  dailyQuests: SimpleQuestOption[];
  hasKnowledgeOrWellnessToday: boolean;
  onReturnToThrone: () => void;
  onSetHearthOath: (quest: SimpleQuestOption) => void;
  onLogHearthOathDay: () => void;
  onSolveVaultCipher: (cipherId: string) => void;
  onPullDustyTome: () => void;
}

export function CastleHiddenReadingRoom({
  castleState,
  dailyQuests,
  hasKnowledgeOrWellnessToday,
  onReturnToThrone,
  onSetHearthOath,
  onLogHearthOathDay,
  onSolveVaultCipher,
  onPullDustyTome,
}: CastleHiddenReadingRoomProps) {
  const todayKey = getLocalDateKey();
  const currentWeek = getWeekKey();
  const dailyCipher = getDailyVaultCipher();
  const cipherSolvedToday = castleState.vaultCipher.lastSolvedDate === todayKey;
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [wrongAttempt, setWrongAttempt] = useState<boolean>(false);
  const [pickingOath, setPickingOath] = useState<boolean>(false);

  const activeOath =
    castleState.hearthOath && castleState.hearthOath.weekKey === currentWeek
      ? castleState.hearthOath
      : null;
  const oathLoggedToday = activeOath
    ? activeOath.completedDays.includes(todayKey)
    : false;
  const oathCount = activeOath ? activeOath.completedDays.length : 0;
  const linkedQuestCompletedToday = Boolean(
    activeOath &&
      dailyQuests.some((q) => q.id === activeOath.questId && q.completedToday)
  );
  const unlockedLore = VAULT_CIPHERS.filter((c) =>
    castleState.vaultCipher.unlockedLoreIds.includes(c.id)
  );
  const keyFragmentsUnlocked = Math.floor(unlockedLore.length / 3);

  const handleAnswerCipher = (idx: number) => {
    setSelectedOption(idx);
    if (idx === dailyCipher.correctIndex) {
      setWrongAttempt(false);
      onSolveVaultCipher(dailyCipher.id);
    } else {
      setWrongAttempt(true);
    }
  };

  return (
    <div className="space-y-5">
      {/* Secret Passage Return Strip */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-zinc-950/90 px-4 py-2.5">
        <span className="text-xs font-serif text-amber-200">
          Secret study behind the Throne Room fireplace
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onReturnToThrone}
          className="h-8 px-3 text-xs rounded-lg"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return through hearth</span>
        </Button>
      </div>

      <CastleRoomArtwork
        imageSrc="/images/castle/room-reading.webp"
        roomTitle="The hidden reading room"
        roomSubtitle="A quiet candlelit sanctuary where Sage Owl preserves the kingdom's oldest oaths and lost-key fragments."
        painting={{
          characterName: 'Sage Owl',
          paintingTitle: 'Archivist of the Unfinished',
          inscription:
            'While storms shook the outer walls, Sage Owl stayed behind the hearthstone, copying every forgotten ledger by candlelight so Thrivehaven would remember who it was.',
          x: 64,
          y: 36,
        }}
        hiddenHotspots={[
          {
            id: 'tome',
            label: 'Pull a tilted leather tome',
            x: 86,
            y: 48,
            widthPct: 16,
            heightPct: 30,
            usedToday: castleState.easterEggLastUsed['tome'] === todayKey,
            onActivate: onPullDustyTome,
          },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Weekly Oath of the Hearth */}
        <Card className="bg-zinc-950/85 border-amber-500/30 p-5 rounded-2xl flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="text-base font-serif font-bold text-amber-200">
                  Weekly oath of the hearth
                </h3>
              </div>
              <span className="text-xs font-mono text-amber-300">
                {oathCount} / 5 days
              </span>
            </div>

            {activeOath && !pickingOath ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 space-y-1.5">
                  <div className="text-xs font-sans text-stone-400">
                    Keystone habit for {currentWeek}
                  </div>
                  <div className="text-sm font-serif font-bold text-stone-100">
                    {activeOath.questTitle}
                  </div>
                  <Progress
                    value={Math.min(100, Math.round((oathCount / 5) * 100))}
                    className="h-2 bg-stone-900 mt-2"
                  />
                </div>

                {activeOath.sealed ? (
                  <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/35 rounded-xl px-3 py-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Weekly oath sealed. Archivist bonus awarded.</span>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      type="button"
                      variant={oathLoggedToday ? 'secondary' : 'default'}
                      disabled={oathLoggedToday}
                      onClick={onLogHearthOathDay}
                      className="w-full sm:flex-1 min-h-[44px] rounded-xl"
                    >
                      {oathLoggedToday
                        ? 'Claimed today'
                        : linkedQuestCompletedToday
                          ? 'Claim oath (+35g)'
                          : 'Seal day'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setPickingOath(true)}
                      className="w-full sm:w-auto min-h-[44px] rounded-xl"
                    >
                      Change
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs font-sans text-stone-400">
                  Choose one daily quest as your weekly keystone oath. Complete it on 5 days this week for +150 gold and +75 exp.
                </p>
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {dailyQuests.length > 0 ? (
                    dailyQuests.slice(0, 8).map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          onSetHearthOath(q);
                          setPickingOath(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-amber-500/50 text-xs font-serif text-stone-100 transition-colors"
                      >
                        {q.title}
                      </button>
                    ))
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onSetHearthOath({
                          id: 'custom-focus-oath',
                          title: 'Complete my morning focus routine',
                        });
                        setPickingOath(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg bg-stone-900/90 hover:bg-stone-800 border border-stone-800 hover:border-amber-500/50 text-xs font-serif text-stone-100"
                    >
                      Complete my morning focus routine
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* 2. Daily Vault Cipher Minigame */}
        <Card className="bg-zinc-950/85 border-stone-800 p-5 rounded-2xl flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className="text-base font-serif font-bold text-amber-200">
                  Daily vault cipher
                </h3>
              </div>
              <span className="text-xs font-mono text-stone-400">
                {unlockedLore.length} / {VAULT_CIPHERS.length} pages · {keyFragmentsUnlocked} key{keyFragmentsUnlocked === 1 ? '' : 's'}
              </span>
            </div>

            {cipherSolvedToday ? (
              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/35 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-serif font-bold text-emerald-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{dailyCipher.lorePageTitle}</span>
                </div>
                <p className="text-xs font-serif italic text-stone-200 leading-relaxed">
                  &ldquo;{dailyCipher.lorePageText}&rdquo;
                </p>
              </div>
            ) : !hasKnowledgeOrWellnessToday ? (
              <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 flex items-start gap-3">
                <Lock className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                <p className="text-xs font-sans text-stone-400 leading-relaxed">
                  Complete at least 1 Knowledge or Wellness habit today to unlock Sage Owl&apos;s daily cipher (+50 gold, +25 exp, and a hidden lore fragment).
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-serif italic text-stone-100 leading-relaxed bg-stone-950 p-3.5 rounded-xl border border-stone-800">
                  &ldquo;{dailyCipher.riddle}&rdquo;
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {dailyCipher.options.map((opt, idx) => (
                    <Button
                      key={opt}
                      type="button"
                      variant={selectedOption === idx && wrongAttempt ? 'destructive' : 'secondary'}
                      onClick={() => handleAnswerCipher(idx)}
                      className="h-10 rounded-xl text-xs justify-start px-3"
                    >
                      {opt}
                    </Button>
                  ))}
                </div>
                {wrongAttempt && (
                  <p className="text-xs text-rose-400">
                    Not quite — Sage Owl taps the ledger gently. Try another answer.
                  </p>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
