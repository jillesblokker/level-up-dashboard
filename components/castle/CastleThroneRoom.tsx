'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { CastleRoomArtwork } from './CastleRoomArtwork';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Crown, ScrollText, Flame } from 'lucide-react';
import { getLocalDateKey, type CastleState } from '@/lib/castle-service';

const PetitionsTab = dynamic(
  () => import('@/components/quests/petitions-tab').then((m) => m.PetitionsTab),
  { ssr: false }
);

interface CastleThroneRoomProps {
  castleState: CastleState;
  playerLevel: number;
  onOpenSecretFireplace: () => void;
  onInspectThrones: () => void;
}

export function CastleThroneRoom({
  castleState,
  playerLevel,
  onOpenSecretFireplace,
  onInspectThrones,
}: CastleThroneRoomProps) {
  const router = useRouter();
  const [courtOpen, setCourtOpen] = useState(false);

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
            usedToday: castleState.easterEggLastUsed['thrones'] === getLocalDateKey(),
            onActivate: onInspectThrones,
          },
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Royal Petitions & Governance */}
        <Card className="bg-zinc-950/85 border-stone-800 p-5 rounded-2xl flex flex-col justify-between gap-4">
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
            className="w-full h-10 rounded-xl"
          >
            Hold royal court
          </Button>
        </Card>

        {/* Royal Seal & Hearth Curiosity */}
        <Card className="bg-zinc-950/85 border-stone-800 p-5 rounded-2xl flex flex-col justify-between gap-4">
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
              className="w-full h-10 rounded-xl"
            >
              <Flame className="w-4 h-4" />
              <span>Enter hidden reading room</span>
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/character')}
              className="w-full h-10 rounded-xl"
            >
              Inspect royal vault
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
