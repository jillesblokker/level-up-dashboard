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
import { PageGuide } from '@/components/page-guide'
import { Trophy, Users, Sword, Crosshair, Coins, Star, Shield, Zap, Sparkles, CheckCircle2, ArrowRight, RotateCw } from 'lucide-react'
import { useUser, SignedIn, SignedOut, SignIn, useAuth } from '@clerk/nextjs'
import { TEXT_CONTENT } from '@/lib/text-content'
import { CARD_TYPES, getMythicName } from '@/lib/pack-generator'
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager'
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
  RUNE_COLLECTED_EVENT,
  syncRunesFromCloud,
} from '@/lib/runes-service'
import dynamic from 'next/dynamic'
const CodexOfRunesTab = dynamic(
  () => import('@/components/runes/codex-of-runes-tab').then((m) => m.CodexOfRunesTab),
  { ssr: false }
)

interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: string;
  xp_reward: number;
  gold_reward: number;
  image_url: string;
  is_hidden: boolean;
  unlock_condition: string;
}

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
  const { getToken, isLoaded: isClerkLoaded } = useAuth();
  const [mythics, setMythics] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'creatures' | 'mythic' | 'alliance' | 'monsters' | 'progress' | 'runes'>('creatures');
  const [hasRunes, setHasRunes] = useState<boolean>(false);
  const [unlockedRunesCount, setUnlockedRunesCount] = useState<number>(0);
  const [claimedMythicSets, setClaimedMythicSets] = useState<string[]>([]);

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
      } else if (tab === 'runes' || tab === 'codex') {
        setActiveTab('runes');
      } else if (tab === 'creatures' || tab === 'alliance' || tab === 'monsters' || tab === 'progress') {
        setActiveTab(tab);
      }
    }
  }, []);


  // Fetch new monster achievement definitions (201-206)
  useEffect(() => {
    const fetchAchievementDefinitions = async () => {
      try {
        const response = await fetch('/api/achievement-definitions');
        if (response.ok) {
          let rawData: AchievementDefinition[] = await response.json();
          let data: AchievementDefinition[] = rawData.map(item => ({
            ...item,
            image_url: item.image_url ? item.image_url.replace(/\.png$/i, '.webp') : `/images/achievements/${item.id}.webp`
          }));

          // Ensure alliance achievements (107-112) are present
          const allianceIds = ['107', '108', '109', '110', '111', '112'];
          const missingAlliance = allianceIds.some(id => !data.find(a => a.id === id));

          if (missingAlliance) {
            logger.debug('Missing alliance achievements in DB, merging fallback definitions');
            // Hardcoded alliance achievements to merge
            const allianceAchievements: AchievementDefinition[] = [
              {
                id: '107',
                name: 'First Alliance',
                description: 'A lone wolf survives, but a pack thrives. Extend a hand to another.',
                category: 'social',
                difficulty: 'easy',
                xp_reward: 50,
                gold_reward: 10,
                image_url: '/images/achievements/107.webp',
                is_hidden: false,
                unlock_condition: 'Add your first friend'
              },
              {
                id: '108',
                name: 'Guild Founder',
                description: 'A small party can accomplish great things. Expand your circle of trust to a hand\'s count.',
                category: 'social',
                difficulty: 'medium',
                xp_reward: 100,
                gold_reward: 50,
                image_url: '/images/achievements/108.webp',
                is_hidden: false,
                unlock_condition: 'Add 5 friends'
              },
              {
                id: '109',
                name: 'Fellowship Leader',
                description: 'Your banner attracts many. Lead a party of ten brave souls.',
                category: 'social',
                difficulty: 'hard',
                xp_reward: 200,
                gold_reward: 100,
                image_url: '/images/achievements/109.webp',
                is_hidden: false,
                unlock_condition: 'Add 10 friends'
              },
              {
                id: '110',
                name: 'Quest Giver',
                description: 'It is better to give than to receive. Challenge a friend to grow.',
                category: 'social',
                difficulty: 'easy',
                xp_reward: 50,
                gold_reward: 10,
                image_url: '/images/achievements/110.webp',
                is_hidden: false,
                unlock_condition: 'Send your first quest to a friend'
              },
              {
                id: '111',
                name: 'Master Strategist',
                description: 'A true leader pushes their friends to greatness. Issue five challenges.',
                category: 'social',
                difficulty: 'hard',
                xp_reward: 150,
                gold_reward: 75,
                image_url: '/images/achievements/111.webp',
                is_hidden: false,
                unlock_condition: 'Send 5 quests to friends'
              },
              {
                id: '112',
                name: 'Grand Questmaster',
                description: 'Your command over challenges is legendary. Ten friends have been tested by your hand.',
                category: 'social',
                difficulty: 'hard',
                xp_reward: 500,
                gold_reward: 100,
                image_url: '/images/achievements/112.webp',
                is_hidden: false,
                unlock_condition: 'Send 10 quests to friends'
              }
            ];

            // Merge unique definitions
            const existingIds = new Set(data.map(a => a.id));
            const toAdd = allianceAchievements.filter(a => !existingIds.has(a.id));
            data = [...data, ...toAdd];
          }

          // Deduplicate all achievements by ID just in case
          const uniqueData = Array.from(new Map(data.map(item => [item.id, item])).values());

          // Fetched achievement definitions
          setAchievementDefinitions(uniqueData);
        } else {
          logger.error('Failed to fetch achievement definitions:', response.status);
          // Fallback to hardcoded definitions if API fails
          const fallbackDefinitions: AchievementDefinition[] = [
            // New monster achievements (201-206)
            {
              id: '201',
              name: 'Ancient Dragon Slayer',
              description: 'Face the ancient winged beast. Watch its movements closely and strike true.',
              category: 'combat',
              difficulty: 'hard',
              xp_reward: 100,
              gold_reward: 100,
              image_url: '/images/achievements/201.webp',
              is_hidden: false,
              unlock_condition: 'Complete Simon Says battle against Dragon'
            },
            {
              id: '202',
              name: 'Goblin Hunter',
              description: 'The crafty looting menace hides in the shadows. Match its cunning moves.',
              category: 'combat',
              difficulty: 'easy',
              xp_reward: 100,
              gold_reward: 100,
              image_url: '/images/achievements/202.webp',
              is_hidden: false,
              unlock_condition: 'Complete Simon Says battle against Goblin'
            },
            {
              id: '203',
              name: 'Troll Crusher',
              description: 'A mountain of muscle blocks your path. Mimic its brute force to bring it down.',
              category: 'combat',
              difficulty: 'medium',
              xp_reward: 100,
              gold_reward: 100,
              image_url: '/images/achievements/203.webp',
              is_hidden: false,
              unlock_condition: 'Complete Simon Says battle against Troll'
            },
            {
              id: '204',
              name: 'Dark Wizard Vanquisher',
              description: 'Magic swirls in complex patterns. Memorize the arcane sequence to dispel the darkness.',
              category: 'combat',
              difficulty: 'hard',
              xp_reward: 100,
              gold_reward: 100,
              image_url: '/images/achievements/204.webp',
              is_hidden: false,
              unlock_condition: 'Complete Simon Says battle against Wizard'
            },
            {
              id: '205',
              name: 'Pegasus Tamer',
              description: 'A majestic creature of the clouds. Follow its graceful flight to earn its trust.',
              category: 'combat',
              difficulty: 'medium',
              xp_reward: 100,
              gold_reward: 100,
              image_url: '/images/achievements/205.webp',
              is_hidden: false,
              unlock_condition: 'Complete Simon Says battle against Pegasus'
            },
            {
              id: '206',
              name: 'Fairy Friend',
              description: 'Small and swift, dancing in the light. Keep up with the fae\'s rhythm.',
              category: 'combat',
              difficulty: 'easy',
              xp_reward: 100,
              gold_reward: 100,
              image_url: '/images/achievements/206.webp',
              is_hidden: false,
              unlock_condition: 'Complete Simon Says battle against Fairy'
            },
            // Ally achievements (107-111)
            {
              id: '107',
              name: 'First Alliance',
              description: 'A lone wolf survives, but a pack thrives. Extend a hand to another.',
              category: 'social',
              difficulty: 'easy',
              xp_reward: 50,
              gold_reward: 10,
              image_url: '/images/achievements/107.webp',
              is_hidden: false,
              unlock_condition: 'Add your first friend'
            },
            {
              id: '108',
              name: 'Guild Founder',
              description: 'A small party can accomplish great things. Expand your circle of trust to a hand\'s count.',
              category: 'social',
              difficulty: 'medium',
              xp_reward: 100,
              gold_reward: 50,
              image_url: '/images/achievements/108.webp',
              is_hidden: false,
              unlock_condition: 'Add 5 friends'
            },
            {
              id: '109',
              name: 'Fellowship Leader',
              description: 'Your banner attracts many. Lead a party of ten brave souls.',
              category: 'social',
              difficulty: 'hard',
              xp_reward: 200,
              gold_reward: 100,
              image_url: '/images/achievements/109.webp',
              is_hidden: false,
              unlock_condition: 'Add 10 friends'
            },
            {
              id: '110',
              name: 'Quest Giver',
              description: 'It is better to give than to receive. Challenge a friend to grow.',
              category: 'social',
              difficulty: 'easy',
              xp_reward: 50,
              gold_reward: 10,
              image_url: '/images/achievements/110.webp',
              is_hidden: false,
              unlock_condition: 'Send your first quest to a friend'
            },
            {
              id: '111',
              name: 'Master Strategist',
              description: 'A true leader pushes their friends to greatness. Issue five challenges.',
              category: 'social',
              difficulty: 'hard',
              xp_reward: 150,
              gold_reward: 75,
              image_url: '/images/achievements/111.webp',
              is_hidden: false,
              unlock_condition: 'Send 5 quests to friends'
            },
            {
              id: '112',
              name: 'Grand Questmaster',
              description: 'Your command over challenges is legendary. Ten friends have been tested by your hand.',
              category: 'social',
              difficulty: 'hard',
              xp_reward: 500,
              gold_reward: 100,
              image_url: '/images/achievements/304.webp',
              is_hidden: false,
              unlock_condition: 'Reach level 5'
            },
            {
              id: '305',
              name: 'Seasoned Adventurer',
              description: 'Experience has made you wise. Reach level 10.',
              category: 'progress',
              difficulty: 'medium',
              xp_reward: 300,
              gold_reward: 150,
              image_url: '/images/achievements/305.webp',
              is_hidden: false,
              unlock_condition: 'Reach level 10'
            },
            {
              id: '306',
              name: 'Legendary Champion',
              description: 'Few reach such heights. Reach level 25.',
              category: 'progress',
              difficulty: 'hard',
              xp_reward: 750,
              gold_reward: 400,
              image_url: '/images/achievements/306.webp',
              is_hidden: false,
              unlock_condition: 'Reach level 25'
            },
            {
              id: '307',
              name: 'Challenge Seeker',
              description: 'Embrace difficulty. Complete 5 challenges.',
              category: 'progress',
              difficulty: 'easy',
              xp_reward: 100,
              gold_reward: 50,
              image_url: '/images/achievements/307.webp',
              is_hidden: false,
              unlock_condition: 'Complete 5 challenges'
            },
            {
              id: '308',
              name: 'Challenge Conqueror',
              description: 'Obstacles fuel your resolve. Complete 15 challenges.',
              category: 'progress',
              difficulty: 'medium',
              xp_reward: 250,
              gold_reward: 125,
              image_url: '/images/achievements/308.webp',
              is_hidden: false,
              unlock_condition: 'Complete 15 challenges'
            },
            {
              id: '309',
              name: 'Challenge Legend',
              description: 'Nothing stands in your way. Complete 30 challenges.',
              category: 'progress',
              difficulty: 'hard',
              xp_reward: 500,
              gold_reward: 250,
              image_url: '/images/achievements/309.webp',
              is_hidden: false,
              unlock_condition: 'Complete 30 challenges'
            },
            {
              id: '310',
              name: 'Coin Collector',
              description: 'A growing treasury. Accumulate 1,000 gold total.',
              category: 'wealth',
              difficulty: 'easy',
              xp_reward: 100,
              gold_reward: 100,
              image_url: '/images/achievements/310.webp',
              is_hidden: false,
              unlock_condition: 'Accumulate 1000 gold'
            },
            {
              id: '311',
              name: 'Wealthy Merchant',
              description: 'Your coffers overflow. Accumulate 5,000 gold total.',
              category: 'wealth',
              difficulty: 'medium',
              xp_reward: 250,
              gold_reward: 250,
              image_url: '/images/achievements/311.webp',
              is_hidden: false,
              unlock_condition: 'Accumulate 5000 gold'
            },
            {
              id: '312',
              name: 'Golden Sovereign',
              description: 'A fortune fit for royalty. Accumulate 10,000 gold total.',
              category: 'wealth',
              difficulty: 'hard',
              xp_reward: 500,
              gold_reward: 500,
              image_url: '/images/achievements/312.webp',
              is_hidden: false,
              unlock_condition: 'Accumulate 10000 gold'
            }
          ];
          setAchievementDefinitions(fallbackDefinitions);
        }
      } catch (error) {
        logger.error('Error fetching achievement definitions:', error);
        // Use fallback definitions on error too
        const fallbackDefinitions: AchievementDefinition[] = [
          // New monster achievements (201-206)
          {
            id: '201',
            name: 'Ancient Dragon Slayer',
            description: 'Defeat Dragoni in a Simon Says battle',
            category: 'combat',
            difficulty: 'hard',
            xp_reward: 100,
            gold_reward: 100,
            image_url: '/images/achievements/201.webp',
            is_hidden: false,
            unlock_condition: 'Complete Simon Says battle against Dragon'
          },
          {
            id: '202',
            name: 'Goblin Hunter',
            description: 'Defeat Orci in a Simon Says battle',
            category: 'combat',
            difficulty: 'easy',
            xp_reward: 100,
            gold_reward: 100,
            image_url: '/images/achievements/202.webp',
            is_hidden: false,
            unlock_condition: 'Complete Simon Says battle against Goblin'
          },
          {
            id: '203',
            name: 'Troll Crusher',
            description: 'Defeat Trollie in a Simon Says battle',
            category: 'combat',
            difficulty: 'medium',
            xp_reward: 100,
            gold_reward: 100,
            image_url: '/images/achievements/203.webp',
            is_hidden: false,
            unlock_condition: 'Complete Simon Says battle against Troll'
          },
          {
            id: '204',
            name: 'Dark Wizard Vanquisher',
            description: 'Defeat Sorcero in a Simon Says battle',
            category: 'combat',
            difficulty: 'hard',
            xp_reward: 100,
            gold_reward: 100,
            image_url: '/images/achievements/204.webp',
            is_hidden: false,
            unlock_condition: 'Complete Simon Says battle against Wizard'
          },
          {
            id: '205',
            name: 'Pegasus Tamer',
            description: 'Defeat Peggie in a Simon Says battle',
            category: 'combat',
            difficulty: 'medium',
            xp_reward: 100,
            gold_reward: 100,
            image_url: '/images/achievements/205.webp',
            is_hidden: false,
            unlock_condition: 'Complete Simon Says battle against Pegasus'
          },
          {
            id: '206',
            name: 'Fairy Friend',
            description: 'Defeat Fairiel in a Simon Says battle',
            category: 'combat',
            difficulty: 'easy',
            xp_reward: 100,
            gold_reward: 100,
            image_url: '/images/achievements/206.webp',
            is_hidden: false,
            unlock_condition: 'Complete Simon Says battle against Fairy'
          },
          // Progress Achievements (301-312)
          {
            id: '301',
            name: 'Quest Apprentice',
            description: 'Every journey begins with a single step. Complete your first 10 quests.',
            category: 'progress',
            difficulty: 'easy',
            xp_reward: 100,
            gold_reward: 50,
            image_url: '/images/achievements/301.webp',
            is_hidden: false,
            unlock_condition: 'Complete 10 quests'
          },
          {
            id: '302',
            name: 'Quest Journeyman',
            description: 'Your dedication to duty grows stronger. Complete 25 quests.',
            category: 'progress',
            difficulty: 'medium',
            xp_reward: 250,
            gold_reward: 125,
            image_url: '/images/achievements/302.webp',
            is_hidden: false,
            unlock_condition: 'Complete 25 quests'
          },
          {
            id: '303',
            name: 'Quest Master',
            description: 'Legendary heroes are forged through countless trials. Complete 50 quests.',
            category: 'progress',
            difficulty: 'hard',
            xp_reward: 500,
            gold_reward: 250,
            image_url: '/images/achievements/303.webp',
            is_hidden: false,
            unlock_condition: 'Complete 50 quests'
          },
          {
            id: '304',
            name: 'Rising Hero',
            description: 'Your power grows. Reach level 5.',
            category: 'progress',
            difficulty: 'easy',
            xp_reward: 150,
            gold_reward: 75,
            image_url: '/images/achievements/304.webp',
            is_hidden: false,
            unlock_condition: 'Reach level 5'
          },
          {
            id: '305',
            name: 'Seasoned Adventurer',
            description: 'Experience has made you wise. Reach level 10.',
            category: 'progress',
            difficulty: 'medium',
            xp_reward: 300,
            gold_reward: 150,
            image_url: '/images/achievements/305.webp',
            is_hidden: false,
            unlock_condition: 'Reach level 10'
          },
          {
            id: '306',
            name: 'Legendary Champion',
            description: 'Few reach such heights. Reach level 25.',
            category: 'progress',
            difficulty: 'hard',
            xp_reward: 750,
            gold_reward: 400,
            image_url: '/images/achievements/306.webp',
            is_hidden: false,
            unlock_condition: 'Reach level 25'
          },
          {
            id: '307',
            name: 'Challenge Seeker',
            description: 'Embrace difficulty. Complete 5 challenges.',
            category: 'progress',
            difficulty: 'easy',
            xp_reward: 100,
            gold_reward: 50,
            image_url: '/images/achievements/307.webp',
            is_hidden: false,
            unlock_condition: 'Complete 5 challenges'
          },
          {
            id: '308',
            name: 'Challenge Conqueror',
            description: 'Obstacles fuel your resolve. Complete 15 challenges.',
            category: 'progress',
            difficulty: 'medium',
            xp_reward: 250,
            gold_reward: 125,
            image_url: '/images/achievements/308.webp',
            is_hidden: false,
            unlock_condition: 'Complete 15 challenges'
          },
          {
            id: '309',
            name: 'Challenge Legend',
            description: 'Nothing stands in your way. Complete 30 challenges.',
            category: 'progress',
            difficulty: 'hard',
            xp_reward: 500,
            gold_reward: 250,
            image_url: '/images/achievements/309.webp',
            is_hidden: false,
            unlock_condition: 'Complete 30 challenges'
          },
          {
            id: '310',
            name: 'Coin Collector',
            description: 'A growing treasury. Accumulate 1,000 gold total.',
            category: 'wealth',
            difficulty: 'easy',
            xp_reward: 100,
            gold_reward: 100,
            image_url: '/images/achievements/310.webp',
            is_hidden: false,
            unlock_condition: 'Accumulate 1000 gold'
          },
          {
            id: '311',
            name: 'Wealthy Merchant',
            description: 'Your coffers overflow. Accumulate 5,000 gold total.',
            category: 'wealth',
            difficulty: 'medium',
            xp_reward: 250,
            gold_reward: 250,
            image_url: '/images/achievements/311.webp',
            is_hidden: false,
            unlock_condition: 'Accumulate 5000 gold'
          },
          {
            id: '312',
            name: 'Golden Sovereign',
            description: 'A fortune fit for royalty. Accumulate 10,000 gold total.',
            category: 'wealth',
            difficulty: 'hard',
            xp_reward: 500,
            gold_reward: 500,
            image_url: '/images/achievements/312.webp',
            is_hidden: false,
            unlock_condition: 'Accumulate 10000 gold'
          }
        ];
        setAchievementDefinitions(fallbackDefinitions);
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

        // Run catch-up, fetch achievements, and fetch mythic cards IN PARALLEL — halves load time
        const [catchUpResponse, achievementsResponse, mythicsResponse] = await Promise.all([
          fetch('/api/achievements/catch-up', { method: 'POST', headers }).catch(() => null),
          fetch(`/api/achievements?userId=${userId}`, { headers }),
          fetch('/api/packs/mythics', { headers }).catch(() => null),
        ]);

        if (catchUpResponse && !catchUpResponse.ok) {
          logger.warn('[Achievements Page] Catch-up failed:', catchUpResponse.status);
        }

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

  const isCreatureUnlocked = (creatureId: string) => {
    if (showAllUnlocked) return true;
    const isDiscovered = (discoveredCreatures || []).includes(creatureId);
    if (creatureId === '019') {
      const localUnlocked = typeof window !== 'undefined' && localStorage.getItem('thrivehaven_crypto_unlocked') === 'true';
      return isDiscovered || localUnlocked || unlockedAchievements.has('019');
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
  const creatureAchievements = creatures.filter(c => parseInt(c.id) < 107 || c.id === '019');
  const totalCreatures = creatureAchievements.length;
  const unlockedCreaturesCount = creatureAchievements.filter(c => isCreatureUnlocked(c.id)).length;
  const creatureProgress = totalCreatures > 0 ? (unlockedCreaturesCount / totalCreatures) * 100 : 0;

  const allianceAchievementsList = achievementDefinitions.filter(a => { const id = parseInt(a.id); return id >= 107 && id <= 112; });
  const totalAlliance = allianceAchievementsList.length;
  const unlockedAllianceCount = allianceAchievementsList.filter(a => isUnlocked(a.id)).length;
  const allianceProgress = totalAlliance > 0 ? (unlockedAllianceCount / totalAlliance) * 100 : 0;

  const combatAchievements = achievementDefinitions.filter(a => { const id = parseInt(a.id); return id >= 201 && id <= 206; });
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

  return (
    <>
      <SignedIn>
        <HeaderSection
          title={TEXT_CONTENT.achievements.header.title}
          imageSrc="/images/headers/achievements-header.webp"
          canEdit={true}
          shouldRevealImage={true}
          guideComponent={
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
          }
        />
        <main className="container mx-auto p-6" aria-label="achievements-section">
          {!hasAnyUnlocked && !showAllUnlocked && (
            <div className="text-center text-zinc-400 mb-8">{TEXT_CONTENT.achievements.ui.empty}</div>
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
            <TabsList className="w-full mb-8">
              <TabsTrigger value="creatures">
                <Crosshair className="w-4 h-4" /><span>Creatures</span>
              </TabsTrigger>
              <TabsTrigger value="mythic">
                <Sparkles className="w-4 h-4" /><span>Mystery cards</span>
              </TabsTrigger>
              <TabsTrigger value="alliance">
                <Users className="w-4 h-4" /><span>Alliance</span>
              </TabsTrigger>
              <TabsTrigger value="monsters">
                <Sword className="w-4 h-4" /><span>Monsters</span>
              </TabsTrigger>
              <TabsTrigger value="progress">
                <Trophy className="w-4 h-4" /><span>Progress</span>
              </TabsTrigger>
              {hasRunes && (
                <TabsTrigger
                  value="runes"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-amber-500 data-[state=active]:text-black text-amber-300 border border-amber-500/40 font-bold animate-in fade-in zoom-in-95 duration-500"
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
                  <button
                    type="button"
                    className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-4 transition-colors"
                    onClick={() => setShowAllUnlocked((prev) => !prev)}
                  >
                    {showAllUnlocked ? TEXT_CONTENT.achievements.ui.hideUnlocked : TEXT_CONTENT.achievements.ui.showUnlocked}
                  </button>
                </div>
              </div>
              <Progress value={creatureProgress} className="h-2.5 bg-secondary/30" indicatorClassName="bg-gradient-to-r from-amber-600 to-amber-400" />
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3" role="list" aria-label="creature-cards-grid">
              {creatures
                .filter(creature => parseInt(creature.id) < 107 || creature.id === '019') // Exclude alliance achievements, include Crypto
                .map((creature, idx) => {
                  if (!creature) return null;
                  const unlocked = isCreatureUnlocked(creature.id);
                  const isFlipped = flippedCardId === creature.id;

                  return (
                    <div
                      key={creature.id}
                      role="listitem"
                      aria-label={`${creature.name} - ${unlocked ? 'Unlocked' : 'Locked'}`}
                      className="relative h-[380px] sm:h-[420px] w-full [perspective:1000px] group cursor-pointer"
                      onClick={() => unlocked && handleToggleFlip(creature.id)}
                    >
                      <div className={`relative w-full h-full transition-all duration-700 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}>
                        {/* FRONT FACE */}
                        <Card className={`absolute inset-0 w-full h-full [backface-visibility:hidden] overflow-hidden border-2 flex flex-col transition-all duration-300 ${unlocked ? 'bg-zinc-950 border-amber-500/50 shadow-2xl shadow-black/40 group-hover:border-amber-400 group-hover:scale-[1.02]' : 'border-dashed border-zinc-800 bg-zinc-950 grayscale opacity-80'}`}>
                          <div className="relative w-full h-full">
                            <Image
                              src={unlocked ? (creature.id === '019' ? '/images/creatures/107.webp' : `/images/creatures/${creature.id}.webp`) : '/images/placeholders/undiscovered.webp'}
                              alt={creature.name}
                              fill
                              className={`object-contain p-2 relative z-10 transition-transform duration-500 group-hover:scale-105 ${!unlocked && 'opacity-20 blur-sm scale-90'}`}
                              key={unlocked ? 'unlocked' : 'locked'}
                              priority={idx < 3}
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            />
                            {/* Overlay for Name/Rewards */}
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/90 to-transparent p-4 pt-20 text-center flex flex-col items-center transition-all duration-300">
                              {unlocked ? (
                                <>
                                  <Badge className="mb-2 bg-amber-500 text-black hover:bg-amber-400 font-bold border-none shadow-lg px-2.5 py-0.5 inline-flex items-center gap-1.5 text-[11px]">
                                    <span>Unlocked</span>
                                    <RotateCw className="w-3 h-3 opacity-80" />
                                  </Badge>
                                  <h3 className="text-3xl font-black text-white  tracking-wider mb-2 drop-shadow-md">{creature.name}</h3>
                                  <div className="flex items-center justify-center gap-4 text-xs font-mono text-amber-200/90 mt-1">
                                    <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5" /> {creature.stats.type}</span>
                                    <span className="w-1 h-1 rounded-full bg-amber-500/50" />
                                    <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> DEF: {creature.stats.defense}</span>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="mb-4 p-4 rounded-full bg-white/5 border border-white/10"><Crosshair className="w-8 h-8 text-zinc-500" /></div>
                                  <h3 className="text-xl font-bold text-zinc-500  tracking-widest mb-1">{creature.name}</h3>
                                  <p className="text-[10px] text-zinc-600 font-mono tracking-wider">Locked discovery</p>
                                </>
                              )}
                            </div>
                          </div>
                        </Card>

                        {/* BACK FACE */}
                        {unlocked && (
                          <Card className="absolute inset-0 w-full h-full [transform:rotateY(180deg)] [backface-visibility:hidden] bg-zinc-950 border-2 border-amber-500/50 overflow-hidden flex flex-col shadow-2xl">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-900/10 via-zinc-950 to-zinc-950" />

                            <div className="relative z-10 flex flex-col h-full p-8">
                              <div className="flex items-center justify-between mb-8 border-b border-amber-500/10 pb-6">
                                <h3 className="text-2xl font-black text-amber-500 ">{creature.name}</h3>
                                <Badge variant="outline" className="text-amber-200 border-amber-500/30 px-3 py-1">{creature.stats.type}</Badge>
                              </div>

                              <div className="grid grid-cols-2 gap-y-8 gap-x-6 mb-8">
                                <div className="bg-white/5 p-4 rounded-xl border border-white/5 ">
                                  <div className="text-[10px] text-muted-foreground  tracking-widest mb-1.5">Health</div>
                                  <div className="text-2xl font-mono text-white flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]" />{creature.stats.hp}</div>
                                </div>
                                <div className="bg-white/5 p-4 rounded-xl border border-white/5 ">
                                  <div className="text-[10px] text-muted-foreground  tracking-widest mb-1.5">Attack</div>
                                  <div className="text-2xl font-mono text-white flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]" />{creature.stats.attack}</div>
                                </div>
                                <div className="bg-white/5 p-4 rounded-xl border border-white/5 ">
                                  <div className="text-[10px] text-muted-foreground  tracking-widest mb-1.5">Defense</div>
                                  <div className="text-2xl font-mono text-white flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />{creature.stats.defense}</div>
                                </div>
                                <div className="bg-white/5 p-4 rounded-xl border border-white/5 ">
                                  <div className="text-[10px] text-muted-foreground  tracking-widest mb-1.5">Speed</div>
                                  <div className="text-2xl font-mono text-white flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />{creature.stats.speed}</div>
                                </div>
                              </div>

                              <div className="bg-zinc-950 p-6 rounded-xl border border-white/5 mb-auto relative overflow-hidden">
                                <div className="absolute top-0 left-0 text-6xl text-white/5 font-serif transform -translate-x-2 -translate-y-4">“</div>
                                <p className="text-base text-zinc-300 italic leading-relaxed relative z-10 font-serif text-center">
                                  {creature.description}
                                </p>
                              </div>

                              <div className="mt-8 pt-4 border-t border-white/5 text-center flex flex-col items-center gap-2">
                                <p className="text-[10px]  tracking-[0.2em] text-zinc-500">Tap to flip back</p>
                              </div>
                            </div>
                          </Card>
                        )}
                      </div>
                    </div>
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
                        const imagePath = `/images/Mythics/Mythic${cardDef.number}${colorName}.webp?v=2`;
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

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3" role="list" aria-label="alliance-achievement-cards-grid">
                {achievementDefinitions
                  .filter(achievement => {
                    const achievementId = parseInt(achievement.id);
                    return achievementId >= 107 && achievementId <= 112;
                  })
                  .map((achievement, idx) => {
                    if (!achievement) return null;
                    const unlocked = isUnlocked(achievement.id);
                    const isFlipped = flippedCardId === achievement.id;

                    return (
                      <div
                        key={achievement.id}
                        role="listitem"
                        aria-label={`${achievement.name} - ${unlocked ? 'Unlocked' : 'Locked'}`}
                        className="relative h-[380px] sm:h-[420px] w-full [perspective:1000px] group cursor-pointer"
                        onClick={() => unlocked && handleToggleFlip(achievement.id)}
                      >
                        <div className={`relative w-full h-full transition-all duration-700 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}>
                          {/* FRONT FACE */}
                          <Card className={`absolute inset-0 w-full h-full [backface-visibility:hidden] overflow-hidden border-2 flex flex-col transition-all duration-300 ${unlocked ? 'bg-zinc-950 border-blue-500/30 shadow-2xl shadow-black/40 group-hover:border-blue-500/60 group-hover:scale-[1.02]' : 'border-dashed border-zinc-800 bg-zinc-950 grayscale opacity-80'}`}>
                            <div className="relative w-full h-full">
                              <Image
                                src={unlocked && achievement.image_url ? achievement.image_url.replace(/\.png$/i, '.webp') : '/images/placeholders/undiscovered.webp'}
                                alt={achievement.name}
                                fill
                                className={`object-cover transition-transform duration-500 group-hover:scale-105 ${unlocked ? 'opacity-100' : 'opacity-30 blur-xs scale-95'}`}
                                priority={idx < 3}
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                unoptimized
                              />
                              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/90 to-transparent p-4 pt-20 text-center flex flex-col items-center transition-all duration-300">
                                {unlocked ? (
                                  <>
                                    <Badge className="mb-2 bg-blue-500 text-white font-bold border-none shadow-lg px-2.5 py-0.5 inline-flex items-center gap-1.5 text-[11px]">
                                      <span>Unlocked</span>
                                      <RotateCw className="w-3 h-3 opacity-80" />
                                    </Badge>
                                    <h3 className="text-2xl font-black text-white  tracking-wider mb-3 drop-shadow-md">{achievement.name}</h3>
                                    <div className="flex items-center gap-3 mt-1">
                                      <Badge variant="secondary" className="bg-zinc-950 border border-amber-500/30 text-amber-400 flex items-center gap-1.5 px-2">
                                        <Zap className="w-3 h-3" /> +{achievement.xp_reward} XP
                                      </Badge>
                                      <Badge variant="secondary" className="bg-zinc-950 border border-yellow-500/30 text-yellow-400 flex items-center gap-1.5 px-2">
                                        <Coins className="w-3 h-3" /> +{achievement.gold_reward} G
                                      </Badge>
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <div className="mb-4 p-4 rounded-full bg-white/5 border border-white/10"><Users className="w-8 h-8 text-zinc-500" /></div>
                                    <h3 className="text-xl font-bold text-zinc-500  tracking-widest mb-1">{achievement.name}</h3>
                                    <p className="text-[10px] text-zinc-600 font-mono tracking-wider">{achievement.unlock_condition}</p>
                                    <p className="text-[10px] text-zinc-600 font-mono tracking-wider mt-1">Locked</p>
                                  </>
                                )}
                              </div>
                            </div>
                          </Card>

                          {/* BACK FACE */}
                          {unlocked && (
                            <Card className="absolute inset-0 w-full h-full [transform:rotateY(180deg)] [backface-visibility:hidden] bg-zinc-950 border-2 border-blue-500/50 overflow-hidden flex flex-col shadow-2xl">
                              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-zinc-950 to-zinc-950" />

                              <div className="relative z-10 flex flex-col h-full p-8">
                                <div className="flex items-center justify-between mb-8 border-b border-blue-500/10 pb-6">
                                  <h3 className="text-xl font-black text-blue-500 ">{achievement.name}</h3>
                                  <Users className="w-5 h-5 text-blue-500/50" />
                                </div>

                                <div className="bg-white/5 p-6 rounded-xl border border-white/5  mb-6">
                                  <p className="text-sm font-semibold text-blue-200  tracking-widest mb-2">Condition Met</p>
                                  <p className="text-lg text-white font-medium">{achievement.unlock_condition}</p>
                                </div>

                                <div className="bg-zinc-950 p-6 rounded-xl border border-white/5 mb-auto relative overflow-hidden">
                                  <div className="absolute top-0 left-0 text-6xl text-white/5 font-serif transform -translate-x-2 -translate-y-4">“</div>
                                  <p className="text-base text-zinc-300 italic leading-relaxed relative z-10 font-serif text-center">
                                    {achievement.description}
                                  </p>
                                </div>

                                <div className="mt-8 pt-4 border-t border-white/5 text-center flex flex-col items-center gap-2">
                                  <p className="text-[10px]  tracking-[0.2em] text-zinc-500">Tap to flip back</p>
                                </div>
                              </div>
                            </Card>
                          )}
                        </div>
                      </div>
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

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3" role="list" aria-label="achievement-cards-grid">
                {achievementDefinitions
                  .filter(achievement => {
                    const achievementId = parseInt(achievement.id);
                    return achievementId >= 201 && achievementId <= 206;
                  })
                  .map((achievement, idx) => {
                    if (!achievement) return null;
                    const unlocked = isUnlocked(achievement.id);
                    const isFlipped = flippedCardId === achievement.id;

                    // Map achievement IDs to monster names
                    const monsterNames: Record<string, string> = {
                      '201': 'Dragoni',
                      '202': 'Orci',
                      '203': 'Trollie',
                      '204': 'Sorcero',
                      '205': 'Peggie',
                      '206': 'Fairiel'
                    };

                    const monsterName = monsterNames[achievement.id] || achievement.name;

                    return (
                      <div
                        key={achievement.id}
                        role="listitem"
                        aria-label={`${monsterName} - ${unlocked ? 'Unlocked' : 'Locked'}`}
                        className="relative h-[380px] sm:h-[420px] w-full [perspective:1000px] group cursor-pointer"
                        onClick={() => unlocked && handleToggleFlip(achievement.id)}
                      >
                        <div className={`relative w-full h-full transition-all duration-700 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}>
                          {/* FRONT FACE */}
                          <Card className={`absolute inset-0 w-full h-full [backface-visibility:hidden] overflow-hidden border-2 flex flex-col transition-all duration-300 ${unlocked ? 'bg-zinc-950 border-red-500/30 shadow-2xl shadow-black/40 group-hover:border-red-500/60 group-hover:scale-[1.02]' : 'border-dashed border-zinc-800 bg-zinc-950 grayscale opacity-80'}`}>
                            <div className="relative w-full h-full">
                              <Image
                                src={unlocked && achievement.image_url ? achievement.image_url.replace(/\.png$/i, '.webp') : '/images/placeholders/undiscovered.webp'}
                                alt={monsterName}
                                fill
                                className={`object-cover transition-transform duration-500 group-hover:scale-105 ${unlocked ? 'opacity-100' : 'opacity-30 blur-xs scale-95'}`}
                                priority={idx < 3}
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                unoptimized
                              />
                              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/90 to-transparent p-4 pt-20 text-center flex flex-col items-center transition-all duration-300">
                                {unlocked ? (
                                  <>
                                    <Badge className="mb-2 bg-red-500 text-white font-bold border-none shadow-lg px-2.5 py-0.5 inline-flex items-center gap-1.5 text-[11px]">
                                      <span>Unlocked</span>
                                      <RotateCw className="w-3 h-3 opacity-80" />
                                    </Badge>
                                    <h3 className="text-2xl font-black text-white  tracking-wider mb-3 drop-shadow-md">{monsterName}</h3>
                                    <div className="flex items-center gap-3 mt-1">
                                      <Badge variant="secondary" className="bg-zinc-950 border border-amber-500/30 text-amber-400 flex items-center gap-1.5 px-2">
                                        <Zap className="w-3 h-3" /> +{achievement.xp_reward} XP
                                      </Badge>
                                      <Badge variant="secondary" className="bg-zinc-950 border border-yellow-500/30 text-yellow-400 flex items-center gap-1.5 px-2">
                                        <Coins className="w-3 h-3" /> +{achievement.gold_reward} G
                                      </Badge>
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <div className="mb-4 p-4 rounded-full bg-white/5 border border-white/10"><Sword className="w-8 h-8 text-zinc-500" /></div>
                                    <h3 className="text-xl font-bold text-zinc-500  tracking-widest mb-1">{monsterName}</h3>
                                    <p className="text-[10px] text-zinc-600 font-mono tracking-wider">{achievement.unlock_condition}</p>
                                    <p className="text-[10px] text-zinc-600 font-mono tracking-wider mt-1">Locked</p>
                                  </>
                                )}
                              </div>
                            </div>
                          </Card>

                          {/* BACK FACE */}
                          {unlocked && (
                            <Card className="absolute inset-0 w-full h-full [transform:rotateY(180deg)] [backface-visibility:hidden] bg-zinc-950 border-2 border-red-500/50 overflow-hidden flex flex-col shadow-2xl">
                              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/10 via-zinc-950 to-zinc-950" />

                              <div className="relative z-10 flex flex-col h-full p-8">
                                <div className="flex items-center justify-between mb-8 border-b border-red-500/10 pb-6">
                                  <h3 className="text-xl font-black text-red-500 ">{monsterName}</h3>
                                  <Sword className="w-5 h-5 text-red-500/50" />
                                </div>

                                <div className="bg-white/5 p-6 rounded-xl border border-white/5  mb-6">
                                  <p className="text-sm font-semibold text-red-200  tracking-widest mb-2">Victory Condition</p>
                                  <p className="text-lg text-white font-medium">{achievement.unlock_condition}</p>
                                </div>

                                <div className="bg-zinc-950 p-6 rounded-xl border border-white/5 mb-auto relative overflow-hidden">
                                  <div className="absolute top-0 left-0 text-6xl text-white/5 font-serif transform -translate-x-2 -translate-y-4">“</div>
                                  <p className="text-base text-zinc-300 italic leading-relaxed relative z-10 font-serif text-center">
                                    {achievement.description}
                                  </p>
                                </div>

                                <div className="mt-8 pt-4 border-t border-white/5 text-center flex flex-col items-center gap-2">
                                  <p className="text-[10px]  tracking-[0.2em] text-zinc-500">Tap to flip back</p>
                                </div>
                              </div>
                            </Card>
                          )}
                        </div>
                      </div>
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

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3" role="list" aria-label="progress-achievement-cards-grid">
                {progressAchievementsList.map((achievement, idx) => {
                  if (!achievement) return null;
                  const unlocked = isUnlocked(achievement.id);
                  const isFlipped = flippedCardId === achievement.id;

                  return (
                    <div
                      key={achievement.id}
                      role="listitem"
                      aria-label={`${achievement.name} - ${unlocked ? 'Unlocked' : 'Locked'}`}
                      className="relative h-[380px] sm:h-[420px] w-full [perspective:1000px] group cursor-pointer"
                      onClick={() => unlocked && handleToggleFlip(achievement.id)}
                    >
                      <div className={`relative w-full h-full transition-all duration-700 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}>
                        {/* FRONT FACE */}
                        <Card className={`absolute inset-0 w-full h-full [backface-visibility:hidden] overflow-hidden border-2 flex flex-col transition-all duration-300 ${unlocked ? 'bg-zinc-950 border-emerald-500/30 shadow-2xl shadow-black/40 group-hover:border-emerald-500/60 group-hover:scale-[1.02]' : 'border-dashed border-zinc-800 bg-zinc-950 grayscale opacity-80'}`}>
                            <div className="relative w-full h-full">
                              <Image
                                src={unlocked && achievement.image_url ? achievement.image_url.replace(/\.png$/i, '.webp') : '/images/placeholders/undiscovered.webp'}
                                alt={achievement.name}
                                fill
                                className={`object-cover transition-transform duration-500 group-hover:scale-105 ${unlocked ? 'opacity-100' : 'opacity-30 blur-xs scale-95'}`}
                                priority={idx < 3}
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                unoptimized
                              />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/90 to-transparent p-4 pt-20 text-center flex flex-col items-center transition-all duration-300">
                              {unlocked ? (
                                <>
                                  <Badge className="mb-2 bg-emerald-500 text-white font-bold border-none shadow-lg px-2.5 py-0.5 inline-flex items-center gap-1.5 text-[11px]">
                                    <span>Unlocked</span>
                                    <RotateCw className="w-3 h-3 opacity-80" />
                                  </Badge>
                                  <h3 className="text-2xl font-black text-white  tracking-wider mb-3 drop-shadow-md">{achievement.name}</h3>
                                  <div className="flex items-center gap-3 mt-1">
                                    <Badge variant="secondary" className="bg-zinc-950 border border-amber-500/30 text-amber-400 flex items-center gap-1.5 px-2">
                                      <Zap className="w-3 h-3" /> +{achievement.xp_reward} XP
                                    </Badge>
                                    <Badge variant="secondary" className="bg-zinc-950 border border-yellow-500/30 text-yellow-400 flex items-center gap-1.5 px-2">
                                      <Coins className="w-3 h-3" /> +{achievement.gold_reward} G
                                    </Badge>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="mb-4 p-4 rounded-full bg-white/5 border border-white/10"><Trophy className="w-8 h-8 text-zinc-500" /></div>
                                  <h3 className="text-xl font-bold text-zinc-500  tracking-widest mb-1">{achievement.name}</h3>
                                  <p className="text-[10px] text-zinc-600 font-mono tracking-wider">{achievement.unlock_condition}</p>
                                  <p className="text-[10px] text-zinc-600 font-mono tracking-wider mt-1">Locked</p>
                                </>
                              )}
                            </div>
                          </div>
                        </Card>

                        {/* BACK FACE */}
                        {unlocked && (
                          <Card className="absolute inset-0 w-full h-full [transform:rotateY(180deg)] [backface-visibility:hidden] bg-zinc-950 border-2 border-emerald-500/50 overflow-hidden flex flex-col shadow-2xl">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-900/10 via-zinc-950 to-zinc-950" />

                            <div className="relative z-10 flex flex-col h-full p-8">
                              <div className="flex items-center justify-between mb-8 border-b border-emerald-500/10 pb-6">
                                <h3 className="text-xl font-black text-emerald-500 ">{achievement.name}</h3>
                                <Trophy className="w-5 h-5 text-emerald-500/50" />
                              </div>

                              <div className="bg-white/5 p-6 rounded-xl border border-white/5  mb-6">
                                <p className="text-sm font-semibold text-emerald-200  tracking-widest mb-2">Milestone Reached</p>
                                <p className="text-lg text-white font-medium">{achievement.unlock_condition}</p>
                              </div>

                              <div className="bg-zinc-950 p-6 rounded-xl border border-white/5 mb-auto relative overflow-hidden">
                                <div className="absolute top-0 left-0 text-6xl text-white/5 font-serif transform -translate-x-2 -translate-y-4">&ldquo;</div>
                                <p className="text-base text-zinc-300 italic leading-relaxed relative z-10 font-serif text-center">
                                  {achievement.description}
                                </p>
                              </div>

                              <div className="mt-8 pt-4 border-t border-white/5 text-center flex flex-col items-center gap-2">
                                <p className="text-[10px]  tracking-[0.2em] text-zinc-500">Tap to flip back</p>
                              </div>
                            </div>
                          </Card>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
            </TabsContent>
            {hasRunes && (
              <TabsContent value="runes">
                <CodexOfRunesTab />
              </TabsContent>
            )}
          </Tabs>
        </main>
        {/* Bottom spacing */}
        <div className="h-8 md:h-12"></div>
      </SignedIn>
      <SignedOut>
        <SignIn />
      </SignedOut>
    </>
  );
}