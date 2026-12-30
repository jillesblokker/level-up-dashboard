"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { setUserPreference } from '@/lib/user-preferences-manager';
import { addToCharacterStat } from '@/lib/character-stats-service';
import { playSFX, SOUNDS } from '@/lib/sound-manager';
import { Music, Sparkles, Sword, Coins, Heart } from 'lucide-react';
import { hapticSuccess } from '@/lib/haptics';
import { getLocalDateKey } from '@/lib/castle-service';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

type BardSongTheme = 'valor' | 'harvest' | 'rest';

const BARD_SONG_THEMES: Array<{
  id: BardSongTheme;
  label: string;
  rewardText: string;
  icon: typeof Sword;
}> = [
  { id: 'valor', label: 'Song of valor', rewardText: '+120 XP & +1 Health potion', icon: Sword },
  { id: 'harvest', label: 'Song of harvest', rewardText: '+150 gold & +5 Focus', icon: Coins },
  { id: 'rest', label: 'Song of rest', rewardText: '+100 XP & +8 Focus', icon: Heart },
];

interface BardBallad {
  title: string;
  subtitle: string;
  verses: string[];
}

const BARD_BALLADS: BardBallad[] = [
  {
    title: "The Hearth of Valoreth",
    subtitle: "A Ballad of Rebirth & Habit Energy",
    verses: [
      "Sing hail to Sir {displayName}, of Might and of Mind,",
      "Level {level} champion, the bravest you’ll find!",
      "From rubble and mist, ancient towers arise,",
      "As daily consistency brightens the skies!"
    ]
  },
  {
    title: "The Race of Turtoisy & Sparky",
    subtitle: "A Tale of Pacing & Endurance",
    verses: [
      "Young Sparky dashed forward till sparks flickered cold,",
      "While Turtoisy strolled with his calm shell of gold!",
      "‘Jog slow,’ hummed the sage, ‘for the journey is long,’",
      "And steady small steps made the runner grow strong!"
    ]
  },
  {
    title: "The Whispers of Necrion",
    subtitle: "A Cautionary Song of the Shadow Pit",
    verses: [
      "Down deep in the chasm where broken vows sleep,",
      "Dark Necrion waits for the idle to weep!",
      "Yet kindle your streak fires and wake with the dawn,",
      "And every dark shadow is scattered and gone!"
    ]
  },
  {
    title: "Queen Valandriel’s Golden March",
    subtitle: "The Sunspire Alliance of the Iron Peaks",
    verses: [
      "From high Sunspire halls where the iron guards ride,",
      "Queen Valandriel watches our stronghold with pride!",
      "She opens the cauldrons and mountain-pass gate,",
      "For rulers who master their habits and fate!"
    ]
  },
  {
    title: "Song of the Twelve Titans",
    subtitle: "The Fellowship’s Elemental Stand",
    verses: [
      "Twelve primal calamities rage through the year,",
      "Yet allied fellowships conquer all fear!",
      "With habits as shields and with virtues ablaze,",
      "We send every beast through the vanishing haze!"
    ]
  }
];

export function TravelingBardWidget({ level = 10, displayName = 'Hero' }: { level?: number; displayName?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [balladIndex, setBalladIndex] = useState(0);
  const [selectedTheme, setSelectedTheme] = useState<BardSongTheme>('valor');

  useEffect(() => {
    try {
      const todayKey = getLocalDateKey();
      const lastDate = localStorage.getItem('pref:traveling-bard-last-date');
      if (lastDate === todayKey) {
        setIsAvailable(false);
      }
      const day = new Date().getDate();
      setBalladIndex(day % BARD_BALLADS.length);
    } catch {}
  }, []);

  const currentBallad = BARD_BALLADS[balladIndex] || BARD_BALLADS[0]!;

  const handleListenBallad = async () => {
    const todayKey = getLocalDateKey();
    localStorage.setItem('pref:traveling-bard-last-date', todayKey);
    setUserPreference('traveling-bard-last-visit', todayKey);
    setIsAvailable(false);
    setIsOpen(false);
    hapticSuccess();
    playSFX(SOUNDS.BARD_LUTE);

    if (selectedTheme === 'valor') {
      await addToCharacterStat('experience', 120, 'bard-valor');
      try {
        await fetchWithAuth('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ item: { id: 'potion-health', quantity: 1 } }),
        });
      } catch {}
      toast({
        title: "Song of valor",
        description: `Alistair performed "${currentBallad.title}": +120 XP & +1 Health potion.`,
      });
    } else if (selectedTheme === 'harvest') {
      await addToCharacterStat('gold', 150, 'bard-harvest');
      await addToCharacterStat('focus_points', 5, 'bard-harvest');
      toast({
        title: "Song of harvest",
        description: `Alistair performed "${currentBallad.title}": +150 gold & +5 Focus.`,
      });
    } else {
      await addToCharacterStat('experience', 100, 'bard-rest');
      await addToCharacterStat('focus_points', 8, 'bard-rest');
      toast({
        title: "Song of rest",
        description: `Alistair performed "${currentBallad.title}": +100 XP & +8 Focus.`,
      });
    }
  };

  const cycleBallad = () => {
    playSFX(SOUNDS.BARD_LUTE);
    setBalladIndex((prev) => (prev + 1) % BARD_BALLADS.length);
  };

  if (!isAvailable) return null;

  return (
    <>
      {/* Floating Medieval Heraldry Badge Trigger (Centered Top-Middle) */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-20 left-1/2 -translate-x-1/2 z-40 surface-card border border-amber-500/50 text-amber-200 px-4 py-2.5 rounded-full shadow-xl hover:-translate-y-0.5 hover:border-amber-400 transition-all flex items-center gap-2.5 cursor-pointer font-medieval min-h-[44px]"
      >
        <Music className="w-4 h-4 text-amber-400" />
        <span className="text-xs tracking-wider font-semibold">Traveling bard</span>
      </button>

      {/* Medieval Random Encounter Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md w-full bg-gradient-to-b from-purple-950/95 via-zinc-950 to-zinc-950 border border-purple-500/40 text-white p-0 rounded-2xl shadow-2xl overflow-hidden font-serif max-h-[85vh] flex flex-col">
          
          {/* Header Image with Overlay Badge & Floating Music Notes */}
          <div className="relative h-40 w-full shrink-0 overflow-hidden border-b border-purple-500/30">
            <Image
              src="/images/headers/realm-header.webp"
              alt="Realm Ballad"
              fill
              className="object-cover opacity-85"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/images/headers/kingdom-header.webp';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-purple-950 via-purple-950/30 to-transparent" />

            {/* Floating Music Notes Animation */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <span className="absolute top-4 left-10 text-amber-300/60 text-lg" style={{ animationDuration: '3s' }}>♪</span>
              <span className="absolute top-8 right-12 text-purple-300/70 text-xl" style={{ animationDuration: '2.4s' }}>♫</span>
              <span className="absolute top-16 left-24 text-amber-200/50 text-base" style={{ animationDuration: '2.8s' }}>♩</span>
              <span className="absolute top-6 right-28 text-purple-200/60 text-lg" style={{ animationDuration: '3.2s' }}>♬</span>
            </div>

            <Badge className="absolute top-3 left-3 bg-purple-950/90 border border-purple-400/50 text-purple-300 font-medieval text-[10px] tracking-widest px-2.5 py-1 shadow-md">
              Troubadour visit
            </Badge>

            {/* Avatar Circle centered over Header */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full border-2 border-amber-400 overflow-hidden shadow-[0_0_20px_rgba(168,85,247,0.6)] bg-zinc-900 z-10">
              <Image
                src="/images/encounters/riddle-sage.webp"
                alt="Alistair the Bard"
                fill
                className="object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/headers/allies-header.webp';
                }}
              />
            </div>
          </div>

          {/* Body Content */}
          <div className="p-5 sm:p-6 space-y-4 text-center overflow-y-auto flex-1">
            <div className="space-y-1">
              <DialogTitle className="font-medieval text-xl sm:text-2xl text-amber-300 tracking-wide leading-tight">
                Alistair the traveling bard<br />
                <span className="text-purple-300 text-sm font-serif italic">{currentBallad.title}</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-purple-300/80 font-medium">
                {currentBallad.subtitle}
              </DialogDescription>
            </div>

            {/* Ballad Poem Box */}
            <div className="bg-zinc-950/90 p-4 rounded-xl border border-purple-500/30 text-center space-y-2 relative group">
              <p className="text-amber-200 text-xs sm:text-sm italic leading-relaxed font-serif">
                {currentBallad.verses.map((v, i) => (
                  <React.Fragment key={i}>
                    {v.replace('{displayName}', displayName).replace('{level}', String(level))}
                    {i < currentBallad.verses.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </p>
            </div>

            {/* Switch ballad button */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={cycleBallad}
                className="text-xs text-amber-300 hover:text-amber-200 flex items-center gap-1.5 transition-colors underline cursor-pointer"
              >
                <span>Next ballad ({balladIndex + 1}/{BARD_BALLADS.length})</span>
              </button>
            </div>

            {/* Choose Song Theme */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {BARD_SONG_THEMES.map((theme) => {
                const Icon = theme.icon;
                const active = selectedTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedTheme(theme.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-1 ${
                      active
                        ? 'bg-amber-950/45 border-amber-400 text-amber-100'
                        : 'bg-zinc-950/80 border-zinc-800 text-zinc-400 hover:border-amber-500/40'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-amber-300' : 'text-zinc-500'}`} />
                    <span className="text-xs font-serif font-bold leading-tight">{theme.label}</span>
                    <span className="text-xs text-zinc-400 leading-tight">{theme.rewardText}</span>
                  </button>
                );
              })}
            </div>

            {/* Action Button */}
            <div className="pt-1">
              <Button
                variant="default"
                onClick={handleListenBallad}
                className="w-full font-bold text-xs min-h-[44px] rounded-xl flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Claim song</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
