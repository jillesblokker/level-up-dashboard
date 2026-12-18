"use client"

import { logger } from "@/lib/logger";
import { useState, useEffect, useCallback } from "react"
import { Sparkles, Gift, ShieldAlert, Award, RefreshCw, Star, Info } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { toast } from "@/components/ui/use-toast"
import { getUserPreference, setUserPreference } from "@/lib/user-preferences-manager";
import { TreasureChestVisual } from "@/components/ui/treasure-chest-visual"
import Image from "next/image"
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import { cn } from "@/lib/utils";
import { CollectibleRune } from "@/components/runes/collectible-rune";
import { useUser } from "@clerk/nextjs";
import { useRealmInventory } from "@/hooks/use-realm-inventory";

interface Quest {
  id: string
  name: string
  description: string
  category: string
  completed: boolean
}

interface HabitGuardianProps {
  favoritedQuests: Quest[]
}

interface GuardianState {
  selectedId: string;
  level: number;
  experience: number;
  lastBountyClaimedAt: string | null;
}

const GUARDIANS = [
  {
    id: 'ember-drake',
    name: 'Ember Drake',
    emoji: '🐉',
    image: '/images/creatures/EmberDrake.webp',
    description: 'A fierce baby dragon that feeds on the fire of your might and craft habits.',
    focus: 'Might & Craft',
    focusCategories: ['might', 'agility'],
    themeColor: 'from-orange-500/20 to-red-500/25 border-orange-500/30 text-orange-400',
    perkIcon: '🔥',
    lines: [
      "Rrarr! Your daily momentum stokes the furnace of our town. We cleared the rubble of the north tower!",
      "I want to see the fire of your strength habits rebuild our castle walls!",
      "Temple fires burn bright when you complete your daily habits!",
      "Mmm, victory smells like fresh iron and clean stone in Thrivehaven!",
      "Rawr! Keep going, our kingdom's fire grows stronger every day!",
      "A little spark of effort every morning keeps the forge ablaze all afternoon.",
      "Look at that smoke rising from the barracks chimney. That is the proof of your work.",
      "Do not worry about moving mountains today. Just lift the first stone.",
      "When the night settles, we can rest easy knowing we forged something real.",
      "Stretching your wings after hard work is the best feeling in the realm.",
      "Every push-up or walk fuels my dragon flame. Feel the warmth!",
      "Rain or shine, the hearth never goes cold while you stay determined."
    ]
  },
  {
    id: 'sage-owl',
    name: 'Sage Owl',
    emoji: '🦉',
    image: '/images/creatures/SageOwl.webp',
    description: 'A wise scholar owl that thrives on reading, studying, and honoring others.',
    focus: 'Knowledge & Honor',
    focusCategories: ['knowledge', 'intelligence'],
    themeColor: 'from-cyan-500/20 to-blue-500/25 border-cyan-500/30 text-cyan-400',
    perkIcon: '📖',
    lines: [
      "Hoot! Knowledge is the strength of our town. The library shines anew!",
      "A focused mind repairs what was lost. I record your daily progress!",
      "Have you studied your books and finished your routines today?",
      "Wisdom lies not in thinking, but in daily action.",
      "With every habit finished, ancient secrets return to Thrivehaven!",
      "Quiet moments of study build empires that no storm can wash away.",
      "The library shelves are filling with journals of your consistency.",
      "Even ten minutes of deep focus clears the fog from our northern towers.",
      "A curious mind is the greatest shield against doubt and confusion.",
      "Patience, dear scholar. Great trees grow from small seeds one day at a time.",
      "I have bookmarked your progress. Today is another chapter in your tale.",
      "Look upon the stars tonight; each one mirrors a small habit completed."
    ]
  },
  {
    id: 'spirit-sprite',
    name: 'Spirit Sprite',
    emoji: '🧚',
    image: '/images/creatures/SpiritSprite.webp',
    description: 'A playful forest sprite fueled by nature, castle building, and vitality.',
    focus: 'Vitality & Castle',
    focusCategories: ['vitality', 'spiritual', 'wellness'],
    themeColor: 'from-emerald-500/20 to-green-500/25 border-emerald-500/30 text-emerald-400',
    perkIcon: '🌿',
    lines: [
      "Sparkle sparkle! Nature blooms as you finish your habits!",
      "Take a deep breath. You dusted off the dungeon floor and fixed up the town!",
      "Let's make today full of life and clean energy!",
      "Every step you take brings green trees back to our woodlands!",
      "Fresh breezes dance through the town square whenever you drink water!",
      "The moss on the ancient archways glows softer when you feel calm.",
      "Do you hear the stream whispering? It celebrates every habit checked off.",
      "Resting is part of growing, just like flowers closing gently under starlight.",
      "A clean space creates room for joyful thoughts to flutter about.",
      "Tiny seeds planted with care always turn into blooming meadows.",
      "Sunlight filters through the leaves. Take a long breath and smile.",
      "Your steady steps weave pure magic into every corner of the sanctuary."
    ]
  },
  {
    id: 'grove-fox',
    name: 'Grove Fox',
    emoji: '🦊',
    image: '/images/creatures/GroveFox.webp',
    description: 'An agile woodland fox boosted by castle upkeep, honors, and outdoor exploration.',
    focus: 'Exploration & Castle',
    focusCategories: ['honor', 'castle', 'exploration'],
    themeColor: 'from-amber-500/20 to-yellow-500/25 border-amber-500/30 text-amber-400',
    perkIcon: '🦊',
    lines: [
      "Yip! I scouted the perimeter roads—every completed habit opens a new trail!",
      "Quick paws, clear focus! Your daily consistency sharpens our kingdom's luck.",
      "Nothing hides from a fox and a disciplined sovereign!"
    ]
  }
];

export function HabitGuardian({ favoritedQuests }: HabitGuardianProps) {
  const { user } = useUser();
  const { inventoryAsItems, updateTileQuantity } = useRealmInventory(user?.id, true);
  const [guardianState, setGuardianState] = useState<GuardianState | null>(null);
  const [petAffections, setPetAffections] = useState<Record<string, number>>({});
  const [showPicker, setShowPicker] = useState(false);
  const [speechBubble, setSpeechBubble] = useState("");
  const [isCollecting, setIsCollecting] = useState(false);

  const goldenAppleCount = inventoryAsItems
    .filter((item) => item.id === 'golden_apple' || (item.type as string) === 'golden_apple' || item.id === 'material-apple')
    .reduce((sum, item) => sum + (item.quantity || 1), 0);
  const honeyedBerriesCount = inventoryAsItems
    .filter((item) => item.id === 'honeyed_berries' || (item.type as string) === 'honeyed_berries' || item.id === 'material-berries')
    .reduce((sum, item) => sum + (item.quantity || 1), 0);
  const totalTreatCount = goldenAppleCount + honeyedBerriesCount;

  const activeGuardian = GUARDIANS.find(g => g.id === guardianState?.selectedId);

  const loadState = useCallback(async () => {
    try {
      const [state, affectionsPref] = await Promise.all([
        getUserPreference('habit_guardian_state') as Promise<any>,
        getUserPreference('thrivehaven_pet_affections') as Promise<Record<string, number> | null>,
      ]);
      const safeAffections = affectionsPref && typeof affectionsPref === 'object' ? affectionsPref : {};
      setPetAffections(safeAffections);
      if (state && state.selectedId) {
        const syncedAffection = safeAffections[state.selectedId] ?? state.affection ?? 50;
        setGuardianState({ ...state, affection: syncedAffection });
      } else {
        setGuardianState(null);
      }
    } catch (err) {
      logger.error('[Guardian] Load state failed:', err);
    }
  }, []);

  useEffect(() => {
    loadState();
    const onAffectionUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail?.petId) return;
      setPetAffections(prev => ({ ...prev, [detail.petId]: detail.affection }));
      setGuardianState(prev => (prev && prev.selectedId === detail.petId ? { ...prev, affection: detail.affection } : prev));
    };
    window.addEventListener('pet-affection-update', onAffectionUpdate);
    return () => window.removeEventListener('pet-affection-update', onAffectionUpdate);
  }, [loadState]);

  // Set up speech lines cycle with dynamic category habit reactions
  useEffect(() => {
    if (!activeGuardian) return;
    const updateSpeech = () => {
      const completed = favoritedQuests.filter(q => q.completed);
      const completedCount = completed.length;

      // Special reaction when hitting 5+ habits
      if (completedCount >= 5 && Math.random() < 0.35) {
        setSpeechBubble("🌟 5 habits mastered today! You reached the golden sweet spot of discipline!");
        return;
      }

      // Check if a favorite category habit was completed
      const mightCompleted = completed.some(q => q.category?.toLowerCase().includes('might') || q.category?.toLowerCase().includes('agility'));
      const knowledgeCompleted = completed.some(q => q.category?.toLowerCase().includes('knowledge') || q.category?.toLowerCase().includes('mind') || q.category?.toLowerCase().includes('honor'));
      const craftCompleted = completed.some(q => q.category?.toLowerCase().includes('craft') || q.category?.toLowerCase().includes('castle'));
      const vitalityCompleted = completed.some(q => q.category?.toLowerCase().includes('vitality') || q.category?.toLowerCase().includes('wellness') || q.category?.toLowerCase().includes('spiritual'));

      if (mightCompleted && (activeGuardian.id === 'ember-drake' || Math.random() < 0.4)) {
        const mightLines = [
          "🔥 I felt that strength habit! Your physical momentum stokes the town's furnaces!",
          "Rawr! Powerful workout today! The castle walls are fortified by your discipline!",
          "Iron muscles, iron kingdom! That strength habit is making us both stronger!",
          "Feel the pulse of energy! Your physical effort shields our gates from shadows.",
          "That rep was felt across the realm! Even the dungeon golems paused."
        ];
        setSpeechBubble(mightLines[Math.floor(Math.random() * mightLines.length)]!);
        return;
      }

      if (knowledgeCompleted && (activeGuardian.id === 'sage-owl' || Math.random() < 0.4)) {
        const knowLines = [
          "📖 Knowledge absorbed! I recorded your study chapter into the library archives with pride.",
          "Hoot! A disciplined mind dispels Necrion's haze. Well done on your reading!",
          "Wisdom turns to action. That knowledge habit makes our town wiser every day.",
          "Pages turned and insights gained. Our council of scholars salutes you.",
          "A sharp mind cuts through obstacles faster than any enchanted blade."
        ];
        setSpeechBubble(knowLines[Math.floor(Math.random() * knowLines.length)]!);
        return;
      }

      if (craftCompleted && Math.random() < 0.4) {
        const craftLines = [
          "🔨 Solid craftwork! Every organized routine lays another paving stone in Thrivehaven.",
          "Sparkle! Your creative discipline makes the whole kingdom gleam brighter!",
          "Meticulous work! Order and creativity build homes that outlast centuries.",
          "The workshops hum with gratitude for your steady focus."
        ];
        setSpeechBubble(craftLines[Math.floor(Math.random() * craftLines.length)]!);
        return;
      }

      if (vitalityCompleted && (activeGuardian.id === 'spirit-sprite' || Math.random() < 0.4)) {
        const vitalityLines = [
          "🌿 Pure vitality! Nourishing your body and mind keeps the sanctuary blooming.",
          "A moment of stillness or fresh air gives our realm boundless vitality.",
          "Hydrated and centered! That wellness habit ripples warmth through our kingdom.",
          "Deep breaths and steady habits make the forest blossoms glow with joy."
        ];
        setSpeechBubble(vitalityLines[Math.floor(Math.random() * vitalityLines.length)]!);
        return;
      }

      const randomLine = activeGuardian.lines[Math.floor(Math.random() * activeGuardian.lines.length)]!;
      setSpeechBubble(randomLine);
    };
    updateSpeech();
    const interval = setInterval(updateSpeech, 15000);
    return () => clearInterval(interval);
  }, [activeGuardian, favoritedQuests]);

  const selectGuardian = async (id: string) => {
    try {
      const newState: GuardianState = {
        selectedId: id,
        level: 1,
        experience: 0,
        lastBountyClaimedAt: null
      };
      await setUserPreference('habit_guardian_state', newState);
      setGuardianState(newState);
      window.dispatchEvent(new CustomEvent('guardianChanged', { detail: newState }));
      setShowPicker(false);
      toast({
        title: "Companion Summoned! ✨",
        description: `Your new Habit Guardian has arrived in the Daily Hub.`
      });
    } catch (err) {
      toast({
        title: "Summon failed",
        description: "Failed to save guardian companion.",
        variant: "destructive"
      });
    }
  };

  const getGuardianRarity = (level: number): 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' => {
    if (level >= 15) return 'legendary';
    if (level >= 10) return 'epic';
    if (level >= 6) return 'rare';
    if (level >= 3) return 'uncommon';
    return 'common';
  };

  const claimBounty = async () => {
    if (!guardianState || isCollecting) return;

    const todayStr = new Date().toDateString();
    if (guardianState.lastBountyClaimedAt === todayStr) {
      toast({
        title: "Bounty claimed",
        description: "Your guardian already gave you their bounty today. Return tomorrow!",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsCollecting(true);
      const petLevel = guardianState.level || 1;
      const rarity = getGuardianRarity(petLevel);
      
      // Scale bounty gold with rarity tier
      const rarityGoldMultiplier = rarity === 'legendary' ? 10 : rarity === 'epic' ? 6 : rarity === 'rare' ? 3.5 : rarity === 'uncommon' ? 2 : 1;
      const bountyGold = Math.round(50 + (petLevel * 10 * rarityGoldMultiplier));
      await fetchWithAuth('/api/character-stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gold: bountyGold })
      });

      // Scale reagent count: common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5
      const reagentCount = rarity === 'legendary' ? 5 : rarity === 'epic' ? 4 : rarity === 'rare' ? 3 : rarity === 'uncommon' ? 2 : 1;
      const reagents = ['material-steel', 'material-crystal', 'material-planks', 'material-water', 'material-stone', 'material-gold', 'material-silver'];
      for (let i = 0; i < reagentCount; i++) {
        const reward = reagents[Math.floor(Math.random() * reagents.length)]!;
        await fetch('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ item: { id: reward, quantity: 1 } })
        });
      }

      // Bonus gems for rare+ chests
      const bonusGems = rarity === 'legendary' ? 3 : rarity === 'epic' ? 2 : rarity === 'rare' ? 1 : 0;
      if (bonusGems > 0) {
        await fetchWithAuth('/api/character-stats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gems: bonusGems })
        });
      }

      // Update state in database
      const updatedState = {
        ...guardianState,
        lastBountyClaimedAt: todayStr
      };
      await setUserPreference('habit_guardian_state', updatedState);
      setGuardianState(updatedState);

      toast({
        title: "Guardian bounty claimed! 🪙🎁",
        description: `Your level ${petLevel} guardian rewarded ${bountyGold} gold, ${reagentCount} crafting reagent${reagentCount > 1 ? 's' : ''}${bonusGems > 0 ? `, and ${bonusGems} gem${bonusGems > 1 ? 's' : ''}` : ''}!`
      });

      window.dispatchEvent(new Event('character-stats-update'));
      window.dispatchEvent(new Event('character-inventory-update'));
    } catch (err) {
      toast({
        title: "Claim failed",
        description: "Failed to claim guardian bounty.",
        variant: "destructive"
      });
    } finally {
      setIsCollecting(false);
    }
  };

  const handleFeedTreat = async () => {
    if (!guardianState || !activeGuardian) return;
    const currentAffection = petAffections[guardianState.selectedId] ?? (guardianState as any).affection ?? 50;
    if (currentAffection >= 100) {
      toast({
        title: "Max affection reached",
        description: `${activeGuardian.name} is already at 100% affection and completely full.`,
      });
      return;
    }
    if (totalTreatCount <= 0) {
      toast({
        title: "No botanical treats in inventory",
        description: "Harvest farms or visit the market for golden apples or honeyed berries.",
        variant: "destructive",
      });
      return;
    }
    try {
      const treatType = goldenAppleCount > 0 ? 'golden_apple' : 'honeyed_berries';
      await updateTileQuantity(treatType as any, -1);

      const updatedAffection = Math.min(100, currentAffection + 10);
      const updatedState = {
        ...guardianState,
        affection: updatedAffection,
        experience: guardianState.experience + 25
      };
      const updatedAffections = {
        ...petAffections,
        [guardianState.selectedId]: updatedAffection,
      };
      await Promise.all([
        setUserPreference('habit_guardian_state', updatedState),
        setUserPreference('thrivehaven_pet_affections', updatedAffections),
      ]);
      setPetAffections(updatedAffections);
      setGuardianState(updatedState as any);
      window.dispatchEvent(new CustomEvent('pet-affection-update', { detail: { petId: guardianState.selectedId, affection: updatedAffection } }));

      toast({
        title: "Botanical treat fed",
        description: `${activeGuardian.name} loved the treat! Affection +10% (now ${updatedAffection}%) & +25 companion EXP.`,
      });

      const treatQuips = [
        "Mmm! Yummy botanical treat! My passive daily resource yields are boosted!",
        "Delicious! The crisp flavor sends warm sparkles right to my wings!",
        "Crunch crunch! Thank you, sovereign! I feel extra energetic today!",
        "A golden delicacy! My heart is full and our kingdom's fortune grows!",
        "Such a sweet treat! I will guard our realm with double devotion today!",
        "Tasty! Nothing beats fresh botanical fruit from Thrivehaven's orchards!"
      ];
      setSpeechBubble(treatQuips[Math.floor(Math.random() * treatQuips.length)]!);
    } catch {}
  };

  // Check if all favorited habits are completed
  const allHabitsCompleted = favoritedQuests.length > 0 && favoritedQuests.every(q => q.completed);
  const todayStr = new Date().toDateString();
  const bountyClaimedToday = guardianState?.lastBountyClaimedAt === todayStr;

  return (
    <Card className="bg-[#0f1115] border border-amber-950/20 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
      {/* Ambient Lighting */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full pointer-events-none" />

      {!guardianState ? (
        /* Invitation / First selection State */
        <div className="space-y-5 animate-in fade-in duration-500 text-center py-6">
          <div className="mx-auto w-14 h-14 rounded-full bg-amber-950/20 border border-amber-500/20 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-amber-500 animate-pulse" />
          </div>
          <div>
            <h3 className="font-cardo font-bold text-white text-base">Summon your Habit Guardian</h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto mt-2 leading-relaxed">
              Unlock a loyal companion that lives in your Daily Hub, reacts as you complete tasks, levels up alongside you, and awards daily treasure chests!
            </p>
          </div>
          <Button
            onClick={() => setShowPicker(true)}
            className="px-6 py-4 font-extrabold rounded-xl tracking-wider"
          >
            Choose a guardian
          </Button>

          {showPicker && (
            /* Picker Selection Modal Inner Content */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/5">
              {GUARDIANS.map(g => (
                <div
                  key={g.id}
                  onClick={() => selectGuardian(g.id)}
                  className="p-4 rounded-2xl bg-zinc-950 border border-white/5 hover:border-amber-500/50 cursor-pointer transition-all flex flex-col items-center text-center space-y-2.5"
                >
                  <div className="relative w-16 h-16 animate-float">
                    <Image
                      src={g.image}
                      alt={g.name}
                      fill
                      className="object-contain filter drop-shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                      unoptimized
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{g.name}</h4>
                    <span className="text-[9px] tracking-wider font-extrabold text-amber-500 block mt-0.5 capitalize">{g.focus} focus</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 leading-normal">{g.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Active Guardian Panel */
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 animate-in fade-in duration-500">
          
          {/* Avatar and speech area */}
          <div className="flex flex-col items-center space-y-2.5 shrink-0 relative">
            <div
              className={cn(
                "relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-2 flex items-center justify-center border-2 cursor-pointer transition-all",
                guardianState.level >= 10
                  ? "border-purple-400/70 bg-gradient-to-br from-purple-950/60 via-zinc-950 to-amber-950/40 shadow-[0_0_24px_rgba(168,85,247,0.45)]"
                  : guardianState.level >= 5
                    ? "border-amber-400/70 bg-gradient-to-br from-amber-950/50 via-zinc-950 to-zinc-900 shadow-[0_0_18px_rgba(245,158,11,0.35)]"
                    : "border-zinc-700 bg-zinc-950/90"
              )}
              title="Click to speak"
            >
              {activeGuardian?.image && (
                <Image
                  src={activeGuardian.image}
                  alt={activeGuardian.name}
                  fill
                  className="object-contain p-1.5 filter drop-shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                  unoptimized
                />
              )}
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border bg-zinc-950 text-amber-300 border-amber-500/40 whitespace-nowrap">
                {guardianState.level >= 10 ? 'Elder' : guardianState.level >= 5 ? 'Evolved' : 'Hatchling'}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPicker(true)}
              className="text-[9px] font-extrabold text-zinc-500 hover:text-amber-500 tracking-widest"
            >
              Switch pet
            </Button>
          </div>

          {/* Interactive details */}
          <div className="flex-1 w-full space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-white/5 pb-3">
              <div>
                <h3 className="font-cardo font-bold text-lg text-white flex items-center gap-2">
                  <span>{activeGuardian?.name}</span>
                  <CollectibleRune
                    id="algiz_guardian"
                    runeId="algiz"
                    symbol="ᛉ"
                    name="Algiz"
                    meaning="Divine protection, guardian sanctuary, and spirit companionship"
                    className="ml-0.5 text-sm"
                  />
                  <span className="text-[10px] font-bold tracking-widest px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-full">
                    Lvl {guardianState.level}
                  </span>
                </h3>
                <p className="text-[10px] text-zinc-400 font-bold tracking-wider mt-0.5">
                  Focus: <span className="capitalize">{activeGuardian?.focus}</span>
                </p>
              </div>

              {/* Speech Bubble */}
              {speechBubble && (
                <div className="relative bg-zinc-950 border border-amber-900/30 rounded-2xl p-3 text-xs text-zinc-300 font-serif italic w-full max-w-full sm:max-w-sm mt-3 sm:mt-0 animate-in fade-in zoom-in duration-500 shadow-md text-left break-words">
                  <div className="absolute left-4 -bottom-1.5 w-3 h-3 bg-zinc-950 border-r border-b border-amber-900/30 transform rotate-45 hidden sm:block" />
                  &ldquo;{speechBubble}&rdquo;
                </div>
              )}
            </div>

            {/* Level and XP */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-zinc-500">
                <span>Guardian experience</span>
                <span className="text-amber-500">{guardianState.experience} / {guardianState.level * 100} XP</span>
              </div>
              <Progress value={(guardianState.experience / (guardianState.level * 100)) * 100} className="h-2 bg-zinc-950 border border-white/5" indicatorClassName="bg-gradient-to-r from-amber-600 to-amber-400" />
            </div>

            {/* Guardian Level Perk & Evolution Signature Skill */}
            {activeGuardian && guardianState.level >= 1 && (
              <div className="p-3.5 bg-gradient-to-r from-amber-950/30 via-zinc-900 to-transparent border border-amber-500/20 rounded-xl flex items-center gap-3 shadow-md">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0 text-xl">
                  {activeGuardian.perkIcon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-[11px] tracking-wider text-amber-400">
                      Level {guardianState.level} • {guardianState.level >= 10 ? 'Elder mythic form' : guardianState.level >= 5 ? 'Evolved form' : 'Hatchling form'}
                    </h5>
                    <Badge className="bg-amber-600/30 border border-amber-400/40 text-amber-300 text-[9px] px-1.5 py-0.5">
                      Dungeon striker active
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-200 mt-1">
                    Signature skill: <span className="font-bold text-amber-300">{guardianState.level >= 10 ? 'Solar Supernova (+50 Team ATK)' : guardianState.level >= 5 ? 'Aura Surge (+25 Team ATK)' : 'Companion Blessing (+10 Team HP)'}</span>
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">
                    Bounty: {50 + (guardianState.level * 10)}g + {1 + (guardianState.level >= 5 ? 1 : 0) + (guardianState.level >= 10 ? 1 : 0)} reagent{(1 + (guardianState.level >= 5 ? 1 : 0) + (guardianState.level >= 10 ? 1 : 0)) > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            )}

            {/* Botanical Treat Feeding & Affection Quick Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-zinc-950/60 rounded-xl border border-white/5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xl shrink-0">🍎</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-amber-200">Botanical treat</span>
                    <span className="text-[10px] font-mono font-bold text-amber-400">
                      ❤️ {(petAffections[guardianState.selectedId] ?? (guardianState as any).affection ?? 50)}%
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400">
                      ({totalTreatCount} in bag)
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-400">Feed a golden apple or berry treat for +10% affection &amp; +25 companion EXP.</p>
                </div>
              </div>
              <Button
                onClick={handleFeedTreat}
                disabled={((petAffections[guardianState.selectedId] ?? (guardianState as any)?.affection ?? 50) >= 100) || totalTreatCount <= 0}
                size="sm"
                className={cn(
                  "font-bold text-xs px-3.5 h-8 rounded-lg shadow-md shrink-0 gap-1 font-serif w-full sm:w-auto",
                  ((petAffections[guardianState.selectedId] ?? (guardianState as any)?.affection ?? 50) >= 100) || totalTreatCount <= 0
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
                    : "btn-rpg-emerald"
                )}
              >
                {(petAffections[guardianState.selectedId] ?? (guardianState as any)?.affection ?? 50) >= 100
                  ? "❤️ Max affection"
                  : totalTreatCount <= 0
                    ? "No treats owned"
                    : "🍎 Feed treat"}
              </Button>
            </div>

            {/* Daily bounty chest */}
            <div className="bg-zinc-950/80 p-4 rounded-2xl border border-amber-900/30 flex flex-col items-center space-y-3">
              <div className="w-full text-center space-y-0.5">
                <span className="text-[9px] tracking-wider font-extrabold text-amber-500 uppercase">Daily guardian reward</span>
                <h4 className="font-medieval text-sm text-amber-200">Guardian bounty</h4>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  {bountyClaimedToday 
                    ? "Bounty claimed for today! Return tomorrow."
                    : allHabitsCompleted
                      ? "Bounty unlocked! Open the chest to retrieve your loot."
                      : "Complete all favorited daily habits to unlock."}
                </p>
              </div>

              <TreasureChestVisual
                state={bountyClaimedToday ? 'claimed' : allHabitsCompleted ? 'ready' : 'locked'}
                rarity={getGuardianRarity(guardianState.level || 1)}
                tierLabel={`Level ${guardianState.level} ${getGuardianRarity(guardianState.level || 1)} bounty`}
                className="w-full"
                onClick={claimBounty}
              />

              {!bountyClaimedToday && (
                <Button
                  disabled={!allHabitsCompleted || isCollecting}
                  onClick={claimBounty}
                  className={`w-full max-w-[200px] transition-all font-bold uppercase tracking-wider text-xs ${
                    allHabitsCompleted
                      ? "bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-[0_0_20px_rgba(245,158,11,0.5)]"
                      : "bg-zinc-900 text-zinc-600 border border-zinc-800 cursor-not-allowed"
                  }`}
                >
                  {isCollecting ? "Claiming..." : allHabitsCompleted ? "Claim bounty loot" : "Locked"}
                </Button>
              )}
            </div>
          </div>

          {/* Setup Modal selection list overlay */}
          {showPicker && (
            <div className="absolute inset-0 bg-[#0f1115] p-6 z-20 flex flex-col justify-center animate-in fade-in duration-300">
              <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-4">
                <h4 className="font-cardo font-bold text-white text-sm">Choose your companion</h4>
                <Button variant="ghost" size="sm" onClick={() => setShowPicker(false)} className="text-xs text-zinc-500 font-bold">
                  Close
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {GUARDIANS.map(g => (
                  <div
                    key={g.id}
                    onClick={() => selectGuardian(g.id)}
                    className="p-4 rounded-2xl bg-zinc-950 border border-white/5 hover:border-amber-500/50 cursor-pointer transition-all flex flex-col items-center text-center space-y-2.5"
                  >
                    <span className="text-4xl animate-bounce" style={{ animationDuration: '3s' }}>{g.emoji}</span>
                    <div>
                      <h5 className="font-bold text-white text-xs">{g.name}</h5>
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-500 block mt-0.5">{g.focus} focus</span>
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-normal">{g.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </Card>
  );
}
