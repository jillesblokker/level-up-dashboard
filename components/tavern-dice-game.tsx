"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Dices, Shield, RotateCcw, Trophy, Skull, Swords, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import { getCharacterStats, addToCharacterStat } from "@/lib/character-stats-service";
import { formatGold, cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { playSFX, isAudioGloballyEnabled } from "@/lib/sound-manager";

// --- TYPES ---
export type AIDifficulty = 'easy' | 'normal' | 'hard' | 'master';

export interface WagerTier {
  id: AIDifficulty;
  name: string;
  opponentName: string;
  opponentId: string;
  opponentFilename?: string;
  isMythic?: boolean;
  wager: number;
  multiplier: number;
  requiredLevel: number;
  emoji: string;
}

export const WAGER_TIERS: WagerTier[] = [
  { id: 'easy', name: 'Easy', opponentName: 'Leaf', opponentId: '001', wager: 1000, multiplier: 2, requiredLevel: 1, emoji: '🌱' },
  { id: 'normal', name: 'Normal', opponentName: 'Dolphio', opponentId: '002', wager: 10000, multiplier: 2.5, requiredLevel: 10, emoji: '🐬' },
  { id: 'hard', name: 'Hard', opponentName: 'Blizzey', opponentId: '004', wager: 50000, multiplier: 3, requiredLevel: 20, emoji: '❄️' },
  { id: 'master', name: 'Master', opponentName: 'Ember Drake', opponentId: 'mythic-1', opponentFilename: 'Mythic1red.webp', isMythic: true, wager: 100000, multiplier: 4, requiredLevel: 30, emoji: '🔥' },
];

export interface Bid {
  quantity: number;
  face: number; // 1..6
  bidder: 'player' | 'computer';
}

export type GamePhase = 
  | 'difficultySelect'
  | 'rolling'
  | 'playerTurn'
  | 'computerTurn'
  | 'challengeRevealing'
  | 'roundResult'
  | 'gameOver';

// Helper function to resolve creature images
function getCreatureImage(id?: string, filename?: string, isMythic?: boolean): string {
  if (isMythic || id?.startsWith('mythic-') || filename?.startsWith('Mythic')) {
    const fn = (filename || (id ? `${id}.webp` : 'Mythic1red.webp')).replace(/\.png$/i, '.webp');
    return `/images/Mythics/${fn}?v=7`;
  }
  const fn = (filename || (id ? `${id}.webp` : '001.webp')).replace(/\.png$/i, '.webp');
  return `/images/creatures/${fn}`;
}

// --- WEB AUDIO SYNTHESIZER ---
class TavernAudio {
  private ctx: AudioContext | null = null;

  private getContext() {
    if (!isAudioGloballyEnabled()) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playDiceRoll() {
    if (!isAudioGloballyEnabled()) return;
    const ctx = this.getContext();
    if (!ctx) return;

    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(160 + Math.random() * 320, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      }, i * 60);
    }
  }

  playChallengeSound() {
    if (!isAudioGloballyEnabled()) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(130, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.35);

    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  }

  playWinSound() {
    if (!isAudioGloballyEnabled()) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [392.00, 523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }, idx * 100);
    });
  }

  playLossSound() {
    if (!isAudioGloballyEnabled()) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [300, 250, 200];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }, idx * 120);
    });
  }
}

const tavernAudio = new TavernAudio();

// --- PROBABILITY & AI ENGINE ---

function combinations(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  if (r === 0 || r === n) return 1;
  let res = 1;
  for (let i = 1; i <= r; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

function probAtLeast(kRequired: number, nHidden: number): number {
  if (kRequired <= 0) return 1.0;
  if (kRequired > nHidden) return 0.0;

  const p = 1 / 6;
  let totalProb = 0;
  for (let k = kRequired; k <= nHidden; k++) {
    const probK = combinations(nHidden, k) * Math.pow(p, k) * Math.pow(1 - p, nHidden - k);
    totalProb += probK;
  }
  return totalProb;
}

function computeAIDecision(
  aiDice: number[],
  playerDiceCount: number,
  currentBid: Bid | null,
  difficulty: AIDifficulty,
  bidHistory: Bid[]
): { action: 'challenge' | 'raise'; nextBid?: Bid } {
  const totalDiceInPlay = aiDice.length + playerDiceCount;

  if (!currentBid) {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    aiDice.forEach(d => {
      counts[d] = (counts[d] ?? 0) + 1;
    });
    let bestFace = 1;
    let maxCount = -1;
    for (let f = 6; f >= 1; f--) {
      const cnt = counts[f] ?? 0;
      if (cnt > maxCount) {
        maxCount = cnt;
        bestFace = f;
      }
    }

    let initialQty = Math.max(1, Math.floor(totalDiceInPlay / 3));
    if (difficulty === 'easy') {
      initialQty = Math.min(initialQty, Math.floor(Math.random() * 2) + 1);
    }
    return {
      action: 'raise',
      nextBid: { quantity: Math.min(totalDiceInPlay, initialQty), face: bestFace, bidder: 'computer' }
    };
  }

  const aiMatchingCount = aiDice.filter(d => d === currentBid.face).length;
  const neededFromPlayer = currentBid.quantity - aiMatchingCount;
  const probTrue = probAtLeast(neededFromPlayer, playerDiceCount);

  let challengeThreshold = 0.22;
  if (difficulty === 'easy') challengeThreshold = 0.08;
  if (difficulty === 'hard' || difficulty === 'master') challengeThreshold = 0.32;

  if (currentBid.quantity > totalDiceInPlay || neededFromPlayer > playerDiceCount) {
    return { action: 'challenge' };
  }

  if (probTrue < challengeThreshold) {
    if (difficulty === 'easy' && Math.random() < 0.25) {
      // Continue to raise on easy occasionally
    } else {
      return { action: 'challenge' };
    }
  }

  const legalRaises: Bid[] = [];
  
  for (let q = currentBid.quantity + 1; q <= totalDiceInPlay; q++) {
    legalRaises.push({ quantity: q, face: currentBid.face, bidder: 'computer' });
  }

  for (let f = currentBid.face + 1; f <= 6; f++) {
    legalRaises.push({ quantity: currentBid.quantity, face: f, bidder: 'computer' });
  }

  for (let q = currentBid.quantity + 1; q <= Math.min(totalDiceInPlay, currentBid.quantity + 2); q++) {
    for (let f = 1; f <= 6; f++) {
      if (q > currentBid.quantity || (q === currentBid.quantity && f > currentBid.face)) {
        if (!legalRaises.some(b => b.quantity === q && b.face === f)) {
          legalRaises.push({ quantity: q, face: f, bidder: 'computer' });
        }
      }
    }
  }

  if (legalRaises.length === 0) {
    return { action: 'challenge' };
  }

  const scoredRaises = legalRaises.map(bid => {
    const held = aiDice.filter(d => d === bid.face).length;
    const needed = bid.quantity - held;
    const prob = probAtLeast(needed, playerDiceCount);
    
    let bluffBonus = 0;
    if ((difficulty === 'hard' || difficulty === 'master') && held === 0 && Math.random() < 0.25) {
      bluffBonus = 0.15;
    }

    const score = prob + (held * 0.15) + bluffBonus;
    return { bid, score, prob };
  });

  scoredRaises.sort((a, b) => b.score - a.score);

  const bestRaise = scoredRaises[0];
  if (!bestRaise || (bestRaise.prob < 0.12 && Math.random() > 0.15)) {
    return { action: 'challenge' };
  }

  let chosenIdx = 0;
  if (difficulty === 'easy' && scoredRaises.length > 1) {
    chosenIdx = Math.floor(Math.random() * Math.min(4, scoredRaises.length));
  } else if (difficulty === 'normal' && scoredRaises.length > 1) {
    chosenIdx = Math.random() < 0.75 ? 0 : Math.floor(Math.random() * Math.min(2, scoredRaises.length));
  }

  const selectedRaise = scoredRaises[chosenIdx] || bestRaise;

  return {
    action: 'raise',
    nextBid: selectedRaise.bid
  };
}

// --- 3D-STYLED PHYSICAL DICE COMPONENT ---
function Die3D({ 
  value, 
  isHidden = false, 
  isHighlighted = false, 
  isSpinning = false,
  size = 'md' 
}: { 
  value: number; 
  isHidden?: boolean; 
  isHighlighted?: boolean; 
  isSpinning?: boolean;
  size?: 'sm' | 'md' | 'lg' 
}) {
  const sizeClasses = {
    sm: 'w-10 h-10 rounded-xl text-xs border-2',
    md: 'w-12 h-12 rounded-xl text-base border-2',
    lg: 'w-16 h-16 rounded-2xl text-xl border-2'
  }[size];

  if (isHidden) {
    return (
      <motion.div
        animate={
          isSpinning
            ? { y: [0, -10, 2, -5, 0], rotate: [0, -14, 12, -6, 0], scale: [1, 1.06, 0.96, 1.02, 1] }
            : { y: 0, rotate: 0, scale: 1 }
        }
        transition={
          isSpinning
            ? { duration: 0.45, repeat: Infinity, ease: "easeInOut" }
            : { type: "spring", stiffness: 320, damping: 22 }
        }
        className={cn(
          sizeClasses,
          "bg-gradient-to-br from-amber-950 via-zinc-900 to-amber-950 border-amber-800/60 shadow-lg flex items-center justify-center relative overflow-hidden group shrink-0"
        )}
      >
        <div className="absolute inset-0 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:8px_8px] opacity-20" />
        <Shield className="w-4 h-4 text-amber-500/60" />
      </motion.div>
    );
  }

  const pipsMap: Record<number, string[]> = {
    1: ['col-start-2 row-start-2'],
    2: ['col-start-1 row-start-1', 'col-start-3 row-start-3'],
    3: ['col-start-1 row-start-1', 'col-start-2 row-start-2', 'col-start-3 row-start-3'],
    4: ['col-start-1 row-start-1', 'col-start-3 row-start-1', 'col-start-1 row-start-3', 'col-start-3 row-start-3'],
    5: ['col-start-1 row-start-1', 'col-start-3 row-start-1', 'col-start-2 row-start-2', 'col-start-1 row-start-3', 'col-start-3 row-start-3'],
    6: ['col-start-1 row-start-1', 'col-start-3 row-start-1', 'col-start-1 row-start-2', 'col-start-3 row-start-2', 'col-start-1 row-start-3', 'col-start-3 row-start-3']
  };

  const defaultPips = ['col-start-2 row-start-2'];
  const pips = pipsMap[value] ?? defaultPips;

  return (
    <motion.div
      animate={
        isSpinning
          ? { y: [0, -11, 2, -5, 0], rotate: [0, 15, -13, 6, 0], scale: [1, 1.07, 0.96, 1.02, 1] }
          : { y: 0, rotate: 0, scale: isHighlighted ? 1.08 : 1 }
      }
      transition={
        isSpinning
          ? { duration: 0.42, repeat: Infinity, ease: "easeInOut" }
          : { type: "spring", stiffness: 300, damping: 20 }
      }
      className={cn(
        sizeClasses,
        "bg-gradient-to-b from-amber-50 via-[#fffbeb] to-[#fef3c7] text-zinc-950 shadow-2xl relative grid grid-cols-3 grid-rows-3 p-1.5 items-center justify-items-center transition-colors duration-300 shrink-0",
        isHighlighted ? "border-amber-400 ring-2 ring-amber-400/70 shadow-[0_0_20px_rgba(245,158,11,0.45)]" : "border-amber-900/40"
      )}
    >
      {pips.map((posClass, i) => (
        <span
          key={i}
          className={cn(
            "w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-gradient-to-b from-zinc-900 to-amber-950 shadow-inner inline-block",
            posClass,
            isHighlighted ? "bg-gradient-to-b from-amber-700 to-amber-950" : ""
          )}
        />
      ))}
    </motion.div>
  );
}

// --- MAIN COMPONENT ---
export function TavernDiceGame() {
  const [playerLevel, setPlayerLevel] = useState(1);
  const [goldBalance, setGoldBalance] = useState(0);

  // Selected Wager Tier
  const [selectedTier, setSelectedTier] = useState<WagerTier>(WAGER_TIERS[0]!);
  const [difficulty, setDifficulty] = useState<AIDifficulty>('easy');
  const [phase, setPhase] = useState<GamePhase>('difficultySelect');
  
  // Players state
  const [playerDiceCount, setPlayerDiceCount] = useState(5);
  const [computerDiceCount, setComputerDiceCount] = useState(5);

  // Dice values
  const [playerDice, setPlayerDice] = useState<number[]>([1, 2, 3, 4, 5]);
  const [computerDice, setComputerDice] = useState<number[]>([1, 2, 3, 4, 5]);
  const [isSpinning, setIsSpinning] = useState(false);

  // Turn & bidding
  const [startingPlayer, setStartingPlayer] = useState<'player' | 'computer'>('player');
  const [currentTurn, setCurrentTurn] = useState<'player' | 'computer'>('player');
  const [currentBid, setCurrentBid] = useState<Bid | null>(null);
  const [bidHistory, setBidHistory] = useState<Bid[]>([]);
  
  // Unified Player Raise Selectors
  const [selectedRaiseQty, setSelectedRaiseQty] = useState<number>(1);
  const [selectedRaiseFace, setSelectedRaiseFace] = useState<number>(1);

  // Challenge resolution state
  const [challengeInfo, setChallengeInfo] = useState<{
    challenger: 'player' | 'computer';
    bidder: 'player' | 'computer';
    bid: Bid;
    totalMatches: number;
    bidTruthful: boolean;
    loser: 'player' | 'computer';
  } | null>(null);

  // Stats sync
  const loadStats = async () => {
    try {
      const stats = await getCharacterStats();
      if (stats) {
        setPlayerLevel(stats.level || 1);
        setGoldBalance(stats.gold || 0);
      }
    } catch (e) {
      console.error('Error loading stats:', e);
    }
  };

  useEffect(() => {
    loadStats();
    const handleStatsUpdate = () => loadStats();
    window.addEventListener('character-stats-update', handleStatsUpdate);
    return () => window.removeEventListener('character-stats-update', handleStatsUpdate);
  }, []);



  // --- START NEW GAME WITH WAGER DEDUCTION ---
  const startNewGame = async (tier: WagerTier) => {
    if (goldBalance < tier.wager) {
      toast({
        title: "Insufficient Gold!",
        description: `You need at least ${formatGold(tier.wager)} Gold to enter this table.`,
        variant: "destructive"
      });
      return;
    }

    if (playerLevel < tier.requiredLevel) {
      toast({
        title: "Table Locked!",
        description: `Unlocks at Player Level ${tier.requiredLevel}.`,
        variant: "destructive"
      });
      return;
    }

    await addToCharacterStat('gold', -tier.wager, 'tavern-dice-wager');
    setGoldBalance(prev => prev - tier.wager);

    setSelectedTier(tier);
    setDifficulty(tier.id);
    setPlayerDiceCount(5);
    setComputerDiceCount(5);
    setStartingPlayer('player');
    startNewRound('player', 5, 5, tier.id);
  };

  // --- START NEW ROUND ---
  const startNewRound = (starter: 'player' | 'computer', pCount: number, cCount: number, currentDiff: AIDifficulty) => {
    setPhase('rolling');
    setIsSpinning(true);
    playSFX('diceRoll');
    setCurrentBid(null);
    setBidHistory([]);
    setChallengeInfo(null);
    setStartingPlayer(starter);

    const pRolls: number[] = [];
    for (let i = 0; i < pCount; i++) {
      pRolls.push(Math.floor(Math.random() * 6) + 1);
    }
    pRolls.sort((a, b) => a - b);
    setPlayerDice(pRolls);

    const cRolls: number[] = [];
    for (let i = 0; i < cCount; i++) {
      cRolls.push(Math.floor(Math.random() * 6) + 1);
    }
    cRolls.sort((a, b) => a - b);
    setComputerDice(cRolls);

    tavernAudio.playDiceRoll();

    setTimeout(() => {
      setIsSpinning(false);
      setCurrentTurn(starter);
      if (starter === 'player') {
        setPhase('playerTurn');
        setSelectedRaiseQty(1);
        setSelectedRaiseFace(1);
      } else {
        setPhase('computerTurn');
        triggerAITurn(cRolls, pCount, null, currentDiff, []);
      }
    }, 1300);
  };

  const selectedDiffRef = useRef<AIDifficulty>(difficulty);
  useEffect(() => {
    selectedDiffRef.current = difficulty;
  }, [difficulty]);

  // --- COMPUTER TURN LOGIC ---
  const triggerAITurn = (
    cDice: number[],
    pCount: number,
    cBid: Bid | null,
    diff: AIDifficulty,
    history: Bid[]
  ) => {
    setPhase('computerTurn');

    setTimeout(() => {
      const decision = computeAIDecision(cDice, pCount, cBid, diff, history);

      if (decision.action === 'challenge' && cBid) {
        executeChallenge('computer', cBid, cDice);
      } else if (decision.action === 'raise' && decision.nextBid) {
        const newBid = decision.nextBid;
        setCurrentBid(newBid);
        setBidHistory(prev => [newBid, ...prev]);
        setCurrentTurn('player');
        setPhase('playerTurn');

        setSelectedRaiseQty(newBid.quantity);
        setSelectedRaiseFace(Math.min(6, newBid.face + 1));
      }
    }, 1500);
  };

  // --- PLAYER ACTIONS ---
  const handlePlayerRaise = () => {
    if (phase !== 'playerTurn') return;

    if (currentBid) {
      const isQtyHigher = selectedRaiseQty > currentBid.quantity;
      const isFaceHigherSameQty = selectedRaiseQty === currentBid.quantity && selectedRaiseFace > currentBid.face;
      const isValidRaise = isQtyHigher || isFaceHigherSameQty;

      if (!isValidRaise) {
        toast({
          title: "Invalid Raise!",
          description: `Your bid must be higher in quantity (${currentBid.quantity}+) or face value (${currentBid.face}+).`,
          variant: "destructive"
        });
        return;
      }
    }

    const newBid: Bid = { quantity: selectedRaiseQty, face: selectedRaiseFace, bidder: 'player' };
    setCurrentBid(newBid);
    setBidHistory(prev => [newBid, ...prev]);

    triggerAITurn(computerDice, playerDiceCount, newBid, difficulty, [newBid, ...bidHistory]);
  };

  const handlePlayerChallenge = () => {
    if (phase !== 'playerTurn' || !currentBid) return;
    executeChallenge('player', currentBid, computerDice);
  };

  // --- EXECUTE CHALLENGE RESOLUTION ---
  const executeChallenge = (challenger: 'player' | 'computer', targetBid: Bid, cDice: number[]) => {
    setPhase('challengeRevealing');
    tavernAudio.playChallengeSound();

    const allDice = [...playerDice, ...cDice];
    const totalMatches = allDice.filter(d => d === targetBid.face).length;
    const bidTruthful = totalMatches >= targetBid.quantity;
    const loser = bidTruthful ? challenger : targetBid.bidder;

    const info = {
      challenger,
      bidder: targetBid.bidder,
      bid: targetBid,
      totalMatches,
      bidTruthful,
      loser
    };

    setChallengeInfo(info);

    setTimeout(() => {
      setPhase('roundResult');

      let newPCount = playerDiceCount;
      let newCCount = computerDiceCount;

      if (loser === 'player') {
        newPCount = Math.max(0, playerDiceCount - 1);
        setPlayerDiceCount(newPCount);
        tavernAudio.playLossSound();
      } else {
        newCCount = Math.max(0, computerDiceCount - 1);
        setComputerDiceCount(newCCount);
        tavernAudio.playWinSound();
      }

      if (newPCount <= 0 || newCCount <= 0) {
        setTimeout(() => {
          setPhase('gameOver');
          if (newPCount > 0) {
            const payout = Math.floor(selectedTier.wager * selectedTier.multiplier);
            addToCharacterStat('gold', payout, 'liars-dice-payout');
            setGoldBalance(prev => prev + payout);

            // Record House Cup Honor virtue points for tavern fellowship
            fetch('/api/house-cup/minigame-virtue', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ minigameType: 'dice_game', points: 5 }),
            }).catch(() => {});
          }
        }, 1500);
      }
    }, 2000);
  };

  const handleNextRound = () => {
    if (!challengeInfo) return;
    const nextStarter = challengeInfo.loser;
    startNewRound(nextStarter, playerDiceCount, computerDiceCount, difficulty);
  };

  const totalDiceInPlay = playerDiceCount + computerDiceCount;

  const isValidCurrentRaise = currentBid ? (
    selectedRaiseQty > currentBid.quantity || 
    (selectedRaiseQty === currentBid.quantity && selectedRaiseFace > currentBid.face)
  ) : true;

  return (
    <Card className="w-full max-w-4xl mx-auto bg-[#0f1117] border-amber-900/40 text-amber-100 shadow-2xl overflow-hidden relative font-sans">
      
      {/* HEADER BAR */}
      <CardHeader className="bg-gradient-to-r from-amber-950 via-zinc-950 to-amber-950 border-b border-amber-900/40 py-4 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-950/80 border border-amber-500/40 rounded-xl shadow-inner">
              <Dices className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <CardTitle className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-[#f5e6c8] flex items-center gap-2">
                Liar&apos;s dice tavern
                {phase !== 'difficultySelect' && (
                  <Badge variant="outline" className="text-[10px] font-mono border-amber-500/40 text-amber-300 ">
                    {selectedTier.name} ({selectedTier.multiplier}x)
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="text-xs text-zinc-400">
                After a day of rebuilding Castle Valoreth and conquering habits, unwind by the tavern hearth with creatures and allies in a game of bluff and deduction
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-zinc-900/90 border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs font-mono text-amber-300">
              <span>🪙</span> {formatGold(goldBalance)} Gold
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 space-y-6">

        {/* 1. WAGER TIER SELECTION SCREEN (THRIVEHAVEN CREATURE INHABITANTS) */}
        {phase === 'difficultySelect' && (
          <div className="py-6 space-y-6 text-center animate-in fade-in duration-300">
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="font-serif text-2xl font-bold text-[#f5e6c8]">Select Tavern Table & Opponent</h3>
              <p className="text-xs text-zinc-400">
                Challenge Thrivehaven inhabitants to a game of Liar&apos;s Dice. Higher wagers feature rarer creatures and bigger payouts:
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
              {WAGER_TIERS.map((tier) => {
                const isLocked = playerLevel < tier.requiredLevel;
                const canAfford = goldBalance >= tier.wager;
                const creatureImg = getCreatureImage(tier.opponentId, tier.opponentFilename, tier.isMythic);

                return (
                  <button
                    key={tier.id}
                    disabled={isLocked || !canAfford}
                    onClick={() => startNewGame(tier)}
                    className={cn(
                      "group relative p-3.5 rounded-2xl border-2 transition-all duration-300 text-center flex flex-col justify-between items-center space-y-3 shadow-xl min-h-[220px] overflow-hidden",
                      isLocked || !canAfford
                        ? "border-zinc-900 bg-zinc-950/60 text-zinc-600 cursor-not-allowed opacity-50"
                        : "border-amber-900/40 bg-gradient-to-b from-zinc-950 via-zinc-900 to-amber-950/40 hover:border-amber-500/70 hover:scale-105 cursor-pointer shadow-[0_4px_15px_rgba(0,0,0,0.5)]"
                    )}
                  >
                    {/* Creature Inhabitant Portrait Champion Card Frame */}
                    <div className="relative w-20 aspect-[768/1106] rounded-xl border-2 border-amber-500/50 bg-gradient-to-b from-amber-950/60 via-zinc-900 to-zinc-950 overflow-hidden shadow-inner flex items-center justify-center group-hover:border-amber-400 transition-colors">
                      {/* Card Background Texture for Mythic Creatures ONLY */}
                      {tier.isMythic && (
                        <div className="absolute inset-0 z-0 opacity-40 mix-blend-luminosity pointer-events-none">
                          <Image
                            src="/images/headers/undiscovered.webp"
                            alt="Card Frame Texture"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      )}
                      <Image
                        src={creatureImg}
                        alt={tier.opponentName}
                        fill
                        className="object-cover relative z-10 group-hover:scale-105 transition-transform drop-shadow-md"
                        unoptimized
                      />
                      <div className="absolute top-1 right-1 z-20 text-xs bg-zinc-950/80 p-0.5 rounded border border-amber-500/30">
                        {tier.emoji}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-serif font-bold text-sm text-amber-200 group-hover:text-amber-300">
                        {tier.opponentName}
                      </h4>
                      <p className="text-[10px] text-zinc-400 font-mono mt-0.5">{tier.name} Table</p>
                    </div>

                    <div className="space-y-1 w-full">
                      <div className="text-xs font-mono font-bold text-amber-300 bg-black/60 py-1 rounded-lg border border-amber-500/30 shadow-inner">
                        🪙 {formatGold(tier.wager)}
                      </div>
                      
                      {isLocked ? (
                        <span className="text-[9px]  tracking-wider text-red-400 font-extrabold block pt-0.5">
                          Req Lvl {tier.requiredLevel} 🔒
                        </span>
                      ) : (
                        <span className="text-[9px]  tracking-wider text-emerald-400 font-extrabold block pt-0.5">
                          {tier.multiplier}x Payout Multiplier
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* GAMEPLAY SCREEN */}
        {phase !== 'difficultySelect' && (
          <div className="space-y-6">

            {/* ATMOSPHERIC WOODEN TAVERN BOARD */}
            <div 
              className="rounded-2xl p-5 shadow-2xl relative overflow-hidden space-y-6 bg-cover bg-center border-2 border-amber-900/50"
              style={{ backgroundImage: "url('/images/backgrounds/tavern-wood-bg.webp')" }}
            >
              <div className="absolute inset-0 bg-black/55 pointer-events-none" />

              <div className="absolute -top-12 -left-12 w-48 h-48 bg-amber-600/15 blur-3xl rounded-full pointer-events-none" />
              <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-amber-700/15 blur-3xl rounded-full pointer-events-none" />

              {/* 1. OPPONENT CREATURE INHABITANT AREA */}
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 bg-black/60 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    
                    {/* Opponent Inhabitant Creature Portrait Card Frame */}
                    <div className="relative w-16 aspect-[768/1106] rounded-xl border-2 border-amber-500/50 bg-gradient-to-b from-amber-950/60 via-zinc-900 to-zinc-950 overflow-hidden shadow-inner flex items-center justify-center shrink-0">
                      {/* Card Background Texture for Mythic Creatures ONLY */}
                      {selectedTier.isMythic && (
                        <div className="absolute inset-0 z-0 opacity-40 mix-blend-luminosity pointer-events-none">
                          <Image
                            src="/images/headers/undiscovered.webp"
                            alt="Card Frame Texture"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      )}
                      <Image
                        src={getCreatureImage(selectedTier.opponentId, selectedTier.opponentFilename, selectedTier.isMythic)}
                        alt={selectedTier.opponentName}
                        fill
                        className="object-cover relative z-10 drop-shadow-md"
                        unoptimized
                      />
                    </div>

                    {currentTurn === 'computer' && phase === 'computerTurn' && (
                      <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 z-20">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500" />
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-serif font-bold text-sm text-zinc-200 flex items-center gap-2">
                      {selectedTier.opponentName}
                      {selectedTier.isMythic && (
                        <span className="text-[10px] text-amber-300 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-500/30 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-400" /> Mythic
                        </span>
                      )}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span>Dice remaining:</span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: computerDiceCount }).map((_, i) => (
                          <span key={i} className="text-amber-400 text-xs">🎲</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Opponent Hidden Dice Cup Area */}
                <div className="flex items-center gap-2">
                  {computerDice.map((val, idx) => (
                    <Die3D
                      key={idx}
                      value={val}
                      isHidden={phase !== 'challengeRevealing' && phase !== 'roundResult' && phase !== 'gameOver'}
                      isHighlighted={
                        (phase === 'challengeRevealing' || phase === 'roundResult') &&
                        challengeInfo?.bid.face === val
                      }
                      isSpinning={isSpinning}
                      size="md"
                    />
                  ))}
                </div>
              </div>

              {/* 2. CENTRAL BOARD BIDS DISPLAY & STATUS FEED */}
              <div className="relative z-10 bg-black/70 border border-amber-900/40 p-4 rounded-xl text-center space-y-3 shadow-inner backdrop-blur-sm">
                
                {/* Total Dice In Play Badge */}
                <div className="flex items-center justify-center gap-2 text-xs text-zinc-400 font-mono">
                  <span>Total Dice in Play:</span>
                  <Badge className="bg-amber-950 text-amber-300 border border-amber-500/30 font-extrabold text-xs">
                    {totalDiceInPlay} Dice ({playerDiceCount} You vs {computerDiceCount} {selectedTier.opponentName})
                  </Badge>
                </div>

                {/* Current Claimed Bid Display Banner (Using IDENTICAL Die3D size="md" as hand dice) */}
                {currentBid ? (
                  <div className="space-y-1">
                    <div className="text-[11px]  tracking-widest font-bold text-zinc-400">
                      Current Claimed Bid
                    </div>
                    <div className="inline-flex items-center gap-3 bg-gradient-to-r from-amber-950/90 via-zinc-950 to-amber-950/90 px-6 py-2.5 rounded-2xl border border-amber-500/50 shadow-xl">
                      <span className="text-xl font-mono font-black text-amber-300">
                        {currentBid.quantity} ×
                      </span>
                      
                      {/* IDENTICAL Die3D size="md" as player hand dice */}
                      <Die3D value={currentBid.face} isHighlighted size="md" />

                      <span className="text-xs font-serif font-bold text-zinc-300">
                        ({currentBid.quantity} {currentBid.face === 1 ? 'Ones' : currentBid.face === 2 ? 'Twos' : currentBid.face === 3 ? 'Threes' : currentBid.face === 4 ? 'Fours' : currentBid.face === 5 ? 'Fives' : 'Sixes'})
                      </span>
                      
                      <Badge className={currentBid.bidder === 'player' ? 'bg-blue-950 text-blue-300 border-blue-500/40 text-[10px]' : 'bg-red-950 text-red-300 border-red-500/40 text-[10px]'}>
                        By {currentBid.bidder === 'player' ? 'You' : selectedTier.opponentName}
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm font-serif italic text-amber-200/90 py-2">
                    {startingPlayer === 'player' ? 'Your turn to open the bidding!' : `${selectedTier.opponentName} is opening the bidding...`}
                  </div>
                )}

                {/* Status Message / Thinking Banner */}
                {phase === 'computerTurn' && (
                  <div className="text-xs text-amber-400 font-serif italic flex items-center justify-center gap-2">
                    <Swords className="w-4 h-4" /> {selectedTier.opponentName} is contemplating the dice...
                  </div>
                )}

                {phase === 'rolling' && (
                  <div className="text-xs text-amber-300 font-serif italic flex items-center justify-center gap-2">
                    <Dices className="w-4 h-4" /> Shaking dice cups onto the wooden table...
                  </div>
                )}
              </div>

              {/* 3. PLAYER HERO AREA */}
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 bg-black/60 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  
                  {/* Player Hero Portrait Frame (Matching RPG HUD Avatar, Height > Width) */}
                  <div className="relative w-14 aspect-[3/4] rounded-xl border-2 border-blue-500/50 bg-zinc-950 overflow-hidden shadow-lg flex items-center justify-center shrink-0">
                    <Image
                      src="/images/character/count.webp"
                      alt="Hero Adventurer"
                      fill
                      className="object-cover p-0.5 relative z-10"
                      unoptimized
                    />
                  </div>

                  <div>
                    <h4 className="font-serif font-bold text-sm text-zinc-200 flex items-center gap-2">
                      Your Hand
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span>Dice remaining:</span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: playerDiceCount }).map((_, i) => (
                          <span key={i} className="text-amber-400 text-xs">🎲</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Player Visible Dice */}
                <div className="flex items-center gap-2">
                  {playerDice.map((val, idx) => (
                    <Die3D
                      key={idx}
                      value={val}
                      isHighlighted={
                        (phase === 'challengeRevealing' || phase === 'roundResult') &&
                        challengeInfo?.bid.face === val
                      }
                      isSpinning={isSpinning}
                      size="md"
                    />
                  ))}
                </div>
              </div>

            </div>

            {/* 4. PLAYER CONTROLS & UNIFIED BIDDING INTERFACE */}
            {phase === 'playerTurn' && (
              <div className="bg-zinc-950 border border-amber-900/40 rounded-2xl p-5 space-y-4 shadow-xl animate-in zoom-in-95 duration-200">
                
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h4 className="font-serif font-bold text-sm text-amber-300 flex items-center gap-2">
                    <span>⚡ Your Turn — Choose Action</span>
                  </h4>
                  <span className="text-xs text-zinc-400">
                    Must increase Quantity or Face Value
                  </span>
                </div>

                {/* Unified Selectors & Action Buttons */}
                <div className="space-y-4">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Quantity Picker */}
                    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-3 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-400 font-serif font-bold">1. Select Quantity</span>
                        <span className="font-mono font-bold text-amber-300">{selectedRaiseQty} Dice</span>
                      </div>
                      <div className="grid grid-cols-5 gap-1">
                        {Array.from({ length: Math.min(10, totalDiceInPlay) }).map((_, i) => {
                          const q = i + 1;
                          return (
                            <Button
                              key={q}
                              size="sm"
                              variant={selectedRaiseQty === q ? "default" : "outline"}
                              onClick={() => setSelectedRaiseQty(q)}
                              className={`h-8 text-xs font-mono p-0 ${selectedRaiseQty === q ? 'bg-amber-600 hover:bg-amber-500 text-black font-bold' : ''}`}
                            >
                              {q}
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Face Picker */}
                    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-3 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-400 font-serif font-bold">2. Select Face Value</span>
                        <span className="font-mono font-bold text-amber-300">Face {selectedRaiseFace}</span>
                      </div>
                      <div className="grid grid-cols-6 gap-1">
                        {[1, 2, 3, 4, 5, 6].map(f => (
                          <Button
                            key={f}
                            size="sm"
                            variant={selectedRaiseFace === f ? "default" : "outline"}
                            onClick={() => setSelectedRaiseFace(f)}
                            className={`h-8 text-xs font-mono p-0 ${selectedRaiseFace === f ? 'bg-amber-600 hover:bg-amber-500 text-black font-bold' : ''}`}
                          >
                            {f}
                          </Button>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* UNIFIED SINGLE RAISE BID BUTTON & CHALLENGE LIAR BUTTON */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    
                    <Button
                      onClick={handlePlayerRaise}
                      disabled={!isValidCurrentRaise}
                      className="h-14 font-serif font-bold text-sm rounded-xl shadow-lg active:scale-95 disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                    >
                      🎲 Raise bid ({selectedRaiseQty} × {selectedRaiseFace}s)
                    </Button>

                    <Button
                      onClick={handlePlayerChallenge}
                      disabled={!currentBid}
                      variant="destructive"
                      className="h-14 font-serif font-bold text-sm rounded-xl shadow-lg active:scale-95 disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                    >
                      🔥 Call liar
                    </Button>

                  </div>

                </div>

              </div>
            )}

            {/* 5. CHALLENGE REVEAL / ROUND RESULT MODAL (SIMPLIFIED & REALISTIC WORDING) */}
            {(phase === 'challengeRevealing' || phase === 'roundResult') && challengeInfo && (
              <div className="bg-zinc-950 border-2 border-amber-500/50 rounded-2xl p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95 duration-300">
                
                {/* Simplified Realistic Callout Banner */}
                <div className="text-xs  tracking-widest font-mono text-amber-400 font-bold">
                  {challengeInfo.challenger === 'player' ? `You called ${selectedTier.opponentName}'s claim a bluff!` : `${selectedTier.opponentName} called your claim a bluff!`}
                </div>

                <div className="space-y-2">
                  <h3 className="font-serif text-3xl font-black text-[#f5e6c8]">
                    {challengeInfo.bidTruthful ? 'TRUTH REVEALED!' : 'BLUFF CALLED!'}
                  </h3>

                  <div className="text-sm text-zinc-300 max-w-md mx-auto">
                    Claimed Bid: <strong className="text-amber-300">{challengeInfo.bid.quantity} × {challengeInfo.bid.face}s</strong> by <strong className="text-zinc-100">{challengeInfo.bidder === 'player' ? 'You' : selectedTier.opponentName}</strong>.
                  </div>

                  <div className="inline-flex items-center gap-2 bg-zinc-900 border border-amber-500/30 px-4 py-2 rounded-xl text-xs font-mono text-amber-200">
                    <span>Actual Dice Found:</span>
                    <strong className="text-base text-amber-400 font-mono">{challengeInfo.totalMatches} × {challengeInfo.bid.face}s</strong>
                  </div>
                </div>

                <div className="p-3 bg-red-950/80 border border-red-500/40 rounded-xl text-xs text-red-200 font-bold max-w-md mx-auto">
                  {challengeInfo.loser === 'player' ? (
                    <span>😭 You lost the challenge and lost 1 die!</span>
                  ) : (
                    <span>🎉 {selectedTier.opponentName} was wrong and lost 1 die!</span>
                  )}
                </div>

                {phase === 'roundResult' && (
                  <Button
                    onClick={handleNextRound}
                    size="lg"
                    className="bg-amber-600 hover:bg-amber-500 text-black font-serif font-bold text-sm px-8 shadow-xl mt-2"
                  >
                    Start Next Round &rarr;
                  </Button>
                )}
              </div>
            )}

            {/* 6. GAME OVER SCREEN (VICTORY / DEFEAT) */}
            {phase === 'gameOver' && (
              <div className="bg-zinc-950 border-2 border-amber-500/60 rounded-2xl p-8 text-center space-y-6 shadow-2xl animate-in zoom-in-95 duration-500">
                {playerDiceCount > 0 ? (
                  <div className="space-y-3">
                    <Trophy className="w-16 h-16 text-amber-400 mx-auto filter drop-shadow-[0_0_16px_rgba(245,158,11,0.5)]" />
                    <h2 className="font-serif text-3xl font-black text-amber-300 tracking-wider ">VICTORY!</h2>
                    <p className="text-sm text-zinc-300 max-w-md mx-auto">
                      You have outwitted {selectedTier.opponentName} and claimed your tavern prize!
                    </p>
                    <Badge className="bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-sm px-4 py-1 font-mono">
                      +{(Math.floor(selectedTier.wager * selectedTier.multiplier))} Gold Payout 🪙
                    </Badge>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Skull className="w-16 h-16 text-red-500 mx-auto filter drop-shadow-[0_0_20px_#ef4444]" />
                    <h2 className="font-serif text-3xl font-black text-red-400 tracking-wider ">DEFEAT!</h2>
                    <p className="text-sm text-zinc-300 max-w-md mx-auto">
                      The dice have betrayed you. Better luck at the tavern tables next time!
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                  <Button
                    onClick={() => startNewGame(selectedTier)}
                    size="lg"
                    className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-black font-serif font-bold text-sm px-6"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" /> Play Again ({formatGold(selectedTier.wager)} Gold)
                  </Button>

                  <Button
                    onClick={() => setPhase('difficultySelect')}
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto border-amber-900/50 text-amber-200 hover:bg-amber-950/40 font-serif font-bold text-sm px-6"
                  >
                    Change Table Wager
                  </Button>
                </div>
              </div>
            )}

          </div>
        )}

      </CardContent>
    </Card>
  );
}
