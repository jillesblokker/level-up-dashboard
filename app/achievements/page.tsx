"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCreatureStore } from '@/stores/creatureStore'
import Image from 'next/image'
import Link from 'next/link'
import { HeaderSection } from '@/components/HeaderSection'
import { AchievementsInteractiveScene } from '@/components/achievements/AchievementsInteractiveScene'
import { PageGuide } from '@/components/page-guide'
import { Trophy, Users, Sword, Crosshair, Coins, Star, Shield, Zap, Sparkles, CheckCircle2, ArrowRight, X, Award } from 'lucide-react'
import { CollectorCard } from '@/components/achievements/CollectorCard'
import { getCreatureDiscoveryHint, getCreatureDiscoveryProgress, type CreatureProgressInput } from '@/lib/creature-discovery-hints'
import { unwrapApiResponse } from '@/lib/api-response-unwrapper'
import { TITAN_ACHIEVEMENTS, getTitanAchievementById } from '@/lib/titan-achievements'
import {
  ALLIANCE_ACHIEVEMENT_FALLBACKS,
  DUNGEON_MONSTER_ACHIEVEMENT_FALLBACKS,
  ALL_ACHIEVEMENT_FALLBACKS,
  type AchievementDefinition,
} from '@/lib/achievement-fallback-definitions'
import { useUser, SignedIn, SignedOut, SignIn, useAuth } from '@clerk/nextjs'
import { TEXT_CONTENT } from '@/lib/text-content'
import { CARD_TYPES, getMythicName } from '@/lib/pack-generator'
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager'
import { spendGold } from '@/lib/gold-manager'
import { getCharacterStats } from '@/lib/character-stats-service'
import { triggerFestivalBurst } from '@/lib/festival-celebration'
import { addToCharacterStat } from '@/lib/character-stats-service'
import { toast } from '@/components/ui/use-toast'
import { playSFX } from '@/lib/sound-manager'
import { hapticLight, hapticMedium } from '@/lib/haptics'

import LoadingAchievements from './loading'
import { logger } from '@/lib/logger'
import {
  hasCollectedAnyRune,
  getCollectedRuneIds,
  ALL_RUNES,
  getInscribedTiersProgress,
  RUNE_COLLECTED_EVENT,
  syncRunesFromCloud,
} from '@/lib/runes-service'
import dynamic from 'next/dynamic'
const CodexOfRunesTab = dynamic(
  () => import('@/components/runes/codex-of-runes-tab').then((m) => m.CodexOfRunesTab),
  { ssr: false }
)
const MasteryTrophyShelf = dynamic(
  () => import('@/components/mastery/MasteryTrophyShelf').then((m) => m.MasteryTrophyShelf),
  { ssr: false }
)

interface DbAchievement {
  id: string;
  userId: string;
  achievement_id?: string;
  achievementId: string;
  unlocked_at: string;
  achievement_name: string;
  description?: string;
}

export default function Page() {
  const { creatures, discoveredCreatures } = useCreatureStore()
  const [achievementDefinitions, setAchievementDefinitions] = useState<AchievementDefinition[]>([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState<Map<string, DbAchievement>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isLoaded: isAuthLoaded } = useUser();
  const userId = user?.id;
  const [showAllUnlocked, setShowAllUnlocked] = useState(false);
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [inspectedCard, setInspectedCard] = useState<{ title: string; imageSrc: string; subtitle?: string | undefined; topOverlay?: React.ReactNode } | null>(null);
  const [inspectTilt, setInspectTilt] = useState({ rx: 0, ry: 0, sheenX: 50 });
  const { getToken, isLoaded: isClerkLoaded } = useAuth();
  const [mythics, setMythics] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'creatures' | 'mythic' | 'alliance' | 'monsters' | 'progress' | 'mastery' | 'runes'>('creatures');
  const [hasRunes, setHasRunes] = useState<boolean>(false);
  const [unlockedRunesCount, setUnlockedRunesCount] = useState<number>(0);
  const [claimedMythicSets, setClaimedMythicSets] = useState<string[]>([])
  const [revealedHintIds, setRevealedHintIds] = useState<string[]>([]);
  const [liveProgress, setLiveProgress] = useState<CreatureProgressInput & {
    completedChallenges: number;
    friendsCount: number;
    sentQuestsCount: number;
    level: number;
    totalGoldEarned: number;
  }>({
    completedQuests: 0,
    completedMilestones: 0,
    completedChallenges: 0,
    waterPlaced: 0,
    forestPlaced: 0,
    icePlaced: 0,
    citiesPlaced: 0,
    forestCleared: 0,
    mountainCleared: 0,
    runesCollected: 0,
    friendsCount: 0,
    sentQuestsCount: 0,
    level: 1,
    totalGoldEarned: 0,
  });

  useEffect(() => {
    const readLocalCount = (key: string) => {
      try {
        return parseInt(localStorage.getItem(key) || '0', 10) || 0;
      } catch {
        return 0;
      }
    };

    const loadProgress = async () => {
      const tiersProgress = getInscribedTiersProgress();
      const baseLocal = {
        completedQuests: 0,
        completedMilestones: 0,
        completedChallenges: 0,
        waterPlaced: readLocalCount('stats_place_water'),
        forestPlaced: readLocalCount('stats_place_forest_grass') || readLocalCount('stats_place_forest'),
        icePlaced: readLocalCount('stats_place_ice'),
        citiesPlaced: readLocalCount('stats_place_city'),
        forestCleared: readLocalCount('stats_destroy_forest'),
        mountainCleared: readLocalCount('stats_destroy_mountain'),
        runesCollected: getCollectedRuneIds().length,
        totalRunes: ALL_RUNES.length,
        wordTiersCompleted: tiersProgress.completedCount,
        friendsCount: 0,
        sentQuestsCount: 0,
        level: 1,
        totalGoldEarned: 0,
      };
      setLiveProgress(baseLocal);

      if (!user?.id) return;
      try {
        const res = await fetch('/api/achievements/progress', { cache: 'no-store' });
        if (!res.ok) return;
        const raw = await res.json();
        const data = unwrapApiResponse(raw) as any;
        if (!data || typeof data !== 'object') return;
        const refreshedTiers = getInscribedTiersProgress();
        setLiveProgress({
          completedQuests: Number(data.completedQuests) || 0,
          completedMilestones: Number(data.completedMilestones) || 0,
          completedChallenges: Number(data.completedChallenges) || 0,
          waterPlaced: Math.max(baseLocal.waterPlaced, Number(data.waterPlaced) || 0),
          forestPlaced: Math.max(baseLocal.forestPlaced, Number(data.forestPlaced) || 0),
          icePlaced: Math.max(baseLocal.icePlaced, Number(data.icePlaced) || 0),
          citiesPlaced: Math.max(baseLocal.citiesPlaced, Number(data.citiesPlaced) || 0),
          forestCleared: Math.max(baseLocal.forestCleared, Number(data.forestCleared) || 0),
          mountainCleared: Math.max(baseLocal.mountainCleared, Number(data.mountainCleared) || 0),
          runesCollected: getCollectedRuneIds().length,
          totalRunes: ALL_RUNES.length,
          wordTiersCompleted: refreshedTiers.completedCount,
          friendsCount: Number(data.friendsCount) || 0,
          sentQuestsCount: Number(data.sentQuestsCount) || 0,
          level: Number(data.level) || 1,
          totalGoldEarned: Number(data.totalGoldEarned) || Number(data.gold) || 0,
        });
      } catch {}
    };

    loadProgress();
  }, [user?.id, unlockedRunesCount]);

  const getNumericAchievementProgress = (id: string): { current: number; target: number; label: string } | undefined => {
    switch (id) {
      case '107': return { current: Math.min(liveProgress.friendsCount, 1), target: 1, label: 'friends added' };
      case '108': return { current: Math.min(liveProgress.friendsCount, 5), target: 5, label: 'friends added' };
      case '109': return { current: Math.min(liveProgress.friendsCount, 10), target: 10, label: 'friends added' };
      case '110': return { current: Math.min(liveProgress.sentQuestsCount, 1), target: 1, label: 'quests sent' };
      case '111': return { current: Math.min(liveProgress.sentQuestsCount, 5), target: 5, label: 'quests sent' };
      case '112': return { current: Math.min(liveProgress.sentQuestsCount, 10), target: 10, label: 'quests sent' };
      case '301': return { current: Math.min(liveProgress.completedQuests, 10), target: 10, label: 'quests completed' };
      case '302': return { current: Math.min(liveProgress.completedQuests, 25), target: 25, label: 'quests completed' };
      case '303': return { current: Math.min(liveProgress.completedQuests, 50), target: 50, label: 'quests completed' };
      case '304': return { current: Math.min(liveProgress.level, 5), target: 5, label: 'level reached' };
      case '305': return { current: Math.min(liveProgress.level, 10), target: 10, label: 'level reached' };
      case '306': return { current: Math.min(liveProgress.level, 25), target: 25, label: 'level reached' };
      case '307': return { current: Math.min(liveProgress.completedChallenges, 5), target: 5, label: 'challenges completed' };
      case '308': return { current: Math.min(liveProgress.completedChallenges, 15), target: 15, label: 'challenges completed' };
      case '309': return { current: Math.min(liveProgress.completedChallenges, 30), target: 30, label: 'challenges completed' };
      case '310': return { current: Math.min(liveProgress.totalGoldEarned, 1000), target: 1000, label: 'gold earned' };
      case '311': return { current: Math.min(liveProgress.totalGoldEarned, 5000), target: 5000, label: 'gold earned' };
      case '312': return { current: Math.min(liveProgress.totalGoldEarned, 10000), target: 10000, label: 'gold earned' };
      default: return undefined;
    }
  };

  const getMythicSetRewardGold = (cardNumber: number) => {
    if (cardNumber >= 9) return 1500;
    if (cardNumber >= 7) return 850;
    if (cardNumber >= 4) return 500;
    return 250;
  };

  const handleClaimMythicSet = async (cardNumber: number, setTitle: string) => {
    const key = String(cardNumber);
    if (claimedMythicSets.includes(key)) return;
    const rewardGold = getMythicSetRewardGold(cardNumber);
    const updated = [...claimedMythicSets, key];
    setClaimedMythicSets(updated);
    await setUserPreference('claimed_mythic_sets', updated);
    addToCharacterStat('gold', rewardGold, `mythic-set-reward-${cardNumber}`);
    window.dispatchEvent(new CustomEvent('character-stats-update'));
    playSFX('success');
    hapticMedium();
    toast({
      title: "Mythic set completed",
      description: `Claimed +${rewardGold} gold for completing all 5 colors of ${setTitle}.`,
    });
  };

  const handleToggleFlip = (id: string) => {
    playSFX('woodSlide');
    hapticLight();
    setFlippedCardId((prev) => (prev === id ? null : id));
  };

  const handleRevealCreatureHint = async (creatureId: string, cost: number): Promise<boolean> => {
    const stats = getCharacterStats();
    if ((stats?.gold || 0) < cost) {
      toast({
        title: "Not enough gold",
        description: `You need ${cost} gold to reveal this secret.`,
        variant: "destructive",
      });
      return false;
    }

    const ok = await spendGold(cost, 'secret-hint', { silent: true });
    if (!ok) {
      toast({
        title: "Could not reveal secret",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
      return false;
    }

    const next = Array.from(new Set([...revealedHintIds, creatureId]));
    setRevealedHintIds(next);
    try {
      localStorage.setItem('revealed_creature_hints', JSON.stringify(next));
    } catch {}
    setUserPreference('revealed_creature_hints', next).catch(() => {});
    return true;
  };

  const getAchievementActionLink = (ach: AchievementDefinition): { href: string; label: string } => {
    const text = `${ach.category || ''} ${ach.name || ''} ${ach.description || ''}`.toLowerCase();
    if (text.includes('dungeon') || text.includes('monster') || text.includes('boss') || text.includes('battle')) {
      return { href: '/dungeon', label: 'Enter dungeon' };
    }
    if (text.includes('riddle') || text.includes('codex') || text.includes('word')) {
      return { href: '/riddles', label: 'Open riddles' };
    }
    if (text.includes('friend') || text.includes('alliance') || text.includes('social') || text.includes('dare')) {
      return { href: '/social', label: 'Open allies' };
    }
    if (text.includes('tile') || text.includes('city') || text.includes('forest') || text.includes('mountain') || text.includes('garden') || text.includes('frost') || text.includes('realm')) {
      return { href: '/realm', label: 'Open realm' };
    }
    if (text.includes('milestone')) {
      return { href: '/quests?tab=milestones', label: 'View milestones' };
    }
    return { href: '/quests?tab=quests', label: 'Open quests' };
  };

  // Sync and listen for Elder Futhark runes discovery
  useEffect(() => {
    const updateRuneState = () => {
      setHasRunes(hasCollectedAnyRune());
      setUnlockedRunesCount(getCollectedRuneIds().length);
    };

    updateRuneState();
    syncRunesFromCloud();

    getUserPreference('claimed_mythic_sets').then((saved: any) => {
      if (Array.isArray(saved)) {
        setClaimedMythicSets(saved.map(String));
      }
    }).catch(() => {});

    try {
      const localRevealed = localStorage.getItem('revealed_creature_hints');
      if (localRevealed) {
        const parsed = JSON.parse(localRevealed);
        if (Array.isArray(parsed)) setRevealedHintIds(parsed.map(String));
      }
    } catch {}

    getUserPreference('revealed_creature_hints').then((saved: any) => {
      if (Array.isArray(saved)) {
        setRevealedHintIds((prev) => Array.from(new Set([...prev, ...saved.map(String)])));
      }
    }).catch(() => {});

    window.addEventListener(RUNE_COLLECTED_EVENT, updateRuneState);
    return () => {
      window.removeEventListener(RUNE_COLLECTED_EVENT, updateRuneState);
    };
  }, []);

  // Handle URL deep-linking (e.g. /achievements?tab=mystery-cards or ?tab=runes)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      if (tab === 'mystery-cards' || tab === 'mystery' || tab === 'mythic') {
        setActiveTab('mythic');
      } else if (tab === 'mastery' || tab === 'masteries') {
        setActiveTab('mastery');
      } else if (tab === 'runes' || tab === 'codex') {
        setActiveTab('runes');
      } else if (tab === 'creatures' || tab === 'alliance' || tab === 'monsters' || tab === 'progress') {
        setActiveTab(tab);
      }
    }
  }, []);


  // Fetch achievement definitions (merging guaranteed Alliance, Dungeon, and Titan fallbacks)
  useEffect(() => {
    const fetchAchievementDefinitions = async () => {
      try {
        const response = await fetch('/api/achievement-definitions');
        if (response.ok) {
          const rawData: AchievementDefinition[] = await response.json();
          let data: AchievementDefinition[] = rawData.map(item => ({
            ...item,
            image_url: item.image_url ? item.image_url.replace(/\.png$/i, '.webp') : `/images/achievements/${item.id}.webp`
          }));

          const existingIds = new Set(data.map(a => a.id));
          const titanAchievementDefs: AchievementDefinition[] = TITAN_ACHIEVEMENTS.map((t) => ({
            id: t.id,
            name: t.displayTitle,
            description: t.description,
            category: 'combat',
            difficulty: 'legendary',
            xp_reward: t.xpReward,
            gold_reward: t.goldReward,
            image_url: t.imageUrl,
            is_hidden: false,
            unlock_condition: t.unlockCondition,
          }));

          data = [
            ...data,
            ...ALLIANCE_ACHIEVEMENT_FALLBACKS.filter(a => !existingIds.has(a.id)),
            ...DUNGEON_MONSTER_ACHIEVEMENT_FALLBACKS.filter(a => !existingIds.has(a.id)),
            ...titanAchievementDefs.filter(a => !existingIds.has(a.id)),
          ];

          const uniqueData = Array.from(new Map(data.map(item => [item.id, item])).values());
          setAchievementDefinitions(uniqueData);
        } else {
          logger.error('Failed to fetch achievement definitions:', response.status);
          setAchievementDefinitions(ALL_ACHIEVEMENT_FALLBACKS);
        }
      } catch (error) {
        logger.error('Error fetching achievement definitions:', error);
        setAchievementDefinitions(ALL_ACHIEVEMENT_FALLBACKS);
      }
    };

    fetchAchievementDefinitions();
  }, []);

  // Fetch unlocked achievements from the API
  useEffect(() => {
    if (!isClerkLoaded || !isAuthLoaded || !userId) {
      if (isClerkLoaded && isAuthLoaded) setIsLoading(false);
      return;
    }

    const runCatchUpAndFetch = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const token = await getToken();
        const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

        // Run catch-up first if needed, then fetch achievements so newly unlocked cards appear immediately
        const [catchUpResponse, mythicsResponse] = await Promise.all([
          fetch('/api/achievements/catch-up', { method: 'POST', headers }).catch(() => null),
          fetch('/api/packs/mythics', { headers }).catch(() => null),
        ]);

        if (catchUpResponse && !catchUpResponse.ok) {
          logger.warn('[Achievements Page] Catch-up failed:', catchUpResponse.status);
        }

        const achievementsResponse = await fetch(`/api/achievements?userId=${userId}`, { headers });

        if (mythicsResponse && mythicsResponse.ok) {
          const mythicData = await mythicsResponse.json();
          setMythics(mythicData.mythics || []);
        }

        if (achievementsResponse.ok) {
          const data: DbAchievement[] = await achievementsResponse.json();
          const achievementMap = new Map<string, DbAchievement>();
          data.filter(Boolean).forEach(ach => {
            if (ach.achievementId) achievementMap.set(ach.achievementId, ach);
            if (ach.achievement_id) achievementMap.set(ach.achievement_id, ach);
          });
          setUnlockedAchievements(achievementMap);
        } else {
          setError(TEXT_CONTENT.achievements.ui.error.replace('{status}', String(achievementsResponse.status)));
          setUnlockedAchievements(new Map());
        }
      } catch (error) {
        logger.error('[Achievements Page] Fetch error:', error);
        setError(TEXT_CONTENT.achievements.ui.genericError);
        setUnlockedAchievements(new Map());
      } finally {
        setIsLoading(false);
      }
    };

    runCatchUpAndFetch();
  }, [isClerkLoaded, isAuthLoaded, userId, getToken]);

  const isUnlocked = (achievementId: string) => {
    if (showAllUnlocked) return true;
    return unlockedAchievements.has(achievementId);
  }

  const getUnlockDate = (achievementId: string) => {
    const achievement = unlockedAchievements.get(achievementId);
    return achievement ? new Date(achievement.unlocked_at).toLocaleDateString() : null;
  }

  const isCreatureUnlocked = (creatureId: string, allOtherUnlocked = false) => {
    if (showAllUnlocked) return true;
    if (creatureId === '000') return true; // Starter companion Necrion is always unlocked
    const isDiscovered = (discoveredCreatures || []).includes(creatureId);
    if (creatureId === '019') {
      const localUnlocked = typeof window !== 'undefined' && localStorage.getItem('thrivehaven_crypto_unlocked') === 'true';
      return isDiscovered || localUnlocked || unlockedAchievements.has('019');
    }
    if (creatureId === '020') {
      return liveProgress.level >= 50 || isDiscovered || unlockedAchievements.has('020');
    }
    if (creatureId === '021') {
      return allOtherUnlocked || isDiscovered || unlockedAchievements.has('021');
    }
    return unlockedAchievements.has(creatureId) || isDiscovered;
  }

  if (!isClerkLoaded || !isAuthLoaded) {
    return <LoadingAchievements />;
  }
  if (isLoading) {
    return <LoadingAchievements />;
  }
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-zinc-900 text-red-400">
        <p>{error}</p>
      </div>
    );
  }
  if (!creatures || creatures.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-zinc-900 text-white">
        <p>{TEXT_CONTENT.achievements.ui.noCreatures}</p>
      </div>
    );
  }
  const hasAnyUnlocked = creatures.some(c => unlockedAchievements.has(c.id)) || achievementDefinitions.some(a => unlockedAchievements.has(a.id));

  // Stats Calculations
  const allianceAchievementsList = achievementDefinitions.filter(a => { const id = parseInt(a.id); return id >= 107 && id <= 112; });
  const totalAlliance = allianceAchievementsList.length;
  const unlockedAllianceCount = allianceAchievementsList.filter(a => isUnlocked(a.id)).length;
  const allianceProgress = totalAlliance > 0 ? (unlockedAllianceCount / totalAlliance) * 100 : 0;

  const combatAchievements = achievementDefinitions.filter(a => { const id = parseInt(a.id); return id >= 201 && id <= 222; });
  const totalCombat = combatAchievements.length;
  const unlockedCombatCount = combatAchievements.filter(a => isUnlocked(a.id)).length;
  const combatProgress = totalCombat > 0 ? (unlockedCombatCount / totalCombat) * 100 : 0;

  // Progress Achievements (301-312)
  const progressAchievementsList = achievementDefinitions.filter(a => { const id = parseInt(a.id); return id >= 301 && id <= 312; });
  const totalProgress = progressAchievementsList.length;
  const unlockedProgressCount = progressAchievementsList.filter(a => isUnlocked(a.id)).length;
  const progressProgress = totalProgress > 0 ? (unlockedProgressCount / totalProgress) * 100 : 0;

  // Mythics
  const totalMythics = CARD_TYPES.length * 5;
  const uniqueUnlockedMythics = new Set(mythics.map(m => `${m.card_id}-${m.variant_id}`));
  const unlockedMythicsCount = uniqueUnlockedMythics.size;
  const mythicsProgress = totalMythics > 0 ? (unlockedMythicsCount / totalMythics) * 100 : 0;

  // Creatures (including Platinum King Valoreth '021' unlocked once all other achievements are received)
  const creatureAchievements = creatures.filter(c => parseInt(c.id) < 107 || c.id === '019');
  const otherCreatures = creatureAchievements.filter(c => c.id !== '021');
  const unlockedOtherCreaturesCount = otherCreatures.filter(c => isCreatureUnlocked(c.id)).length;

  const otherAchievementsTotal =
    otherCreatures.length + totalAlliance + totalCombat + totalProgress + totalMythics;
  const otherAchievementsUnlocked =
    unlockedOtherCreaturesCount +
    unlockedAllianceCount +
    unlockedCombatCount +
    unlockedProgressCount +
    unlockedMythicsCount;
  const allOtherAchievementsUnlocked =
    otherAchievementsTotal > 0 && otherAchievementsUnlocked >= otherAchievementsTotal;

  const totalCreatures = creatureAchievements.length;
  const unlockedCreaturesCount = creatureAchievements.filter(c =>
    isCreatureUnlocked(c.id, allOtherAchievementsUnlocked)
  ).length;
  const creatureProgress = totalCreatures > 0 ? (unlockedCreaturesCount / totalCreatures) * 100 : 0;

  return (
    <>
      <SignedIn>
        <main className="container mx-auto p-4 max-w-7xl space-y-6 pb-28 md:pb-12" aria-label="achievements-section">
          <DeckCompletionCelebration
            decks={[
              { key: 'creatures', label: 'creature deck', unlocked: unlockedCreaturesCount, total: totalCreatures },
              { key: 'alliance', label: 'alliance circle', unlocked: unlockedAllianceCount, total: totalAlliance },
              { key: 'combat', label: 'combat deeds', unlocked: unlockedCombatCount, total: totalCombat },
              { key: 'progress', label: 'kingdom milestones', unlocked: unlockedProgressCount, total: totalProgress },
              { key: 'mythics', label: 'mythic gallery', unlocked: unlockedMythicsCount, total: totalMythics },
            ]}
          />
          {/* Compact Achievements Header + PageGuide */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-300 tracking-tight">
              {TEXT_CONTENT.achievements.header.title}
            </h1>
            <div className="shrink-0">
              <PageGuide
                title={TEXT_CONTENT.achievements.header.guide.title}
                subtitle={TEXT_CONTENT.achievements.header.guide.subtitle}
                sections={[
                  {
                    title: TEXT_CONTENT.achievements.header.guide.sections.collection.title,
                    icon: Crosshair,
                    content: TEXT_CONTENT.achievements.header.guide.sections.collection.content
                  },
                  {
                    title: TEXT_CONTENT.achievements.header.guide.sections.battles.title,
                    icon: Sword,
                    content: TEXT_CONTENT.achievements.header.guide.sections.battles.content
                  },
                  {
                    title: TEXT_CONTENT.achievements.header.guide.sections.social.title,
                    icon: Users,
                    content: TEXT_CONTENT.achievements.header.guide.sections.social.content
                  }
                ]}
              />
            </div>
          </div>

          {/* Full-width interactive Hall of Deeds scene with glowing amber orbs */}
          <AchievementsInteractiveScene
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            hasRunes={hasRunes}
            unlockedRunesCount={unlockedRunesCount}
            totalRunesCount={ALL_RUNES.length}
          />

          {!hasAnyUnlocked && !showAllUnlocked && (
            <div className="text-center text-zinc-400 mb-4">{TEXT_CONTENT.achievements.ui.empty}</div>
          )}

          {/* Tier Progress Header Bar */}
          <div className="mb-5 p-4 rounded-2xl bg-zinc-950/90 border border-amber-900/35 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-amber-200 text-sm">Realm milestone tier progress</h3>
                <p className="text-xs text-zinc-400 italic">Unlock achievements to earn legacy titles and royal treasury gold</p>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Progress value={(unlockedAchievements.size / Math.max(1, achievementDefinitions.length)) * 100} className="h-2.5 w-36 bg-zinc-900" />
              <span className="font-mono text-xs text-amber-300 font-bold">{unlockedAchievements.size}/{achievementDefinitions.length}</span>
            </div>
          </div>

          {/* Next to unlock spotlight strip */}
          {(() => {
            const nextLocked = achievementDefinitions
              .filter((a) => !a.is_hidden && !unlockedAchievements.has(a.id))
              .slice(0, 3);
            if (nextLocked.length === 0) return null;
            return (
              <div className="mb-6 rounded-2xl bg-zinc-950/85 border border-amber-900/30 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-serif font-bold text-amber-300">Next to unlock</span>
                  <span className="text-[11px] font-mono text-zinc-400">{nextLocked.length} suggested</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {nextLocked.map((ach) => {
                    const action = getAchievementActionLink(ach);
                    return (
                      <div
                        key={ach.id}
                        className="rounded-xl bg-zinc-900/75 border border-amber-900/25 p-3 flex flex-col justify-between gap-2.5"
                      >
                        <div className="space-y-1 min-w-0">
                          <h4 className="text-xs font-serif font-bold text-amber-100 truncate">{ach.name}</h4>
                          <p className="text-[11px] text-zinc-400 leading-snug line-clamp-2">{ach.description}</p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-amber-900/20">
                          <span className="text-[10px] font-mono text-amber-300/80">
                            {ach.gold_reward > 0 ? `+${ach.gold_reward}g` : `+${ach.xp_reward} XP`}
                          </span>
                          <Link
                            href={action.href}
                            className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold text-amber-300 hover:text-amber-200 transition-colors"
                          >
                            <span>{action.label}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="w-full">
            <TabsList className="flex w-full mb-8 md:hidden overflow-x-auto flex-nowrap justify-start gap-1.5 mobile-scroll-hide">
              <TabsTrigger value="creatures" className="shrink-0">
                <Crosshair className="w-4 h-4" /><span>Creatures</span>
              </TabsTrigger>
              <TabsTrigger value="mythic" className="shrink-0">
                <Sparkles className="w-4 h-4" /><span>Mystery cards</span>
              </TabsTrigger>
              <TabsTrigger value="alliance" className="shrink-0">
                <Users className="w-4 h-4" /><span>Alliance</span>
              </TabsTrigger>
              <TabsTrigger value="monsters" className="shrink-0">
                <Sword className="w-4 h-4" /><span>Monsters</span>
              </TabsTrigger>
              <TabsTrigger value="progress" className="shrink-0">
                <Trophy className="w-4 h-4" /><span>Progress</span>
              </TabsTrigger>
              <TabsTrigger value="mastery" className="shrink-0">
                <Award className="w-4 h-4" /><span>Masteries</span>
              </TabsTrigger>
              {hasRunes && (
                <TabsTrigger
                  value="runes"
                  className="shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-amber-500 data-[state=active]:text-black text-amber-300 border border-amber-500/40 font-bold animate-in fade-in zoom-in-95 duration-500"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Codex of runes ({unlockedRunesCount}/{ALL_RUNES.length})</span>
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="creatures">
          <div className="mb-16">
            <div className="flex flex-col gap-3 mb-8">
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20 shadow-inner">
                    <Crosshair className="w-6 h-6 text-amber-500" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-amber-400 leading-none mb-1">{TEXT_CONTENT.achievements.sections.creatures}</h2>
                    <span className="text-sm text-muted-foreground font-medium">Discover and collect mythological beasts</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="text-right hidden sm:block">
                    <div className="text-lg font-bold text-amber-500 leading-none">{unlockedCreaturesCount} <span className="text-sm text-muted-foreground font-normal">/ {totalCreatures}</span></div>
                  </div>
                  {process.env.NODE_ENV !== 'production' && (
                    <button
                      type="button"
                      className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-4 transition-colors"
                      onClick={() => setShowAllUnlocked((prev) => !prev)}
                    >
                      {showAllUnlocked ? TEXT_CONTENT.achievements.ui.hideUnlocked : TEXT_CONTENT.achievements.ui.showUnlocked}
                    </button>
                  )}
                </div>
              </div>
              <Progress value={creatureProgress} className="h-2.5 bg-secondary/30" indicatorClassName="bg-gradient-to-r from-amber-600 to-amber-400" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6" role="list" aria-label="creature-cards-grid">
              {creatures
                .filter(creature => parseInt(creature.id) < 107 || creature.id === '019') // Exclude alliance achievements, include Crypto
                .map((creature, idx) => {
                  if (!creature) return null;
                  const unlocked = isCreatureUnlocked(creature.id, allOtherAchievementsUnlocked);
                  const isFlipped = flippedCardId === creature.id;
                  const cardImg =
                    creature.id === '019'
                      ? '/images/creatures/107.webp'
                      : creature.id === '020'
                        ? '/images/achievements/020.webp'
                        : creature.id === '021'
                          ? '/images/achievements/021.webp'
                          : `/images/creatures/${creature.id}.webp`;
                  const discovery = getCreatureDiscoveryHint(creature.id, creature.name);
                  const progressInfo = getCreatureDiscoveryProgress(creature.id, {
                    ...liveProgress,
                    otherAchievementsUnlocked,
                    otherAchievementsTotal,
                  });

                  return (
                    <CollectorCard
                      key={creature.id}
                      id={creature.id}
                      title={creature.name}
                      imageSrc={cardImg}
                      unlocked={unlocked}
                      isFlipped={isFlipped}
                      accent="amber"
                      priority={idx < 4}
                      description={creature.description || discovery?.lore}
                      discoveryHint={discovery?.hint}
                      solutionText={discovery?.solution}
                      revealCost={discovery?.revealCost}
                      solutionRevealed={revealedHintIds.includes(creature.id)}
                      progressCurrent={progressInfo?.current}
                      progressTarget={progressInfo?.target}
                      progressLabel={progressInfo?.label}
                      progressSecondaryLabel={progressInfo?.secondaryLabel}
                      onRevealSolution={
                        discovery
                          ? () => handleRevealCreatureHint(creature.id, discovery.revealCost)
                          : undefined
                      }
                      stats={creature.stats}
                      categoryIcon={<Crosshair className="w-5 h-5 text-zinc-500" />}
                      onFlip={() => handleToggleFlip(creature.id)}
                      onInspect={() =>
                        setInspectedCard({
                          title: creature.name,
                          imageSrc: cardImg,
                          subtitle: creature.stats.type,
                        })
                      }
                    />
                  );
                })}
            </div>
          </div>
            </TabsContent>

            <TabsContent value="mythic">
          <div className="mb-16">
            <div className="flex flex-col gap-3 mb-8">
              <div className="flex justify-between items-end">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-purple-500/10 rounded-xl border border-purple-500/20 shadow-inner">
                    <Sparkles className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-purple-400 leading-none mb-1 font-serif">Mystery cards</h2>
                    <span className="text-sm text-muted-foreground font-medium">Unlocked from Mystic chests & Mystery card packs</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="text-right hidden sm:block">
                    <div className="text-lg font-bold text-purple-500 leading-none">{unlockedMythicsCount} <span className="text-sm text-muted-foreground font-normal">/ {totalMythics}</span></div>
                  </div>
                </div>
              </div>
              <Progress value={mythicsProgress} className="h-2.5 bg-secondary/30" indicatorClassName="bg-gradient-to-r from-purple-600 to-purple-400" />
            </div>

            <div className="space-y-8" role="list">
              {CARD_TYPES.map((cardDef, cardIdx) => {
                const colorNames = ['red', 'green', 'blue', 'white', 'black'];
                const unlockedVariants = colorNames.filter((_, variantIndex) =>
                  mythics.some(m => m.card_id === String(cardDef.number) && m.variant_id === String(variantIndex))
                );
                const isSetComplete = unlockedVariants.length === 5;
                const isSetClaimed = claimedMythicSets.includes(String(cardDef.number));
                const setRewardGold = getMythicSetRewardGold(cardDef.number);
                const rawName = getMythicName(cardDef.number, 0);
                const creatureTypeName = rawName.replace(/^(Red|Green|Blue|White|Black)\s+/i, '');
                const setLabel = creatureTypeName.charAt(0).toUpperCase() + creatureTypeName.slice(1);

                return (
                  <div key={cardDef.number} className="rounded-2xl border border-amber-900/30 bg-zinc-950/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-amber-900/20">
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-sm text-amber-200">
                          #{cardDef.number} {setLabel} set
                        </span>
                        <Badge variant="outline" className="text-[10px] border-purple-500/35 text-purple-300 bg-purple-950/40">
                          {cardDef.rarity}
                        </Badge>
                        <span className="text-xs font-mono tabular-nums text-zinc-400">
                          {unlockedVariants.length} / 5 colors
                        </span>
                      </div>

                      {isSetComplete ? (
                        isSetClaimed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Set reward claimed</span>
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleClaimMythicSet(cardDef.number, setLabel)}
                            className="btn-primary-cta h-8 px-3 text-xs"
                          >
                            <Coins className="w-3.5 h-3.5 mr-1" />
                            Claim set (+{setRewardGold} gold)
                          </Button>
                        )
                      ) : (
                        <span className="text-[11px] font-mono text-amber-400/80">
                          Complete 5/5 for +{setRewardGold} gold
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
                      {colorNames.map((colorName, variantIndex) => {
                        const unlockedCard = mythics.find(
                          m => m.card_id === String(cardDef.number) && m.variant_id === String(variantIndex)
                        );
                        const isUnlocked = !!unlockedCard;
                        const imagePath = `/images/Mythics/Mythic${cardDef.number}${colorName}.webp?v=7`;
                        const variantLabel = `${colorName.charAt(0).toUpperCase() + colorName.slice(1)} edition`;
                        const overallIdx = (cardIdx * 5) + variantIndex;

                        return (
                          <div key={`${cardDef.number}-${variantIndex}`} className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-lg group">
                            {isUnlocked ? (
                              <div className="absolute inset-0 border border-purple-500/50 rounded-xl overflow-hidden bg-zinc-950">
                                <div className="absolute inset-0 z-0 opacity-50 mix-blend-luminosity pointer-events-none">
                                  <Image
                                    src="/images/headers/undiscovered.webp"
                                    alt="Mystic Card Frame"
                                    fill
                                    className="object-cover"
                                    unoptimized
                                  />
                                </div>
                                <Image
                                  src={imagePath}
                                  alt={`${cardDef.rarity} Card #${cardDef.number} (${colorName})`}
                                  fill
                                  className="object-contain p-3 pb-10 group-hover:scale-105 transition-transform duration-500 relative z-10"
                                  priority={overallIdx < 8}
                                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, 20vw"
                                />
                                <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-2.5 pt-6 flex flex-col justify-end">
                                  <span className="text-[10px] font-bold text-amber-200 tracking-wide">{variantLabel}</span>
                                  <span className="text-[9px] font-semibold text-purple-300 mt-0.5">{cardDef.rarity}</span>
                                </div>
                              </div>
                            ) : (
                              <div className="absolute inset-0 border border-dashed border-zinc-800 rounded-xl overflow-hidden bg-zinc-950 grayscale opacity-80 flex flex-col justify-between">
                                <Image
                                  src="/images/placeholders/undiscovered.webp"
                                  alt={`Undiscovered ${cardDef.rarity} Card (${colorName})`}
                                  fill
                                  className="object-cover opacity-20 blur-sm scale-90"
                                  priority={overallIdx < 8}
                                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, 20vw"
                                />
                                <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center bg-zinc-950/70">
                                  <span className="text-[10px] font-bold text-amber-200/60">{variantLabel}</span>
                                  <p className="text-[9px] font-mono text-zinc-500 mt-0.5">Undiscovered</p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
            </TabsContent>

            <TabsContent value="alliance">
          {achievementDefinitions.length > 0 && (
            <div className="mb-16">
              <div className="flex flex-col gap-3 mb-8">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 shadow-inner">
                      <Users className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-blue-400 leading-none mb-1">Alliance Achievements</h2>
                      <span className="text-sm text-muted-foreground font-medium">Build your guild and expand your influence</span>
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <div className="text-lg font-bold text-blue-500 leading-none">{unlockedAllianceCount} <span className="text-sm text-muted-foreground font-normal">/ {totalAlliance}</span></div>
                  </div>
                </div>
                <Progress value={allianceProgress} className="h-2.5 bg-secondary/30" indicatorClassName="bg-gradient-to-r from-blue-600 to-blue-400" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6" role="list" aria-label="alliance-achievement-cards-grid">
                {achievementDefinitions
                  .filter(achievement => {
                    const achievementId = parseInt(achievement.id);
                    return achievementId >= 107 && achievementId <= 112;
                  })
                  .map((achievement, idx) => {
                    if (!achievement) return null;
                    const unlocked = isUnlocked(achievement.id);
                    const isFlipped = flippedCardId === achievement.id;
                    const cardImg = achievement.image_url ? achievement.image_url.replace(/\.png$/i, '.webp') : '/images/placeholders/undiscovered.webp';
                    const numProg = getNumericAchievementProgress(achievement.id);

                    return (
                      <CollectorCard
                        key={achievement.id}
                        id={achievement.id}
                        title={achievement.name}
                        imageSrc={cardImg}
                        unlocked={unlocked}
                        isFlipped={isFlipped}
                        accent="blue"
                        priority={idx < 4}
                        conditionLabel="Condition met"
                        conditionText={achievement.unlock_condition}
                        description={achievement.description}
                        xpReward={achievement.xp_reward}
                        goldReward={achievement.gold_reward}
                        progressCurrent={numProg?.current}
                        progressTarget={numProg?.target}
                        progressLabel={numProg?.label}
                        alwaysShowProgress={Boolean(numProg)}
                        categoryIcon={<Users className="w-5 h-5 text-zinc-500" />}
                        onFlip={() => handleToggleFlip(achievement.id)}
                        onInspect={() =>
                          setInspectedCard({
                            title: achievement.name,
                            imageSrc: cardImg,
                            subtitle: achievement.unlock_condition,
                          })
                        }
                      />
                    );
                  })}
              </div>
            </div>
          )}
            </TabsContent>

            <TabsContent value="monsters">
          {achievementDefinitions.length > 0 && (
            <div className="mb-16">
              <div className="flex flex-col gap-3 mb-8">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-red-500/10 rounded-xl border border-red-500/20 shadow-inner">
                      <Sword className="w-6 h-6 text-red-500" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-red-400 leading-none mb-1">{TEXT_CONTENT.achievements.sections.monsterBattles}</h2>
                      <span className="text-sm text-muted-foreground font-medium">Prove your might in legendary combat</span>
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <div className="text-lg font-bold text-red-500 leading-none">{unlockedCombatCount} <span className="text-sm text-muted-foreground font-normal">/ {totalCombat}</span></div>
                  </div>
                </div>
                <Progress value={combatProgress} className="h-2.5 bg-secondary/30" indicatorClassName="bg-gradient-to-r from-red-600 to-red-400" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6" role="list" aria-label="achievement-cards-grid">
                {achievementDefinitions
                  .filter(achievement => {
                    const achievementId = parseInt(achievement.id);
                    return achievementId >= 201 && achievementId <= 222;
                  })
                  .map((achievement, idx) => {
                    if (!achievement) return null;
                    const unlocked = isUnlocked(achievement.id);
                    const isFlipped = flippedCardId === achievement.id;

                    const monsterNames: Record<string, string> = {
                      '201': 'Dragoni',
                      '202': 'Orci',
                      '203': 'Trollie',
                      '204': 'Sorcero',
                      '205': 'Peggie',
                      '206': 'Fairiel',
                      '207': 'Goblin sapper',
                      '208': 'Stone golem',
                      '209': 'Shadow wraith',
                      '210': 'Frost drake'
                    };

                    const titanMeta = getTitanAchievementById(achievement.id);
                    const monsterName = titanMeta?.displayTitle || monsterNames[achievement.id] || achievement.name;
                    const cardImg = achievement.image_url ? achievement.image_url.replace(/\.png$/i, '.webp') : '/images/placeholders/undiscovered.webp';

                    return (
                      <CollectorCard
                        key={achievement.id}
                        id={achievement.id}
                        title={monsterName}
                        imageSrc={cardImg}
                        unlocked={unlocked}
                        isFlipped={isFlipped}
                        accent={titanMeta ? 'amber' : 'red'}
                        priority={idx < 4}
                        conditionLabel={titanMeta ? 'Raid victory' : 'Victory condition'}
                        conditionText={titanMeta ? titanMeta.seasonalHint : achievement.unlock_condition}
                        description={achievement.description}
                        xpReward={achievement.xp_reward}
                        goldReward={achievement.gold_reward}
                        categoryIcon={<Sword className="w-5 h-5 text-zinc-500" />}
                        onFlip={() => handleToggleFlip(achievement.id)}
                        onInspect={() =>
                          setInspectedCard({
                            title: monsterName,
                            imageSrc: cardImg,
                            subtitle: achievement.unlock_condition,
                          })
                        }
                      />
                    );
                  })}
              </div>
            </div>
          )}
            </TabsContent>

            <TabsContent value="progress">
          {progressAchievementsList.length > 0 && (
            <div className="mb-16">
              <div className="flex flex-col gap-3 mb-8">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20 shadow-inner">
                      <Trophy className="w-6 h-6 text-emerald-500" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-emerald-400 leading-none mb-1">Progress Achievements</h2>
                      <span className="text-sm text-muted-foreground font-medium">Track your journey milestones</span>
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <div className="text-lg font-bold text-emerald-500 leading-none">{unlockedProgressCount} <span className="text-sm text-muted-foreground font-normal">/ {totalProgress}</span></div>
                  </div>
                </div>
                <Progress value={progressProgress} className="h-2.5 bg-secondary/30" indicatorClassName="bg-gradient-to-r from-emerald-600 to-emerald-400" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6" role="list" aria-label="progress-achievement-cards-grid">
                {progressAchievementsList.map((achievement, idx) => {
                  if (!achievement) return null;
                  const unlocked = isUnlocked(achievement.id);
                  const isFlipped = flippedCardId === achievement.id;
                  const cardImg = achievement.image_url ? achievement.image_url.replace(/\.png$/i, '.webp') : '/images/placeholders/undiscovered.webp';
                  const numProg = getNumericAchievementProgress(achievement.id);

                  return (
                    <CollectorCard
                      key={achievement.id}
                      id={achievement.id}
                      title={achievement.name}
                      imageSrc={cardImg}
                      unlocked={unlocked}
                      isFlipped={isFlipped}
                      accent="emerald"
                      priority={idx < 4}
                      conditionLabel="Milestone reached"
                      conditionText={achievement.unlock_condition}
                      description={achievement.description}
                      xpReward={achievement.xp_reward}
                      goldReward={achievement.gold_reward}
                      progressCurrent={numProg?.current}
                      progressTarget={numProg?.target}
                      progressLabel={numProg?.label}
                      alwaysShowProgress={Boolean(numProg)}
                      categoryIcon={<Trophy className="w-5 h-5 text-zinc-500" />}
                      onFlip={() => handleToggleFlip(achievement.id)}
                      onInspect={() =>
                        setInspectedCard({
                          title: achievement.name,
                          imageSrc: cardImg,
                          subtitle: achievement.unlock_condition,
                        })
                      }
                    />
                  );
                })}
              </div>
            </div>
          )}
            </TabsContent>

            <TabsContent value="mastery">
              <MasteryTrophyShelf
                flippedCardId={flippedCardId}
                onToggleFlip={handleToggleFlip}
                onInspect={(card) => setInspectedCard(card)}
              />
            </TabsContent>
            {hasRunes && (
              <TabsContent value="runes">
                <CodexOfRunesTab />
              </TabsContent>
            )}
          </Tabs>
        </main>
        {/* Full-size 3D Collector Card Inspector */}
        {inspectedCard && (
          <div
            onClick={() => {
              setInspectedCard(null);
              setInspectTilt({ rx: 0, ry: 0, sheenX: 50 });
            }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
          >
            <button
              type="button"
              onClick={() => {
                setInspectedCard(null);
                setInspectTilt({ rx: 0, ry: 0, sheenX: 50 });
              }}
              aria-label="Close card inspector"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-zinc-900/90 border border-amber-500/40 text-amber-200 hover:text-white flex items-center justify-center shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width;
                const ny = (e.clientY - rect.top) / rect.height;
                setInspectTilt({
                  rx: (0.5 - ny) * 16,
                  ry: (nx - 0.5) * 18,
                  sheenX: Math.round(nx * 100),
                });
              }}
              onPointerLeave={() => setInspectTilt({ rx: 0, ry: 0, sheenX: 50 })}
              style={{
                transform: `perspective(1000px) rotateX(${inspectTilt.rx}deg) rotateY(${inspectTilt.ry}deg)`,
                transition: inspectTilt.rx === 0 && inspectTilt.ry === 0 ? 'transform 320ms ease-out' : 'transform 60ms linear',
              }}
              className="relative w-full max-w-[300px] sm:max-w-[360px] aspect-[768/1106] rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.9)] ring-2 ring-amber-400/70 bg-zinc-950 cursor-grab"
            >
              <Image
                src={inspectedCard.imageSrc}
                alt={inspectedCard.title}
                fill
                sizes="360px"
                className="object-cover object-center"
                unoptimized
              />
              {inspectedCard.topOverlay ? (
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center pt-3">
                  {inspectedCard.topOverlay}
                </div>
              ) : null}
              <div
                style={{
                  background: `linear-gradient(125deg, transparent ${Math.max(0, inspectTilt.sheenX - 28)}%, rgba(254,243,199,0.22) ${inspectTilt.sheenX}%, transparent ${Math.min(100, inspectTilt.sheenX + 28)}%)`,
                }}
                className="absolute inset-0 pointer-events-none"
              />
            </div>

            {inspectedCard.subtitle && (
              <p className="mt-4 text-xs font-serif text-amber-200/80 text-center max-w-sm">
                {inspectedCard.subtitle}
              </p>
            )}
          </div>
        )}

        {/* Bottom spacing */}
        <div className="h-24 md:h-12"></div>
      </SignedIn>
      <SignedOut>
        <SignIn />
      </SignedOut>
    </>
  );
}

function DeckCompletionCelebration({
  decks,
}: {
  decks: Array<{ key: string; label: string; unlocked: number; total: number }>;
}) {
  const [celebratingDeck, setCelebratingDeck] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    for (const d of decks) {
      if (d.total > 0 && d.unlocked >= d.total) {
        const storageKey = `thrivehaven_deck_celebrated_${d.key}`;
        const alreadyCelebrated = localStorage.getItem(storageKey) === 'true';
        if (!alreadyCelebrated) {
          try {
            localStorage.setItem(storageKey, 'true');
          } catch {}
          setCelebratingDeck(d.label);
          triggerFestivalBurst('grand');
          break;
        }
      }
    }
  }, [decks]);

  if (!celebratingDeck) return null;

  return (
    <div className="rounded-2xl border-2 border-amber-400/70 bg-gradient-to-r from-amber-950/80 via-zinc-950 to-amber-950/80 p-4 sm:p-5 shadow-[0_0_30px_rgba(245,158,11,0.28)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center shrink-0">
          <Trophy className="w-6 h-6 text-amber-300" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-serif font-bold text-amber-200">
            All rewards for the {celebratingDeck} found, well done!
          </h3>
          <p className="text-xs text-zinc-300 mt-0.5">
            Every entry in this collection has been uncovered and enshrined in the Hall of Deeds.
          </p>
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => setCelebratingDeck(null)}
        className="border-amber-500/50 text-amber-200 hover:bg-amber-950/60 shrink-0 min-h-[40px]"
      >
        Close
      </Button>
    </div>
  );
}