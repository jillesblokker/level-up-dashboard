'use client'

import { logger } from "@/lib/logger";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { notificationService } from "@/lib/notification-service";
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { useRouter } from 'next/navigation';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { unwrapApiResponse } from '@/lib/api-response-unwrapper';
import { PerimeterFuseBorder } from "@/components/ui/perimeter-fuse-border";
import { CollectibleRune } from "@/components/runes/collectible-rune";
import { DungeonInteractiveScene } from "@/components/dungeon/DungeonInteractiveScene";
import { PageGuide } from "@/components/page-guide";
import { getPageGuideProps } from "@/lib/page-guides-content";
import { comprehensiveItems } from '@/app/lib/comprehensive-items';
import { TEMPER_BONUS_STORAGE_KEY, TemperCombatBonus } from '@/lib/economy-scaling';
import { getActiveCastleBuffs, getLocalDateKey } from '@/lib/castle-service';
import {
  CREATURE_DATA,
  CREATURE_IDS,
  MYTHIC_CREATURE_IDS,
  DUNGEON_BASE_ENEMY_IDS,
  DUNGEON_ELITE_ENEMY_IDS,
  DUNGEON_BOSS_BY_TIER,
  CreatureDef,
  CreatureType,
  DungeonTierId,
  DungeonForecast,
  UnifiedEnemyIntent,
  getDungeonTier,
  getScaledFighterStats,
  calculateScaledEnemyStats,
  getElementalSkill,
  getCreaturePassive,
  rollNextEnemyIntent,
  generateDungeonForecast,
  getMatchupMultiplier,
  getTypeEmoji,
  getTypeColor,
  getHabitElementMapping,
  getElementalComboBuff,
  getSignatureMoveForLevel,
  getDailyDungeonBounties,
  getStatusSpell,
  MonsterStatusState
} from './game-logic';
import { DungeonSquadPlanner } from '@/components/dungeon/DungeonSquadPlanner';
import { DungeonRoomStage, type RoomResolutionResult } from '@/components/dungeon/DungeonRoomStage';
import {
  generateDungeonFloor,
  calculateTrapDisarmChance,
  getDungeonFloorLore,
  DUNGEON_ROOM_META,
  type DungeonFloorRoom,
} from '@/lib/dungeon-rooms';
import { useAuth } from '@clerk/nextjs';
import { useCitizensStore, getCitizenEffectiveStats } from '@/stores/citizensStore';
import { getEquippedGearStats } from '@/components/character/PaperdollEquipmentGrid';
import { getHeroEquipment } from '@/lib/hero-equipment';
import { getWeaponArchetype } from '@/lib/weapon-archetype';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Sparkles, Swords, Shield, Wind, Trophy, Crown, ScrollText, Coins, Star, Package } from 'lucide-react';
import { getCharacterStats, addToCharacterStat } from '@/lib/character-stats-service';
import { toast } from '@/components/ui/use-toast';
import { gainGold } from '@/lib/gold-manager';
import {
  initBountyProgress,
  loadBountyProgress,
  recordBountyKill,
  claimBountyReward,
  type BountyProgress
} from '@/lib/bounty-tracker';

interface Loot {
  type: string;
  amount?: number;
  name: string;
  itemId?: string;
  itemStats?: any;
  starRating?: number;
}

interface Encounter {
  type: 'monster' | 'treasure' | 'room_event';
  hp?: number;
  maxHp?: number;
  difficulty?: number;
  creatureId?: string; // If monster
  loot?: Loot[];
}

interface DungeonPartyMember extends CreatureDef {
  hp: number;
  maxHp: number;
}

interface DungeonRun {
  id?: string;
  currentRoom: number;
  currentHp: number;
  maxHp: number;
  status: 'in_progress' | 'completed' | 'defeated';
  currentEncounter: Encounter;
  lootCollected: Loot[];
  maxRooms: number;
  party: DungeonPartyMember[];
  tierId?: DungeonTierId;
  squadAvgLevel?: number;
  isUnderdog?: boolean;
  rewardMultiplier?: number;
  forecast?: DungeonForecast;
  currentFloor?: number;
  totalFloors?: number;
  floorRooms?: DungeonFloorRoom[];
  floorRoomIndex?: number;
}

interface GameResult {
  success: boolean;
  rewards?: {
    gold: number;
    xp: number;
    items: number;
    gems?: number;
    discoveredRecipe?: {
      id: string;
      name: string;
      emoji: string;
    };
  };
  loot?: Loot[];
}

const DEFAULT_CREATURE: CreatureDef = {
  id: 'starter',
  name: 'Wanderer',
  type: 'Rock', // Basic starter type
  stats: { atk: 10, def: 10, spd: 10 },
  description: 'A brave adventurer.'
};

function normalizeCreatureLevel(rawLevel: number = 1): number {
  if (rawLevel > 100) {
    return Math.min(100, Math.max(1, Math.floor(rawLevel / 100)));
  }
  return Math.min(100, Math.max(1, rawLevel));
}

type BossStanceId = 'guarded' | 'channeling' | 'enraged';

interface BossStanceInfo {
  id: BossStanceId;
  label: string;
  hint: string;
}

function getBossStance(turn: number): BossStanceInfo {
  const mod = ((turn - 1) % 3 + 3) % 3;
  if (mod === 0) {
    return {
      id: 'guarded',
      label: 'Guarded stance',
      hint: 'Elemental / Signature +35% DMG · Strikes -25%',
    };
  }
  if (mod === 1) {
    return {
      id: 'channeling',
      label: 'Channeling stance',
      hint: 'Strike or Signature interrupts (+30% DMG)',
    };
  }
  return {
    id: 'enraged',
    label: 'Enraged stance',
    hint: 'Counter Guard triggers heavy riposte (+60% DMG)',
  };
}

function isMythicCreature(id?: string, filename?: string, isMythic?: boolean): boolean {
  return !!(isMythic || id?.startsWith('mythic-') || filename?.startsWith('Mythic'));
}

const PET_IMAGE_MAP: Record<string, string> = {
  'ember-drake': '/images/creatures/EmberDrake.webp',
  'sage-owl': '/images/creatures/SageOwl.webp',
  'spirit-sprite': '/images/creatures/SpiritSprite.webp',
  'grove-fox': '/images/creatures/GroveFox.webp',
};

function getCreatureImage(id?: string, filename?: string, isMythic?: boolean): string {
  if (id && PET_IMAGE_MAP[id]) {
    return PET_IMAGE_MAP[id]!;
  }
  if (id && CREATURE_DATA[id]?.image) {
    return CREATURE_DATA[id]!.image!;
  }

  const isMyth = isMythicCreature(id, filename, isMythic);

  if (isMyth) {
    // For mythic creatures, use filename or mythic-prefixed id
    const mythFn = filename || (id ? (id.startsWith('mythic-') ? id.replace(/^mythic-/, '') : id) : 'Mythic1red');
    const cleanMyth = mythFn.replace(/\.(png|jpg|jpeg|webp)$/i, '');
    return `/images/Mythics/${cleanMyth}.webp?v=2`;
  }

  // Mastery tier creatures (022-029) use their full carved-stone collector card in battle
  if (id && /^02[2-9]$/.test(id)) {
    return `/images/creatures/${id}.webp`;
  }

  // Named transparent cutouts if filename matches a known cutout (e.g. EmberDrake.webp)
  if (filename) {
    const stem = filename.replace(/\.(png|jpg|jpeg|webp)$/i, '');
    if (NAMED_CREATURE_CUTOUTS.has(stem)) {
      return `/images/creatures/${stem}.webp`;
    }
  }

  // For normal creatures, prefer the numerical ID (e.g. '007') which maps to the
  // full gold-framed card art. Named files (e.g. 'Leaf.webp') are transparent cutouts
  // without card backgrounds.
  if (id && !id.startsWith('mythic-')) {
    return `/images/creatures/${id}.webp`;
  }

  // Fallback to filename if no id is available
  const rawFn = filename || '001';
  const cleanFn = rawFn.replace(/\.(png|jpg|jpeg|webp)$/i, '');
  return `/images/creatures/${cleanFn}.webp`;
}

const NAMED_CREATURE_CUTOUTS = new Set([
  'Blizzey', 'Boulty', 'Buldour', 'Castelo', 'Crafty', 'Crypto', 'Divero', 'Dolphio', 'Drakon',
  'EmberDrake', 'Embera', 'Exploro', 'Fireon', 'Flamio', 'Flippur', 'GroveFox', 'Hailey',
  'Honory', 'Icey', 'Knowl', 'Leaf', 'Mighty', 'Montano', 'Necrion', 'Oaky', 'Rockie',
  'SageOwl', 'Seqoio', 'Shello', 'Sparky', 'SpiritSprite', 'Turtlo', 'Turtoisy',
  'Valerion', 'Vitality', 'Voulty', 'Vulcana', 'Wenessy',
]);

function getCreatureAvatarImage(creature: { id?: string; name?: string; filename?: string; isMythic?: boolean }): string {
  if (isMythicCreature(creature.id, creature.filename, creature.isMythic)) {
    return getCreatureImage(creature.id, creature.filename, true);
  }
  const cleanName = (creature.name || '').trim();
  if (cleanName && NAMED_CREATURE_CUTOUTS.has(cleanName)) {
    return `/images/creatures/${cleanName}.webp`;
  }
  if (creature.filename) {
    const stem = creature.filename.replace(/\.(png|jpg|jpeg|webp)$/i, '');
    if (NAMED_CREATURE_CUTOUTS.has(stem)) {
      return `/images/creatures/${stem}.webp`;
    }
  }
  return getCreatureImage(creature.id, creature.filename, creature.isMythic);
}

function pickDefaultBalancedSquad(creatures: CreatureDef[]): CreatureDef[] {
  const sorted = [...creatures].sort((a, b) => (b.level || 1) - (a.level || 1));
  const picked: CreatureDef[] = [];
  const usedTypes = new Set<string>();

  for (const creature of sorted) {
    if (picked.length >= 3) break;
    if (!usedTypes.has(creature.type)) {
      usedTypes.add(creature.type);
      picked.push(creature);
    }
  }

  for (const creature of sorted) {
    if (picked.length >= 3) break;
    if (!picked.some((p) => p.id === creature.id)) {
      picked.push(creature);
    }
  }

  return picked;
}

function generateEncounter(
  roomLevel: number,
  playerLevel: number = 1,
  tierId: DungeonTierId = 'tier-1',
  forecast?: DungeonForecast
): Encounter {
  const isBossRoom = roomLevel % 5 === 0;
  const isEliteMythic = !isBossRoom && roomLevel >= 3 && Math.random() < 0.25;
  const isMythic = isBossRoom || isEliteMythic;

  let creatureId = '001';
  if (isBossRoom) {
    const bossTier = Math.min(4, Math.max(1, Math.floor(roomLevel / 5)));
    creatureId = DUNGEON_BOSS_BY_TIER[bossTier] || forecast?.bossId || 'boss-floor-5';
  } else if (isMythic) {
    const mythicList = MYTHIC_CREATURE_IDS;
    creatureId = mythicList[Math.floor(Math.random() * mythicList.length)] || 'mythic-1';
  } else if (Math.random() < 0.55) {
    // Spawn from Dungeon-native monster roster (base + elemental tier variants on deeper rooms)
    const useElitePool = roomLevel >= 4 || tierId !== 'tier-1';
    const dungeonPool = useElitePool
      ? [...DUNGEON_BASE_ENEMY_IDS, ...DUNGEON_ELITE_ENEMY_IDS]
      : DUNGEON_BASE_ENEMY_IDS;
    const forecastMatches = forecast?.dominantElements?.length
      ? dungeonPool.filter((id) => {
        const def = CREATURE_DATA[id];
        return def && forecast.dominantElements.includes(def.type);
      })
      : [];
    const pool = forecastMatches.length > 0 && Math.random() < 0.7 ? forecastMatches : dungeonPool;
    creatureId = pool[Math.floor(Math.random() * pool.length)] || 'enemy-goblin-sapper';
  } else if (forecast && forecast.dominantElements.length > 0 && Math.random() < 0.7) {
    const matchingIds = CREATURE_IDS.filter((id) => {
      const def = CREATURE_DATA[id];
      return def && forecast.dominantElements.includes(def.type);
    });
    const pool = matchingIds.length > 0 ? matchingIds : CREATURE_IDS;
    creatureId = pool[Math.floor(Math.random() * pool.length)] || '001';
  } else {
    creatureId = CREATURE_IDS[Math.floor(Math.random() * CREATURE_IDS.length)] || '001';
  }

  const enemyDef = CREATURE_DATA[creatureId] || DEFAULT_CREATURE;
  const scaled = calculateScaledEnemyStats(enemyDef, tierId, roomLevel, playerLevel, isBossRoom);

  return {
    type: 'monster',
    hp: scaled.maxHp,
    maxHp: scaled.maxHp,
    difficulty: scaled.effectiveLevel,
    creatureId
  };
}

function generateLoot(roomLevel: number, playerLevel: number = 1): Loot | null {
  const levelBonus = 1 + (Math.max(1, playerLevel) - 1) * 0.12;
  if (Math.random() > 0.4) {
    const goldAmount = Math.round((50 + (roomLevel * 15)) * levelBonus);
    return { type: 'gold', amount: goldAmount, name: 'Gold Coins' };
  }

  // Rare drop: Tactical scroll (for Barracks citizen training) on room 2+
  if (roomLevel >= 2 && Math.random() < 0.15) {
    const tacticalScroll = comprehensiveItems.find(i => i.id === 'scroll-tactical');
    if (tacticalScroll) {
      return {
        type: 'item',
        name: tacticalScroll.name,
        itemId: tacticalScroll.id,
        itemStats: tacticalScroll.stats || {},
        starRating: 0
      };
    }
  }

  if (roomLevel >= 3 && Math.random() < 0.25) {
    const crystal = comprehensiveItems.find(i => i.id === 'material-crystal');
    if (crystal) {
      return {
        type: 'item',
        name: crystal.name,
        itemId: crystal.id,
        itemStats: {},
        starRating: 0
      };
    }
  }

  const possibleItems = comprehensiveItems.filter(i => {
    if (i.id === 'sword-sunspire') return false;
    if (roomLevel < 3) return i.rarity === 'common' || i.rarity === 'uncommon';
    if (roomLevel < 7) return i.rarity === 'rare' || i.rarity === 'epic';
    return i.rarity === 'legendary';
  }).filter(i => i.type === 'weapon' || i.type === 'potion' || i.type === 'armor' || i.type === 'material' || i.type === 'scroll');

  if (possibleItems.length > 0) {
    const item = possibleItems[Math.floor(Math.random() * possibleItems.length)]!;
    const roll = Math.random();
    let stars = 0;
    if (roll < 0.01) stars = 3;
    else if (roll < 0.05) stars = 2;
    else if (roll < 0.15) stars = 1;

    const starPrefix = stars === 3 ? 'Radiant ' : stars === 2 ? 'Gleaming ' : stars === 1 ? 'Polished ' : '';

    return {
      type: 'item',
      name: `${starPrefix}${item.name}`,
      itemId: item.id,
      itemStats: item.stats,
      starRating: stars
    };
  }

  return null;
}

export default function DungeonPage() {
  const router = useRouter();
  const [run, setRun] = useState<DungeonRun | null>(null);
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [dailyCount, setDailyCount] = useState<number>(0);
  const [unlockedCreatures, setUnlockedCreatures] = useState<CreatureDef[]>(() => {
    const all = CREATURE_IDS.map(id => CREATURE_DATA[id]).filter((c): c is CreatureDef => !!c);
    return all.length > 0 ? all : [DEFAULT_CREATURE];
  });
  const [selectedCreature, setSelectedCreature] = useState<CreatureDef | null>(null);
  const [battlePhase, setBattlePhase] = useState<'select' | 'fight' | 'result'>('select');
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const [showBounties, setShowBounties] = useState(false);
  const [cooldowns, setCooldowns] = useState<{ burst: number; signature: number; guard: number; status: number }>({ burst: 0, signature: 0, guard: 0, status: 0 });
  const [petStrikerUsed, setPetStrikerUsed] = useState(false);
  const [monsterStatus, setMonsterStatus] = useState<MonsterStatusState>({ burnTurns: 0, sleepTurns: 0, confusionTurns: 0 });
  const [selectedTierId, setSelectedTierId] = useState<DungeonTierId>('tier-1');
  const [selectedSquadIds, setSelectedSquadIds] = useState<string[]>([]);
  const [turnNumber, setTurnNumber] = useState<number>(1);
  const [nextEnemyIntent, setNextEnemyIntent] = useState<UnifiedEnemyIntent | null>(null);
  const [playerFortify, setPlayerFortify] = useState<boolean>(false);
  const [tagInCooldown, setTagInCooldown] = useState<number>(0);
  const [phoenixRevivedIds, setPhoenixRevivedIds] = useState<string[]>([]);
  const forecast = useMemo(() => generateDungeonForecast(selectedTierId), [selectedTierId]);

  // Keep a valid default 3-being squad selected once unlocked creatures load (3 distinct types by default)
  useEffect(() => {
    setSelectedSquadIds((prev) => {
      const valid = prev.filter((id) => unlockedCreatures.some((c) => c.id === id));
      if (valid.length > 0) return valid.slice(0, 3);
      return pickDefaultBalancedSquad(unlockedCreatures).map((c) => c.id);
    });
  }, [unlockedCreatures]);

  const handleToggleSquadCreature = (creatureId: string) => {
    setSelectedSquadIds((prev) => {
      if (prev.includes(creatureId)) {
        if (prev.length <= 1) return prev; // keep at least 1 fighter
        return prev.filter((id) => id !== creatureId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), creatureId];
      }
      return [...prev, creatureId];
    });
  };
  const [isEnemyFainting, setIsEnemyFainting] = useState(false);
  const [isPlayerFainting, setIsPlayerFainting] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [bossDualDrop, setBossDualDrop] = useState<{
    blueprint: { name: string; img: string; desc: string; tileId?: string | undefined } | null;
    isDuplicate: boolean;
    isFirstClear: boolean;
    bountyAmount?: number | undefined;
    reagent: { name: string; id: string; emoji: string; image?: string; desc: string; qty: number };
    goldEarned?: number | undefined;
    xpEarned?: number | undefined;
  } | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const { getToken, userId } = useAuth();
  const [elementBuffs, setElementBuffs] = useState<Record<string, number>>({});
  const [buildingBuffs, setBuildingBuffs] = useState<{ atkBuff: number, healingBuff: number }>({ atkBuff: 0, healingBuff: 0 });
  const [bountyProgress, setBountyProgress] = useState<BountyProgress[]>(() => {
    return initBountyProgress(getDailyDungeonBounties());
  });
  const [habitCategoryCounts, setHabitCategoryCounts] = useState<Record<string, number>>({});
  const [activePet, setActivePet] = useState<{ id: string; name: string; emoji: string; skill: string }>({
    id: 'ember-drake',
    name: 'Ember Drake',
    emoji: '🐉',
    skill: 'Flame breath (45 AOE fire DMG)'
  });

  const handleClaimBounty = (bountyId: string) => {
    const reward = claimBountyReward(bountyId);
    if (reward) {
      gainGold(reward.gold, 'dungeon-bounty');
      addToCharacterStat('gems', reward.gems, 'dungeon-bounty');
      setBountyProgress(loadBountyProgress());
      toast({
        title: "Bounty claimed",
        description: `Collected +${reward.gems} gems and +${reward.gold} gold!`,
      });
    }
  };

  // Consumable inventory counters for dungeon survival
  const [healthPotionsCount, setHealthPotionsCount] = useState<number>(0);
  const [initialPotionsCount, setInitialPotionsCount] = useState<number>(0);
  const [shelterTentsCount, setShelterTentsCount] = useState<number>(0);
  const [showEntranceSplash, setShowEntranceSplash] = useState<boolean>(false);
  const entranceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load and refresh consumable item counts from inventory
  const refreshConsumables = useCallback(async () => {
    try {
      const res = await fetchWithAuth('/api/inventory');
      if (res && res.ok) {
        const raw = await res.json();
        const items: any[] = unwrapApiResponse(raw) || (Array.isArray(raw) ? raw : raw?.items) || [];
        const hpCount = items
          .filter((i: any) => i.id === 'potion-health' || (i.name && i.name.toLowerCase().includes('health potion')))
          .reduce((sum: number, i: any) => sum + (i.quantity || 1), 0);
        const tentCount = items
          .filter((i: any) => i.id === 'shelter-tent' || (i.name && i.name.toLowerCase().includes('tent')))
          .reduce((sum: number, i: any) => sum + (i.quantity || 1), 0);
        setHealthPotionsCount(hpCount);
        setShelterTentsCount(tentCount);
      }
    } catch (e) {
      logger.warn('[Dungeon] Failed to load inventory consumables:', e);
    }
  }, []);

  useEffect(() => {
    refreshConsumables();
  }, [refreshConsumables]);

  // Save persistent party HP
  const savePersistentPartyHp = (party: DungeonPartyMember[]) => {
    try {
      const map: Record<string, number> = {};
      party.forEach(p => {
        map[p.id] = p.hp;
      });
      localStorage.setItem('dungeon_fighter_hp_map', JSON.stringify(map));
    } catch { }
  };

  // Load persistent HP map
  const getPersistentPartyHp = (): Record<string, number> => {
    try {
      return JSON.parse(localStorage.getItem('dungeon_fighter_hp_map') || '{}');
    } catch {
      return {};
    }
  };

  const handleUseHealthPotionOutside = async (fighterId?: string) => {
    if (healthPotionsCount <= 0) {
      toast({ title: "No health potions", description: "You don't have any health potions in your inventory.", variant: "destructive" });
      return;
    }
    if (!run || !run.party || run.party.length === 0) return;

    // Target the specific fighter or the one with lowest HP ratio
    const target = fighterId
      ? run.party.find(c => c.id === fighterId)
      : [...run.party].filter(c => c.hp < c.maxHp).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];

    if (!target) {
      toast({ title: "Squad at full health", description: "All fighters are already at maximum health!" });
      return;
    }

    try {
      await fetchWithAuth('/api/inventory', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: 'potion-health', quantity: 1 })
      });
      setHealthPotionsCount(prev => Math.max(0, prev - 1));

      const updatedParty = run.party.map(c => {
        if (c.id === target.id) {
          return { ...c, hp: Math.min(c.maxHp, c.hp + 50) };
        }
        return c;
      });

      const totalHp = updatedParty.reduce((s, c) => s + c.hp, 0);
      setRun({ ...run, party: updatedParty, currentHp: totalHp });
      savePersistentPartyHp(updatedParty);

      toast({
        title: "Fighter healed! ",
        description: `Uncorked Health potion for ${target.name}! Restored +50 HP.`
      });
    } catch (e) {
      logger.error('Failed to consume health potion outside battle', e);
    }
  };

  const handlePitchTravelerTent = async () => {
    if (shelterTentsCount <= 0) {
      toast({ title: "No traveler tent", description: "You don't have a Traveler tent in your inventory.", variant: "destructive" });
      return;
    }
    if (!run || !run.party || run.party.length === 0) return;

    const allFull = run.party.every(c => c.hp >= c.maxHp);
    if (allFull) {
      toast({ title: "Squad already rested", description: "All fighters are already at full health!" });
      return;
    }

    try {
      await fetchWithAuth('/api/inventory', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: 'shelter-tent', quantity: 1 })
      });
      setShelterTentsCount(prev => Math.max(0, prev - 1));

      const updatedParty = run.party.map(c => {
        const healAmt = Math.max(25, Math.floor(c.maxHp * 0.5));
        return { ...c, hp: Math.min(c.maxHp, c.hp + healAmt) };
      });

      const totalHp = updatedParty.reduce((s, c) => s + c.hp, 0);
      setRun({ ...run, party: updatedParty, currentHp: totalHp });
      savePersistentPartyHp(updatedParty);

      toast({
        title: "Traveler tent pitched! ",
        description: "Your squad rested at the field shelter! All fighters recovered 50% HP."
      });
    } catch (e) {
      logger.error('Failed to pitch traveler tent', e);
    }
  };

  useEffect(() => {
    async function loadBuffs() {
      try {
        const token = await getToken();
        if (!token) return;

        // Fetch Quests
        const resQuests = await fetch('/api/quests', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (resQuests.ok) {
          const quests = await resQuests.json();
          // Filter today's completed quests (local calendar date)
          const today = getLocalDateKey();
          const todaysCompleted = quests.filter((q: any) =>
            q.completed && (!q.date || q.date.startsWith(today))
          );

          const buffs: Record<string, number> = {
            Fire: 0, Water: 0, Rock: 0, Grass: 0, Ice: 0
          };
          const catCounts: Record<string, number> = {
            might: 0, knowledge: 0, wellness: 0, honor: 0, vitality: 0, craft: 0, castle: 0
          };

          todaysCompleted.forEach((q: any) => {
            const el = getHabitElementMapping(q.category);
            buffs[el] = (buffs[el] || 0) + 1;
            const cat = String(q.category || '').toLowerCase();
            if (cat in catCounts) {
              catCounts[cat] = (catCounts[cat] || 0) + 1;
            }
          });
          setElementBuffs(buffs);
          setHabitCategoryCounts(catCounts);
        }

        // Fetch Kingdom Grid
        const resGrid = await fetch('/api/kingdom-grid', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (resGrid.ok) {
          const data = await resGrid.json();
          if (data.grid) {
            let atk = 0;
            let heal = 0;
            data.grid.forEach((tile: any) => {
              if (tile.item?.id === 'building-blacksmith') atk += 2;
              if (tile.item?.id === 'building-bakery') heal += 5;
            });
            setBuildingBuffs({ atkBuff: atk, healingBuff: heal });
          }
        }

        try {
          const { getUserPreference } = await import('@/lib/user-preferences-manager');
          const { getActiveGuardianPetId, getGuardianStrikerSpec } = await import('@/lib/dragon-hatchery');
          const guardianPref: any = await getUserPreference('habit_guardian_state');
          const selectedPetId = guardianPref?.selectedId || guardianPref?.companionId || getActiveGuardianPetId() || 'ember-drake';
          const spec = getGuardianStrikerSpec(selectedPetId);
          setActivePet({ id: spec.id, name: spec.name, emoji: '', skill: spec.skillSummary });
        } catch { }
      } catch (e) {
        logger.error('[Dungeon] Error loading buffs:', e);
      }
    }
    loadBuffs();
  }, [getToken]);

  // Load unlocked citizens and Mythic cards from store to build dungeon party draft pool
  useEffect(() => {
    try {
      const citizens = useCitizensStore.getState().citizens;
      if (citizens && citizens.length > 0) {
        const merged: CreatureDef[] = [];
        const base = CREATURE_IDS.map(id => CREATURE_DATA[id]).filter((c): c is CreatureDef => !!c);
        merged.push(...base);

        citizens.forEach(c => {
          const cType: CreatureType =
            c.type === 'fire' ? 'Fire' :
              c.type === 'water' ? 'Water' :
                c.type === 'nature' ? 'Grass' :
                  c.type === 'earth' ? 'Rock' :
                    c.type === 'ice' ? 'Ice' : 'Fire';

          const lvl = normalizeCreatureLevel(c.level || 1);
          const effStats = getCitizenEffectiveStats(c);

          const newItem: CreatureDef = {
            id: c.id,
            name: c.name,
            type: cType,
            level: lvl,
            stats: { atk: effStats.atk, def: effStats.def, spd: effStats.spd },
            description: c.isMythic ? `Rare Mythic ${c.loreTitle || 'champion'}.` : `${c.specialization || 'Citizen'} fighter.`,
            isMythic: c.isMythic,
            filename: c.filename,
          };
          if (c.cardId !== undefined) newItem.cardId = c.cardId;
          if (c.variantId !== undefined) newItem.variantId = c.variantId;

          merged.push(newItem);
        });

        const uniqueMap = new Map<string, CreatureDef>();
        merged.forEach(c => uniqueMap.set(c.id, c));
        setUnlockedCreatures(Array.from(uniqueMap.values()));
      }
    } catch (err) {
      logger.error('[Dungeon] Failed to merge citizens into draft pool:', err);
    }
  }, []);

  // Helper values for active fighter combat stats
  const selectedPartyMember = run?.party.find(c => c.id === selectedCreature?.id) || null;
  const activeFighterHp = selectedPartyMember?.hp ?? 0;
  const activeFighterMaxHp = selectedPartyMember?.maxHp ?? 100;

  // Auto-scroll log
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [battleLog]);

  // Load Run & Fix Legacy Data
  useEffect(() => {
    const saved = localStorage.getItem('dungeon_run');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.currentEncounter && parsed.currentEncounter.type === 'monster' && !parsed.currentEncounter.creatureId) {
          logger.warn('Fixing legacy dungeon run data...');
          parsed.currentEncounter.creatureId = '001';
          localStorage.setItem('dungeon_run', JSON.stringify(parsed));
        }

        // Draft new party if missing or too small
        if (!parsed.party || parsed.party.length < 6) {
          const all = CREATURE_IDS.map(id => CREATURE_DATA[id]).filter((c): c is CreatureDef => !!c);
          const pool = [...all];
          const party: CreatureDef[] = parsed.party && parsed.party.length > 0 ? [...parsed.party] : [];

          while (party.length < 6 && pool.length > 0) {
            const randomIndex = Math.floor(Math.random() * pool.length);
            const creature = pool[randomIndex];
            if (creature && !party.some(p => p.id === creature.id)) {
              party.push(creature);
            }
            pool.splice(randomIndex, 1);
          }
          if (party.length === 0) party.push(DEFAULT_CREATURE);
          parsed.party = party;
        }

        // Ensure all party members have health attributes
        parsed.party = parsed.party.map((c: any) => {
          const memberMaxHp = 50 + Math.floor((c.stats?.def || 10) * 2.5);
          return {
            ...c,
            hp: c.hp !== undefined ? c.hp : memberMaxHp,
            maxHp: c.maxHp !== undefined ? c.maxHp : memberMaxHp
          };
        });

        // Sync overall currentHp / maxHp metrics
        const totalHp = parsed.party.reduce((s: number, c: any) => s + c.hp, 0);
        const totalMaxHp = parsed.party.reduce((s: number, c: any) => s + c.maxHp, 0);
        parsed.currentHp = totalHp;
        parsed.maxHp = totalMaxHp;

        localStorage.setItem('dungeon_run', JSON.stringify(parsed));
        setRun(parsed);
      } catch (e) {
        logger.error("Failed to parse dungeon run", e);
        localStorage.removeItem('dungeon_run');
      }
    }
  }, []);

  useEffect(() => {
    if (run) {
      localStorage.setItem('dungeon_run', JSON.stringify(run));
    } else {
      localStorage.removeItem('dungeon_run');
    }
  }, [run]);

  // Load Daily Limit
  useEffect(() => {
    const today = getLocalDateKey();
    const storageKey = 'dungeon_daily_limit';
    const storage = localStorage.getItem(storageKey);
    let data = storage ? JSON.parse(storage) : { date: today, count: 0 };
    if (data.date !== today) {
      data = { date: today, count: 0 };
    }
    setDailyCount(data.count);
  }, [run]);

  // Fetch and restore active dungeon run from server
  useEffect(() => {
    async function restoreActiveRun() {
      try {
        const res = await fetchWithAuth('/api/dungeon');
        if (res.ok) {
          const json = await res.json();
          if (json?.activeRun && json.activeRun.status === 'in_progress') {
            const dbRun = json.activeRun;
            setRun({
              id: dbRun.id,
              currentRoom: dbRun.current_room,
              currentHp: dbRun.current_hp,
              maxHp: dbRun.max_hp,
              status: dbRun.status,
              currentEncounter: dbRun.current_encounter || generateEncounter(dbRun.current_room || 1),
              lootCollected: dbRun.loot_collected || [],
              maxRooms: dbRun.max_rooms || 5,
              party: dbRun.party || []
            });
            setBattleLog(prev => [...prev, `Restored active Dungeon Run from Cloud! Room ${dbRun.current_room}`]);
          }
        }
      } catch (err) {
        logger.error('[Dungeon] Failed to restore active run:', err);
      }
    }
    restoreActiveRun();
  }, []);

  // Reset phase when new monster appears
  useEffect(() => {
    if (run?.currentEncounter.type === 'monster') {
      if (battlePhase !== 'select' && battlePhase !== 'fight') {
        if (selectedCreature) {
          const active = run.party.find(c => c.id === selectedCreature.id);
          if (active && active.hp > 0) {
            setBattlePhase('fight');
            setMessage(`Encounter started! ${selectedCreature.name} is ready!`);
          } else {
            setSelectedCreature(null);
            setBattlePhase('select');
            setMessage('Your active fighter fainted! Deploy a healthy squad member!');
          }
        } else {
          setBattlePhase('select');
          setMessage('A wild creature appeared! Choose your fighter!');
        }

        if (battleLog.length > 0 && battlePhase === 'result') {
          setBattleLog([]);
        }
      }
    } else if (run?.currentEncounter.type === 'treasure') {
      setMessage('You found a treasure chest!');
    }
  }, [run?.currentRoom, run?.currentEncounter.type]);

  const startRun = () => {
    const today = getLocalDateKey();
    const storageKey = 'dungeon_daily_limit';
    const storage = localStorage.getItem(storageKey);
    let data = storage ? JSON.parse(storage) : { date: today, count: 0 };

    if (data.date !== today) {
      data = { date: today, count: 0 };
    }

    if (data.count >= 3) {
      setMessage('Daily limit reached (3/3)! The dungeon is closed until tomorrow.');
      return;
    }

    // Increment count
    data.count++;
    localStorage.setItem(storageKey, JSON.stringify(data));
    setDailyCount(data.count);
    setPetStrikerUsed(false);

    // Wire Wellness + Vitality habit HP bonus (up to +25% maxHp) + Castle Royal Decree of Valor
    const wellnessHabits = (habitCategoryCounts['wellness'] || 0) + (habitCategoryCounts['vitality'] || 0);
    const wellnessHpMult = 1 + Math.min(0.25, wellnessHabits * 0.05);
    const castleBuffs = getActiveCastleBuffs();

    // TACTICAL SQUAD: Use the player's chosen 3-being squad (falling back to 3 distinct elemental types)
    const chosenCreatures = selectedSquadIds
      .map((id) => unlockedCreatures.find((c) => c.id === id))
      .filter((c): c is CreatureDef => Boolean(c));
    const squadSource = chosenCreatures.length > 0
      ? chosenCreatures.slice(0, 3)
      : pickDefaultBalancedSquad(unlockedCreatures);

    const party: DungeonPartyMember[] = [];
    const savedHpMap = getPersistentPartyHp();

    for (const creature of squadSource) {
      const scaled = getScaledFighterStats(creature);
      const boostedMaxHp = Math.round(scaled.maxHp * wellnessHpMult);
      const persistentHp = typeof savedHpMap[creature.id] === 'number' ? (savedHpMap[creature.id] as number) : boostedMaxHp;
      party.push({
        ...creature,
        stats: {
          atk: Math.round(scaled.atk * castleBuffs.dungeonAtkMultiplier),
          def: Math.round(scaled.def * castleBuffs.dungeonDefMultiplier),
          spd: scaled.spd,
        },
        hp: Math.min(boostedMaxHp, Math.max(0, persistentHp)),
        maxHp: boostedMaxHp
      });
    }

    // Fallback
    if (party.length === 0) {
      const scaledFb = getScaledFighterStats(DEFAULT_CREATURE);
      const persistentHp = typeof savedHpMap[DEFAULT_CREATURE.id] === 'number' ? (savedHpMap[DEFAULT_CREATURE.id] as number) : scaledFb.maxHp;
      party.push({
        ...DEFAULT_CREATURE,
        stats: { atk: scaledFb.atk, def: scaledFb.def, spd: scaledFb.spd },
        hp: Math.min(scaledFb.maxHp, Math.max(0, persistentHp)),
        maxHp: scaledFb.maxHp
      });
    }

    // If all members are completely fainted, grant emergency 30% health revival
    const allFainted = party.every(p => p.hp <= 0);
    if (allFainted) {
      party.forEach(p => { p.hp = Math.max(15, Math.floor(p.maxHp * 0.3)); });
      savePersistentPartyHp(party);
    }

    const squadAvgLevel = Math.max(
      1,
      Math.round(party.reduce((sum, p) => sum + (p.level || 1), 0) / party.length)
    );
    const tier = getDungeonTier(selectedTierId);
    const isUnderdog = squadAvgLevel < tier.recommendedMinLevel;
    const rewardMultiplier = Number((tier.rewardMultiplier * (isUnderdog ? 1.35 : 1.0)).toFixed(2));
    const totalHp = party.reduce((s, c) => s + c.hp, 0);
    const totalMaxHp = party.reduce((s, c) => s + c.maxHp, 0);
    const firstEncounter = generateEncounter(1, squadAvgLevel, selectedTierId, forecast);
    const firstEnemyDef = CREATURE_DATA[firstEncounter.creatureId || '001'] || DEFAULT_CREATURE;
    const initialFloorRooms = generateDungeonFloor(1, 3);
    setInitialPotionsCount(healthPotionsCount);
    if (entranceTimerRef.current) clearTimeout(entranceTimerRef.current);
    setShowEntranceSplash(true);
    entranceTimerRef.current = setTimeout(() => {
      setShowEntranceSplash(false);
      entranceTimerRef.current = null;
    }, 3000);

    const newRun: DungeonRun = {
      currentRoom: 1,
      currentHp: totalHp,
      maxHp: totalMaxHp,
      status: 'in_progress',
      currentEncounter: firstEncounter,
      lootCollected: [],
      maxRooms: 12,
      party,
      tierId: selectedTierId,
      currentFloor: 1,
      totalFloors: 3,
      floorRooms: initialFloorRooms,
      floorRoomIndex: 0,
      squadAvgLevel,
      isUnderdog,
      rewardMultiplier,
      forecast,
    };

    setRun(newRun);
    setGameResult(null);
    const openingFighter =
      party.find((c) => c.hp > 0 && getMatchupMultiplier(c.type, firstEnemyDef.type) > 1) ||
      party.find((c) => c.hp > 0) ||
      party[0] ||
      null;
    setSelectedCreature(openingFighter);
    setBattlePhase(openingFighter ? 'fight' : 'select');
    setTurnNumber(1);
    setPlayerFortify(false);
    setTagInCooldown(0);
    setPhoenixRevivedIds([]);
    setMonsterStatus({ burnTurns: 0, sleepTurns: 0, confusionTurns: 0, soakTurns: 0, chillTurns: 0, leechTurns: 0, statusImmuneTurns: 0, bossShieldHits: 0, bossPhase2: false });
    setNextEnemyIntent(rollNextEnemyIntent(firstEncounter.difficulty || 1, firstEnemyDef.type, 1, false, false));
    setBattleLog([
      `Entered ${tier.name} (${rewardMultiplier}× rewards${isUnderdog ? ' · +35% Underdog bonus!' : ''})`,
      `Squad deployed: ${party.map(c => `${c.name} (Lv.${c.level || 1})`).join(', ')}`
    ]);

    // Persist new run to cloud DB
    fetchWithAuth('/api/dungeon', {
      method: 'POST',
      body: JSON.stringify({ action: 'start' })
    }).then(res => {
      if (res.ok) {
        res.json().then(data => {
          if (data?.id) {
            setRun(prev => prev ? { ...prev, id: data.id } : prev);
          }
        });
      }
    }).catch(err => logger.error('[Dungeon] Failed to persist new run:', err));
  };

  const selectFighter = (creature: DungeonPartyMember) => {
    if (creature.hp <= 0) {
      setMessage(`${creature.name} has fainted and cannot fight!`);
      return;
    }
    const isMidBattleSwap = Boolean(selectedCreature && selectedCreature.id !== creature.id && run?.currentEncounter.type === 'monster' && (run.currentEncounter.hp || 0) > 0);
    setSelectedCreature(creature);
    setBattlePhase('fight');

    if (run?.currentEncounter.creatureId) {
      const enemyDef = CREATURE_DATA[run.currentEncounter.creatureId];
      if (enemyDef) {
        const mult = getMatchupMultiplier(creature.type, enemyDef.type);
        const logs: string[] = [`Deployed ${creature.name} (${creature.type}) vs ${enemyDef.name} (${enemyDef.type})`];

        // Tag-In Swap Bonus: swapping into an elemental advantage deals an instant tactical opener strike (2-turn cooldown)
        if (isMidBattleSwap && mult > 1 && tagInCooldown === 0) {
          const passive = getCreaturePassive(creature);
          const ambushMult = passive.id === 'gale_ambush' ? 1.25 : 1.0;
          const tagDmg = Math.max(4, Math.round(creature.stats.atk * 0.65 * mult * ambushMult));
          const remainingEnemyHp = Math.max(1, (run.currentEncounter.hp || 1) - tagDmg);
          setRun((prev) => prev ? {
            ...prev,
            currentEncounter: { ...prev.currentEncounter, hp: remainingEnemyHp }
          } : prev);
          setTagInCooldown(2);
          logs.push(`TAG-IN STRIKE! ${creature.name} ambushed ${enemyDef.name} on entry for ${tagDmg} ${creature.type} damage!`);
        }

        setBattleLog(prev => [...prev, ...logs]);

        if (mult > 1) setMessage(`Advantage! ${creature.name}'s attacks are super effective! (x${mult})`);
        else if (mult < 1) setMessage(`Warning! ${creature.name} is weak vs ${enemyDef.type} (x${mult}). Consider swapping!`);
        else setMessage('Battle ready!');
      }
    }
  };

  const getElementalSpell = (type: CreatureType) => {
    const skill = getElementalSkill(type);
    return { name: skill.name, emoji: skill.emoji, desc: skill.shortDesc };
  };

  const fight = (actionType: 'strike' | 'elemental' | 'counter' | 'signature' | 'status' | 'potion' = 'strike') => {
    if (!run || run.currentEncounter.type !== 'monster' || !selectedCreature || isProcessing) return;

    if (actionType === 'potion') {
      if (healthPotionsCount <= 0) {
        toast({ title: "No health potions", description: "You don't have any health potions in your inventory.", variant: "destructive" });
        return;
      }
      try {
        fetchWithAuth('/api/inventory', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId: 'potion-health', quantity: 1 })
        });
        setHealthPotionsCount(prev => Math.max(0, prev - 1));
      } catch (e) {
        logger.error('Failed to consume health potion in combat', e);
      }
    }

    // Check skill cooldowns
    if (actionType === 'elemental' && cooldowns.burst > 0) {
      toast({ title: "⏳ Skill on cooldown", description: `Elemental burst requires ${cooldowns.burst} more turn(s).`, variant: "destructive" });
      return;
    }
    if (actionType === 'signature' && cooldowns.signature > 0) {
      toast({ title: "⏳ Skill on cooldown", description: `Signature move requires ${cooldowns.signature} more turn(s).`, variant: "destructive" });
      return;
    }
    if (actionType === 'counter' && cooldowns.guard > 0) {
      toast({ title: "⏳ Skill on cooldown", description: `Counter guard requires ${cooldowns.guard} more turn(s).`, variant: "destructive" });
      return;
    }
    if (actionType === 'status' && cooldowns.status > 0) {
      toast({ title: "⏳ Skill on cooldown", description: `Status skill requires ${cooldowns.status} more turn(s).`, variant: "destructive" });
      return;
    }

    setIsProcessing(true);

    // Update cooldowns state
    setCooldowns(prev => ({
      burst: actionType === 'elemental' ? 2 : Math.max(0, prev.burst - 1),
      signature: actionType === 'signature' ? 3 : Math.max(0, prev.signature - 1),
      guard: actionType === 'counter' ? 1 : Math.max(0, prev.guard - 1),
      status: actionType === 'status' ? 3 : Math.max(0, prev.status - 1),
    }));

    const enemyId = run.currentEncounter.creatureId || '001';
    const enemyDef = CREATURE_DATA[enemyId];

    if (!enemyDef) {
      setIsProcessing(false);
      return;
    }

    const activeFighter = run.party.find(c => c.id === selectedCreature.id);
    if (!activeFighter || activeFighter.hp <= 0) {
      setIsProcessing(false);
      return;
    }

    const logEntries: string[] = [];

    // 1. Calculate Base Stats and real habit multipliers
    const mightMultiplier = Math.min(0.25, ((habitCategoryCounts['might'] || 0) * 5) / 100);
    const honorMultiplier = Math.min(0.25, ((habitCategoryCounts['honor'] || 0) * 5) / 100);
    const knowledgeMultiplier = Math.min(0.25, ((habitCategoryCounts['knowledge'] || 0) * 5) / 100);

    const elementalHabitBuff = (elementBuffs[activeFighter.type] || 0) * 2;
    const buildingAtkBuff = buildingBuffs.atkBuff;
    const heroGear = getEquippedGearStats();
    let temperBonus: TemperCombatBonus = { atkPercent: 0, defPercent: 0, totalLevels: 0, highestSeal: null };
    try {
      const savedTemper = localStorage.getItem(TEMPER_BONUS_STORAGE_KEY);
      if (savedTemper) {
        const parsed = JSON.parse(savedTemper);
        if (parsed && typeof parsed.atkPercent === 'number') temperBonus = parsed;
      }
    } catch { }
    const heroAtkBuff = Math.round((heroGear?.atk || 0) * 0.25);
    const heroDefBuff = Math.round((heroGear?.def || 0) * 0.25);
    const heroSpdBuff = Math.round((heroGear?.spd || 0) * 0.25);
    const weaponArchetype = getWeaponArchetype(getHeroEquipment().weapon);

    const playerSpd = activeFighter.stats.spd + heroSpdBuff;
    const playerDef = Math.round((activeFighter.stats.def + heroDefBuff) * (1 + honorMultiplier + temperBonus.defPercent / 100));
    let playerAtk = Math.round((activeFighter.stats.atk + (Math.floor(Math.random() * 5)) + elementalHabitBuff + buildingAtkBuff + heroAtkBuff) * (1 + mightMultiplier + temperBonus.atkPercent / 100));

    // Scaled enemy stats based on selected Dungeon Tier + Room Depth + 25% soft squad band
    const activeTierId: DungeonTierId = run.tierId || selectedTierId;
    const squadAvgLv = run.squadAvgLevel || Math.max(1, Math.round(run.party.reduce((s, p) => s + (p.level || 1), 0) / Math.max(1, run.party.length)));
    const isBossRoom = run.currentRoom % 5 === 0 || Boolean(enemyDef.isMythic);
    const scaledEnemy = calculateScaledEnemyStats(enemyDef, activeTierId, run.currentRoom, squadAvgLv, isBossRoom);
    const enemySpd = scaledEnemy.spd;
    let enemyDefStat = weaponArchetype.id === 'heavy' ? Math.round(scaledEnemy.def * 0.5) : scaledEnemy.def;
    let enemyAtk = scaledEnemy.atk + Math.floor(Math.random() * 4);

    // Active Elemental Combo from the player's actual 3-being squad (REAL combat bonus!)
    const benchTypes = run.party.filter(c => c.id !== activeFighter.id && c.hp > 0).map(c => c.type);
    const activeCombo = getElementalComboBuff(activeFighter.type, benchTypes);
    const passive = getCreaturePassive(activeFighter);

    if (mightMultiplier > 0) logEntries.push(`Might habits empower your strikes! (+${Math.round(mightMultiplier * 100)}% ATK)`);
    if (honorMultiplier > 0) logEntries.push(`Honor habits harden your defenses! (+${Math.round(honorMultiplier * 100)}% DEF)`);
    if (elementalHabitBuff > 0) logEntries.push(`Daily habits empower ${activeFighter.name}! (+${elementalHabitBuff} ATK)`);
    if (buildingAtkBuff > 0) logEntries.push(`Blacksmith sharpens your attack! (+${buildingAtkBuff} ATK)`);
    if ((heroAtkBuff > 0 || heroDefBuff > 0) && battleLog.length === 0) {
      logEntries.push(`Sovereign Hero Vault empowers your squad! (+${heroAtkBuff} ATK, +${heroDefBuff} DEF, +${heroSpdBuff} SPD)`);
    }
    if (temperBonus.totalLevels > 0 && battleLog.length <= 2) {
      logEntries.push(`Blacksmith tempering${temperBonus.highestSeal ? ` (${temperBonus.highestSeal})` : ''} boosts your squad (+${temperBonus.atkPercent}% ATK, +${temperBonus.defPercent}% DEF).`);
    }
    if (isBossRoom && turnNumber === 1) {
      const NECRION_WHISPERS: Record<number, string> = {
        5: "A crumpled note from King Necrion's old ledger drifts past: 'Task 47: Polish every shield before dawn. No exceptions.'",
        10: "Scratched into the frost-covered pillar in Necrion's neat handwriting: 'Rest days are for people who don't want a tidy kingdom.'",
        15: "A damp page from Necrion's copper notebook floats by: 'Double all twenty daily habits by Tuesday. Surely nothing will go wrong.'",
        20: "A whispered echo of Necrion's old voice lingers in the vault: 'Why couldn't you finish all one hundred chores before noon?'",
      };
      const whisper = NECRION_WHISPERS[run.currentRoom] || NECRION_WHISPERS[5]!;
      logEntries.push(whisper);
    }

    // 2. Type Multipliers & Capped Crit / Dodge (tactics beat RNG)
    const playerTypeMult = getMatchupMultiplier(activeFighter.type, enemyDef.type);
    const enemyTypeMult = getMatchupMultiplier(enemyDef.type, activeFighter.type);

    let playerCritChance = Math.max(0.05, Math.min(0.35, 0.08 + (playerSpd - enemySpd) * 0.015));
    if (passive.id === 'frost_precision' && (monsterStatus.chillTurns || 0) > 0) {
      playerCritChance = Math.min(0.5, playerCritChance + 0.15);
    }
    let isPlayerCrit = false;
    let playerFinalDmg = 0;
    let healAmount = 0;
    const isPlayerDodge = Math.random() < Math.max(0, Math.min(0.20, (playerSpd - enemySpd) * 0.012));
    const isEnemyCrit = (monsterStatus.chillTurns || 0) > 0 ? false : Math.random() < (isBossRoom ? 0.12 : 0.08);
    let nextStatusState: MonsterStatusState = { ...monsterStatus };
    let nextPlayerFortify = playerFortify;

    // 3. Action Type Resolution
    if (actionType === 'potion') {
      healAmount = Math.max(50, Math.round(activeFighter.maxHp * 0.45));
      logEntries.push(`${activeFighter.name} drank a Health potion! Restored +${healAmount} HP!`);
    } else if (actionType === 'status') {
      const statusSpell = getStatusSpell(activeFighter.type);
      if (statusSpell.type === 'heal') {
        healAmount = Math.floor(activeFighter.maxHp * 0.35);
        logEntries.push(`${activeFighter.name} cast ${statusSpell.emoji} ${statusSpell.name}! Restored +${healAmount} HP!`);
      } else if (statusSpell.type === 'sleep') {
        if ((nextStatusState.statusImmuneTurns || 0) > 0) {
          logEntries.push(`${enemyDef.name} resisted ${statusSpell.name} (status immunity active)!`);
        } else {
          const hitChance = isBossRoom ? 0.45 : 0.75;
          if (Math.random() < hitChance) {
            const sleepTurns = isBossRoom ? 1 : (Math.floor(Math.random() * 2) + 1);
            nextStatusState = { ...nextStatusState, sleepTurns, statusImmuneTurns: sleepTurns + 2 };
            logEntries.push(`${activeFighter.name} cast ${statusSpell.emoji} ${statusSpell.name}! ${enemyDef.name} is incapacitated for ${sleepTurns} turn(s)!`);
          } else {
            logEntries.push(`${enemyDef.name} resisted ${statusSpell.name}!`);
          }
        }
      } else if (statusSpell.type === 'confusion') {
        const hitChance = isBossRoom ? 0.55 : 0.8;
        if (Math.random() < hitChance) {
          const confusionTurns = 2;
          nextStatusState = { ...nextStatusState, confusionTurns };
          logEntries.push(`${activeFighter.name} cast ${statusSpell.emoji} ${statusSpell.name}! ${enemyDef.name} is confused for ${confusionTurns} turns!`);
        } else {
          logEntries.push(`${enemyDef.name} shook off ${statusSpell.name}!`);
        }
      }
    } else if (actionType === 'signature') {
      const sigMove = getSignatureMoveForLevel(activeFighter.type, activeFighter.level || 1, activeFighter.name);
      playerCritChance = Math.min(0.55, playerCritChance + 0.25);
      isPlayerCrit = Math.random() < playerCritChance;
      enemyDefStat = Math.floor(enemyDefStat * 0.65);
      playerAtk = Math.floor(playerAtk * sigMove.multiplier);
      const critMult = isPlayerCrit ? 1.65 : 1.0;
      let rawSigDmg = Math.max(1, Math.floor((playerAtk * playerTypeMult * critMult) - (enemyDefStat * 0.35)));
      if (knowledgeMultiplier > 0) {
        rawSigDmg = Math.round(rawSigDmg * (1 + knowledgeMultiplier));
      }
      playerFinalDmg = rawSigDmg;
      nextStatusState = { ...nextStatusState, burnTurns: Math.max(nextStatusState.burnTurns, 2) };

      logEntries.push(`${activeFighter.name} unleashes ${sigMove.emoji} ${sigMove.name}! ${isPlayerCrit ? 'CRITICAL!' : ''}`);
      if (knowledgeMultiplier > 0) logEntries.push(`Knowledge habits amplify spell power! (+${Math.round(knowledgeMultiplier * 100)}% DMG)`);
      logEntries.push(`Dealt ${playerFinalDmg} ${activeFighter.type} signature damage to ${enemyDef.name}!`);
    } else if (actionType === 'elemental') {
      const skill = getElementalSkill(activeFighter.type);
      playerCritChance = Math.min(0.45, playerCritChance + 0.15);
      isPlayerCrit = Math.random() < playerCritChance;
      enemyDefStat = Math.floor(enemyDefStat * (1 - skill.defIgnore));
      playerAtk = Math.floor(playerAtk * skill.multiplier);
      const critMult = isPlayerCrit ? 1.5 : 1.0;
      let rawElemDmg = Math.max(1, Math.floor((playerAtk * playerTypeMult * critMult) - (enemyDefStat * 0.4)));
      if (knowledgeMultiplier > 0) {
        rawElemDmg = Math.round(rawElemDmg * (1 + knowledgeMultiplier));
      }
      playerFinalDmg = rawElemDmg;

      logEntries.push(`${activeFighter.name} casts ${skill.emoji} ${skill.name}! ${isPlayerCrit ? 'CRITICAL!' : ''}`);
      if (skill.effect === 'burn') {
        nextStatusState = { ...nextStatusState, burnTurns: 2 };
        logEntries.push(`Applied Burn (2 turns) to ${enemyDef.name}!`);
      } else if (skill.effect === 'soak') {
        nextStatusState = { ...nextStatusState, soakTurns: 2 };
        healAmount += Math.max(5, Math.round(activeFighter.maxHp * 0.10));
        logEntries.push(`Soaked ${enemyDef.name} (-25% ATK for 2 turns) and restored +${healAmount} HP!`);
      } else if (skill.effect === 'chill') {
        nextStatusState = { ...nextStatusState, chillTurns: 2 };
        logEntries.push(`Chilled ${enemyDef.name} (-25% heavy damage & 0% enemy crit for 2 turns)!`);
      } else if (skill.effect === 'fortify') {
        nextPlayerFortify = true;
        logEntries.push(`Earth Bastion raised! Next incoming hit reduced by 30%.`);
      } else if (skill.effect === 'leech') {
        nextStatusState = { ...nextStatusState, leechTurns: 2 };
        const drained = Math.max(4, Math.round(playerFinalDmg * 0.25));
        healAmount += drained;
        logEntries.push(`Briar Leech drained +${drained} HP and applied Thorns!`);
      }
      if (passive.id === 'abyssal_pressure') {
        const tidalHeal = Math.max(3, Math.round(activeFighter.maxHp * 0.06));
        healAmount += tidalHeal;
        logEntries.push(`Passive (${passive.name}): +${tidalHeal} HP.`);
      }
    } else if (actionType === 'counter') {
      logEntries.push(`${activeFighter.name} raises Counter Guard!`);
      playerFinalDmg = Math.max(1, Math.floor((playerAtk * 0.75 * playerTypeMult) - (enemyDefStat * 0.4)));
      logEntries.push(`Dealt ${playerFinalDmg} guarding strike damage while preparing to riposte.`);
    } else {
      isPlayerCrit = Math.random() < playerCritChance;
      const critMult = isPlayerCrit ? 1.45 : 1.0;
      playerFinalDmg = Math.max(1, Math.floor((playerAtk * playerTypeMult * critMult) - (enemyDefStat * 0.4)));
      if (isPlayerCrit) logEntries.push(`Critical strike! ${activeFighter.name} hits ${enemyDef.name} for ${playerFinalDmg} damage!`);
      else logEntries.push(`${activeFighter.name} strikes ${enemyDef.name} for ${playerFinalDmg} damage.`);
    }

    // Apply Passive: Scorch Fury (+20% vs burning enemy)
    if (playerFinalDmg > 0 && passive.id === 'wildfire_fang' && nextStatusState.burnTurns > 0) {
      const bonus = Math.max(2, Math.round(playerFinalDmg * 0.2));
      playerFinalDmg += bonus;
      logEntries.push(`Passive (${passive.name}): +${bonus} bonus damage vs burning foe!`);
    }

    // Apply REAL Elemental Combo Bonus from Squad
    if (playerFinalDmg > 0 && activeCombo) {
      const comboBonus = Math.max(2, Math.round(playerFinalDmg * activeCombo.bonusDmg));
      playerFinalDmg += comboBonus;
      if (activeCombo.name.includes('Overgrowth')) {
        healAmount += 5;
      }
      logEntries.push(`${activeCombo.name}: +${comboBonus} combo damage!`);
    }

    // Weapon archetype signature (quiet, unmistakable combat feel)
    if (playerFinalDmg > 0 && actionType !== 'potion' && actionType !== 'status') {
      if (weaponArchetype.id === 'bow' && turnNumber === 1) {
        const volley = Math.max(2, Math.round(playerFinalDmg * 0.25));
        playerFinalDmg += volley;
        logEntries.push(`First volley: ${enemyDef.name} caught off guard.`);
      } else if (weaponArchetype.id === 'heavy') {
        logEntries.push(`Guard crack: heavy blow cuts past armor.`);
      } else if (weaponArchetype.id === 'blade' && Math.random() < 0.16) {
        const extra = Math.max(2, Math.round(playerFinalDmg * 0.35));
        playerFinalDmg += extra;
        logEntries.push(`Double cut: a swift second slash lands.`);
      } else if (weaponArchetype.id === 'blunt' && (nextStatusState.statusImmuneTurns || 0) <= 0 && !isBossRoom && Math.random() < 0.18) {
        nextStatusState = { ...nextStatusState, sleepTurns: Math.max(nextStatusState.sleepTurns || 0, 1) };
        logEntries.push(`Staggered: ${enemyDef.name} reels for a moment.`);
      }
    }

    // Boss Stance tactical multiplier
    if (isBossRoom && playerFinalDmg > 0 && actionType !== 'potion' && actionType !== 'status') {
      const stance = getBossStance(turnNumber);
      if (stance.id === 'guarded') {
        if (actionType === 'elemental' || actionType === 'signature') {
          const bonus = Math.max(3, Math.round(playerFinalDmg * 0.35));
          playerFinalDmg += bonus;
          logEntries.push(`Stance counter! Elemental power pierced Guarded stance (+${bonus} DMG).`);
        } else if (actionType === 'strike') {
          playerFinalDmg = Math.max(1, Math.round(playerFinalDmg * 0.75));
          logEntries.push(`Guarded stance blunted the physical strike (-25% DMG).`);
        }
      } else if (stance.id === 'channeling' && (actionType === 'strike' || actionType === 'signature')) {
        const bonus = Math.max(3, Math.round(playerFinalDmg * 0.3));
        playerFinalDmg += bonus;
        logEntries.push(`Interrupted Channeling stance for +${bonus} stagger DMG!`);
      } else if (stance.id === 'enraged' && actionType === 'counter') {
        const bonus = Math.max(4, Math.round(playerFinalDmg * 0.6));
        playerFinalDmg += bonus;
        logEntries.push(`Riposte! Counter Guard turned Enraged stance back for +${bonus} DMG!`);
      }
    }

    // Boss Phase 2 Shield absorption / break mechanic
    if (playerFinalDmg > 0 && (nextStatusState.bossShieldHits || 0) > 0) {
      const breaksInstantly = playerTypeMult > 1 || actionType === 'elemental' || actionType === 'signature';
      if (breaksInstantly) {
        nextStatusState = { ...nextStatusState, bossShieldHits: 0 };
        logEntries.push(`SHIELD SHATTERED! Super-effective / elemental power broke ${enemyDef.name}'s barrier!`);
      } else {
        playerFinalDmg = Math.max(1, Math.round(playerFinalDmg * 0.5));
        const left = Math.max(0, (nextStatusState.bossShieldHits || 1) - 1);
        nextStatusState = { ...nextStatusState, bossShieldHits: left };
        logEntries.push(`Boss shield halved damage (${left} hit left — use an Elemental or 2× move to shatter!).`);
      }
    }

    // 4. Burn & Leech DoT Resolution
    let dotDmg = 0;
    if (nextStatusState.burnTurns > 0) {
      const burnDmg = Math.max(2, Math.floor((run.currentEncounter.maxHp || 50) * 0.08));
      dotDmg += burnDmg;
      logEntries.push(`${enemyDef.name} takes ${burnDmg} Burn damage!`);
      nextStatusState = { ...nextStatusState, burnTurns: Math.max(0, nextStatusState.burnTurns - 1) };
    }
    if ((nextStatusState.leechTurns || 0) > 0) {
      const leechDmg = Math.max(2, Math.floor((run.currentEncounter.maxHp || 50) * 0.06));
      dotDmg += leechDmg;
      healAmount += leechDmg;
      logEntries.push(`Briar Leech drains ${leechDmg} HP from ${enemyDef.name}!`);
      nextStatusState = { ...nextStatusState, leechTurns: Math.max(0, (nextStatusState.leechTurns || 1) - 1) };
    }

    const newMonsterHp = Math.max(0, (run.currentEncounter.hp || 0) - playerFinalDmg - dotDmg);

    // Boss Phase 2 Trigger at <= 50% HP
    if (isBossRoom && !nextStatusState.bossPhase2 && newMonsterHp > 0 && newMonsterHp <= (run.currentEncounter.maxHp || 100) * 0.5) {
      nextStatusState = {
        ...nextStatusState,
        bossPhase2: true,
        bossShieldHits: 2,
        sleepTurns: 0,
        confusionTurns: 0,
      };
      logEntries.push(`PHASE 2 ENRAGE! ${enemyDef.name} shrugs off crowd control and raises a 2-hit Boss Shield!`);
    }

    setMonsterStatus(nextStatusState);
    setPlayerFortify(nextPlayerFortify);
    setTagInCooldown((prev) => Math.max(0, prev - 1));

    // Apply immediate healing to player fighter if potion / status skill was used
    const partyWithPlayerHeal = run.party.map(c => {
      if (c.id === selectedCreature.id && healAmount > 0) {
        return { ...c, hp: Math.min(c.maxHp, c.hp + healAmount) };
      }
      return c;
    });

    // 1. Immediately land player strike: update logs and lower enemy HP
    // The CSS transition-[width] duration-700 smoothly drains the enemy HP bar!
    setBattleLog(prev => [...prev, ...logEntries]);
    setRun(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        party: partyWithPlayerHeal,
        currentEncounter: {
          ...prev.currentEncounter,
          hp: newMonsterHp
        }
      };
    });

    // BRANCH A: Enemy Defeated
    if (newMonsterHp <= 0) {
      // Allow 750ms for the health bar to visibly drain all the way to 0 before shatter & victory
      setTimeout(() => {
        setIsEnemyFainting(true);
        setMonsterStatus({ burnTurns: 0, sleepTurns: 0, confusionTurns: 0 });

        const victoryLogs: string[] = [`${enemyDef.name} fainted! Victory!`];

        // Record bounty kill
        const completedBounty = recordBountyKill(enemyDef.type);
        setBountyProgress(loadBountyProgress());
        if (completedBounty) {
          victoryLogs.push(`Daily bounty complete! Vanquished 2 ${completedBounty.targetType} monsters! Claim your reward in the Bounty drawer!`);
          toast({
            title: "Daily bounty completed",
            description: `Vanquished required ${completedBounty.targetType} monsters! Claim +${completedBounty.rewardGems} gems and +${completedBounty.rewardGold} gold!`,
          });
        }

        const loot = generateLoot(run.currentRoom);
        let newLoot = loot ? [...run.lootCollected, loot] : run.lootCollected;
        if (loot) victoryLogs.push(`Loot found: ${loot.name}`);

        // BOSS DUAL DROPS: Tiered Kingdom Blueprints AND Apotheca Potion Brewing Reagents on Boss Floors (every 5 rooms)
        if (run.currentRoom % 5 === 0) {
          const floorTier = Math.floor(run.currentRoom / 5);

          const TIER_DROPS: Record<number, {
            blueprint: { name: string; img: string; desc: string; tileId: string };
            reagent: { name: string; id: string; emoji: string; image: string; desc: string; qty: number };
          }> = {
            1: {
              blueprint: { name: 'Blueprint: Serene Lake', img: '/images/kingdom-tiles/SereneLake.webp', desc: 'Unlocks serene water canal tiles for your realm sandbox (+10 DEF).', tileId: 'serene_lake' },
              reagent: { name: 'Deeproot moss', id: 'material-deeproot', emoji: '🌿', image: '/images/items/materials/material-deeproot.webp', desc: 'Botanical moss for Apotheca vitality brewing.', qty: 2 }
            },
            2: {
              blueprint: { name: 'Blueprint: Waterway Canal', img: '/images/kingdom-tiles/WaterwayCanal.webp', desc: 'Unlocks capital water trade canals (+30% Tax Gold).', tileId: 'waterway_canal' },
              reagent: { name: 'Astral shard', id: 'material-astral-shard', emoji: '🌌', image: '/images/items/materials/material-crystal.webp', desc: 'Starlight crystal for Apotheca EXP elixirs.', qty: 2 }
            },
            3: {
              blueprint: { name: 'Blueprint: Crystal Cascades', img: '/images/kingdom-tiles/CrystalCavern.webp', desc: 'Unlocks glowing crystal waterfall tiles (+20 ATK, +20 DEF).', tileId: 'crystal_cascades' },
              reagent: { name: 'Abyssal pearl', id: 'material-abyssal-pearl', emoji: '🦪', image: '/images/items/materials/material-abyssal-pearl.webp', desc: 'Deep sea pearl for Apotheca fortune draughts.', qty: 2 }
            },
            4: {
              blueprint: { name: 'Blueprint: Astral Citadel', img: '/images/kingdom-tiles/AstralCitadelMonument.webp', desc: 'Unlocks celestial star tower sanctuary (+35 ATK, +35 DEF).', tileId: 'astral_citadel' },
              reagent: { name: 'Dragon scale', id: 'material-dragon-scale', emoji: '🐉', image: '/images/items/materials/material-dragon-scale.webp', desc: 'Wyrm scale for Apotheca dragon vigor brews.', qty: 2 }
            }
          };

          const tierData = TIER_DROPS[floorTier] || TIER_DROPS[4]!;
          const bp = tierData.blueprint;
          const reagent = tierData.reagent;

          let isFirstClear = false;
          let clearedBossFloors: number[] = [];
          try {
            clearedBossFloors = JSON.parse(localStorage.getItem('thrivehaven_cleared_boss_floors') || '[]');
            if (!clearedBossFloors.includes(run.currentRoom)) {
              isFirstClear = true;
              clearedBossFloors.push(run.currentRoom);
              localStorage.setItem('thrivehaven_cleared_boss_floors', JSON.stringify(clearedBossFloors));
            }
          } catch { }

          const rollBlueprint = isFirstClear || Math.random() < 0.25;
          let isDuplicate = false;
          let blueprintDrop: any = null;

          if (rollBlueprint) {
            try {
              const unlockedBps = JSON.parse(localStorage.getItem('thrivehaven_unlocked_blueprints') || '[]');
              if (unlockedBps.includes(bp.name) || unlockedBps.includes(bp.tileId)) {
                isDuplicate = true;
              } else {
                unlockedBps.push(bp.name);
                unlockedBps.push(bp.tileId);
                localStorage.setItem('thrivehaven_unlocked_blueprints', JSON.stringify(unlockedBps));
              }
            } catch { }

            blueprintDrop = isDuplicate ? {
              type: 'gold',
              name: "Royal Architect's Bounty (+250 Gold)",
              amount: 250,
              starRating: 3
            } : {
              type: 'item',
              name: bp.name,
              itemId: bp.tileId,
              itemStats: { def: 15, atk: 15 },
              starRating: 4
            };
          } else {
            blueprintDrop = {
              type: 'gold',
              name: "Keep Conqueror's Cache (+150 Gold)",
              amount: 150,
              starRating: 2
            };
          }

          const reagentDrop = {
            type: 'item',
            name: `${reagent.name} (x${reagent.qty})`,
            itemId: reagent.id,
            quantity: reagent.qty,
            itemStats: {},
            starRating: 3
          };

          newLoot = [...newLoot, blueprintDrop, reagentDrop];

          if (typeof window !== 'undefined') {
            import('@/lib/inventory-manager').then(({ addToInventory }) => {
              if (userId) {
                addToInventory(userId, {
                  id: reagent.id,
                  name: reagent.name,
                  type: 'material',
                  category: 'material',
                  quantity: reagent.qty,
                  emoji: reagent.emoji,
                  image: `/images/items/materials/${reagent.id}.webp`,
                  description: reagent.desc
                } as any).catch(() => { });
              }
            }).catch(() => { });
          }

          // Roll 0.5% chance for a globally serialized #1–10 Royal Mint ultra-rare relic on Floor 10+ bosses
          if (run.currentRoom >= 10) {
            fetchWithAuth('/api/economy/royal-mint', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'roll_boss_drop', floor: run.currentRoom }),
            })
              .then((res) => (res.ok ? res.json() : null))
              .then((raw) => {
                if (!raw) return;
                const mintRes = unwrapApiResponse<any>(raw);
                if (mintRes?.dropped && mintRes?.relic) {
                  toast({
                    title: `Royal Mint drop! #${mintRes.serialNumber}/${mintRes.maxEdition}`,
                    description: `You claimed ${mintRes.relic.name} (#${mintRes.serialNumber} of ${mintRes.maxEdition} in the world)!`,
                  });
                }
              })
              .catch(() => { });
          }

          setBossDualDrop({
            blueprint: rollBlueprint ? bp : null,
            isDuplicate,
            isFirstClear,
            bountyAmount: rollBlueprint ? (isDuplicate ? 250 : undefined) : 150,
            reagent
          });

          const dropText = isFirstClear
            ? `FIRST CLEAR DUAL DROPS: ${bp.name} AND ${reagent.name} (x${reagent.qty})!`
            : isDuplicate
              ? `BOSS REPEAT CLEAR: Royal Architect's Bounty (+250g) AND ${reagent.name} (x${reagent.qty})!`
              : rollBlueprint
                ? `BOSS DUAL DROPS: ${bp.name} AND ${reagent.name} (x${reagent.qty})!`
                : `BOSS CLEAR: Keep Conqueror's Cache (+150g) AND ${reagent.name} (x${reagent.qty})!`;

          victoryLogs.push(dropText);

          toast({
            title: isFirstClear ? "First clear: Boss keep conquered!" : "Boss keep cleared!",
            description: isFirstClear
              ? `Unlocked ${bp.name} & harvested ${reagent.name} (x${reagent.qty}) for the Grand Apotheca!`
              : `Defeated room ${run.currentRoom} boss! Harvested ${reagent.name} (x${reagent.qty}) & bonus gold!`,
          });
        }

        setBattleLog(prev => [...prev, ...victoryLogs]);

        setTimeout(() => {
          setIsEnemyFainting(false);
          setIsProcessing(false);

          const totalTeamHp = partyWithPlayerHeal.reduce((sum, member) => sum + member.hp, 0);
          advanceFloorRoom(run, partyWithPlayerHeal, newLoot, false);
        }, 850);
      }, 750);
      return;
    }

    // BRANCH B: Enemy Survived -> Enemy Retaliates using the EXACT telegraphed intent
    setTimeout(() => {
      const enemyLogs: string[] = [];
      let enemyFinalDmg = 0;
      let reflectedEnemyDmg = 0; // REAL damage applied to enemy HP (Riposte + Confusion + Thorns)
      const currentIntent = nextEnemyIntent || rollNextEnemyIntent(scaledEnemy.effectiveLevel, enemyDef.type, turnNumber, isBossRoom, Boolean(nextStatusState.bossPhase2), activeFighter.type);
      const updatedEnemyStatus: MonsterStatusState = { ...nextStatusState };

      if (updatedEnemyStatus.sleepTurns > 0) {
        enemyLogs.push(`${enemyDef.name} is incapacitated and skips its turn!`);
        updatedEnemyStatus.sleepTurns = Math.max(0, updatedEnemyStatus.sleepTurns - 1);
      } else if (updatedEnemyStatus.confusionTurns > 0 && Math.random() < 0.5) {
        const selfHitDmg = Math.max(2, Math.floor(enemyAtk * 0.8));
        reflectedEnemyDmg += selfHitDmg;
        enemyLogs.push(`${enemyDef.name} is confused and hits itself for ${selfHitDmg} damage!`);
        updatedEnemyStatus.confusionTurns = Math.max(0, updatedEnemyStatus.confusionTurns - 1);
      } else if (isPlayerDodge) {
        enemyLogs.push(`${activeFighter.name} dodged ${enemyDef.name}'s ${currentIntent.moveName}!`);
      } else {
        let intentMult = currentIntent.multiplier;
        if ((updatedEnemyStatus.soakTurns || 0) > 0) {
          intentMult *= 0.75; // Water Soak reduces enemy ATK by 25%
        }
        if ((updatedEnemyStatus.chillTurns || 0) > 0 && currentIntent.isHeavyWarning) {
          intentMult *= 0.75; // Ice Chill weakens heavy telegraphs by 25%
        }
        const enemyCritMult = isEnemyCrit ? 1.45 : 1.0;
        let rawEnemyDmg = Math.max(2, Math.floor((enemyAtk * intentMult * enemyTypeMult * enemyCritMult) - (playerDef * 0.35)));

        // Passive: Stone Bulwark (-25% damage from heavy telegraphs)
        if (passive.id === 'stone_bulwark' && currentIntent.isHeavyWarning) {
          rawEnemyDmg = Math.max(1, Math.round(rawEnemyDmg * 0.75));
          enemyLogs.push(`Passive (${passive.name}) softened heavy blow by 25%!`);
        }

        // Rock Fortify shield (-30% next hit)
        if (nextPlayerFortify) {
          rawEnemyDmg = Math.max(1, Math.round(rawEnemyDmg * 0.7));
          setPlayerFortify(false);
          enemyLogs.push(`Earth Bastion barrier absorbed 30% damage!`);
        }

        if (actionType === 'counter') {
          enemyFinalDmg = Math.max(1, Math.floor(rawEnemyDmg * 0.35));
          const rockRiposteBoost = activeFighter.type === 'Rock' ? 1.4 : 1.0;
          const riposteDmg = Math.max(3, Math.floor((enemyAtk * 0.9 + activeFighter.stats.def * 0.4) * rockRiposteBoost));
          reflectedEnemyDmg += riposteDmg;
          enemyLogs.push(`Counter Guard absorbed 65% of ${currentIntent.moveName}! Took only ${enemyFinalDmg} dmg.`);
          enemyLogs.push(`RIPOSTE COUNTER! ${activeFighter.name} struck ${enemyDef.name} back for ${riposteDmg} real damage!`);
        } else {
          enemyFinalDmg = rawEnemyDmg;
          if (isEnemyCrit) enemyLogs.push(`${enemyDef.name} landed a critical ${currentIntent.moveName} for ${enemyFinalDmg}!`);
          else enemyLogs.push(`${enemyDef.name} used ${currentIntent.moveName} for ${enemyFinalDmg} damage.`);
        }

        // Grass Thorns / Grove Vitality passive reflection
        if (enemyFinalDmg > 0 && (passive.id === 'grove_vitality' || (updatedEnemyStatus.leechTurns || 0) > 0)) {
          const thornsDmg = Math.max(2, Math.round(enemyFinalDmg * 0.18));
          reflectedEnemyDmg += thornsDmg;
          enemyLogs.push(`Thorns reflected ${thornsDmg} damage back to ${enemyDef.name}!`);
        }
      }

      // Tick down debuff durations
      if ((updatedEnemyStatus.soakTurns || 0) > 0) updatedEnemyStatus.soakTurns = Math.max(0, (updatedEnemyStatus.soakTurns || 1) - 1);
      if ((updatedEnemyStatus.chillTurns || 0) > 0) updatedEnemyStatus.chillTurns = Math.max(0, (updatedEnemyStatus.chillTurns || 1) - 1);
      if ((updatedEnemyStatus.statusImmuneTurns || 0) > 0) updatedEnemyStatus.statusImmuneTurns = Math.max(0, (updatedEnemyStatus.statusImmuneTurns || 1) - 1);
      setMonsterStatus(updatedEnemyStatus);

      // Roll the NEXT synchronized enemy intent for the upcoming turn
      const nextTurnNum = turnNumber + 1;
      setTurnNumber(nextTurnNum);
      setNextEnemyIntent(rollNextEnemyIntent(scaledEnemy.effectiveLevel, enemyDef.type, nextTurnNum, isBossRoom, Boolean(updatedEnemyStatus.bossPhase2), activeFighter.type));

      const monsterHpAfterReflect = Math.max(0, newMonsterHp - reflectedEnemyDmg);

      // Apply enemy retaliation damage to active fighter in party (with Phoenix Rebirth passive!)
      let phoenixTriggered = false;
      const updatedParty = partyWithPlayerHeal.map(c => {
        if (c.id === selectedCreature.id) {
          let remainingHp = c.hp;
          if (!isPlayerDodge && enemyFinalDmg > 0) {
            remainingHp = Math.max(0, remainingHp - enemyFinalDmg);
          }
          if (remainingHp <= 0 && passive.id === 'phoenix_rebirth' && !phoenixRevivedIds.includes(c.id)) {
            remainingHp = Math.max(10, Math.round(c.maxHp * 0.30));
            phoenixTriggered = true;
          }
          if (remainingHp > 0 && buildingBuffs.healingBuff > 0) {
            remainingHp = Math.min(c.maxHp, remainingHp + buildingBuffs.healingBuff);
          }
          return { ...c, hp: remainingHp };
        }
        return c;
      });

      if (phoenixTriggered) {
        setPhoenixRevivedIds(prev => [...prev, selectedCreature.id]);
        enemyLogs.push(`ASHEN REBIRTH! ${selectedCreature.name} rose from the flames with 30% HP!`);
      }

      savePersistentPartyHp(updatedParty);

      const activeFighterAfterDamage = updatedParty.find(c => c.id === selectedCreature.id)!;
      const isFighterFainted = activeFighterAfterDamage.hp <= 0;

      if (!isFighterFainted && buildingBuffs.healingBuff > 0) {
        enemyLogs.push(`Bakery heals ${selectedCreature.name} for ${buildingBuffs.healingBuff} HP!`);
      }

      const totalTeamHpAfterDamage = updatedParty.reduce((sum, member) => sum + member.hp, 0);
      const isTeamDefeated = totalTeamHpAfterDamage <= 0;

      // Update BOTH fighter HP and reflected enemy HP (Riposte/Confusion/Thorns)!
      setBattleLog(prev => [...prev, ...enemyLogs]);
      setRun(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          party: updatedParty,
          currentHp: totalTeamHpAfterDamage,
          currentEncounter: {
            ...prev.currentEncounter,
            hp: monsterHpAfterReflect,
          }
        };
      });

      // If Riposte/Confusion/Thorns finished off the enemy, award full room loot & bounties!
      if (monsterHpAfterReflect <= 0) {
        setTimeout(() => {
          setIsEnemyFainting(true);
          setTimeout(() => {
            setIsEnemyFainting(false);
            setIsProcessing(false);
            const squadAvgLv = Math.max(1, Math.round(updatedParty.reduce((s, m) => s + (m.level || 1), 0) / Math.max(1, updatedParty.length)));
            const dropped = generateLoot(run.currentRoom, squadAvgLv);
            const scaledGold = Math.round((30 + run.currentRoom * 15) * (run.rewardMultiplier || 1));
            const roomLoot: Loot = dropped || { type: 'gold', amount: scaledGold, name: 'Gold Coins' };
            const updatedLoot = [...run.lootCollected, roomLoot];
            if (run.currentEncounter.creatureId) {
              const defeatedDef = CREATURE_DATA[run.currentEncounter.creatureId];
              if (defeatedDef) {
                recordBountyKill(defeatedDef.type);
              }
            }
            advanceFloorRoom(run, updatedParty, updatedLoot, false);
          }, 800);
        }, 700);
        return;
      }

      if (isTeamDefeated) {
        setTimeout(() => {
          setIsPlayerFainting(true);
          setTimeout(() => {
            setIsPlayerFainting(false);
            setIsProcessing(false);
            setBattleLog(prev => [...prev, "Hailey glides in and covers the team in a protective frost: 'Squad down! Retreating to the safety camp.'"]);
            completeRun({
              ...run,
              party: updatedParty,
              currentHp: 0,
              status: 'defeated'
            });
          }, 800);
        }, 750);
      } else if (isFighterFainted) {
        setTimeout(() => {
          setIsPlayerFainting(true);
          setTimeout(() => {
            setIsPlayerFainting(false);
            setIsProcessing(false);
            const nextLiving = updatedParty.find(c => c.hp > 0) || null;
            setBattleLog(prev => [...prev, `${selectedCreature.name} fainted!${nextLiving ? ` ${nextLiving.name} stepped forward.` : ''}`]);
            setSelectedCreature(nextLiving);
            setBattlePhase(nextLiving ? 'fight' : 'select');
            setMessage(nextLiving ? `${selectedCreature.name} fainted! ${nextLiving.name} took the front line.` : `${selectedCreature.name} fainted!`);
          }, 800);
        }, 750);
      } else {
        setTimeout(() => {
          setIsProcessing(false);
        }, 700);
      }
    }, 650);
  };

  const advanceFloorRoom = (
    sourceRun: DungeonRun,
    updatedParty: DungeonPartyMember[],
    updatedLoot: Loot[],
    forceDescend: boolean = false
  ) => {
    const totalTeamHp = updatedParty.reduce((sum, m) => sum + m.hp, 0);
    const totalFloors = sourceRun.totalFloors || 3;
    const currentFloor = sourceRun.currentFloor || 1;
    const floorRooms = sourceRun.floorRooms && sourceRun.floorRooms.length > 0
      ? sourceRun.floorRooms.map((r) => ({ ...r }))
      : generateDungeonFloor(currentFloor, totalFloors);
    const curIdx = typeof sourceRun.floorRoomIndex === 'number' ? sourceRun.floorRoomIndex : 0;

    if (floorRooms[curIdx]) {
      floorRooms[curIdx]!.cleared = true;
      floorRooms[curIdx]!.revealed = true;
    }

    const clearedKind = floorRooms[curIdx]?.kind;
    const squadAvgLv = sourceRun.squadAvgLevel || Math.max(1, Math.round(updatedParty.reduce((s, p) => s + (p.level || 1), 0) / Math.max(1, updatedParty.length)));
    const activeTierId = sourceRun.tierId || selectedTierId;

    // Boss defeated -> finish run!
    if (clearedKind === 'boss') {
      completeRun({
        ...sourceRun,
        party: updatedParty,
        currentHp: totalTeamHp,
        lootCollected: updatedLoot,
        floorRooms,
        status: 'completed',
      });
      return;
    }

    // Descend spiral stairs to next floor
    if (forceDescend || clearedKind === 'stairs' || curIdx + 1 >= floorRooms.length) {
      const nextFloor = currentFloor + 1;
      if (nextFloor > totalFloors) {
        completeRun({
          ...sourceRun,
          party: updatedParty,
          currentHp: totalTeamHp,
          lootCollected: updatedLoot,
          status: 'completed',
        });
        return;
      }
      const nextFloorRooms = generateDungeonFloor(nextFloor, totalFloors);
      const encLevel = Math.min(4, nextFloor + 1);
      const nextEncounter = generateEncounter(encLevel, squadAvgLv, activeTierId, sourceRun.forecast || forecast);
      const nextEnemyDef = CREATURE_DATA[nextEncounter.creatureId || '001'] || DEFAULT_CREATURE;
      setTurnNumber(1);
      setPlayerFortify(false);
      setMonsterStatus({ burnTurns: 0, sleepTurns: 0, confusionTurns: 0, soakTurns: 0, chillTurns: 0, leechTurns: 0, statusImmuneTurns: 0, bossShieldHits: 0, bossPhase2: false });
      setNextEnemyIntent(rollNextEnemyIntent(nextEncounter.difficulty || 1, nextEnemyDef.type, 1, false, false, selectedCreature?.type));
      const nextMult = Number(((sourceRun.rewardMultiplier || 1) + 0.25).toFixed(2));
      setRun({
        ...sourceRun,
        party: updatedParty,
        currentHp: totalTeamHp,
        currentRoom: sourceRun.currentRoom + 1,
        lootCollected: updatedLoot,
        rewardMultiplier: nextMult,
        currentFloor: nextFloor,
        totalFloors,
        floorRooms: nextFloorRooms,
        floorRoomIndex: 0,
        currentEncounter: nextEncounter,
      });
      setBattleLog((prev) => [...prev, `Pushed deeper to Floor ${nextFloor}! Loot multiplier is now ${nextMult.toFixed(2)}x.`]);
      setMessage(`Floor ${nextFloor} (${nextMult.toFixed(2)}x loot): ${nextEnemyDef.name} guards the entrance chamber!`);
      return;
    }

    // Move to next room on the same floor
    const nextIdx = curIdx + 1;
    const nextRoom = floorRooms[nextIdx]!;
    nextRoom.revealed = true;

    if (nextRoom.kind === 'monster' || nextRoom.kind === 'bonus_monster' || nextRoom.kind === 'boss') {
      const isBoss = nextRoom.kind === 'boss';
      const encLevel = isBoss ? 5 : Math.min(4, currentFloor + (nextRoom.kind === 'bonus_monster' ? 1 : 0));
      const nextEncounter = generateEncounter(encLevel, squadAvgLv, activeTierId, sourceRun.forecast || forecast);
      const nextEnemyDef = CREATURE_DATA[nextEncounter.creatureId || '001'] || DEFAULT_CREATURE;
      setTurnNumber(1);
      setPlayerFortify(false);
      setMonsterStatus({ burnTurns: 0, sleepTurns: 0, confusionTurns: 0, soakTurns: 0, chillTurns: 0, leechTurns: 0, statusImmuneTurns: 0, bossShieldHits: 0, bossPhase2: false });
      setNextEnemyIntent(rollNextEnemyIntent(nextEncounter.difficulty || 1, nextEnemyDef.type, 1, isBoss || Boolean(nextEnemyDef.isMythic), false, selectedCreature?.type));
      setRun({
        ...sourceRun,
        party: updatedParty,
        currentHp: totalTeamHp,
        currentRoom: isBoss ? 5 : sourceRun.currentRoom + 1,
        lootCollected: updatedLoot,
        floorRooms,
        floorRoomIndex: nextIdx,
        currentEncounter: nextEncounter,
      });
      setBattleLog((prev) => [
        ...prev,
        isBoss
          ? `Entered the Keep Boss Sanctum: ${nextEnemyDef.name} emerges!`
          : nextRoom.kind === 'bonus_monster'
            ? `Ambush! A bonus ${nextEnemyDef.name} leaps from the shadows!`
            : `Entered chamber ${nextIdx + 1}: ${nextEnemyDef.name} blocks the path!`,
      ]);
      setMessage(isBoss ? `Floor ${currentFloor} Boss: ${nextEnemyDef.name}!` : `Chamber ${nextIdx + 1}: ${nextEnemyDef.name}!`);
      return;
    }

    // Non-combat room event (trap, fountain, chest, empty, stairs)
    setRun({
      ...sourceRun,
      party: updatedParty,
      currentHp: totalTeamHp,
      currentRoom: sourceRun.currentRoom + 1,
      lootCollected: updatedLoot,
      floorRooms,
      floorRoomIndex: nextIdx,
      currentEncounter: { type: 'room_event' },
    });
    setMessage(DUNGEON_ROOM_META[nextRoom.kind].subtitle);
  };

  const handleExtractRun = () => {
    if (!run) return;
    const totalTeamHp = run.party.reduce((sum, m) => sum + m.hp, 0);
    setBattleLog((prev) => [...prev, 'Extracted safely to camp with all collected spoils!']);
    completeRun({
      ...run,
      currentHp: totalTeamHp,
      status: 'completed',
    });
  };

  const handleResolveDungeonRoom = (res: RoomResolutionResult) => {
    if (!run) return;
    let updatedParty = run.party.map((m) => ({ ...m }));
    const updatedLoot = [...run.lootCollected];

    if (res.goldDelta && res.goldDelta > 0) {
      gainGold(res.goldDelta, 'dungeon-room-event', { silent: true });
      updatedLoot.push({ type: 'gold', amount: res.goldDelta, name: 'Gold Coins' });
    }
    if (res.xpDelta && res.xpDelta > 0) {
      addToCharacterStat('experience', res.xpDelta, 'dungeon-room-event');
    }
    if (res.healPercent && res.healPercent > 0) {
      updatedParty = updatedParty.map((m) => {
        if (m.hp <= 0) {
          return { ...m, hp: Math.max(1, Math.round(m.maxHp * 0.25)) };
        }
        return { ...m, hp: Math.min(m.maxHp, m.hp + Math.round(m.maxHp * (res.healPercent! / 100))) };
      });
      savePersistentPartyHp(updatedParty);
    }
    if (res.damagePercent && res.damagePercent > 0) {
      const targetIdx = Math.max(0, updatedParty.findIndex((m) => m.id === selectedCreature?.id && m.hp > 0));
      const fallbackIdx = targetIdx >= 0 ? targetIdx : updatedParty.findIndex((m) => m.hp > 0);
      if (fallbackIdx >= 0 && updatedParty[fallbackIdx]) {
        const m = updatedParty[fallbackIdx]!;
        const dmg = Math.max(1, Math.round(m.maxHp * (res.damagePercent / 100)));
        updatedParty[fallbackIdx] = { ...m, hp: Math.max(1, m.hp - dmg) };
        savePersistentPartyHp(updatedParty);
      }
    }

    const totalTeamHp = updatedParty.reduce((sum, m) => sum + m.hp, 0);
    setRun((prev) =>
      prev
        ? {
          ...prev,
          party: updatedParty,
          currentHp: totalTeamHp,
          lootCollected: updatedLoot,
        }
        : prev
    );
    setBattleLog((prev) => [...prev, `${res.outcomeTitle}: ${res.outcomeText}`]);
  };

  const openTreasure = () => {
    if (!run || run.currentEncounter.type !== 'treasure') return;

    const loot = run.currentEncounter.loot || [];
    const newLoot = [...run.lootCollected, ...loot];

    const itemNames = loot.map(l => l.name).join(', ');
    setMessage(`You found: ${itemNames || 'Nothing'}`);

    if (run.currentRoom >= run.maxRooms) {
      completeRun({ ...run, lootCollected: newLoot, status: 'completed' });
    } else {
      setTimeout(() => {
        setRun({
          ...run,
          currentRoom: run.currentRoom + 1,
          lootCollected: newLoot,
          currentEncounter: generateEncounter(run.currentRoom + 1)
        });
      }, 1500);
    }
  };

  const flee = () => {
    if (!run) return;
    // Fleeing is a safe retreat that does NOT consume a daily attempt!
    const today = getLocalDateKey();
    const storageKey = 'dungeon_daily_limit';
    const storage = localStorage.getItem(storageKey);
    if (storage) {
      const data = JSON.parse(storage);
      if (data.date === today && data.count > 0) {
        data.count--;
        localStorage.setItem(storageKey, JSON.stringify(data));
        setDailyCount(data.count);
      }
    }
    notificationService.addNotification(
      "Safe Retreat!",
      "You safely fled the dungeon. Your daily entry attempt was not consumed!",
      "monster",
      "medium"
    );
    setRun(null);
    setGameResult(null);
  };

  const completeRun = async (finalRun: DungeonRun) => {
    setIsProcessing(true);
    if (finalRun.status === 'completed' && finalRun.rewardMultiplier && finalRun.rewardMultiplier > 1) {
      const bonusGold = Math.round(60 * (finalRun.rewardMultiplier - 1));
      if (bonusGold > 0) {
        gainGold(bonusGold, 'dungeon-tier-bonus');
      }
      if (userId) {
        const increaseAffection = useCitizensStore.getState().increaseAffection;
        finalRun.party.forEach((member) => {
          increaseAffection(userId, member.id, finalRun.isUnderdog ? 12 : 8);
        });
      }
    }

    try {
      const response = await fetch('/api/dungeon-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ loot: finalRun.lootCollected, status: finalRun.status })
      });

      if (!response.ok) throw new Error('Failed to save rewards');
      const data = await response.json();

      notificationService.addNotification(
        finalRun.status === 'completed' ? "Dungeon Completed! " : "Dungeon Run Ended ",
        finalRun.status === 'completed'
          ? `You successfully cleared the dungeon and earned ${data.rewards?.gold || 0} gold and ${data.rewards?.xp || 0} XP!`
          : `Your run ended in defeat, but you recovered ${data.rewards?.gold || 0} gold and ${data.rewards?.xp || 0} XP.`,
        "monster",
        "high",
        {
          label: "Play Again",
          href: "/dungeon"
        }
      );

      if (data.discoveredRecipe) {
        notificationService.addNotification(
          "Recipe Discovered!",
          `You discovered the formula for the ${data.discoveredRecipe.emoji} ${data.discoveredRecipe.name}! It is now available in your Alchemist Cauldron.`,
          "monster",
          "high"
        );
      }

      if (finalRun.status === 'completed') {
        if (data.rewards) {
          setBossDualDrop(prev => prev ? ({
            ...prev,
            goldEarned: data.rewards?.gold || prev.goldEarned,
            xpEarned: data.rewards?.xp || prev.xpEarned,
          }) : null);
        }
        setGameResult(null);
      } else {
        setGameResult({
          success: false,
          loot: finalRun.lootCollected
        });
        setRun(null);
      }
    } catch (error) {
      logger.error("Dungeon completion error:", error);
      if (finalRun.status === 'defeated') {
        setGameResult({
          success: false,
          loot: finalRun.lootCollected
        });
        setRun(null);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Pre-calculate values
  const totalTeamHp = run ? run.party.reduce((sum, member) => sum + member.hp, 0) : 0;
  const totalTeamMaxHp = run ? run.party.reduce((sum, member) => sum + member.maxHp, 0) : 0;

  const renderBossDualDropModal = () => (
    <Dialog open={!!bossDualDrop} onOpenChange={() => { setBossDualDrop(null); setRun(null); }}>
      {bossDualDrop && (
        <DialogContent className="max-w-lg bg-zinc-950 border-2 border-amber-500/50 text-white rounded-2xl p-6 shadow-2xl font-serif max-h-[88dvh] overflow-y-auto custom-scrollbar">
          <DialogHeader className="text-center items-center pb-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.35)] mb-2">
              <Trophy className="w-6 h-6 text-amber-300" />
            </div>
            <DialogTitle className="font-serif text-2xl text-amber-300">
              {bossDualDrop.isFirstClear ? "First clear: Boss conquered!" : "Boss keep cleared!"}
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-300 font-sans">
              {bossDualDrop.isFirstClear
                ? "Guaranteed first-clear rewards harvested from the keep vault!"
                : "Dual treasures & crafting materials harvested from the keep vault."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 my-4">
            {/* Left Drop: Blueprint or Converted Bounty */}
            <div className="rounded-xl border border-amber-500/40 bg-zinc-900/90 p-4 flex flex-col items-center text-center space-y-2.5">
              <div className="w-12 h-12 rounded-xl bg-amber-950/60 border border-amber-500/50 flex items-center justify-center shadow-inner">
                {bossDualDrop.isDuplicate ? (
                  <Crown className="w-6 h-6 text-amber-300" />
                ) : bossDualDrop.blueprint ? (
                  <ScrollText className="w-6 h-6 text-amber-300" />
                ) : (
                  <Coins className="w-6 h-6 text-amber-300" />
                )}
              </div>
              <div>
                <Badge variant="outline" className={`text-[9px] font-mono font-bold mb-1.5 ${bossDualDrop.isDuplicate ? 'border-yellow-500 text-yellow-300' : (bossDualDrop.blueprint ? 'border-amber-400 text-amber-300' : 'border-zinc-500 text-zinc-300')
                  }`}>
                  {bossDualDrop.isDuplicate ? 'Duplicate converted' : (bossDualDrop.blueprint ? 'Blueprint' : 'Victory cache')}
                </Badge>
                <h4 className="text-xs font-bold text-zinc-100 font-serif">
                  {bossDualDrop.isDuplicate
                    ? "Architect's bounty"
                    : (bossDualDrop.blueprint ? bossDualDrop.blueprint.name : "Conqueror's cache")}
                </h4>
                <p className="text-[10px] text-zinc-400 font-sans mt-1.5 leading-snug">
                  {bossDualDrop.isDuplicate
                    ? `+${bossDualDrop.bountyAmount || 250} Gold converted from duplicate blueprint.`
                    : (bossDualDrop.blueprint ? bossDualDrop.blueprint.desc : `+${bossDualDrop.bountyAmount || 150} Gold repeat victory cache.`)}
                </p>
              </div>
            </div>

            {/* Right Drop: Apotheca Reagent */}
            <div className="rounded-xl border border-cyan-500/40 bg-zinc-900/90 p-4 flex flex-col items-center text-center space-y-2.5">
              <div className="w-12 h-12 rounded-xl bg-cyan-950/60 border border-cyan-500/50 flex items-center justify-center p-1.5 shadow-inner">
                {bossDualDrop.reagent.image ? (
                  <Image src={bossDualDrop.reagent.image} alt={bossDualDrop.reagent.name} width={36} height={36} className="w-9 h-9 object-contain" />
                ) : (
                  <span className="text-2xl">{bossDualDrop.reagent.emoji || ''}</span>
                )}
              </div>
              <div>
                <Badge variant="outline" className="text-[9px] font-mono font-bold mb-1.5 border-cyan-400 text-cyan-300">
                  Reagent (x{bossDualDrop.reagent.qty})
                </Badge>
                <h4 className="text-xs font-bold text-zinc-100 font-serif">
                  {bossDualDrop.reagent.name}
                </h4>
                <p className="text-[10px] text-zinc-400 font-sans mt-1.5 leading-snug">
                  {bossDualDrop.reagent.desc || 'Rare alchemical essence for Grand Apotheca potion brewing.'}
                </p>
              </div>
            </div>
          </div>

          {/* Rewards Summary */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-zinc-900/90 border border-amber-500/30 p-2.5 rounded-xl text-center">
              <span className="text-[10px] text-zinc-400 block font-mono">Gold gained</span>
              <span className="text-sm font-serif font-bold text-amber-400 inline-flex items-center justify-center gap-1">
                +{bossDualDrop.goldEarned || (bossDualDrop.bountyAmount ? bossDualDrop.bountyAmount : 150)}
                <Coins className="w-3.5 h-3.5 text-amber-300" />
              </span>
            </div>
            <div className="bg-zinc-900/90 border border-blue-500/30 p-2.5 rounded-xl text-center">
              <span className="text-[10px] text-zinc-400 block font-mono">XP earned</span>
              <span className="text-sm font-serif font-bold text-blue-400 inline-flex items-center justify-center gap-1">
                +{bossDualDrop.xpEarned || 80}
                <Star className="w-3.5 h-3.5 text-blue-300" />
              </span>
            </div>
          </div>

          <Button
            onClick={() => {
              setBossDualDrop(null);
              setRun(null);
            }}
            className="w-full btn-primary-cta py-3 text-xs rounded-xl shadow-lg"
          >
            Claim victory & continue           </Button>
        </DialogContent>
      )}
    </Dialog>
  );

  // 1. DEFEAT RESULT SCREEN (Victory is handled directly by the Keep Victory & Boss Rewards Showcase modal)
  if (gameResult && !gameResult.success) {
    return (
      <div className="min-h-dvh p-4 sm:p-8 flex items-center justify-center bg-gradient-to-br from-red-950 via-red-900 to-black text-white animate-in fade-in duration-500 overflow-y-auto pb-safe pt-safe">
        <div className="max-w-xl w-full text-center space-y-4 sm:space-y-6 my-auto">
          <div className="space-y-2">
            <div className="text-5xl sm:text-7xl mb-2">
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]">
              Defeated
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 font-medium">
              Turtlo tucks you behind his heavy shell: &apos;Rest now, hero. Build your strength with today&apos;s habits and try again.&apos;
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button onClick={() => router.push('/kingdom')} size="lg" className="w-full sm:flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold min-h-[44px]">
              Return to kingdom
            </Button>
            <Button onClick={startRun} size="lg" className="w-full sm:flex-1 bg-red-600 hover:bg-red-500 text-white font-bold min-h-[44px]">
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 2. START SCREEN
  if (!run) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-[#0b0d10] to-black p-4 sm:p-6 lg:p-8 text-white font-sans">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-300 tracking-tight">
              Dungeon
            </h1>
            <PageGuide {...getPageGuideProps('dungeon')} />
          </div>

          {/* Interactive 16:9 Dungeon Keep Antechamber Scene */}
          <DungeonInteractiveScene
            entriesRemaining={Math.max(0, 3 - dailyCount)}
            onBack={() => router.push('/kingdom')}
            onSelectAction={(action) => {
              if (action === 'squad') {
                router.push('/kingdom?tab=barracks');
              } else if (action === 'depths') {
                document.getElementById('dungeon-deploy-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              } else if (action === 'bounties') {
                document.getElementById('dungeon-bounties-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }}
          />

          {/* ROW 1: Habit Combat Multipliers (7 cols) + Expedition Command & Deploy (5 cols) */}
          <div id="dungeon-deploy-panel" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

            {/* Card 1: Habit Combat Multipliers */}
            <div className="lg:col-span-7 surface-card rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h2 className="text-sm sm:text-base font-serif font-bold text-white">Habit combat bonuses</h2>
                  <span className="text-xs font-mono text-amber-300 bg-amber-950/50 border border-amber-500/30 px-2 py-0.5 rounded-md">
                    Today&apos;s buffs
                  </span>
                </div>

                {/* 4 Multiplier stat cards in a clean 2x2 grid */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="bg-zinc-950/90 p-4 rounded-xl border border-red-500/30 text-center space-y-1.5 hover:border-red-500/50 transition-colors shadow-sm">
                    <div className="text-sm font-serif font-semibold text-zinc-100">Might</div>
                    <div className="font-mono text-sm font-bold text-red-400">
                      +{Math.min(25, (habitCategoryCounts['might'] || 0) * 5)}% ATK
                    </div>
                    <span className="text-xs text-zinc-500 font-mono block">
                      {habitCategoryCounts['might'] || 0} completed today
                    </span>
                  </div>
                  <div className="bg-zinc-950/90 p-4 rounded-xl border border-blue-500/30 text-center space-y-1.5 hover:border-blue-500/50 transition-colors shadow-sm">
                    <div className="text-sm font-serif font-semibold text-zinc-100">Knowledge</div>
                    <div className="font-mono text-sm font-bold text-blue-400">
                      +{Math.min(25, (habitCategoryCounts['knowledge'] || 0) * 5)}% spell
                    </div>
                    <span className="text-xs text-zinc-500 font-mono block">
                      {habitCategoryCounts['knowledge'] || 0} completed today
                    </span>
                  </div>
                  <div className="bg-zinc-950/90 p-4 rounded-xl border border-emerald-500/30 text-center space-y-1.5 hover:border-emerald-500/50 transition-colors shadow-sm">
                    <div className="text-sm font-serif font-semibold text-zinc-100">Wellness</div>
                    <div className="font-mono text-sm font-bold text-emerald-400">
                      +{Math.min(25, ((habitCategoryCounts['wellness'] || 0) + (habitCategoryCounts['vitality'] || 0)) * 5)}% HP
                    </div>
                    <span className="text-xs text-zinc-500 font-mono block">
                      {((habitCategoryCounts['wellness'] || 0) + (habitCategoryCounts['vitality'] || 0))} completed today
                    </span>
                  </div>
                  <div className="bg-zinc-950/90 p-4 rounded-xl border border-yellow-500/30 text-center space-y-1.5 hover:border-yellow-500/50 transition-colors shadow-sm">
                    <div className="text-sm font-serif font-semibold text-zinc-100">Honor</div>
                    <div className="font-mono text-sm font-bold text-amber-300">
                      +{Math.min(25, (habitCategoryCounts['honor'] || 0) * 5)}% DEF
                    </div>
                    <span className="text-xs text-zinc-500 font-mono block">
                      {habitCategoryCounts['honor'] || 0} completed today
                    </span>
                  </div>
                </div>
              </div>

              {/* Elemental Resonance status bar */}
              <div className="bg-zinc-950/90 border border-white/5 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-zinc-300 font-medium">
                  <span className="text-amber-400">Elemental resonance:</span>
                  {Object.entries(elementBuffs).filter(([, count]) => count > 0).length > 0 ? (
                    <span className="text-emerald-400 font-mono font-bold">
                      {Object.entries(elementBuffs)
                        .filter(([, count]) => count > 0)
                        .map(([el, count]) => `${getTypeEmoji(el as any)} +${count * 2} ATK`)
                        .join(' · ')}
                    </span>
                  ) : (
                    <span className="text-zinc-500 italic">Complete today&apos;s quests to unlock extra ATK</span>
                  )}
                </div>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => router.push('/quests')}
                  className="text-amber-400 hover:text-amber-300 text-xs p-0 h-auto font-medium"
                >
                  View quests &rarr;
                </Button>
              </div>
            </div>

            {/* Card 2: Expedition Command & Entry (Primary Focal Card) */}
            <div className="lg:col-span-5 bg-gradient-to-b from-zinc-900/95 via-zinc-900 to-zinc-950 border-2 border-amber-500/50 rounded-2xl p-5 sm:p-6 shadow-[0_0_35px_rgba(245,158,11,0.15)] flex flex-col space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-3 relative z-10">
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg"></span>
                    <h2 className="text-sm sm:text-base font-serif font-bold text-amber-300">Expedition command</h2>
                  </div>
                  <Badge variant="outline" className={`text-xs font-mono font-bold px-2 py-0.5 ${dailyCount >= 3 ? 'border-red-500/40 text-red-400 bg-red-950/40' : 'border-emerald-500/40 text-emerald-400 bg-emerald-950/40'}`}>
                    {dailyCount >= 3 ? 'Daily limit reached' : 'Ready to deploy'}
                  </Badge>
                </div>

                <div className="bg-zinc-950/90 rounded-xl p-4 border border-amber-500/20 space-y-2 shadow-inner">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Daily attempts remaining</span>
                    <span className="font-mono text-zinc-200">{Math.max(0, 3 - dailyCount)} of 3</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black tracking-tight">
                    <span className={dailyCount >= 3 ? 'text-red-400' : 'text-emerald-400'}>
                      {Math.max(0, 3 - dailyCount)} / 3
                    </span>
                    <span className="text-xs font-normal text-zinc-400 ml-2 font-sans">entries left</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 pt-1 border-t border-white/5 flex items-center justify-between">
                    <span>Draft squad roster:</span>
                    <span className="font-mono font-semibold text-amber-300">{unlockedCreatures.length} heroes ready</span>
                  </div>
                </div>

                {/* Compact Guardian Pet Companion Strip (replaces separate half-page pet explainer card) */}
                <div className="bg-zinc-950/80 rounded-xl p-3 border border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-10 h-10 rounded-xl bg-amber-950/40 border border-amber-500/35 flex items-center justify-center shrink-0 overflow-hidden p-1">
                      <Image
                        src={PET_IMAGE_MAP[activePet.id] || '/images/creatures/EmberDrake.webp'}
                        alt={activePet.name}
                        width={36}
                        height={36}
                        className="w-full h-full object-contain"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-serif font-bold text-stone-100 truncate">
                        {activePet.name}
                      </div>
                      <div className="text-[11px] font-mono text-amber-300/90 truncate">
                        {activePet.skill}
                      </div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => router.push('/character?tab=pets')}
                    className="h-8 px-2.5 text-xs rounded-lg shrink-0"
                  >
                    Pets
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-auto space-y-2.5 pt-2 relative z-10">
                <Button
                  type="button"
                  variant={dailyCount >= 3 ? "secondary" : "default"}
                  onClick={startRun}
                  disabled={dailyCount >= 3}
                  size="lg"
                  className="w-full h-12 rounded-xl"
                >
                  {dailyCount >= 3 ? 'Daily entries exhausted' : 'Enter dungeon'}
                </Button>

                {dailyCount >= 3 && (
                  <Button
                    type="button"
                    variant="default"
                    onClick={async () => {
                      const stats = getCharacterStats();
                      if ((stats.focus_points || 0) < 5) {
                        toast({
                          title: "Insufficient focus points",
                          description: "You need 5 focus points. Complete daily habits to earn more.",
                          variant: "destructive"
                        });
                        return;
                      }

                      await addToCharacterStat('focus_points', -5, 'buy-extra-dungeon-run');
                      const today = getLocalDateKey();
                      const newCount = Math.max(0, dailyCount - 1);
                      setDailyCount(newCount);
                      localStorage.setItem('dungeon_daily_limit', JSON.stringify({ date: today, count: newCount }));
                      localStorage.setItem(`dungeon_daily_runs_${today}`, String(newCount));

                      toast({
                        title: "Extra attempt unlocked",
                        description: "Spent 5 focus points. You gained +1 dungeon entry today."
                      });
                    }}
                    size="lg"
                    className="w-full h-11 rounded-xl"
                  >
                    Add run (5 focus)
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* ROW 1.5: Dungeon Depth Tier, Floor Forecast & 3-Being Tactical Squad Picker */}
          <DungeonSquadPlanner
            unlockedCreatures={unlockedCreatures}
            selectedSquadIds={selectedSquadIds}
            onToggleCreature={handleToggleSquadCreature}
            selectedTierId={selectedTierId}
            onSelectTier={setSelectedTierId}
            forecast={forecast}
            getCreatureImage={getCreatureImage}
          />

          {/* ROW 2: Active Daily Bounties (Full width, clean & compact) */}
          <div className="bg-[#0e1217]/85 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h2 className="text-sm sm:text-base font-serif font-bold text-white">Active daily bounties</h2>
                <Badge variant="outline" className="text-[10px] font-mono border-purple-500/40 text-purple-300 bg-purple-950/40">
                  {bountyProgress.filter(b => !b.claimed).length} active
                </Badge>
              </div>
              <p className="text-xs text-zinc-400">
                Defeating dungeon monsters aligned with daily bounties awards bonus gems and gold.
              </p>

              <div className="flex flex-col gap-3 pt-1">
                {bountyProgress.map(bounty => {
                  const isReady = bounty.currentKills >= bounty.requiredKills && !bounty.claimed;
                  return (
                    <div key={bounty.bountyId} className="bg-zinc-950/90 p-3.5 rounded-xl border border-purple-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:border-purple-500/40 transition-colors shadow-sm">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-amber-300">{bounty.targetType} hunt</span>
                          <span className="text-[10px] bg-purple-950 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30 font-mono shrink-0">
                            {getTypeEmoji(bounty.targetType)} {bounty.targetType}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${bounty.claimed
                            ? 'bg-zinc-800 text-zinc-400'
                            : isReady
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40 animate-pulse'
                              : 'bg-purple-950/80 text-purple-300'
                            }`}>
                            {bounty.claimed ? 'Claimed ' : `${bounty.currentKills}/${bounty.requiredKills} kills`}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                          Defeat {bounty.requiredKills} {bounty.targetType} element monsters in the dungeon keep.
                        </p>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 font-mono text-xs shrink-0 pt-1.5 sm:pt-0 border-t sm:border-t-0 border-white/5">
                        <div className="flex items-center gap-2">
                          <span className="text-purple-300 font-bold">+{bounty.rewardGems} gems</span>
                          <span className="text-amber-400 font-bold">+{bounty.rewardGold} gold</span>
                        </div>
                        {isReady && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleClaimBounty(bounty.bountyId)}
                            className="h-8 px-3 rounded-lg"
                          >
                            Claim reward
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {renderBossDualDropModal()}
        </div>
      </div>
    );
  }

  // 3. MAIN GAME SCREEN
  const enemyId = run.currentEncounter.creatureId || '001';
  const enemyDef = CREATURE_DATA[enemyId];
  const enemyLevel = Math.min(100, Math.max(1, run.currentRoom * 2));

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-[#0b0d10] to-black p-4 sm:p-6 lg:p-8 text-white font-sans">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* TOP HEADER: Clean Expedition Bar & Collapsible Bounty Drawer */}
        <div className="bg-gradient-to-r from-amber-950/40 via-zinc-950/90 to-amber-950/40 border border-amber-500/20 p-3 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-xl"></span>
            <div>
              <h2 className="font-serif font-bold text-amber-300 text-sm flex items-center gap-2">
                Dungeon keep expedition — room {run.currentRoom} of {run.maxRooms}
                <CollectibleRune
                  id="eihwaz_dungeon"
                  runeId="eihwaz"
                  symbol="ᛇ"
                  name="Eihwaz"
                  meaning="Endurance, resilience, and inner protection"
                />
              </h2>
              <p className="text-[11px] text-zinc-400">
                Expeditions yield raw ores & crystals. Habit buffs: {' '}
                <span className="font-bold text-emerald-400">
                  {Object.entries(elementBuffs).filter(([, count]) => count > 0).map(([el, count]) => `${getTypeEmoji(el as any)} +${count * 2} ATK`).join(' ') || '0 completed today'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowBounties(!showBounties)}
              className="text-xs font-bold border-purple-500/40 text-purple-300 bg-purple-950/30 hover:bg-purple-900/50 h-8 rounded-xl"
            >
              Daily bounties ({bountyProgress.filter(b => !b.claimed).length} active) {showBounties ? '▲' : '▼'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/kingdom')}
              className="text-xs text-zinc-400 hover:text-white h-8"
            >
              &larr; Kingdom
            </Button>
          </div>
        </div>

        {/* Collapsible Bounty Drawer */}
        {showBounties && (
          <div className="bg-gradient-to-r from-purple-950/60 via-zinc-950 to-purple-950/60 border border-purple-500/30 p-4 rounded-2xl shadow-xl space-y-3 animate-in slide-in-from-top-3 duration-300">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-serif font-bold text-purple-300 tracking-wider">Active daily bounties</h3>
              <span className="text-[10px] text-zinc-400">Vanquish monsters for bonus gems & gold</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {bountyProgress.map(bounty => {
                const isReady = bounty.currentKills >= bounty.requiredKills && !bounty.claimed;
                return (
                  <div key={bounty.bountyId} className="bg-zinc-950/90 p-3 rounded-xl border border-purple-900/40 flex flex-col justify-between text-xs space-y-2">
                    <div>
                      <div className="flex items-center justify-between font-bold text-amber-300">
                        <span>{bounty.targetType} hunt</span>
                        <span className="text-[10px] bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/30 font-mono">
                          {getTypeEmoji(bounty.targetType)} {bounty.targetType}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                        Defeat {bounty.requiredKills} {bounty.targetType} monsters in the dungeon keep.
                      </p>
                      <div className="mt-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${bounty.claimed
                          ? 'bg-zinc-800 text-zinc-400'
                          : isReady
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40 animate-pulse'
                            : 'bg-purple-950/80 text-purple-300'
                          }`}>
                          {bounty.claimed ? 'Claimed ' : `${bounty.currentKills}/${bounty.requiredKills} kills`}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-white/5 font-mono text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="text-purple-300 font-bold">+{bounty.rewardGems}</span>
                        <span className="text-amber-400 font-bold">+{bounty.rewardGold}</span>
                      </div>
                      {isReady && (
                        <Button
                          size="sm"
                          onClick={() => handleClaimBounty(bounty.bountyId)}
                          className="h-6 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded shadow-sm"
                        >
                          Claim
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3-Second Clickable Dungeon Entrance Splash */}
        {showEntranceSplash ? (
          <button
            type="button"
            onClick={() => {
              if (entranceTimerRef.current) {
                clearTimeout(entranceTimerRef.current);
                entranceTimerRef.current = null;
              }
              setShowEntranceSplash(false);
            }}
            className="group relative w-full aspect-[16/9] rounded-2xl overflow-hidden border-2 border-amber-500/45 shadow-2xl cursor-pointer text-left block focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <Image
              src="/images/dungeon/room-entrance.webp"
              alt="Dungeon entrance"
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/35 to-zinc-950/20" />
            <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div className="space-y-1">
                <span className="text-xs font-mono text-amber-300 tracking-wide">
                  Descending into Floor 1
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-100 drop-shadow">
                  {getDungeonFloorLore(1).name}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300">
                  {getDungeonFloorLore(1).subtitle}
                </p>
              </div>
              <span className="text-xs font-mono text-amber-200/90 bg-zinc-950/80 border border-amber-500/40 px-3 py-1.5 rounded-full self-start sm:self-end shrink-0">
                Click entrance to skip
              </span>
            </div>
          </button>
        ) : run.currentEncounter.type === 'room_event' && run.floorRooms && typeof run.floorRoomIndex === 'number' ? (
          <DungeonRoomStage
            floor={run.currentFloor || 1}
            totalFloors={run.totalFloors || 3}
            rooms={run.floorRooms}
            currentRoomIndex={run.floorRoomIndex}
            disarmChance={calculateTrapDisarmChance(
              Math.round(run.party.reduce((s, p) => s + (p.stats?.spd || 10), 0) / Math.max(1, run.party.length)),
              Object.values(elementBuffs).reduce((sum, n) => sum + (n || 0), 0),
              (habitCategoryCounts['castle'] || 0) > 0
            )}
            habitPerks={{
              hasCastle: (habitCategoryCounts['castle'] || 0) > 0,
              hasKnowledge: (habitCategoryCounts['knowledge'] || 0) > 0,
              hasMight: (habitCategoryCounts['might'] || 0) > 0,
              hasWellness: (habitCategoryCounts['wellness'] || 0) > 0,
            }}
            healthPotionsCount={healthPotionsCount}
            maxPotionsCount={Math.max(initialPotionsCount, healthPotionsCount)}
            lootMultiplier={run.rewardMultiplier || 1}
            onDrinkPotion={() => handleUseHealthPotionOutside()}
            onExtractRun={handleExtractRun}
            onResolveRoom={handleResolveDungeonRoom}
            onAdvanceNext={(descendFloor) => {
              advanceFloorRoom(run, run.party, run.lootCollected, Boolean(descendFloor));
            }}
          />
        ) : (
          <div className="space-y-3">
            {/* Compact Floor Corridor Strip during combat */}
            {run.floorRooms && typeof run.floorRoomIndex === 'number' && (
              <div className="rounded-xl border border-amber-900/40 bg-zinc-950/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-serif font-bold text-amber-300">
                    Floor {run.currentFloor || 1} / {run.totalFloors || 3}
                  </span>
                  <span className="text-xs font-sans text-zinc-400 hidden sm:inline">
                    · {getDungeonFloorLore(run.currentFloor || 1).name}
                  </span>
                  {(habitCategoryCounts['knowledge'] || 0) > 0 && (
                    <span className="text-[11px] font-sans text-sky-300 bg-sky-950/60 border border-sky-500/30 px-2 py-0.5 rounded">
                      Peek ahead
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {run.floorRooms.map((room, idx) => {
                    const isCurrent = idx === run.floorRoomIndex;
                    const knowledgePeek = (habitCategoryCounts['knowledge'] || 0) > 0 && idx === (run.floorRoomIndex || 0) + 1;
                    const showIcon = room.cleared || isCurrent || room.revealed || knowledgePeek;
                    const shortCode: Record<string, string> = {
                      monster: 'M',
                      bonus_monster: 'M+',
                      trap: 'T',
                      fountain: 'H',
                      chest: 'C',
                      empty: 'E',
                      stairs: 'S',
                      boss: 'B',
                    };
                    const legendLabel: Record<string, string> = {
                      monster: 'Monster chamber',
                      bonus_monster: 'Bonus monster',
                      trap: 'Trap chamber',
                      fountain: 'Healing spring',
                      chest: 'Treasure chest',
                      empty: 'Empty chamber',
                      stairs: 'Spiral stone stairs',
                      boss: 'Keep boss',
                    };
                    const code = showIcon ? (shortCode[room.kind] || '?') : '?';
                    const tooltipText = showIcon
                      ? `${code}: ${legendLabel[room.kind] || room.label}${room.cleared ? ' (cleared)' : ''}`
                      : '?: Unexplored chamber';
                    return (
                      <div key={room.id} className="flex items-center gap-1.5">
                        <div
                          tabIndex={0}
                          title={tooltipText}
                          aria-label={tooltipText}
                          className={cn(
                            'group relative w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-mono cursor-help focus:outline-none focus:ring-2 focus:ring-amber-400/60',
                            isCurrent
                              ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-2 ring-amber-400/40'
                              : room.cleared
                                ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                                : 'border-zinc-800 bg-zinc-900/80 text-zinc-500'
                          )}
                        >
                          {room.cleared ? '✓' : code}
                          <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-amber-500/40 bg-zinc-950/95 px-2 py-1 text-[11px] font-sans font-medium text-stone-100 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus:opacity-100 z-30">
                            {tooltipText}
                          </span>
                        </div>
                        {idx < run.floorRooms!.length - 1 && (
                          <div className={cn('w-2.5 h-0.5 rounded-full', room.cleared ? 'bg-emerald-500/50' : 'bg-zinc-800')} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="relative rounded-2xl overflow-hidden border border-amber-900/40 p-4 sm:p-6 shadow-2xl">
              {/* Atmospheric Torchlit Dungeon Chamber Backdrop */}
              <Image
                src="/images/dungeon/room-base.webp"
                alt="Dungeon chamber"
                fill
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover opacity-30 pointer-events-none select-none"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/75 via-zinc-950/65 to-zinc-950/90 pointer-events-none" />

              <div className="relative z-10 space-y-5 font-sans">
                {run.currentEncounter.type === 'monster' && enemyDef ? (
                  (() => {
                    const partyList = run.party && run.party.length > 0 ? run.party : [{
                      ...DEFAULT_CREATURE,
                      hp: 100,
                      maxHp: 100,
                    }];
                    const activeFighter =
                      (selectedCreature && partyList.find((m) => m.id === selectedCreature.id)) ||
                      partyList.find((m) => m.hp > 0) ||
                      partyList[0]!;
                    const currentFighterHp = activeFighter.hp;
                    const currentFighterMaxHp = activeFighter.maxHp || 100;
                    const activeSpell = getElementalSpell(activeFighter.type);
                    const mult = getMatchupMultiplier(activeFighter.type, enemyDef.type);
                    const intent =
                      nextEnemyIntent ||
                      rollNextEnemyIntent(
                        enemyLevel,
                        enemyDef.type,
                        turnNumber,
                        run.currentRoom % 5 === 0,
                        Boolean(monsterStatus.bossPhase2)
                      );
                    const telegraphWarning = Boolean(intent?.isHeavyWarning);

                    let matchupShort = "Neutral";
                    let matchupBadgeColor = "text-stone-200 border-zinc-700 bg-zinc-900/95";
                    if (mult > 1) {
                      matchupShort = "Strong";
                      matchupBadgeColor = "text-emerald-300 border-emerald-500/50 bg-emerald-950/95";
                    } else if (mult < 1) {
                      matchupShort = "Weak";
                      matchupBadgeColor = "text-red-300 border-red-500/50 bg-red-950/95";
                    }

                    const benchTypes = partyList
                      .filter((f) => f.id !== activeFighter.id && f.hp > 0)
                      .map((f) => f.type);
                    const combo = getElementalComboBuff(activeFighter.type, benchTypes);

                    return (
                      <>
                        {/* TOP BATTLE STAGE: Enemy Card (Left) vs Active Player Card & Squad Avatars (Right) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                          {/* LEFT: ENEMY CARD */}
                          <div className="bg-zinc-950/75 backdrop-blur-sm border border-amber-900/30 rounded-2xl p-5 shadow-2xl flex flex-col items-center justify-between relative overflow-hidden">
                            <div className="absolute -top-12 -left-12 w-48 h-48 bg-red-500/10 blur-3xl rounded-full pointer-events-none" />

                            <div className="flex flex-col items-center animate-in zoom-in-95 duration-500 w-full space-y-3">
                              {(monsterStatus.bossShieldHits || 0) > 0 && (
                                <div className="w-full max-w-[270px] bg-purple-950/60 border border-purple-400/50 px-2.5 py-1 rounded-lg text-xs text-purple-200 text-center font-mono font-bold">
                                  Boss shield active ({monsterStatus.bossShieldHits} hits)
                                </div>
                              )}
                              {run.currentRoom % 5 === 0 && (() => {
                                const stance = getBossStance(turnNumber);
                                return (
                                  <div className="w-full max-w-[290px] bg-amber-950/60 border border-amber-500/40 px-3 py-1.5 rounded-lg text-center space-y-0.5">
                                    <p className="text-xs font-semibold text-amber-200">{stance.label}</p>
                                    <p className="text-xs text-zinc-300">{stance.hint}</p>
                                  </div>
                                );
                              })()}

                              <div className="relative group w-full flex justify-center py-1">
                                <div className={`absolute inset-0 bg-gradient-to-tr ${(getTypeColor(enemyDef.type).split(' ')[0] || 'text-zinc-500').replace('text-', 'from-')}/25 to-transparent blur-2xl rounded-full opacity-60 group-hover:opacity-85 transition-opacity`} />

                                {isEnemyFainting && (
                                  <div className="absolute top-1/2 left-[-30%] w-[160%] h-3 bg-gradient-to-r from-red-600 via-amber-300 to-red-600 animate-slash-beam z-40 pointer-events-none rounded-full shadow-[0_0_30px_#ef4444]" />
                                )}

                                <div className={`relative w-full max-w-[270px] transition-all duration-300 ${getTypeColor(enemyDef.type)} border-2 rounded-2xl overflow-hidden bg-zinc-950 shadow-2xl flex flex-col ${isEnemyFainting ? 'animate-card-shatter-top pointer-events-none' : ''}`}>
                                  {(() => {
                                    const isMythic = isMythicCreature(enemyDef.id, enemyDef.filename, enemyDef.isMythic);
                                    return (
                                      <div className="relative w-full aspect-[768/1106] flex items-center justify-center overflow-hidden bg-zinc-950">
                                        {isMythic && (
                                          <>
                                            <div className="absolute inset-0 z-0 pointer-events-none opacity-50 mix-blend-luminosity">
                                              <Image
                                                src="/images/headers/undiscovered.webp"
                                                alt="Card frame texture"
                                                fill
                                                className="object-cover"
                                                unoptimized
                                              />
                                            </div>
                                            <div className={cn(
                                              "absolute inset-0 z-0 opacity-40 pointer-events-none",
                                              enemyDef.type === 'Fire' ? "bg-gradient-to-t from-red-950 via-red-900/30 to-amber-950" :
                                                enemyDef.type === 'Water' ? "bg-gradient-to-t from-blue-950 via-blue-900/30 to-cyan-950" :
                                                  enemyDef.type === 'Grass' ? "bg-gradient-to-t from-emerald-950 via-emerald-900/30 to-teal-950" :
                                                    enemyDef.type === 'Rock' ? "bg-gradient-to-t from-amber-950 via-yellow-900/30 to-amber-950" :
                                                      "bg-gradient-to-t from-sky-950 via-indigo-900/30 to-purple-950"
                                            )} />
                                          </>
                                        )}
                                        <div className="absolute top-2.5 left-2.5 z-20 flex flex-col gap-1">
                                          <span className="text-xs font-mono font-bold text-red-200 bg-red-950/90 px-2 py-0.5 rounded-lg border border-red-500/40 shadow-md">
                                            Lv.{enemyLevel}
                                          </span>
                                          {enemyDef.isMythic && (
                                            <span className="text-[11px] font-sans font-semibold bg-purple-950/90 text-amber-100 px-2 py-0.5 rounded-lg border border-amber-300/40 shadow-lg">
                                              Mythic
                                            </span>
                                          )}
                                        </div>

                                        <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
                                          <span className="px-2 py-0.5 bg-zinc-950/90 border border-white/15 rounded-lg text-xs font-sans text-stone-200">
                                            {enemyDef.type}
                                          </span>
                                        </div>

                                        <Image
                                          src={getCreatureImage(enemyDef.id, enemyDef.filename, enemyDef.isMythic)}
                                          alt={enemyDef.name}
                                          fill
                                          style={enemyDef.hueFilter ? { filter: enemyDef.hueFilter } : undefined}
                                          className={(isMythic || Boolean(enemyDef.image)) ? "object-contain p-3 block drop-shadow-2xl transition-transform duration-300 group-hover:scale-105 relative z-10 my-auto mx-auto" : "object-contain block drop-shadow-2xl transition-transform duration-300 group-hover:scale-105"}
                                          unoptimized
                                        />
                                      </div>
                                    );
                                  })()}

                                  <div className="bg-zinc-950 border-t border-white/10 p-3 space-y-2 z-10 w-full">
                                    <div className="space-y-1">
                                      <div className="flex justify-between text-xs text-zinc-400">
                                        <span className="font-sans font-semibold">HP</span>
                                        <span className="font-mono text-stone-200">{run.currentEncounter.hp} / {run.currentEncounter.maxHp}</span>
                                      </div>
                                      <div className="w-full bg-zinc-900/90 h-2.5 rounded-full overflow-hidden border border-red-950/50 p-0.5 shadow-inner">
                                        <div
                                          className="h-full rounded-full bg-gradient-to-r from-red-600 via-rose-500 to-red-500 transition-[width] duration-700 ease-out shadow-sm"
                                          style={{ width: `${Math.max(0, Math.min(100, ((run.currentEncounter.hp || 0) / (run.currentEncounter.maxHp || 1)) * 100))}%` }}
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-1.5 text-xs font-mono text-center pt-0.5">
                                      <span className="bg-white/5 py-1 rounded-md flex items-center justify-center gap-1 text-red-300 font-bold"><Swords className="w-3.5 h-3.5" /> {enemyDef.stats.atk}</span>
                                      <span className="bg-white/5 py-1 rounded-md flex items-center justify-center gap-1 text-blue-300 font-bold"><Shield className="w-3.5 h-3.5" /> {enemyDef.stats.def}</span>
                                      <span className="bg-white/5 py-1 rounded-md flex items-center justify-center gap-1 text-emerald-300 font-bold"><Wind className="w-3.5 h-3.5" /> {enemyDef.stats.spd}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Enemy Intent Callout Below Enemy Card in Off-White */}
                            <p className="pt-3 text-center font-serif font-bold text-base sm:text-lg text-stone-100 tracking-wide drop-shadow">
                              {enemyDef.name} {intent.warningText}
                            </p>
                          </div>

                          {/* RIGHT: ACTIVE PLAYER CARD + SQUAD AVATARS */}
                          <div className="bg-zinc-950/75 backdrop-blur-sm border border-amber-900/30 rounded-2xl p-5 shadow-2xl flex flex-col items-center justify-between relative overflow-hidden">
                            <div className="absolute -top-12 -right-12 w-48 h-48 bg-amber-500/10 blur-3xl rounded-full pointer-events-none" />

                            <div className="flex flex-col items-center w-full space-y-3">
                              <div className="relative group w-full flex justify-center py-1">
                                <div className={`relative w-full max-w-[270px] border-2 ${getTypeColor(activeFighter.type)} bg-zinc-950 overflow-hidden shadow-2xl flex flex-col justify-between rounded-2xl ${currentFighterHp <= 0 ? 'animate-card-faint pointer-events-none' : ''}`}>
                                  {(() => {
                                    const isMythic = isMythicCreature(activeFighter.id, activeFighter.filename, activeFighter.isMythic);
                                    return (
                                      <div className="relative w-full aspect-[768/1106] flex items-center justify-center overflow-hidden bg-zinc-950">
                                        {isMythic && (
                                          <div className="absolute inset-0 z-0 pointer-events-none opacity-50 mix-blend-luminosity">
                                            <Image
                                              src="/images/headers/undiscovered.webp"
                                              alt="Mystic card frame"
                                              fill
                                              className="object-cover"
                                              unoptimized
                                            />
                                          </div>
                                        )}
                                        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1">
                                          <span className="text-xs font-mono font-bold text-amber-200 bg-amber-950/90 px-2 py-0.5 rounded-lg border border-amber-500/35">
                                            Lv.{activeFighter.level || 1}
                                          </span>
                                          {activeFighter.isMythic && (
                                            <span className="text-[11px] font-sans font-semibold text-amber-100 bg-purple-950/90 px-2 py-0.5 rounded-lg border border-amber-300/40">
                                              Mythic
                                            </span>
                                          )}
                                        </div>

                                        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20">
                                          <span className={`text-xs font-sans font-semibold px-2.5 py-0.5 rounded-full border shadow-md ${matchupBadgeColor}`}>
                                            {matchupShort}
                                          </span>
                                        </div>

                                        <div className="absolute top-2.5 right-2.5 z-10">
                                          <span className="px-2 py-0.5 bg-zinc-950/90 border border-white/15 rounded-lg text-xs font-sans text-stone-200">
                                            {activeFighter.type}
                                          </span>
                                        </div>

                                        <Image
                                          src={getCreatureImage(activeFighter.id, activeFighter.filename, activeFighter.isMythic)}
                                          alt={activeFighter.name}
                                          fill
                                          className={isMythic ? "object-contain p-3 block drop-shadow-lg relative z-10 my-auto mx-auto" : "object-contain block drop-shadow-lg"}
                                          unoptimized
                                        />
                                      </div>
                                    );
                                  })()}

                                  <div className="bg-zinc-950 border-t border-white/10 p-3 space-y-2 z-10 w-full">
                                    <div className="space-y-1">
                                      <div className="flex justify-between text-xs text-zinc-400">
                                        <span className="font-sans font-semibold">HP</span>
                                        <span className="font-mono text-stone-200">{currentFighterHp} / {currentFighterMaxHp}</span>
                                      </div>
                                      <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden border border-white/10 p-0.5">
                                        <div
                                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                                          style={{ width: `${Math.max(0, Math.min(100, (currentFighterHp / currentFighterMaxHp) * 100))}%` }}
                                        />
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-1.5 text-xs font-mono text-center pt-0.5">
                                      <span className="bg-white/5 py-1 rounded-md flex items-center justify-center gap-1 text-red-300 font-bold"><Swords className="w-3.5 h-3.5" /> {activeFighter.stats.atk}</span>
                                      <span className="bg-white/5 py-1 rounded-md flex items-center justify-center gap-1 text-blue-300 font-bold"><Shield className="w-3.5 h-3.5" /> {activeFighter.stats.def}</span>
                                      <span className="bg-white/5 py-1 rounded-md flex items-center justify-center gap-1 text-emerald-300 font-bold"><Wind className="w-3.5 h-3.5" /> {activeFighter.stats.spd}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Squad Avatars Bar (Book-style transparent portraits, 1-click switch, sword badge on advantage, greyed out if fainted) */}
                            <div className="w-full pt-4 space-y-2">
                              <div className="flex items-start justify-center gap-3 flex-wrap">
                                {partyList.map((member) => {
                                  const isSelected = member.id === activeFighter.id;
                                  const isFainted = member.hp <= 0;
                                  const hasAdvantage = !isFainted && getMatchupMultiplier(member.type, enemyDef.type) > 1;
                                  const hpPct = member.maxHp > 0 ? Math.max(0, Math.min(100, (member.hp / member.maxHp) * 100)) : 0;

                                  return (
                                    <button
                                      key={member.id}
                                      type="button"
                                      disabled={isFainted}
                                      onClick={() => selectFighter(member)}
                                      title={
                                        isFainted
                                          ? `${member.name} (fainted)`
                                          : hasAdvantage
                                            ? `Switch to ${member.name} (elemental advantage)`
                                            : `Switch to ${member.name}`
                                      }
                                      className={cn(
                                        "group flex flex-col items-center gap-1.5 focus:outline-none transition-all",
                                        isFainted ? "cursor-not-allowed opacity-45" : "cursor-pointer hover:-translate-y-0.5"
                                      )}
                                    >
                                      <div
                                        className={cn(
                                          "relative w-16 h-16 rounded-2xl border-2 p-1.5 flex items-center justify-center transition-all bg-[#f4ead5]/10",
                                          isFainted
                                            ? "border-zinc-700 bg-zinc-900/90"
                                            : isSelected
                                              ? "border-amber-400 ring-2 ring-amber-400/50 bg-amber-950/35 shadow-lg shadow-amber-950/50"
                                              : "border-amber-500/30 hover:border-amber-400/80"
                                        )}
                                      >
                                        <Image
                                          src={getCreatureAvatarImage(member)}
                                          alt={member.name}
                                          width={52}
                                          height={52}
                                          className="w-12 h-12 object-contain drop-shadow"
                                          unoptimized
                                        />
                                        {hasAdvantage && (
                                          <span
                                            aria-label="Elemental advantage"
                                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-500 border border-zinc-950 text-zinc-950 flex items-center justify-center shadow-md"
                                          >
                                            <Swords className="w-3 h-3 stroke-[2.5]" />
                                          </span>
                                        )}
                                      </div>
                                      <span className={cn(
                                        "text-xs font-serif font-semibold truncate max-w-[72px]",
                                        isFainted ? "text-zinc-500 line-through" : isSelected ? "text-amber-200" : "text-stone-200"
                                      )}>
                                        {member.name}
                                      </span>
                                      <div className="w-14 h-1 rounded-full bg-zinc-800 overflow-hidden">
                                        <div
                                          className={cn("h-full transition-all", isFainted ? "bg-zinc-600" : "bg-emerald-500")}
                                          style={{ width: `${hpPct}%` }}
                                        />
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>

                              {combo && (
                                <p className="text-center text-xs font-sans text-purple-200/90">
                                  <span className="font-semibold text-purple-300">{combo.name}:</span> {combo.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* DEDICATED ATTACKS & BATTLE CONTROLS SECTION BELOW CARDS */}
                        <div className="bg-zinc-950/85 backdrop-blur-sm border border-amber-900/35 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
                            {/* Choice 1: Strike */}
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => fight('strike')}
                              className="h-16 px-3 flex flex-col items-center justify-center rounded-xl text-center overflow-hidden"
                            >
                              <span className="text-sm font-serif font-bold normal-case truncate text-white">
                                Strike
                              </span>
                              <span className="text-xs text-zinc-400 font-mono truncate mt-0.5">
                                1.0x dmg
                              </span>
                            </Button>

                            {/* Choice 2: Burst / Elemental Attack */}
                            {(() => {
                              const isSigAvailable = (activeFighter.level || 1) >= 10 && cooldowns.signature === 0;
                              const sigMove = getSignatureMoveForLevel(activeFighter.type, activeFighter.level || Math.max(1, run.currentRoom * 2), activeFighter.name);
                              const spellName = isSigAvailable ? sigMove.name.split(' ')[0] : activeSpell.name;
                              const actionTarget = isSigAvailable ? 'signature' : 'elemental';
                              const cdValue = isSigAvailable ? cooldowns.signature : cooldowns.burst;

                              return (
                                <Button
                                  type="button"
                                  variant="secondary"
                                  onClick={() => fight(actionTarget as any)}
                                  disabled={cdValue > 0}
                                  className="h-16 px-3 flex flex-col items-center justify-center rounded-xl text-center overflow-hidden"
                                >
                                  <span className="text-sm font-serif font-bold normal-case truncate text-white">
                                    {spellName}
                                  </span>
                                  <span className="text-xs font-mono text-zinc-400 truncate mt-0.5">
                                    {cdValue > 0 ? `Cooldown (${cdValue}t)` : '1.4x dmg'}
                                  </span>
                                </Button>
                              );
                            })()}

                            {/* Choice 3: Heal / Status Attack */}
                            {(() => {
                              const statusSpell = getStatusSpell(activeFighter.type);
                              return (
                                <Button
                                  type="button"
                                  variant="secondary"
                                  onClick={() => fight('status')}
                                  disabled={cooldowns.status > 0}
                                  className="h-16 px-3 flex flex-col items-center justify-center rounded-xl text-center overflow-hidden"
                                >
                                  <span className="text-sm font-serif font-bold normal-case truncate text-white">
                                    {statusSpell.name}
                                  </span>
                                  <span className="text-xs font-mono text-zinc-400 truncate mt-0.5">
                                    {cooldowns.status > 0 ? `Cooldown (${cooldowns.status}t)` : statusSpell.desc}
                                  </span>
                                </Button>
                              );
                            })()}

                            {/* Choice 4: Guard */}
                            <Button
                              type="button"
                              variant={telegraphWarning ? "default" : "secondary"}
                              onClick={() => fight('counter')}
                              disabled={cooldowns.guard > 0}
                              className="h-16 px-3 flex flex-col items-center justify-center rounded-xl text-center overflow-hidden"
                            >
                              <span className="text-sm font-serif font-bold normal-case truncate text-white">
                                Guard
                              </span>
                              <span className={`text-xs font-mono truncate mt-0.5 ${telegraphWarning ? 'text-amber-100' : 'text-zinc-400'}`}>
                                {cooldowns.guard > 0 ? `Cooldown (${cooldowns.guard}t)` : '-60% dmg'}
                              </span>
                            </Button>
                          </div>

                          {/* Side-by-side on desktop, stacked on mobile: Drink potion + Pet attack */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full pt-1">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => fight('potion')}
                              disabled={healthPotionsCount <= 0}
                              className="w-full h-11 px-4 flex items-center justify-between rounded-xl"
                            >
                              <span className="font-bold text-sm truncate">Drink potion</span>
                              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-black/50 border border-zinc-700 text-zinc-300 shrink-0">
                                {healthPotionsCount}/{Math.max(initialPotionsCount, healthPotionsCount)}
                              </span>
                            </Button>

                            <Button
                              type="button"
                              variant="outline"
                              disabled={petStrikerUsed || !run?.currentEncounter}
                              onClick={async () => {
                                if (!run || !run.currentEncounter || petStrikerUsed) return;
                                const { getGuardianStrikerSpec } = await import('@/lib/dragon-hatchery');
                                const spec = getGuardianStrikerSpec(activePet.id);
                                const petDmg = spec.damage;
                                const petHeal = spec.heal;
                                const newMonsterHp = Math.max(0, (run.currentEncounter.hp || 0) - petDmg);
                                setPetStrikerUsed(true);

                                const healSuffix = petHeal > 0 ? ` and restored +${petHeal} HP` : '';
                                setBattleLog(prev => [
                                  `${spec.name} used ${spec.skillName} for ${petDmg} DMG${healSuffix}!`,
                                  ...prev
                                ]);

                                const updatedParty = run.party.map(m => {
                                  if (petHeal > 0 && selectedCreature && m.id === selectedCreature.id && m.hp > 0) {
                                    return { ...m, hp: Math.min(m.maxHp, m.hp + petHeal) };
                                  }
                                  return m;
                                });
                                if (petHeal > 0) savePersistentPartyHp(updatedParty);
                                const nextTeamHp = updatedParty.reduce((sum, m) => sum + m.hp, 0);

                                setRun(prev => {
                                  if (!prev) return prev;
                                  return {
                                    ...prev,
                                    party: updatedParty,
                                    currentHp: nextTeamHp,
                                    currentEncounter: {
                                      ...prev.currentEncounter,
                                      hp: newMonsterHp
                                    }
                                  };
                                });

                                // If pet strike finishes off the monster, advance room cleanly!
                                if (newMonsterHp <= 0) {
                                  setIsEnemyFainting(true);
                                  setTimeout(() => {
                                    setIsEnemyFainting(false);
                                    const squadAvgLv = Math.max(1, Math.round(updatedParty.reduce((s, m) => s + (m.level || 1), 0) / Math.max(1, updatedParty.length)));
                                    const dropped = generateLoot(run.currentRoom, squadAvgLv);
                                    const scaledGold = Math.round((30 + run.currentRoom * 15) * (run.rewardMultiplier || 1));
                                    const roomLoot: Loot = dropped || { type: 'gold', amount: scaledGold, name: 'Gold Coins' };
                                    const updatedLoot = [...run.lootCollected, roomLoot];
                                    if (run.currentEncounter.creatureId) {
                                      const defeatedDef = CREATURE_DATA[run.currentEncounter.creatureId];
                                      if (defeatedDef) {
                                        recordBountyKill(defeatedDef.type);
                                      }
                                    }
                                    advanceFloorRoom(run, updatedParty, updatedLoot, false);
                                  }, 800);
                                }
                              }}
                              className="w-full h-11 rounded-xl"
                            >
                              Pet attack
                            </Button>
                          </div>

                          <div className="flex justify-center pt-1">
                            <Button
                              type="button"
                              onClick={flee}
                              variant="ghost"
                              className="text-xs font-sans text-zinc-400 hover:text-amber-300 min-h-[44px] px-4 rounded-lg"
                            >
                              Retreat
                            </Button>
                          </div>
                        </div>
                      </>
                    );
                  })()
                ) : (
                  <div className="bg-zinc-950/75 border border-amber-900/30 rounded-2xl p-8 text-center space-y-4">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-950/50 border border-amber-500/40 flex items-center justify-center">
                      <Package className="w-8 h-8 text-amber-300" />
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-amber-300">Treasure vault room</h3>
                    <p className="text-sm font-sans text-zinc-400 max-w-xs mx-auto">A chest filled with gold and rare dungeon materials.</p>
                    <Button onClick={openTreasure} size="lg" className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-serif font-bold px-8 py-5 rounded-xl shadow-lg">
                      Open chest
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Whisper-quiet 1-line Battle Footer */}
        {!showEntranceSplash && (
          <div className="bg-zinc-950/90 px-4 py-2.5 rounded-xl border border-amber-900/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-zinc-400">Squad</span>
              <div className="w-24">
                <Progress value={totalTeamMaxHp > 0 ? (totalTeamHp / totalTeamMaxHp) * 100 : 0} className="h-1.5 bg-zinc-900 border border-white/10" indicatorClassName={totalTeamHp < (totalTeamMaxHp * 0.3) ? 'bg-red-500' : 'bg-emerald-500'} />
              </div>
              <span className="font-mono text-zinc-300">{totalTeamHp}/{totalTeamMaxHp}</span>
              <span className="text-zinc-600">·</span>
              <span className="font-mono text-amber-300">{run.lootCollected.length} loot</span>
            </div>
            <div className="text-[11px] font-mono text-zinc-400 truncate sm:text-right">
              {battleLog.length > 0 ? battleLog[battleLog.length - 1] : 'Ready for your move.'}
            </div>
          </div>
        )}

        {/* Boss Keep Dual-Loot Victory Showcase Dialog */}
        {renderBossDualDropModal()}

      </div>
    </div>
  );
}
