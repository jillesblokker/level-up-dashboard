"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ALL_RUNES,
  RuneDefinition,
  CipherLetter,
  CIPHER_WORDS,
  CIPHER_SENTENCE,
  getCipherProgress,
  isCipherSolved,
  getCollectedRuneIds,
  getCollectedPlacements,
  RUNE_COLLECTED_EVENT,
  WORD_HUNT_TIERS,
  WordHuntTier,
  letterToRuneSymbol,
  isLetterUnlocked,
  getInscribedWords,
  getInscribedTiersProgress,
  inscribeWord,
  RUNE_WORD_INSCRIBED_EVENT,
  INSCRIBED_WORDS_STORAGE_KEY,
  CRYPTO_UNLOCKED_STORAGE_KEY,
} from '@/lib/runes-service';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sparkles,
  Trophy,
  Compass,
  Lock,
  Unlock,
  RotateCcw,
  Volume2,
  Shield,
  Eye,
  EyeOff,
  BookOpen,
  KeyRound,
  CheckCircle2,
  Feather,
  Send,
  Delete,
  HelpCircle,
  Star,
  Zap,
  Crosshair,
  Sword,
  Coins,
  ArrowUpRight,
} from 'lucide-react';
import { playSFX } from '@/lib/sound-manager';
import { hapticLight, hapticMedium, hapticSuccess } from '@/lib/haptics';
import { toast } from '@/components/ui/use-toast';
import { setUserPreference, getUserPreference } from '@/lib/user-preferences-manager';
import { updateCharacterStats, getCharacterStats } from '@/lib/character-stats-service';
import { spendGold } from '@/lib/gold-manager';
import { useCreatureStore } from '@/stores/creatureStore';
import { useCitizensStore } from '@/stores/citizensStore';

const CIPHER_CLAIMED_KEY = 'thrivehaven_runic_cipher_claimed';
const REVEALED_RUNES_KEY = 'revealed_rune_hints';
const RUNE_REVEAL_COST = 250;

export function CodexOfRunesTab() {
  const [unlockedRuneIds, setUnlockedRuneIds] = useState<string[]>([]);
  const [collectedPlacements, setCollectedPlacements] = useState<string[]>([]);
  const [activeRuneModal, setActiveRuneModal] = useState<RuneDefinition | null>(null);
  const [selectedAett, setSelectedAett] = useState<'all' | 'freyr' | 'heimdall' | 'tyr'>('all');
  const [showFullDecryption, setShowFullDecryption] = useState<boolean>(false);
  const [showAlphabetKey, setShowAlphabetKey] = useState<boolean>(false);
  const [isCipherClaimed, setIsCipherClaimed] = useState<boolean>(false);

  // Word hunt / Long Codex state
  const [inscribedWords, setInscribedWords] = useState<string[]>([]);
  const [inputWord, setInputWord] = useState<string>('');
  const [isCryptoClaimed, setIsCryptoClaimed] = useState<boolean>(false);
  const [isCryptoCardFlipped, setIsCryptoCardFlipped] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<'runes' | 'cipher' | 'word-hunt'>('runes');
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Secret long-press reveal state for undiscovered runes
  const [revealedRuneIds, setRevealedRuneIds] = useState<string[]>([]);
  const [holdingRuneId, setHoldingRuneId] = useState<string | null>(null);
  const [promptRuneId, setPromptRuneId] = useState<string | null>(null);
  const [revealingRuneId, setRevealingRuneId] = useState<string | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const refreshState = () => {
    setUnlockedRuneIds(getCollectedRuneIds());
    setCollectedPlacements(getCollectedPlacements());
    setInscribedWords(getInscribedWords());
  };

  useEffect(() => {
    refreshState();

    // Check if cipher reward was claimed and hydrate revealed rune hints
    try {
      const localClaimed = localStorage.getItem(CIPHER_CLAIMED_KEY) === 'true';
      setIsCipherClaimed(localClaimed);

      const cryptoClaimed = localStorage.getItem(CRYPTO_UNLOCKED_STORAGE_KEY) === 'true';
      setIsCryptoClaimed(cryptoClaimed);

      const rawRevealed = localStorage.getItem(REVEALED_RUNES_KEY);
      if (rawRevealed) {
        const parsed = JSON.parse(rawRevealed);
        if (Array.isArray(parsed)) setRevealedRuneIds(parsed.filter((id) => typeof id === 'string'));
      }

      getUserPreference(CIPHER_CLAIMED_KEY).then((val) => {
        if (val === true) setIsCipherClaimed(true);
      }).catch(() => {});

      getUserPreference(CRYPTO_UNLOCKED_STORAGE_KEY).then((val) => {
        if (val === true) setIsCryptoClaimed(true);
      }).catch(() => {});

      getUserPreference(REVEALED_RUNES_KEY).then((val) => {
        if (Array.isArray(val)) {
          setRevealedRuneIds((prev) => Array.from(new Set([...prev, ...val.filter((id) => typeof id === 'string')])));
        }
      }).catch(() => {});
    } catch {}

    const handleUpdate = () => {
      refreshState();
    };

    window.addEventListener(RUNE_COLLECTED_EVENT, handleUpdate);
    window.addEventListener(RUNE_WORD_INSCRIBED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(RUNE_COLLECTED_EVENT, handleUpdate);
      window.removeEventListener(RUNE_WORD_INSCRIBED_EVENT, handleUpdate);
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };
  }, []);

  const totalRunes = ALL_RUNES.length;
  const unlockedCount = unlockedRuneIds.length;
  const progressPercent = (unlockedCount / totalRunes) * 100;
  const isMaster = unlockedCount === totalRunes;

  // Cipher calculation
  const cipherProgress = getCipherProgress(unlockedRuneIds);
  const cipherSolved = isCipherSolved(unlockedRuneIds);

  // Long codex / Word hunt progress
  const wordHuntProgress = getInscribedTiersProgress();
  const allWordTiersComplete = wordHuntProgress.isAllComplete;

  // If all tiers complete, automatically ensure Crypto is unlocked in creature store & citizens
  useEffect(() => {
    if (allWordTiersComplete) {
      try {
        useCreatureStore.getState().discoverCreature('019');
        useCitizensStore.getState().addCitizenById('019');
      } catch (e) {
        console.error(e);
      }
    }
  }, [allWordTiersComplete]);

  const filteredRunes = selectedAett === 'all'
    ? ALL_RUNES
    : ALL_RUNES.filter((r) => r.aett === selectedAett);

  // Alphabetical list of runes for translation key (A–Z)
  const alphabetRunes = [...ALL_RUNES].sort((a, b) => a.letter.localeCompare(b.letter));

  const cancelRuneHold = () => {
    setHoldingRuneId(null);
    startPosRef.current = null;
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handleRunePointerDown = (e: React.PointerEvent, runeId: string, canReveal: boolean) => {
    if (!canReveal || promptRuneId === runeId) return;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    setHoldingRuneId(runeId);
    holdTimerRef.current = setTimeout(() => {
      suppressClickRef.current = true;
      setHoldingRuneId(null);
      setPromptRuneId(runeId);
      try { hapticLight(); } catch {}
    }, 650);
  };

  const handleRunePointerMove = (e: React.PointerEvent) => {
    if (!startPosRef.current) return;
    const dx = Math.abs(e.clientX - startPosRef.current.x);
    const dy = Math.abs(e.clientY - startPosRef.current.y);
    if (dx > 12 || dy > 12) {
      cancelRuneHold();
    }
  };

  const handleRevealRune = async (e: React.MouseEvent, runeId: string) => {
    e.stopPropagation();
    if (revealingRuneId) return;
    const stats = getCharacterStats();
    if ((stats?.gold || 0) < RUNE_REVEAL_COST) {
      toast({
        title: 'Not enough gold',
        description: `You need ${RUNE_REVEAL_COST} gold to reveal this rune location.`,
        variant: 'destructive',
      });
      return;
    }

    setRevealingRuneId(runeId);
    try {
      const ok = await spendGold(RUNE_REVEAL_COST, 'secret-rune-hint', { silent: true });
      if (!ok) return;

      const next = Array.from(new Set([...revealedRuneIds, runeId]));
      setRevealedRuneIds(next);
      try {
        localStorage.setItem(REVEALED_RUNES_KEY, JSON.stringify(next));
      } catch {}
      setUserPreference(REVEALED_RUNES_KEY, next).catch(() => {});
      setPromptRuneId(null);
      playSFX('achievement');
      hapticSuccess();
    } finally {
      setRevealingRuneId(null);
    }
  };

  const handleRuneClick = (rune: RuneDefinition, isUnlocked: boolean) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (promptRuneId === rune.id) return;
    if (isUnlocked) {
      playSFX('achievement');
      hapticSuccess();
      setActiveRuneModal(rune);
    } else if (revealedRuneIds.includes(rune.id)) {
      const places = rune.placements.map((p) => p.label).join(', ');
      toast({
        title: `${rune.name} location revealed`,
        description: `Look in: ${places}.`,
      });
    } else {
      toast({
        title: `Undiscovered rune (${rune.aettLabel})`,
        description: rune.hint,
      });
    }
  };

  const handleLetterTileClick = (letterItem: CipherLetter, isUnlocked: boolean) => {
    const runeDef = ALL_RUNES.find((r) => r.id === letterItem.runeId);
    playSFX('streak');
    hapticLight();

    if (isUnlocked && runeDef) {
      toast({
        title: `${letterItem.symbol} = "${letterItem.letter}" (${letterItem.name})`,
        description: `${runeDef.meaning}. Connected in your codex.`,
      });
    } else if (runeDef) {
      toast({
        title: `Veiled letter: "${letterItem.letter}"`,
        description: `Corresponds to ${letterItem.name} (${letterItem.symbol}). Find its hiding place in the realm to illuminate it.`,
      });
    }
  };

  const handleClaimCipherReward = async () => {
    if (isCipherClaimed || !cipherSolved) return;

    playSFX('achievement');
    hapticSuccess();
    setIsCipherClaimed(true);

    try {
      localStorage.setItem(CIPHER_CLAIMED_KEY, 'true');
      await setUserPreference(CIPHER_CLAIMED_KEY, true);

      // Award 300 gold, 500 XP, and legendary title
      const currentStats = getCharacterStats();
      updateCharacterStats({
        gold: (currentStats.gold || 0) + 300,
        experience: (currentStats.experience || 0) + 500,
        title: 'Cipherbreaker of the ancients',
      }, 'runic_cipher_solved');

      toast({
        title: '✦ Ancient blessing bestowed ✦',
        description: 'Necrion recognizes your wisdom. You received +300 gold, +500 exp, and the title "Cipherbreaker of the ancients".',
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Submit word into the long codex
  const handleSubmitWord = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const word = inputWord.trim().toUpperCase();
    if (!word) {
      toast({
        title: 'Empty inscription',
        description: 'Enter a word using the runes to inscribe it into the codex.',
      });
      return;
    }

    // Check if player has discovered the runes for all letters in this word
    const lockedLetters = Array.from(new Set(word.split(''))).filter(
      (c) => !isLetterUnlocked(c, unlockedRuneIds)
    );

    if (lockedLetters.length > 0) {
      hapticMedium();
      toast({
        title: 'Undiscovered runes',
        description: `You have not yet discovered the rune for letter ${lockedLetters.join(', ')}. Find the corresponding runes across Thrivehaven to inscribe this word!`,
        variant: 'destructive',
      });
      return;
    }

    const res = await inscribeWord(word);
    if (res.success && res.tier) {
      playSFX('achievement');
      hapticSuccess();
      setInputWord('');
      setInscribedWords(getInscribedWords());

      if (res.allTiersComplete) {
        useCreatureStore.getState().discoverCreature('019');
        useCitizensStore.getState().addCitizenById('019');
        toast({
          title: '✦ The long codex is complete! ✦',
          description: `All eight tiers from shortest to longest have been carved! Crypto the crocodile guardian awakens and joins your citizens!`,
        });
      } else {
        toast({
          title: `✦ Word carved: ${res.word} ✦`,
          description: `${res.tier.label} unsealed! (${res.completedTiersCount} of ${res.totalTiers} tiers completed)`,
        });
      }
    } else if (res.alreadyInscribed) {
      playSFX('streak');
      hapticMedium();
      toast({
        title: 'Already carved',
        description: `The word "${word}" is already recorded in your long codex.`,
      });
    } else {
      hapticMedium();
      toast({
        title: 'The runes remain silent',
        description: `"${word}" does not resonate with Necrion's prophecy. Inspect the cipher above for clues!`,
      });
    }
  };

  const handleClearInput = () => {
    setInputWord('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleAppendLetter = (char: string) => {
    if (inputWord.length >= 10) return;
    hapticLight();
    playSFX('click');
    setInputWord((prev) => (prev + char).slice(0, 10));
  };

  const handleClaimCryptoReward = async () => {
    if (isCryptoClaimed || !allWordTiersComplete) return;

    playSFX('achievement');
    hapticSuccess();
    setIsCryptoClaimed(true);

    try {
      localStorage.setItem(CRYPTO_UNLOCKED_STORAGE_KEY, 'true');
      await setUserPreference(CRYPTO_UNLOCKED_STORAGE_KEY, true);

      // Award 500 gold, 1000 XP, and Keeper of Crypto title
      const currentStats = getCharacterStats();
      updateCharacterStats({
        gold: (currentStats.gold || 0) + 500,
        experience: (currentStats.experience || 0) + 1000,
        title: 'Keeper of Crypto',
      }, 'crypto_creature_unlocked');

      useCreatureStore.getState().discoverCreature('019');
      useCitizensStore.getState().addCitizenById('019');

      toast({
        title: '✦ Crocodile guardian Crypto awakened! ✦',
        description: 'Crypto has joined your citizens and creature collection! You received +500 gold, +1000 exp, and the title "Keeper of Crypto".',
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetRunes = async () => {
    if (confirm('Reset all collected runes so you can discover them again throughout the realm?')) {
      try {
        localStorage.removeItem('thrivehaven_collected_rune_placements');
        localStorage.removeItem(CIPHER_CLAIMED_KEY);
        localStorage.removeItem(INSCRIBED_WORDS_STORAGE_KEY);
        localStorage.removeItem(CRYPTO_UNLOCKED_STORAGE_KEY);
        setIsCipherClaimed(false);
        setIsCryptoClaimed(false);
        setInputWord('');
        await setUserPreference('thrivehaven_collected_rune_placements', []);
        await setUserPreference(CIPHER_CLAIMED_KEY, false);
        await setUserPreference(INSCRIBED_WORDS_STORAGE_KEY, []);
        await setUserPreference(CRYPTO_UNLOCKED_STORAGE_KEY, false);
        window.dispatchEvent(new CustomEvent(RUNE_COLLECTED_EVENT, { detail: { reset: true } }));
        refreshState();
        toast({
          title: 'Runes dispersed',
          description: 'All 24 elder runes have returned to their hiding places across the realm.',
        });
      } catch (e) {
        console.error(e);
      }
    }
  };


  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* ─── 1. HERO BANNER & CONSOLIDATED STAT STRIP ───────────────────── */}
      <div className="relative rounded-3xl overflow-hidden border border-amber-500/40 bg-gradient-to-br from-zinc-950 via-[#130d06] to-zinc-950 p-5 sm:p-7 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              {isMaster && (
                <Badge className="bg-gradient-to-r from-amber-500 to-amber-300 text-zinc-950 font-bold text-xs px-2.5 py-0.5 shadow-md">
                  Runic master
                </Badge>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 flex items-center gap-3">
              <span>Rune codex</span>
              <span className="font-serif text-amber-400 text-sm sm:text-base hidden sm:inline">ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-serif">
              24 historical Elder Futhark runes lie scattered across Thrivehaven. Seek them throughout the realm to awaken their ancient power.
            </p>
          </div>

          {/* Unified Compact Stat Strip (All 3 pillars at a glance) */}
          <div className="grid grid-cols-3 gap-2 w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('runes')}
              className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all ${
                activeView === 'runes'
                  ? 'bg-amber-500/15 border-amber-500/50 shadow-sm'
                  : 'bg-zinc-900/80 border-amber-500/20 hover:border-amber-500/40'
              }`}
            >
              <div className="flex justify-between items-center text-[10px] sm:text-xs font-serif text-zinc-400 mb-1">
                <span>Runes</span>
                <span className="text-amber-300 font-bold">{unlockedCount}/{totalRunes}</span>
              </div>
              <Progress value={progressPercent} className="h-1.5 bg-zinc-950" />
            </button>

            <button
              type="button"
              onClick={() => setActiveView('cipher')}
              className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all ${
                activeView === 'cipher'
                  ? 'bg-amber-500/15 border-amber-500/50 shadow-sm'
                  : 'bg-zinc-900/80 border-amber-500/20 hover:border-amber-500/40'
              }`}
            >
              <div className="flex justify-between items-center text-[10px] sm:text-xs font-serif text-zinc-400 mb-1">
                <span>Cipher</span>
                <span className="text-amber-300 font-bold">{cipherProgress.percent}%</span>
              </div>
              <Progress value={cipherProgress.percent} className="h-1.5 bg-zinc-950" />
            </button>

            <button
              type="button"
              onClick={() => setActiveView('word-hunt')}
              className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all ${
                activeView === 'word-hunt'
                  ? 'bg-emerald-500/15 border-emerald-500/50 shadow-sm'
                  : 'bg-zinc-900/80 border-emerald-500/20 hover:border-emerald-500/40'
              }`}
            >
              <div className="flex justify-between items-center text-[10px] sm:text-xs font-serif text-zinc-400 mb-1">
                <span>Words</span>
                <span className="text-emerald-300 font-bold">{wordHuntProgress.completedCount}/{wordHuntProgress.totalCount}</span>
              </div>
              <Progress value={wordHuntProgress.percent} className="h-1.5 bg-zinc-950" />
            </button>
          </div>
        </div>

        {/* Master celebration banner */}
        {isMaster && (
          <div className="mt-5 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Trophy className="w-5 h-5 text-amber-400 animate-bounce shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-amber-200 font-serif">Runic master of Thrivehaven</p>
                <p className="text-[11px] text-zinc-300">You have bound all 24 ancient Elder Futhark runes to your codex.</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetRunes}
              className="border-amber-500/40 text-amber-300 hover:bg-amber-950 text-xs rounded-xl h-7 gap-1.5 w-full sm:w-auto font-medium"
            >
              <RotateCcw className="w-3 h-3" /> Re-hide for hunt
            </Button>
          </div>
        )}
      </div>

      {/* ─── 2. SUB-TABS NAVIGATION PILLS ─────────────────────────────── */}
      <div className="flex items-center gap-2 bg-zinc-950/90 border border-amber-900/30 p-1.5 rounded-2xl overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveView('runes')}
          className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs font-serif font-bold transition-all whitespace-nowrap shrink-0 ${
            activeView === 'runes'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Runes ({unlockedCount}/{totalRunes})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('cipher')}
          className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs font-serif font-bold transition-all whitespace-nowrap shrink-0 ${
            activeView === 'cipher'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5 text-amber-400" />
          <span>Ancient cipher ({cipherProgress.percent}%)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('word-hunt')}
          className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs font-serif font-bold transition-all whitespace-nowrap shrink-0 ${
            activeView === 'word-hunt'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
          }`}
        >
          <Trophy className="w-3.5 h-3.5 text-emerald-400" />
          <span>Word hunt ({wordHuntProgress.completedCount}/{wordHuntProgress.totalCount})</span>
        </button>
      </div>

      {/* ─── TAB 1: RUNES (24 TILES & ALPHABET KEY) ───────────────────── */}
      {activeView === 'runes' && (
        <div className="space-y-6">
          {/* Controls: Ætt selection pills + Alphabet key toggle button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 custom-scrollbar w-full sm:w-auto">
              {[
                { id: 'all', label: 'All 24 runes', count: totalRunes },
                { id: 'freyr', label: "Freyr's ætt (1–8)", count: 8 },
                { id: 'heimdall', label: "Heimdall's ætt (9–16)", count: 8 },
                { id: 'tyr', label: "Tyr's ætt (17–24)", count: 8 },
              ].map((tab) => {
                const isActive = selectedAett === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedAett(tab.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-serif font-bold transition-all whitespace-nowrap border ${
                      isActive
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAlphabetKey(!showAlphabetKey)}
              className="border-amber-500/30 text-amber-300 hover:bg-amber-950 text-xs rounded-xl h-8 gap-1.5 font-medium shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5" />
              {showAlphabetKey ? 'Hide alphabet key' : 'Alphabet key'}
            </Button>
          </div>

          {/* Alphabet Key Drawer */}
          {showAlphabetKey && (
            <div className="relative rounded-3xl overflow-hidden border border-amber-500/30 bg-zinc-950 p-5 sm:p-6 shadow-xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <h4 className="font-serif font-bold text-base text-amber-200">
                    Alphabet key
                  </h4>
                </div>
                <span className="text-xs font-medium text-zinc-400">
                  {unlockedCount} of 24 deciphered
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-serif">
                Sound and letter mappings. Golden glyphs represent runes bound to your codex.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {alphabetRunes.map((rune) => {
                  const isUnlocked = unlockedRuneIds.includes(rune.id);
                  return (
                    <div
                      key={rune.id}
                      onClick={() => handleRuneClick(rune, isUnlocked)}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                        isUnlocked
                          ? 'bg-amber-500/10 border-amber-500/40 hover:border-amber-300 text-amber-200'
                          : 'bg-zinc-900/60 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                      }`}
                      title={isUnlocked ? `${rune.letter} = ${rune.symbol} (${rune.name})` : 'Undiscovered rune — search Thrivehaven to decipher'}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`font-serif font-bold text-xs w-5 ${isUnlocked ? 'text-amber-300' : 'text-zinc-600'}`}>
                          {isUnlocked ? rune.letter : '?'}
                        </span>
                        <span className="font-serif text-lg font-bold">
                          {isUnlocked ? rune.symbol : '᛬'}
                        </span>
                      </div>
                      <span className="text-[10px] font-serif text-zinc-400 truncate max-w-[65px]">
                        {isUnlocked ? rune.name : 'Undiscovered'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 24 Rune Tiles Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {filteredRunes.map((rune) => {
              const isUnlocked = unlockedRuneIds.includes(rune.id);
              const isRevealed = !isUnlocked && revealedRuneIds.includes(rune.id);
              const canSecretReveal = !isUnlocked && !isRevealed;
              const isHolding = holdingRuneId === rune.id;
              const isPrompting = promptRuneId === rune.id;
              const isRevealing = revealingRuneId === rune.id;
              const foundPlacements = rune.placements.filter((p) =>
                collectedPlacements.includes(p.id)
              );

              return (
                <div
                  key={rune.id}
                  onClick={() => handleRuneClick(rune, isUnlocked)}
                  onPointerDown={(e) => handleRunePointerDown(e, rune.id, canSecretReveal)}
                  onPointerMove={handleRunePointerMove}
                  onPointerUp={cancelRuneHold}
                  onPointerLeave={cancelRuneHold}
                  onPointerCancel={cancelRuneHold}
                  onContextMenu={(e) => {
                    if (canSecretReveal) e.preventDefault();
                  }}
                  className={`relative group rounded-2xl p-4 sm:p-5 border transition-all duration-300 cursor-pointer select-none flex flex-col justify-between h-full min-h-[220px] sm:min-h-[240px] ${
                    isUnlocked
                      ? 'bg-gradient-to-b from-amber-950/20 via-zinc-950 to-zinc-950/90 border-amber-500/40 hover:border-amber-400 hover:shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:-translate-y-0.5'
                      : isHolding
                        ? 'bg-amber-500/10 border-amber-500/50 opacity-100'
                        : isRevealed
                          ? 'bg-zinc-950/85 border-amber-500/35 hover:border-amber-400/60 opacity-100'
                          : 'bg-zinc-950/60 border-zinc-800/80 hover:border-amber-900/50 opacity-80 hover:opacity-100'
                  }`}
                >
                  {isPrompting ? (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex flex-col items-center justify-center text-center gap-3 h-full py-1"
                    >
                      <h3 className="font-serif font-bold text-sm text-amber-200 leading-snug">
                        Reveal hidden rune location
                      </h3>
                      <p className="text-xs text-zinc-400 font-serif italic leading-relaxed">
                        &ldquo;{rune.hint}&rdquo;
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-2 w-full pt-0.5">
                        <button
                          type="button"
                          disabled={isRevealing}
                          onClick={(e) => handleRevealRune(e, rune.id)}
                          className="w-full sm:flex-1 py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 text-zinc-950 font-serif font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                        >
                          <Coins className="w-3.5 h-3.5" />
                          {isRevealing ? 'Revealing...' : `Reveal (${RUNE_REVEAL_COST}g)`}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPromptRuneId(null);
                          }}
                          className="w-full sm:w-auto py-2 px-3 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 border border-zinc-800 hover:border-zinc-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`w-11 h-11 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-serif text-2xl sm:text-3xl font-bold transition-transform group-hover:scale-105 shrink-0 ${
                              isUnlocked
                                ? 'bg-amber-500/10 border border-amber-500/40 text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                                : isRevealed
                                  ? 'bg-amber-500/5 border border-amber-500/30 text-amber-400/80'
                                  : 'bg-zinc-900/80 border border-zinc-800 text-zinc-600'
                            }`}
                          >
                            {isUnlocked ? rune.symbol : '᛬'}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5">
                              <h3
                                className={`font-serif font-bold text-sm sm:text-base ${
                                  isUnlocked ? 'text-amber-200' : isRevealed ? 'text-amber-100/90' : 'text-zinc-500'
                                }`}
                              >
                                {isUnlocked ? rune.name : isRevealed ? rune.name : 'Undiscovered'}
                              </h3>
                              {isUnlocked && (
                                <span className="text-[11px] text-amber-500/70 font-medium">
                                  {rune.letter} • {rune.phonetic}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-zinc-400 font-medium leading-snug mt-0.5">
                              {isUnlocked ? rune.meaning : rune.aettLabel}
                            </p>
                          </div>
                        </div>

                        {isUnlocked ? (
                          <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-[10px] font-medium shrink-0">
                            Bound
                          </Badge>
                        ) : isRevealed ? (
                          <Badge className="bg-amber-500/10 text-amber-300 border-amber-500/30 text-[10px] flex items-center gap-1 font-medium shrink-0">
                            <Eye className="w-2.5 h-2.5" /> Revealed
                          </Badge>
                        ) : (
                          <Badge className="bg-zinc-900 text-zinc-500 border-zinc-800 text-[10px] flex items-center gap-1 font-medium shrink-0">
                            <Lock className="w-2.5 h-2.5" /> Hidden
                          </Badge>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-zinc-900 text-xs flex-1 flex flex-col justify-between gap-2.5">
                        {isUnlocked ? (
                          <>
                            <p className="text-zinc-300 text-xs leading-relaxed font-serif">
                              {rune.description}
                            </p>
                            <div className="flex items-start gap-1.5 text-[11px] text-amber-500/80 pt-0.5 font-serif leading-snug">
                              <Compass className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>
                                Found in {foundPlacements.map((p) => p.label).join(', ') || 'the realm'}
                              </span>
                            </div>
                          </>
                        ) : isRevealed ? (
                          <div className="space-y-1.5 mt-auto">
                            {rune.placements.map((placement) =>
                              placement.page.startsWith('/') ? (
                                <Link
                                  key={placement.id}
                                  href={placement.page}
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-200 hover:text-amber-100 text-xs font-medium transition-colors"
                                >
                                  <span>{placement.label}</span>
                                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                                </Link>
                              ) : (
                                <div
                                  key={placement.id}
                                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs font-medium"
                                >
                                  <Compass className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                                  <span>{placement.label}</span>
                                </div>
                              )
                            )}
                          </div>
                        ) : (
                          <p className="text-zinc-400 text-xs italic leading-relaxed font-serif">
                            &ldquo;{rune.hint}&rdquo;
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── TAB 2: ANCIENT CIPHER ────────────────────────────────────── */}
      {activeView === 'cipher' && (
        <div className="space-y-6">
          {/* Necrion Lore Card */}
          <div className="relative rounded-3xl overflow-hidden border border-emerald-500/30 bg-gradient-to-br from-zinc-950 via-[#0a120c] to-zinc-950 p-5 sm:p-7 shadow-2xl">
            <div className="absolute top-0 right-0 -mt-16 -mr-16 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6">
              {/* Necrion Avatar */}
              <div className="relative shrink-0 group self-center sm:self-auto">
                <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-b from-emerald-500/40 to-teal-500/20 blur-md group-hover:opacity-75 transition duration-500" />
                <div className="relative w-20 h-28 sm:w-24 sm:h-36 rounded-2xl overflow-hidden border-2 border-emerald-500/60 shadow-2xl bg-gradient-to-b from-emerald-950/40 via-zinc-950 to-zinc-950 flex items-center justify-center">
                  <Image
                    src="/images/creatures/Necrion.webp"
                    alt="Necrion"
                    fill
                    className="object-contain p-1 drop-shadow-[0_0_12px_rgba(16,185,129,0.5)] group-hover:scale-105 transition-transform duration-300"
                    priority
                  />
                </div>
              </div>

              {/* Dialogue */}
              <div className="space-y-2.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif font-bold text-base text-emerald-200">
                    Necrion
                  </span>
                  <Badge className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] px-2 py-0.5 flex items-center gap-1 font-medium">
                    <Feather className="w-3 h-3 text-emerald-400" />
                    Lorekeeper
                  </Badge>
                </div>

                <div className="relative p-3.5 sm:p-4 rounded-2xl bg-zinc-950/70 border border-emerald-500/20 shadow-inner">
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed font-serif italic">
                    &ldquo;Mortal traveler... beneath every cobblestone whispers the Elder Futhark. The ancients did not carve these glyphs for simple ornament—they etched them as mirrors to human perseverance. Only those with patient curiosity, unbroken daily discipline, and quiet bravery will sense where the runes sleep.
                  </p>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mt-2 font-serif">
                    Connect the glyphs to letters to decode our sacred creed, then inscribe words into the codex to awaken Crypto, the runic crocodile guardian.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Ancient Cipher Console */}
          <div className="relative rounded-3xl overflow-hidden border border-amber-500/40 bg-gradient-to-b from-zinc-950 via-[#140e06] to-zinc-950 p-5 sm:p-7 shadow-2xl space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-amber-500/20">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-amber-100">
                    Ancient cipher
                  </h3>
                  {cipherSolved && (
                    <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold text-xs px-2 py-0.5 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Prophecy unsealed
                    </Badge>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-zinc-400 font-serif mt-1">
                  Connect elder runes to their alphabet letters to decode the secret creed of habit building.
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFullDecryption(!showFullDecryption)}
                  className="border-amber-500/30 text-amber-300 hover:bg-amber-950 text-xs rounded-xl h-8 gap-1.5 font-medium"
                >
                  {showFullDecryption ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showFullDecryption ? 'Hide deciphered text' : 'Decode all letters'}
                </Button>
              </div>
            </div>

            {/* Decipher Progress Bar */}
            <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-amber-500/20 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs font-medium gap-1">
                <span className="text-zinc-400 font-serif">
                  Decipher progress: <strong className="text-amber-300">{cipherProgress.percent}%</strong> ({cipherProgress.unlockedUniqueRunes} of {cipherProgress.totalUniqueRunes} cipher runes awakened)
                </span>
                <span className="text-zinc-500">
                  {cipherProgress.unlockedLettersCount} / {cipherProgress.totalLettersCount} letters revealed
                </span>
              </div>
              <Progress value={cipherProgress.percent} className="h-2 bg-zinc-950" />
            </div>

            {/* Interactive Stone Cipher Tablet */}
            <div className="p-4 sm:p-6 rounded-2xl bg-black/60 border border-amber-500/30 shadow-inner">
              <div className="flex flex-wrap gap-y-4 sm:gap-y-5 gap-x-5 sm:gap-x-8 items-center justify-center">
                {CIPHER_WORDS.map((wordObj, wordIdx) => (
                  <div key={wordIdx} className="inline-flex items-center gap-1 sm:gap-1.5">
                    {wordObj.letters.map((letterItem, letterIdx) => {
                      const isUnlocked = unlockedRuneIds.includes(letterItem.runeId);
                      const isRevealed = isUnlocked || showFullDecryption;

                      return (
                        <button
                          key={letterIdx}
                          onClick={() => handleLetterTileClick(letterItem, isUnlocked)}
                          className={`group flex flex-col items-center justify-center w-8 sm:w-11 h-14 sm:h-16 rounded-xl border transition-all duration-200 select-none ${
                            isUnlocked
                              ? 'bg-amber-500/15 border-amber-500/50 hover:border-amber-300 hover:scale-105 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                              : isRevealed
                              ? 'bg-zinc-900/90 border-zinc-700 hover:border-zinc-500'
                              : 'bg-zinc-950/80 border-zinc-800/90 hover:border-zinc-700 opacity-70 hover:opacity-100'
                          }`}
                          title={`${letterItem.symbol} = ${letterItem.letter} (${letterItem.name})`}
                        >
                          <span
                            className={`font-serif text-base sm:text-xl font-bold leading-none transition-colors ${
                              isUnlocked
                                ? 'text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.7)]'
                                : 'text-zinc-600'
                            }`}
                          >
                            {isUnlocked ? letterItem.symbol : '᛬'}
                          </span>
                          <span
                            className={`mt-1 font-serif text-xs sm:text-sm font-bold leading-none ${
                              isUnlocked
                                ? 'text-amber-100'
                                : isRevealed
                                ? 'text-zinc-400 text-xs'
                                : 'text-zinc-700'
                            }`}
                          >
                            {isRevealed ? letterItem.letter : '·'}
                          </span>
                        </button>
                      );
                    })}

                    {wordObj.punctuation && (
                      <span className="font-serif text-lg sm:text-xl font-bold text-amber-400/80 self-end mb-1 sm:mb-2 ml-0.5">
                        {wordObj.punctuation}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Translation Banner / Solved Message Reveal */}
            {(showFullDecryption || cipherSolved) && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-center space-y-1 animate-in fade-in zoom-in-95 duration-300">
                <span className="text-[11px] font-serif text-amber-400 tracking-wider block">
                  Decoded creed
                </span>
                <p className="text-base sm:text-lg font-serif font-bold text-amber-200">
                  &ldquo;{CIPHER_SENTENCE}.&rdquo;
                </p>
              </div>
            )}

            {/* Prophecy Solved Claim Reward Banner */}
            {cipherSolved && (
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/20 via-emerald-500/10 to-amber-500/20 border border-amber-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-amber-300 animate-spin shrink-0" style={{ animationDuration: '6s' }} />
                  <div>
                    <p className="text-sm font-bold text-amber-200 font-serif">
                      The ancient creed has been awakened
                    </p>
                    <p className="text-xs text-zinc-300">
                      You have united the runes of bravery, curiosity, and daily discipline.
                    </p>
                  </div>
                </div>

                <Button
                  onClick={handleClaimCipherReward}
                  disabled={isCipherClaimed}
                  className={`text-xs font-bold rounded-xl h-9 px-4 shrink-0 w-full sm:w-auto ${
                    isCipherClaimed
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                      : 'btn-primary-cta text-zinc-950 font-bold'
                  }`}
                >
                  {isCipherClaimed ? '✓ Blessing claimed' : 'Claim Necrion\'s blessing (+300 gold, +500 exp)'}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── TAB 3: WORD HUNT & RUNIC INSCRIBER ────────────────────────── */}
      {activeView === 'word-hunt' && (
        <div className="space-y-6">
          <div className="relative rounded-3xl overflow-hidden border border-emerald-500/40 bg-gradient-to-b from-zinc-950 via-[#0b140e] to-zinc-950 p-5 sm:p-7 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-emerald-500/20">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-emerald-100">
                    Word hunt
                  </h3>
                  {allWordTiersComplete && (
                    <Badge className="bg-gradient-to-r from-emerald-500 to-teal-400 text-zinc-950 font-bold text-xs px-2.5 py-0.5 shadow-md flex items-center gap-1">
                      <Trophy className="w-3 h-3" />
                      8 / 8 mastered
                    </Badge>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-zinc-400 font-serif mt-1">
                  Inscribe words into the stone console to summon the legendary crocodile guardian Crypto.
                </p>
              </div>

              <div className="w-full sm:w-56 bg-zinc-900/80 border border-emerald-500/30 p-3 rounded-2xl flex flex-col gap-1.5 shadow-inner shrink-0">
                <div className="flex justify-between items-center text-xs font-medium text-zinc-300 font-serif">
                  <span className="text-zinc-400">Word shelves</span>
                  <span className="text-emerald-300 font-bold">{wordHuntProgress.completedCount} / {wordHuntProgress.totalCount}</span>
                </div>
                <Progress value={wordHuntProgress.percent} className="h-2 bg-zinc-950" />
              </div>
            </div>

            {/* Rune Inscriber Console */}
            <div className="p-4 sm:p-6 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-4 shadow-inner">
              <div className="flex items-center justify-between text-xs font-medium font-serif">
                <span className="text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Rune inscriber
                </span>
                <span className="text-zinc-400">
                  {inputWord.length} / 10 letters entered
                </span>
              </div>

              {/* Stone Slots Display */}
              <div className="flex items-center justify-center gap-1 sm:gap-2 overflow-x-auto py-2">
                {Array.from({ length: 10 }).map((_, idx) => {
                  const char = inputWord[idx] || '';
                  const isCharUnlocked = char ? isLetterUnlocked(char, unlockedRuneIds) : false;
                  const runeSym = char ? (isCharUnlocked ? letterToRuneSymbol(char) : '᛬') : '᛬';
                  const displayChar = char ? (isCharUnlocked ? char : '?') : '·';
                  const isActive = idx === inputWord.length;

                  return (
                    <div
                      key={idx}
                      className={`flex flex-col items-center justify-center w-8 sm:w-11 h-14 sm:h-16 rounded-xl border transition-all select-none ${
                        char
                          ? isCharUnlocked
                            ? 'bg-emerald-500/15 border-emerald-500/60 shadow-[0_0_10px_rgba(16,185,129,0.25)] text-emerald-200'
                            : 'bg-red-950/20 border-red-500/40 text-red-300/80 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                          : isActive
                          ? 'bg-zinc-900 border-emerald-500/50 animate-pulse text-zinc-600'
                          : 'bg-zinc-950/70 border-zinc-800 text-zinc-700'
                      }`}
                      title={char && !isCharUnlocked ? `Letter ${char} locked (Rune not yet discovered)` : undefined}
                    >
                      <span className="font-serif text-base sm:text-xl font-bold leading-none">
                        {runeSym}
                      </span>
                      <span className={`mt-1 font-serif text-xs sm:text-sm font-bold leading-none ${isCharUnlocked ? 'text-zinc-300' : 'text-red-400/90 font-mono'}`}>
                        {displayChar}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Inscription Form */}
              <form onSubmit={handleSubmitWord} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1">
                  <input
                    ref={inputRef}
                    type="text"
                    maxLength={10}
                    value={inputWord}
                    onChange={(e) => setInputWord(e.target.value.toUpperCase().slice(0, 10))}
                    placeholder="Type word (e.g. BRAVE, AND, DISCIPLINE)..."
                    className="w-full bg-zinc-900/90 border border-emerald-500/30 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-serif tracking-wider text-emerald-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                  {inputWord && (
                    <button
                      type="button"
                      onClick={handleClearInput}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1"
                    >
                      <Delete className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={!inputWord.trim()}
                  className="btn-primary-cta text-xs font-bold rounded-xl h-10 px-5 gap-1.5 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Carve word into codex
                </Button>
              </form>

              {/* Quick Runic Letter Keyboard */}
              <div className="pt-2 border-t border-zinc-800/80">
                <div className="text-[11px] text-zinc-400 font-serif mb-2 flex items-center justify-between">
                  <span>
                    Tap letters to inscribe into slots ({'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c => isLetterUnlocked(c, unlockedRuneIds)).length} of 26 deciphered):
                  </span>
                  <button
                    type="button"
                    onClick={handleClearInput}
                    className="text-zinc-500 hover:text-zinc-300 underline"
                  >
                    Clear slots
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 justify-center">
                  {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((char) => {
                    const isUnlocked = isLetterUnlocked(char, unlockedRuneIds);
                    return (
                      <button
                        key={char}
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => {
                          if (isUnlocked) {
                            handleAppendLetter(char);
                          } else {
                            toast({
                              title: 'Rune undiscovered',
                              description: `Discover the rune for letter "${char}" in Thrivehaven to unlock it.`,
                            });
                          }
                        }}
                        className={`w-7 h-8 sm:w-8 sm:h-9 rounded-lg border text-xs font-serif font-bold transition-all flex flex-col items-center justify-center ${
                          isUnlocked
                            ? 'bg-zinc-900 border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-950/40 text-zinc-300 hover:text-emerald-200 cursor-pointer'
                            : 'bg-zinc-950/60 border-zinc-900 text-zinc-700 opacity-40 cursor-not-allowed select-none'
                        }`}
                        title={
                          isUnlocked
                            ? `Letter ${char} (Rune ${letterToRuneSymbol(char)})`
                            : 'Undiscovered rune — search Thrivehaven to unlock this letter'
                        }
                      >
                        <span className={`text-[10px] font-serif leading-none ${isUnlocked ? 'text-emerald-400/70' : 'text-zinc-700'}`}>
                          {isUnlocked ? letterToRuneSymbol(char) : '᛬'}
                        </span>
                        <span className="text-xs leading-none mt-0.5">
                          {isUnlocked ? char : '?'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Word Shelves */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-base text-emerald-200 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  Word shelves
                </h4>
                <span className="text-xs font-serif text-zinc-400">
                  Lengths 3 to 10
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {WORD_HUNT_TIERS.map((tier) => {
                  const inscribedWord = wordHuntProgress.completedTiers[tier.length];
                  const isTierComplete = !!inscribedWord;

                  return (
                    <div
                      key={tier.length}
                      onClick={() => {
                        if (!isTierComplete && inputRef.current) {
                          inputRef.current.focus();
                          inputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                      }}
                      className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between gap-3 ${
                        isTierComplete
                          ? 'bg-gradient-to-r from-emerald-950/30 via-zinc-950 to-zinc-950 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                          : 'bg-zinc-950/60 border-zinc-800/80 hover:border-emerald-500/40 cursor-pointer group'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-bold text-sm text-emerald-300">
                              {tier.label}
                            </span>
                            <span className="text-[10px] font-medium text-zinc-500">
                              ({tier.length} letters)
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400 italic mt-0.5 font-serif">
                            {tier.hint}
                          </p>
                        </div>

                        {isTierComplete ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-zinc-600 shrink-0 mt-0.5 group-hover:text-emerald-400 transition-colors" />
                        )}
                      </div>

                      {/* Visual Word Slot Carving */}
                      <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto py-1">
                        {Array.from({ length: tier.length }).map((_, slotIdx) => {
                          const targetChar = tier.canonicalWord[slotIdx] || '';
                          const runeSym = letterToRuneSymbol(targetChar);
                          const char = isTierComplete ? inscribedWord[slotIdx] : '';

                          return (
                            <div
                              key={slotIdx}
                              className={`w-7 sm:w-8 h-11 sm:h-12 rounded-lg border flex flex-col items-center justify-center shrink-0 transition-all ${
                                isTierComplete
                                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                                  : 'bg-zinc-900/90 border-amber-900/40 text-amber-300/90 shadow-sm hover:border-amber-500/60'
                              }`}
                              title={isTierComplete ? `${runeSym} = ${char}` : `Decipher rune: ${runeSym}`}
                            >
                              <span className={`font-serif text-sm sm:text-base font-bold leading-none ${isTierComplete ? 'text-emerald-300' : 'text-amber-300'}`}>
                                {runeSym}
                              </span>
                              <span className={`font-mono text-[9px] sm:text-[10px] font-bold leading-none mt-1 ${isTierComplete ? 'text-emerald-200' : 'text-zinc-500'}`}>
                                {char || '?'}
                              </span>
                            </div>
                          );
                        })}

                        {isTierComplete && (
                          <span className="ml-2 font-serif font-bold text-xs sm:text-sm text-emerald-300 shrink-0">
                            = {inscribedWord}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Crypto Crocodile Guardian Unlock */}
            {allWordTiersComplete && (
              <div className="pt-6 border-t border-emerald-500/30 space-y-5 animate-in fade-in zoom-in-95 duration-500">
                <div className="text-center max-w-xl mx-auto space-y-1.5">
                  <h3 className="text-2xl sm:text-3xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-emerald-400 to-teal-200">
                    Crypto unlocked
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 font-serif">
                    All eight tiers carved into the codex. Crypto has awakened and joined your citizens and creature collection!
                  </p>
                </div>

                {/* 3D Flippable Creature Card for Crypto */}
                <div className="flex justify-center">
                  <div
                    className="relative h-[480px] sm:h-[520px] w-full max-w-[340px] [perspective:1000px] cursor-pointer group"
                    onClick={() => setIsCryptoCardFlipped(!isCryptoCardFlipped)}
                  >
                    <div
                      className={`relative w-full h-full transition-all duration-700 [transform-style:preserve-3d] ${
                        isCryptoCardFlipped ? '[transform:rotateY(180deg)]' : ''
                      }`}
                    >
                      {/* FRONT FACE */}
                      <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] overflow-hidden rounded-3xl border-2 border-emerald-500/60 bg-zinc-950 flex flex-col shadow-2xl shadow-emerald-950/50 group-hover:border-emerald-400 group-hover:scale-[1.01] transition-transform">
                        <div className="relative w-full h-full">
                          <Image
                            src="/images/creatures/107.webp"
                            alt="Crypto the runic crocodile"
                            fill
                            className="object-contain p-1"
                            priority
                          />
                        </div>
                        <div className="p-3 bg-zinc-950/90 border-t border-emerald-500/30 text-center">
                          <span className="text-xs font-serif font-bold text-emerald-300">
                            Crypto • Crocodile warrior
                          </span>
                        </div>
                      </div>

                      {/* BACK FACE */}
                      <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] overflow-hidden rounded-3xl border-2 border-emerald-500/60 bg-gradient-to-b from-zinc-950 via-[#07130a] to-zinc-950 p-6 flex flex-col justify-between shadow-2xl shadow-emerald-950/50">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between border-b border-emerald-500/20 pb-3">
                            <div>
                              <h4 className="text-lg font-serif font-bold text-emerald-200">
                                Crypto
                              </h4>
                              <p className="text-xs text-zinc-400">
                                Citizen ID: #019
                              </p>
                            </div>
                            <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px]">
                              Guardian
                            </Badge>
                          </div>

                          <div className="space-y-2 text-xs text-zinc-300 leading-relaxed font-serif">
                            <p className="italic text-emerald-200/90">
                              &ldquo;Snap! You cracked Necrion&apos;s codex! My armor is humming with ancient power!&rdquo;
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              Slumbering beneath the stone archives, Crypto awakens when all word tiers are completed.
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-zinc-900 text-center">
                          <span className="text-[10px] font-serif text-zinc-500">
                            (Tap to flip)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Claim Reward Button */}
                <div className="flex justify-center">
                  <Button
                    onClick={handleClaimCryptoReward}
                    disabled={isCryptoClaimed}
                    className={`text-xs font-bold rounded-2xl h-11 px-6 shadow-xl ${
                      isCryptoClaimed
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                        : 'btn-primary-cta text-zinc-950 font-bold'
                    }`}
                  >
                    {isCryptoClaimed
                      ? '✓ Crypto claimed (+500 gold, +1000 exp, "Keeper of Crypto")'
                      : 'Claim Crypto reward (+500 gold, +1000 exp, title "Keeper of Crypto")'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── 4. RUNE DETAIL INSPECTOR MODAL ────────────────────────────── */}
      {activeRuneModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveRuneModal(null)}
        >
          <div
            className="bg-gradient-to-b from-zinc-950 via-[#120e09] to-zinc-950 border border-amber-500/40 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-amber-900/30">
              <div className="flex items-center gap-3">
                <span className="text-5xl font-serif text-amber-300 drop-shadow-[0_0_15px_rgba(245,158,11,0.6)]">
                  {activeRuneModal.symbol}
                </span>
                <div>
                  <h3 className="font-serif font-bold text-xl text-amber-200">
                    {activeRuneModal.name}
                  </h3>
                  <p className="text-xs text-amber-400/80 font-medium">
                    Letter: {activeRuneModal.letter} • Sound: {activeRuneModal.phonetic}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  playSFX('streak');
                  hapticSuccess();
                }}
                className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30"
                title="Attune runic frequency"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
              <div className="flex items-center gap-2">
                <Badge className="bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] font-medium">
                  {activeRuneModal.aettLabel}
                </Badge>
                <Badge className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-[10px] font-medium">
                  Letter &ldquo;{activeRuneModal.letter}&rdquo;
                </Badge>
              </div>
              <p className="font-serif">{activeRuneModal.description}</p>
              <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-1">
                <span className="font-bold text-amber-300 block font-serif text-[11px]">
                  Where to locate in Thrivehaven:
                </span>
                <ul className="list-disc list-inside text-zinc-400 space-y-0.5 font-serif">
                  {activeRuneModal.placements.map((p) => (
                    <li key={p.id}>
                      {p.label} (<span className="text-zinc-500 font-serif">{p.page}</span>)
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Button
              className="w-full btn-primary-cta text-xs font-bold rounded-xl h-10"
              onClick={() => setActiveRuneModal(null)}
            >
              Close codex entry
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
