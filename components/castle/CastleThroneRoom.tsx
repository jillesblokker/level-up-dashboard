'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { CastleRoomArtwork } from './CastleRoomArtwork';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Crown, ScrollText, Flame, CheckCircle2, Scale, Sparkles } from 'lucide-react';
import {
  getDailyThroneDilemma,
  getLocalDateKey,
  ROYAL_DECREES,
  type CastleState,
  type RoyalDecreeId,
} from '@/lib/castle-service';

const PetitionsTab = dynamic(
  () => import('@/components/quests/petitions-tab').then((m) => m.PetitionsTab),
  { ssr: false }
);

interface CastleThroneRoomProps {
  castleState: CastleState;
  playerLevel: number;
  onProclaimDecree: (decreeId: RoyalDecreeId) => void;
  onResolveDilemma: (choice: 'safe' | 'bold') => void;
  onOpenSecretFireplace: () => void;
  onInspectThrones: () => void;
}

export function CastleThroneRoom({
  castleState,
  playerLevel,
  onProclaimDecree,
  onResolveDilemma,
  onOpenSecretFireplace,
  onInspectThrones,
}: CastleThroneRoomProps) {
  const router = useRouter();
  const [courtOpen, setCourtOpen] = useState(false);
  const todayKey = getLocalDateKey();
  const activeDecreeId =
    castleState.dailyDecree?.date === todayKey ? castleState.dailyDecree.id : null;
  const todaysDilemma = getDailyThroneDilemma(todayKey);
  const resolvedDilemma =
    castleState.dailyDilemma?.date === todayKey ? castleState.dailyDilemma : null;

  return (
    <div className="space-y-5">
      <CastleRoomArtwork
        imageSrc="/images/castle/room-throne.webp"
        roomTitle="The throne room"
        roomSubtitle="The restored seat of Valoreth Keep."
        painting={{
          characterName: 'King Valoreth & Queen Valandriel',
          paintingTitle: 'The Twin Crowns of Restoration',
          inscription:
            'Painted on the evening the seventh key turned in the great lock. Together they ruled not by grand speeches, but by keeping small promises every single morning.',
          x: 18,
          y: 40,
        }}
        hiddenHotspots={[
          {
            id: 'fireplace',
            label: castleState.discoveredReadingRoom
              ? 'Slip behind the hearth'
              : 'Inspect the stone fireplace',
            x: 86,
            y: 66,
            widthPct: 14,
            heightPct: 28,
            onActivate: onOpenSecretFireplace,
          },
          {
            id: 'thrones',
            label: 'Inspect the twin thrones',
            x: 57,
            y: 56,
            widthPct: 16,
            heightPct: 22,
            usedToday: castleState.easterEggLastUsed['thrones'] === todayKey,
            onActivate: onInspectThrones,
          },
        ]}
      />

      {/* Daily Royal Decree — Choose 1 Realm-Wide Stance per Day */}
      <Card className="surface-card border-amber-500/35 p-5 rounded-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-base font-serif font-bold text-amber-200">
              Daily royal decree
            </h3>
          </div>
          <span className="text-xs font-mono text-stone-400">
            {activeDecreeId ? 'Active today' : 'Choose 1 stance for today'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {ROYAL_DECREES.map((decree) => {
            const isActive = activeDecreeId === decree.id;
            const lockedOut = Boolean(activeDecreeId && !isActive);
            return (
              <div
                key={decree.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 h-full transition-all ${
                  isActive
                    ? 'bg-amber-950/35 border-amber-400/70'
                    : 'bg-zinc-950/70 border-stone-800'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-serif font-bold text-sm text-stone-100">
                      {decree.title}
                    </span>
                    {isActive && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    {decree.effect}
                  </p>
                </div>

                <Button
                  type="button"
                  variant={isActive ? 'secondary' : 'default'}
                  disabled={Boolean(activeDecreeId)}
                  onClick={() => onProclaimDecree(decree.id)}
                  className="w-full min-h-[40px] rounded-xl text-xs mt-auto"
                >
                  {isActive ? 'Active' : lockedOut ? 'Sealed' : 'Proclaim'}
                </Button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Daily Throne Dilemma — Safe Steady Reward vs. Bold Medieval Twist */}
      <Card className="surface-card border-amber-500/30 p-5 rounded-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-base font-serif font-bold text-amber-200">
              {todaysDilemma.title}
            </h3>
          </div>
          <span className="text-xs font-mono text-stone-400">
            {resolvedDilemma ? 'Resolved today' : 'Daily court dilemma'}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
          {todaysDilemma.prompt}
        </p>

        {resolvedDilemma ? (
          <div className="p-4 rounded-xl surface-well border border-amber-500/25 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {resolvedDilemma.choice === 'bold'
                  ? resolvedDilemma.wasTwist
                    ? 'Unexpected twist'
                    : 'Bold gamble paid off'
                  : 'Steady judgment'}
              </span>
              <span className="text-xs font-mono text-emerald-300">
                {resolvedDilemma.rewardSummary}
              </span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              {resolvedDilemma.outcomeText}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl surface-well flex flex-col justify-between gap-3 h-full">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-stone-100">
                  {todaysDilemma.safeLabel}
                </p>
                <p className="text-xs text-stone-400">{todaysDilemma.safeHint}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => onResolveDilemma('safe')}
                className="w-full min-h-[40px] rounded-xl text-xs mt-auto"
              >
                Play safe
              </Button>
            </div>
            <div className="p-3.5 rounded-xl surface-well border border-amber-500/30 flex flex-col justify-between gap-3 h-full">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-amber-200">
                  {todaysDilemma.boldLabel}
                </p>
                <p className="text-xs text-amber-300/80">{todaysDilemma.boldHint}</p>
              </div>
              <Button
                type="button"
                variant="default"
                onClick={() => onResolveDilemma('bold')}
                className="w-full min-h-[40px] rounded-xl text-xs mt-auto"
              >
                Take gamble
              </Button>
            </div>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Royal Petitions & Governance */}
        <Card className="surface-card border-stone-800 p-5 rounded-2xl flex flex-col justify-between gap-4 h-full">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-base font-serif font-bold text-amber-200">
                Royal court &amp; petitions
              </h3>
            </div>
            <p className="text-xs font-sans text-stone-400 leading-relaxed">
              Citizens bring daily dilemmas before the throne. Your decrees shape realm morale, gold, and the royal chronicle.
            </p>
          </div>
          <Button
            type="button"
            variant="default"
            onClick={() => setCourtOpen(true)}
            className="w-full min-h-[44px] rounded-xl mt-auto"
          >
            Hold court
          </Button>
        </Card>

        {/* Royal Seal & Hearth Curiosity */}
        <Card className="surface-card border-stone-800 p-5 rounded-2xl flex flex-col justify-between gap-4 h-full">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-base font-serif font-bold text-amber-200">
                Sovereign standing
              </h3>
            </div>
            <p className="text-xs font-sans text-stone-400 leading-relaxed">
              Ruler level <span className="font-mono text-amber-300 font-semibold">{playerLevel}</span>.{' '}
              {castleState.discoveredReadingRoom
                ? 'You know the hidden latch inside the eastern hearthstone.'
                : 'The twin thrones stand firm above the restored flagstones of the hall.'}
            </p>
          </div>

          {castleState.discoveredReadingRoom ? (
            <Button
              type="button"
              variant="outline"
              onClick={onOpenSecretFireplace}
              className="w-full min-h-[44px] rounded-xl mt-auto"
            >
              <Flame className="w-4 h-4" />
              <span>Enter study</span>
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/character')}
              className="w-full min-h-[44px] rounded-xl mt-auto"
            >
              View hero
            </Button>
          )}
        </Card>
      </div>

      {/* Interactive Royal Court Petitions Modal */}
      <Dialog open={courtOpen} onOpenChange={setCourtOpen}>
        <DialogContent className="w-[95vw] sm:max-w-4xl bg-zinc-950 border-amber-500/40 text-stone-100 max-h-[88dvh] overflow-y-auto custom-scrollbar p-4 sm:p-6 rounded-2xl">
          <DialogHeader className="pb-2 border-b border-amber-900/30">
            <DialogTitle className="font-serif text-xl text-amber-200 flex items-center gap-2">
              <ScrollText className="w-5 h-5 text-amber-400" />
              <span>Royal court &amp; petitions</span>
            </DialogTitle>
          </DialogHeader>
          <div className="pt-2">
            <PetitionsTab />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
