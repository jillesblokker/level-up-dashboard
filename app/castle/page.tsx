'use client';

import React, { Suspense, useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { useToast } from '@/components/ui/use-toast';
import { CastleInteractiveScene } from '@/components/castle/CastleInteractiveScene';
import { PageGuide } from '@/components/page-guide';
import { getPageGuideProps } from '@/lib/page-guides-content';
import { CastleCourtyardRoom } from '@/components/castle/CastleCourtyardRoom';
import { CastleThroneRoom } from '@/components/castle/CastleThroneRoom';
import {
  CastleHiddenReadingRoom,
  type SimpleQuestOption,
} from '@/components/castle/CastleHiddenReadingRoom';
import { CastleAstronomyTower } from '@/components/castle/CastleAstronomyTower';
import { CastleWineCellar } from '@/components/castle/CastleWineCellar';
import { CastleKitchen } from '@/components/castle/CastleKitchen';
import {
  applyDailyHabitAgingToCasks,
  CASK_BLUEPRINTS,
  CASTLE_ROOM_UNLOCKS,
  getCaskQualityMultiplier,
  getDailyThroneDilemma,
  getDefaultCastleState,
  getLocalDateKey,
  getWeekKey,
  isCastleRoomUnlocked,
  loadCastleState,
  ROYAL_DECREES,
  saveCastleState,
  type CaskQualityTier,
  type CastleRoomId,
  type CastleState,
  type KitchenRecipe,
  type RoyalDecreeId,
} from '@/lib/castle-service';
import { getInventory, removeFromInventory } from '@/lib/inventory-manager';
import { resolveCanonicalItem } from '@/lib/item-id-canonicalizer';
import { useCitizensStore } from '@/stores/citizensStore';
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Lock, BookOpen } from 'lucide-react';
import {
  addToCharacterStat,
  getCharacterStats,
} from '@/lib/character-stats-service';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { unwrapApiResponse } from '@/lib/api-response-unwrapper';

const PUBLIC_ROOMS: Array<Exclude<CastleRoomId, 'reading-room'>> = [
  'courtyard',
  'throne',
  'astronomy',
  'cellar',
  'kitchen',
];

function CastlePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { getToken, userId } = useAuth();
  const { toast } = useToast();

  const initialParam = searchParams.get('room') as CastleRoomId | null;
  const initialRoom: CastleRoomId =
    initialParam && PUBLIC_ROOMS.includes(initialParam as any)
      ? initialParam
      : 'courtyard';

  const [activeRoom, setActiveRoom] = useState<CastleRoomId>(initialRoom);
  const [castleState, setCastleState] = useState<CastleState>(() =>
    getDefaultCastleState()
  );
  const [completedTodayCount, setCompletedTodayCount] = useState<number>(0);
  const [hasKnowledgeOrWellnessToday, setHasKnowledgeOrWellnessToday] =
    useState<boolean>(false);
  const [hasWellnessOrVitalityToday, setHasWellnessOrVitalityToday] =
    useState<boolean>(false);
  const [dailyQuests, setDailyQuests] = useState<SimpleQuestOption[]>([]);
  const [playerGold, setPlayerGold] = useState<number>(0);
  const [playerLevel, setPlayerLevel] = useState<number>(1);
  const [pantryCounts, setPantryCounts] = useState<Record<string, number>>({});

  const refreshPantry = useCallback(async () => {
    if (!userId) return;
    try {
      const inv = await getInventory(userId);
      const map: Record<string, number> = {};
      if (Array.isArray(inv)) {
        inv.forEach((it: any) => {
          if (!it?.id) return;
          const qty = it.quantity || 0;
          const { canonicalId } = resolveCanonicalItem(it.id, it.name);
          map[canonicalId] = (map[canonicalId] || 0) + qty;
          if (canonicalId !== it.id) {
            map[it.id] = (map[it.id] || 0) + qty;
          }
        });
      }
      setPantryCounts(map);
    } catch {
      // ignore
    }
  }, [userId]);

  const refreshPlayerStats = useCallback(() => {
    try {
      const stats = getCharacterStats();
      setPlayerGold(stats.gold || 0);
      setPlayerLevel(stats.level || 1);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshPlayerStats();
    refreshPantry();
  }, [refreshPlayerStats, refreshPantry]);

  // Load castle state + today's strict-calendar-date quest completions
  useEffect(() => {
    let cancelled = false;

    async function init() {
      const loadedState = await loadCastleState();
      if (cancelled) return;

      let completedCount = 0;
      let hasKW = false;
      let hasWV = false;
      const questList: SimpleQuestOption[] = [];

      try {
        const token = await getToken();
        if (token) {
          const res = await fetch('/api/quests', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const raw = await res.json();
            const parsed = unwrapApiResponse<any>(raw);
            const list: any[] = Array.isArray(parsed)
              ? parsed
              : Array.isArray(parsed?.quests)
                ? parsed.quests
                : Array.isArray(raw)
                  ? raw
                  : [];

            // Strict local calendar date match (never rolling 24h)
            const todayLocal = getLocalDateKey();
            const todayUtc = new Date().toISOString().split('T')[0] || todayLocal;

            for (const q of list) {
              if (!q || q.type === 'milestone' || q.type === 'challenge') continue;
              const rawDate = String(q.completedAt || q.date || q.updated_at || '');
              const cDateUtc = rawDate ? rawDate.slice(0, 10) : '';
              const cDateLocal = rawDate
                ? getLocalDateKey(new Date(rawDate))
                : '';
              const isCompletedToday =
                Boolean(q.completed) &&
                (cDateLocal === todayLocal || cDateUtc === todayUtc);

              questList.push({
                id: String(q.id),
                title: String(q.title || q.name || 'Daily habit'),
                category: String(q.category || '').toLowerCase(),
                completedToday: isCompletedToday,
              });

              if (isCompletedToday) {
                completedCount += 1;
                const cat = String(q.category || '').toLowerCase();
                if (cat === 'knowledge' || cat === 'wellness') hasKW = true;
                if (cat === 'wellness' || cat === 'vitality') hasWV = true;
              }
            }
          }
        }
      } catch {
        // fallback gracefully
      }

      if (cancelled) return;

      // Advance habit-aged casks if at least 1 habit completed today
      const { state: agedState, agedAny } = applyDailyHabitAgingToCasks(
        loadedState,
        completedCount
      );
      if (agedAny) {
        await saveCastleState(agedState);
      }

      setCastleState(agedState);
      setCompletedTodayCount(completedCount);
      setHasKnowledgeOrWellnessToday(hasKW);
      setHasWellnessOrVitalityToday(hasWV);
      setDailyQuests(questList);
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [getToken]);

  const updateAndPersist = useCallback(async (next: CastleState) => {
    setCastleState(next);
    await saveCastleState(next);
  }, []);

  // Quietly record discovered Castle secrets and unlock grand secret title when all 6 are found
  const recordCastleSecret = useCallback(
    async (
      secretId: string,
      extraUpdate?: (prev: CastleState) => CastleState
    ) => {
      const alreadyFound = castleState.discoveredSecrets.includes(secretId);
      const nextSecrets = alreadyFound
        ? castleState.discoveredSecrets
        : [...castleState.discoveredSecrets, secretId];

      let nextState: CastleState = {
        ...castleState,
        discoveredSecrets: nextSecrets,
      };
      if (extraUpdate) {
        nextState = extraUpdate(nextState);
      }

      await updateAndPersist(nextState);

      const ALL_SIX_SECRETS = ['fountain', 'thrones', 'tome', 'telescope', 'barrel', 'cauldron'];
      const justCompletedAll =
        !alreadyFound &&
        ALL_SIX_SECRETS.every((id) => nextSecrets.includes(id));

      if (justCompletedAll) {
        try {
          await fetchWithAuth('/api/titles/unlock', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: "Keeper of Valoreth's secrets" }),
          });
        } catch {
          // ignore
        }
        toast({
          title: 'All Castle secrets uncovered',
          description: "Title unlocked: Keeper of Valoreth's secrets.",
        });
      }
    },
    [castleState, toast, updateAndPersist]
  );

  // Subtle Easter Egg 1: Courtyard Fountain Coin Toss (strictly once per day)
  const handleTossFountainCoin = async () => {
    const todayKey = getLocalDateKey();
    if (castleState.easterEggLastUsed['fountain'] === todayKey) return;
    const wishes = [
      'Leaf wishes for a slightly taller wooden sword.',
      'Rockie wishes for more daisies along the north wall.',
      'Turtoisy wishes for a kettle that never cools.',
      'Buldour wishes for quieter boots above the cellar.',
    ];
    const wish = wishes[Math.floor(Math.random() * wishes.length)]!;

    if (playerGold >= 1) {
      const lucky = Math.random() < 0.15;
      if (lucky) {
        await addToCharacterStat('gold', 24, 'castle-fountain-lucky');
        refreshPlayerStats();
        toast({
          title: 'A lucky glint in the basin',
          description: `${wish} You spotted +25 forgotten gold shimmering below.`,
        });
      } else {
        await addToCharacterStat('gold', -1, 'castle-fountain-coin');
        refreshPlayerStats();
        toast({
          title: 'Coin tossed (1 gold)',
          description: wish,
        });
      }
    } else {
      toast({
        title: 'Clear fountain water',
        description: wish,
      });
    }
    await recordCastleSecret('fountain', (prev) => ({
      ...prev,
      easterEggLastUsed: { ...prev.easterEggLastUsed, fountain: todayKey },
    }));
  };

  // Subtle Easter Egg 2: Throne Room Twin Thrones (strictly once per day)
  const handleInspectThrones = async () => {
    const todayKey = getLocalDateKey();
    if (castleState.easterEggLastUsed['thrones'] === todayKey) return;

    if (completedTodayCount >= 5) {
      await addToCharacterStat('experience', 10, 'castle-thrones-nod');
      refreshPlayerStats();
      toast({
        title: 'The twin crowns gleam',
        description: 'Your 5 daily habits warm the restored dais (+10 exp).',
      });
    } else {
      toast({
        title: 'The twin thrones of Valoreth',
        description: 'Carved from oak and gold — steady habits keep the hall bright.',
      });
    }
    await recordCastleSecret('thrones', (prev) => ({
      ...prev,
      easterEggLastUsed: { ...prev.easterEggLastUsed, thrones: todayKey },
    }));
  };

  // Subtle Easter Egg 3: Hidden Reading Room Dusty Tome (strictly once per day)
  const handlePullDustyTome = async () => {
    const todayKey = getLocalDateKey();
    if (castleState.easterEggLastUsed['tome'] === todayKey) return;

    const notes = [
      'Margin note by Necrion: "Day 14 — I tried to finish the east wall in one night. The lamps went cold."',
      'Margin note by Necrion: "The seventh key was never stolen. It slipped from my pocket when I stopped resting."',
      'Margin note by Sage Owl: "Do not erase his mistakes. Future rulers need to see how the fog begins."',
      'Margin note by Valandriel: "Keep five small promises and the castle will carry the rest."',
    ];
    const note = notes[Math.floor(Math.random() * notes.length)]!;
    await recordCastleSecret('tome', (prev) => ({
      ...prev,
      easterEggLastUsed: { ...prev.easterEggLastUsed, tome: todayKey },
    }));
    toast({
      title: 'Hidden margin note',
      description: note,
    });
  };

  // Subtle Easter Egg 4: Astronomy Tower Brass Telescope (strictly once per day)
  const handlePeerTelescope = async () => {
    const todayKey = getLocalDateKey();
    if (castleState.easterEggLastUsed['telescope'] === todayKey) return;

    const sightings = [
      'An airship lantern drifts cleanly past the eastern mountain ridge.',
      'A silver shooting star arcs directly over the Dungeon Keep.',
      'Warm smoke rises from every cottage chimney across the valley.',
      'The horizon glows amber where tomorrow’s dawn is gathering.',
    ];
    const sighting = sightings[Math.floor(Math.random() * sightings.length)]!;
    await addToCharacterStat('experience', 15, 'castle-telescope-sighting');
    refreshPlayerStats();
    await recordCastleSecret('telescope', (prev) => ({
      ...prev,
      easterEggLastUsed: { ...prev.easterEggLastUsed, telescope: todayKey },
    }));
    toast({
      title: 'Through the brass lens (+15 exp)',
      description: sighting,
    });
  };

  // Subtle Easter Egg 5: Wine Cellar Dusty Corner Barrel (strictly once per day)
  const handleKnockOldBarrel = async () => {
    const todayKey = getLocalDateKey();
    if (castleState.easterEggLastUsed['barrel'] === todayKey) return;

    await recordCastleSecret('barrel', (prev) => ({
      ...prev,
      easterEggLastUsed: { ...prev.easterEggLastUsed, barrel: todayKey },
    }));
    toast({
      title: 'Hollow oak echo',
      description: 'Buldour grumbles from the archway: "Hands off the Year-Zero vintage — that one is sealed for Level 100!"',
    });
  };

  // Subtle Easter Egg 6: Kitchen Simmering Copper Cauldron (strictly once per day)
  const handlePeekCauldron = async () => {
    const todayKey = getLocalDateKey();
    if (castleState.easterEggLastUsed['cauldron'] === todayKey) return;

    await addToCharacterStat('gold', 10, 'castle-cauldron-snack');
    refreshPlayerStats();
    await recordCastleSecret('cauldron', (prev) => ({
      ...prev,
      easterEggLastUsed: { ...prev.easterEggLastUsed, cauldron: todayKey },
    }));
    toast({
      title: 'Savory hearth steam (+10 gold)',
      description: 'Turtoisy grins: "A watched broth never thickens — though it does smell like victory."',
    });
  };

  const handleSelectPublicRoom = (room: Exclude<CastleRoomId, 'reading-room'>) => {
    setActiveRoom(room);
    router.replace(`/castle?room=${room}`, { scroll: false });
  };

  // Courtyard: Tiered Daily Rally Bell (5 / 10 / 15 habits)
  const handleRingBell = async (tier: 5 | 10 | 15) => {
    const todayKey = getLocalDateKey();
    const claimed =
      castleState.courtyardBellTiersClaimed?.date === todayKey
        ? castleState.courtyardBellTiersClaimed.tiers
        : [];
    if (completedTodayCount < tier || claimed.includes(tier)) {
      return;
    }

    const levelScale = 1 + Math.max(0, playerLevel - 1) * 0.02;
    const baseGold = tier === 5 ? 100 : tier === 10 ? 200 : 350;
    const goldEarned = Math.round(baseGold * levelScale);
    const xpEarned = tier === 5 ? 30 : tier === 10 ? 60 : 100;

    await addToCharacterStat('gold', goldEarned, `castle-bell-${tier}`);
    await addToCharacterStat('experience', xpEarned, `castle-bell-${tier}`);

    if (tier === 5 && userId) {
      // Wake sleepy citizens across the Keep
      useCitizensStore.setState({ isSleepy: false });
    }
    if (tier >= 10) {
      const virtues =
        ((await getUserPreference('house_cup_virtues')) as Record<string, number> | null) || {};
      virtues['honor'] = (virtues['honor'] || 0) + (tier === 10 ? 10 : 15);
      await setUserPreference('house_cup_virtues', virtues);
    }
    if (tier === 15) {
      try {
        await fetchWithAuth('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId: 'potion-health', quantity: 1 }),
        });
      } catch {
        // ignore
      }
    }

    refreshPlayerStats();
    await updateAndPersist({
      ...castleState,
      courtyardBellLastRungDate: todayKey,
      courtyardBellTiersClaimed: {
        date: todayKey,
        tiers: [...claimed, tier],
      },
    });

    const label = tier === 5 ? 'Dawn bell rung' : tier === 10 ? 'Midday chime rung' : 'Sovereign peal rung';
    toast({
      title: label,
      description: `Earned +${goldEarned} gold and +${xpEarned} exp${tier === 15 ? ' plus +1 Health potion' : ''}.`,
    });
  };

  // Throne Room: Proclaim Daily Royal Decree
  const handleProclaimDecree = async (decreeId: RoyalDecreeId) => {
    const todayKey = getLocalDateKey();
    if (castleState.dailyDecree?.date === todayKey) return;
    const def = ROYAL_DECREES.find((d) => d.id === decreeId);
    await updateAndPersist({
      ...castleState,
      dailyDecree: { date: todayKey, id: decreeId },
    });
    toast({
      title: def ? def.title : 'Royal decree proclaimed',
      description: def ? def.effect : 'Your decree is active across the realm today.',
    });
  };

  // Throne Room: Resolve Daily Court Dilemma (safe vs. bold twist)
  const handleResolveDilemma = async (choice: 'safe' | 'bold') => {
    const todayKey = getLocalDateKey();
    if (castleState.dailyDilemma?.date === todayKey) return;
    const dilemma = getDailyThroneDilemma(todayKey);

    let rewardGold = dilemma.safeRewardGold;
    let rewardXp = dilemma.safeRewardXp;
    let outcomeText = dilemma.safeOutcome;
    let wasTwist = false;

    if (choice === 'bold') {
      const won = Math.random() < 0.65;
      if (won) {
        rewardGold = dilemma.boldWinGold;
        rewardXp = dilemma.boldWinXp;
        outcomeText = dilemma.boldWinOutcome;
      } else {
        wasTwist = true;
        rewardGold = dilemma.boldTwistGold;
        rewardXp = dilemma.boldTwistXp;
        outcomeText = dilemma.boldTwistOutcome;
      }
    }

    const rewardSummary = `+${rewardGold} gold · +${rewardXp} XP`;
    await updateAndPersist({
      ...castleState,
      dailyDilemma: {
        date: todayKey,
        dilemmaId: dilemma.id,
        choice,
        wasTwist,
        outcomeText,
        rewardSummary,
      },
    });
    await addToCharacterStat('gold', rewardGold, 'castle-throne-dilemma');
    await addToCharacterStat('experience', rewardXp, 'castle-throne-dilemma');
    toast({
      title: choice === 'bold' ? (wasTwist ? 'Unexpected twist' : 'Bold gamble paid off') : dilemma.title,
      description: `${outcomeText} (${rewardSummary})`,
    });
  };

  // Throne Room: Secret Fireplace Door -> Hidden Reading Room
  const handleOpenSecretFireplace = async () => {
    const isFirstDiscovery = !castleState.discoveredReadingRoom;
    if (isFirstDiscovery) {
      await updateAndPersist({
        ...castleState,
        discoveredReadingRoom: true,
      });
      try {
        await fetchWithAuth('/api/titles/unlock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Keeper of the hidden hearth' }),
        });
      } catch {
        // ignore
      }
      toast({
        title: 'Secret passage discovered',
        description:
          'The eastern hearthstone clicks aside, revealing the Hidden reading room. Title unlocked: Keeper of the hidden hearth.',
      });
    }
    setActiveRoom('reading-room');
  };

  // Hidden Reading Room: Weekly Hearth Oath
  const handleSetHearthOath = async (quest: SimpleQuestOption) => {
    const todayKey = getLocalDateKey();
    const initialDays = quest.completedToday ? [todayKey] : [];
    await updateAndPersist({
      ...castleState,
      hearthOath: {
        questId: quest.id,
        questTitle: quest.title,
        weekKey: getWeekKey(),
        completedDays: initialDays,
        sealed: false,
      },
    });
    toast({
      title: 'Weekly oath inscribed',
      description: `Keystone habit set to "${quest.title}".`,
    });
  };

  const handleLogHearthOathDay = async () => {
    if (!castleState.hearthOath) return;
    const todayKey = getLocalDateKey();
    if (castleState.hearthOath.completedDays.includes(todayKey)) return;

    const updatedDays = [...castleState.hearthOath.completedDays, todayKey];
    const nowSealed = updatedDays.length >= 5;

    await updateAndPersist({
      ...castleState,
      hearthOath: {
        ...castleState.hearthOath,
        completedDays: updatedDays,
        sealed: nowSealed,
      },
    });

    if (nowSealed) {
      await addToCharacterStat('gold', 250, 'castle-hearth-oath');
      await addToCharacterStat('experience', 150, 'castle-hearth-oath');
      try {
        await fetchWithAuth('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId: 'scroll-tactical', quantity: 1 }),
        });
      } catch {
        // ignore
      }
      refreshPlayerStats();
      toast({
        title: 'Weekly oath sealed',
        description: '5 days of your keystone habit: +250 gold, +150 exp & +1 Tactical scroll.',
      });
    } else {
      await addToCharacterStat('gold', 35, 'castle-hearth-oath-day');
      await addToCharacterStat('experience', 25, 'castle-hearth-oath-day');
      refreshPlayerStats();
      toast({
        title: 'Oath day claimed',
        description: `${updatedDays.length} / 5 days sealed this week (+35 gold, +25 exp).`,
      });
    }
  };

  // Hidden Reading Room: Solve Daily Vault Cipher + Seven Keys Milestones (every 3 pages)
  const handleSolveVaultCipher = async (cipherId: string) => {
    const todayKey = getLocalDateKey();
    const isNewPage = !castleState.vaultCipher.unlockedLoreIds.includes(cipherId);
    const unlocked = isNewPage
      ? [...castleState.vaultCipher.unlockedLoreIds, cipherId]
      : castleState.vaultCipher.unlockedLoreIds;

    await updateAndPersist({
      ...castleState,
      vaultCipher: {
        lastSolvedDate: todayKey,
        unlockedLoreIds: unlocked,
      },
    });

    const hitKeyFragment = isNewPage && unlocked.length % 3 === 0;
    const goldGain = hitKeyFragment ? 200 : 50;
    const xpGain = hitKeyFragment ? 100 : 25;
    await addToCharacterStat('gold', goldGain, 'castle-vault-cipher');
    await addToCharacterStat('experience', xpGain, 'castle-vault-cipher');
    refreshPlayerStats();

    toast({
      title: hitKeyFragment ? 'Key fragment unlocked' : 'Cipher solved',
      description: hitKeyFragment
        ? `Solved ${unlocked.length} ciphers: +200 gold and +100 exp.`
        : 'Unlocked a hidden ledger fragment: +50 gold and +25 exp.',
    });
  };

  // Astronomy Tower: Light Next Star + 4 / 8 / 12 Star Milestone Chests
  const handleLightNextStar = async (constellationId: string, newStarCount: number) => {
    const todayKey = getLocalDateKey();
    const clamped = Math.min(12, newStarCount);
    const completedNow = clamped >= 12;
    const nextAtlas =
      completedNow && !castleState.astronomy.completedAtlas.includes(constellationId)
        ? [...castleState.astronomy.completedAtlas, constellationId]
        : castleState.astronomy.completedAtlas;

    const claimedMilestones = [...(castleState.astronomy.claimedMilestones || [])];
    let milestoneNote = '';

    if (clamped >= 4 && !claimedMilestones.includes(4)) {
      claimedMilestones.push(4);
      await addToCharacterStat('gold', 150, 'castle-star-milestone-4');
      try {
        await fetchWithAuth('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId: 'material-astral-shard', quantity: 1 }),
        });
      } catch {}
      milestoneNote = '4-star chest: +150g & 1 Astral shard.';
    } else if (clamped >= 8 && !claimedMilestones.includes(8)) {
      claimedMilestones.push(8);
      await addToCharacterStat('gold', 300, 'castle-star-milestone-8');
      try {
        await fetchWithAuth('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId: 'scroll-tactical', quantity: 1 }),
        });
      } catch {}
      milestoneNote = '8-star chest: +300g & 1 Tactical scroll.';
    } else if (completedNow && !claimedMilestones.includes(12)) {
      claimedMilestones.push(12);
      await addToCharacterStat('gold', 600, 'castle-constellation-complete');
      await addToCharacterStat('experience', 150, 'castle-constellation-complete');
      milestoneNote = '12-star constellation charted: +600g, +150 exp & +2% permanent Atlas XP.';
    } else {
      await addToCharacterStat('experience', 25, 'castle-star-lit');
    }

    await updateAndPersist({
      ...castleState,
      astronomy: {
        ...castleState.astronomy,
        litStars: clamped,
        lastLitDate: todayKey,
        completedAtlas: nextAtlas,
        claimedMilestones,
      },
    });
    refreshPlayerStats();

    toast({
      title: completedNow ? 'Constellation charted' : `Star ${clamped} ignited`,
      description: milestoneNote || 'Stargazer blessing active today (+25 exp & +10% habit XP).',
    });
  };

  // Wine Cellar: Seal & Uncork Casks
  const handleSealCask = async (tier: 'amber' | 'reserve' | 'vintage') => {
    const bp = CASK_BLUEPRINTS.find((b) => b.tier === tier);
    if (!bp) return;
    if (castleState.cellar.activeCasks.length >= 3) return;
    if (playerGold < bp.stakeGold) {
      toast({
        title: 'Insufficient gold',
        description: `You need ${bp.stakeGold} gold to seal this cask.`,
        variant: 'destructive',
      });
      return;
    }

    await addToCharacterStat('gold', -bp.stakeGold, 'castle-seal-cask');
    refreshPlayerStats();

    const todayKey = getLocalDateKey();
    const newCask = {
      id: `cask-${Date.now()}`,
      tier: bp.tier,
      name: bp.name,
      targetDays: bp.targetDays,
      agedDays: completedTodayCount >= 1 ? (completedTodayCount >= 10 ? 2 : 1) : 0,
      lastAgedDate: completedTodayCount >= 1 ? todayKey : null,
      startedAt: todayKey,
      stakeGold: bp.stakeGold,
      rewardGold: bp.rewardGold,
      rewardEssence: bp.rewardEssence,
      rewardPotions: bp.rewardPotions,
    };

    await updateAndPersist({
      ...castleState,
      cellar: {
        ...castleState.cellar,
        activeCasks: [...castleState.cellar.activeCasks, newCask],
      },
    });

    toast({
      title: `${bp.name} sealed`,
      description: `Maturing over ${bp.targetDays} habit-days in Buldour's cellar.`,
    });
  };

  // Wine Cellar: Daily Aerate (+1 bonus day on 5+ habits) & Infuse (upgrade quality tier)
  const handleAerateCask = async (caskId: string) => {
    const todayKey = getLocalDateKey();
    if (completedTodayCount < 5) return;
    const updated = castleState.cellar.activeCasks.map((c) => {
      if (c.id !== caskId || c.lastTendedDate === todayKey || c.agedDays >= c.targetDays) {
        return c;
      }
      return {
        ...c,
        agedDays: Math.min(c.targetDays, c.agedDays + 1),
        lastTendedDate: todayKey,
      };
    });
    await updateAndPersist({
      ...castleState,
      cellar: { ...castleState.cellar, activeCasks: updated },
    });
    toast({
      title: 'Cask aerated',
      description: 'Fresh cellar air accelerated aging by +1 bonus day.',
    });
  };

  const handleInfuseCask = async (caskId: string, reagentId: string) => {
    if (!userId) return;
    const target = castleState.cellar.activeCasks.find((c) => c.id === caskId);
    if (!target || target.qualityTier === 'royal') return;

    if ((pantryCounts[reagentId] || 0) < 1) {
      toast({ title: 'Missing reagent', description: 'You need 1 alchemy reagent to infuse.', variant: 'destructive' });
      return;
    }
    await removeFromInventory(userId, reagentId, 1);

    const nextQuality: CaskQualityTier =
      target.qualityTier === 'spiced' ? 'royal' : 'spiced';
    const updated = castleState.cellar.activeCasks.map((c) =>
      c.id === caskId ? { ...c, qualityTier: nextQuality } : c
    );
    await updateAndPersist({
      ...castleState,
      cellar: { ...castleState.cellar, activeCasks: updated },
    });
    await refreshPantry();

    toast({
      title: nextQuality === 'royal' ? 'Royal vintage infused' : 'Spiced reserve infused',
      description:
        nextQuality === 'royal'
          ? 'Cask upgraded to Royal vintage (2.5x gold payout on uncork).'
          : 'Cask upgraded to Spiced reserve (1.5x gold payout on uncork).',
    });
  };

  const handleUncorkCask = async (caskId: string) => {
    const cask = castleState.cellar.activeCasks.find((c) => c.id === caskId);
    if (!cask || cask.agedDays < cask.targetDays) return;

    const levelScale = 1 + Math.max(0, playerLevel - 1) * 0.04;
    const qMult = getCaskQualityMultiplier(cask.qualityTier);
    const finalGold = Math.round(cask.rewardGold * qMult * levelScale);
    const scrollBonus = cask.tier === 'vintage' ? 3 : cask.tier === 'reserve' ? 1 : 0;

    await addToCharacterStat('gold', finalGold, 'castle-uncork-cask');
    await addToCharacterStat('build_tokens', cask.rewardEssence, 'castle-uncork-cask');
    try {
      await fetchWithAuth('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: 'potion-health', quantity: cask.rewardPotions }),
      });
      if (scrollBonus > 0) {
        await fetchWithAuth('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId: 'scroll-tactical', quantity: scrollBonus }),
        });
      }
    } catch {
      // ignore
    }
    refreshPlayerStats();

    const todayKey = getLocalDateKey();
    const bottle = {
      id: `vintage-${Date.now()}`,
      name: cask.name,
      tier: cask.tier,
      startedAt: cask.startedAt,
      uncorkedAt: todayKey,
      daysAged: cask.targetDays,
      qualityTier: cask.qualityTier,
    };

    await updateAndPersist({
      ...castleState,
      cellar: {
        activeCasks: castleState.cellar.activeCasks.filter((c) => c.id !== caskId),
        uncorkedVintages: [bottle, ...castleState.cellar.uncorkedVintages],
      },
    });

    toast({
      title: 'Vintage uncorked',
      description: `Claimed +${finalGold.toLocaleString()} gold, +${cask.rewardEssence} essences, +${cask.rewardPotions} potions${scrollBonus > 0 ? ` & +${scrollBonus} Tactical scroll${scrollBonus > 1 ? 's' : ''}` : ''}.`,
    });
  };

  // Kitchen: Cook Dish (with real pantry ingredients, Masterwork Feasts & Golden Recipe Stars)
  const handleCookDish = async (
    recipe: KitchenRecipe,
    isMasterwork: boolean,
    paymentMode: 'free' | 'ingredient' | 'gold'
  ) => {
    const todayKey = getLocalDateKey();
    const hearthDiscount =
      castleState.dailyDecree?.date === todayKey && castleState.dailyDecree.id === 'hearth'
        ? 0.5
        : 1.0;
    const goldCost = Math.max(10, Math.round(recipe.costGold * hearthDiscount));

    if (paymentMode === 'ingredient' && userId) {
      await removeFromInventory(userId, recipe.ingredientId, 1);
      await refreshPantry();
    } else if (paymentMode === 'gold') {
      if (playerGold < goldCost) {
        toast({
          title: 'Insufficient gold',
          description: `You need ${goldCost} gold for ingredients.`,
          variant: 'destructive',
        });
        return;
      }
      await addToCharacterStat('gold', -goldCost, 'castle-kitchen-cook');
    }

    const prevMasterwork = castleState.kitchen.masterworkCounts?.[recipe.id] || 0;
    const goldenMult = prevMasterwork >= 3 ? 1.25 : 1.0;
    const bonusMult = (isMasterwork ? 2.0 : 1.0) * goldenMult;

    if (recipe.effect === 'dungeon_potion') {
      const qty = isMasterwork ? 2 : 1;
      try {
        await fetchWithAuth('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ itemId: 'potion-health', quantity: qty }),
        });
      } catch {}
      toast({
        title: isMasterwork ? 'Masterwork ration packed' : 'Ration packed',
        description: `Added +${qty} Health ${qty === 1 ? 'potion' : 'potions'} to your Dungeon pack.`,
      });
    } else if (recipe.effect === 'hearth_comfort') {
      const xpGain = Math.round(60 * bonusMult);
      const goldGain = Math.round(40 * bonusMult);
      await addToCharacterStat('experience', xpGain, 'castle-kitchen-broth');
      await addToCharacterStat('gold', goldGain, 'castle-kitchen-broth');
      toast({
        title: isMasterwork ? 'Masterwork broth served' : 'Hearth broth served',
        description: `Earned +${xpGain} exp and +${goldGain} gold.`,
      });
    } else if (recipe.effect === 'pet_affection') {
      const xpGain = Math.round(35 * bonusMult);
      await addToCharacterStat('experience', xpGain, 'castle-kitchen-tart');
      if (isMasterwork) {
        useCitizensStore.setState({ isSleepy: false });
      }
      toast({
        title: isMasterwork ? 'Masterwork tart baked' : 'Apple tart baked',
        description: `Your guardian pet loved it: +${isMasterwork ? 24 : 12}% affection and +${xpGain} exp.`,
      });
    } else {
      const xpGain = Math.round(50 * bonusMult);
      const virtueGain = Math.round(15 * bonusMult);
      await addToCharacterStat('experience', xpGain, 'castle-kitchen-feast');
      const virtues =
        ((await getUserPreference('house_cup_virtues')) as Record<string, number> | null) || {};
      virtues['honor'] = (virtues['honor'] || 0) + virtueGain;
      await setUserPreference('house_cup_virtues', virtues);
      toast({
        title: isMasterwork ? 'Masterwork feast shared' : 'Feast shared',
        description: `Fellowship cheered: +${virtueGain} Honor virtue and +${xpGain} exp.`,
      });
    }

    refreshPlayerStats();

    const nextMasterworkCounts = {
      ...(castleState.kitchen.masterworkCounts || {}),
      ...(isMasterwork ? { [recipe.id]: prevMasterwork + 1 } : {}),
    };

    await updateAndPersist({
      ...castleState,
      kitchen: {
        cookedTodayCount: castleState.kitchen.cookedTodayCount + 1,
        lastCookedDate: todayKey,
        totalDishesCooked: castleState.kitchen.totalDishesCooked + 1,
        masterworkCounts: nextMasterworkCounts,
      },
    });
  };

  const activeRoomUnlocked = isCastleRoomUnlocked(activeRoom, playerLevel);
  const lockedRule =
    activeRoom !== 'reading-room' ? CASTLE_ROOM_UNLOCKS[activeRoom] : null;

  return (
    <div className="min-h-screen bg-[#08090c] text-stone-100 pb-24">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-300 tracking-tight">
            Castle of Valoreth
          </h1>
          <PageGuide {...getPageGuideProps('castle')} />
        </div>
        <CastleInteractiveScene
          activeRoom={activeRoom}
          playerLevel={playerLevel}
          onSelectRoom={handleSelectPublicRoom}
        />

        {!activeRoomUnlocked && lockedRule ? (
          <Card className="bg-zinc-950/90 border-stone-700/80 p-6 sm:p-8 rounded-2xl space-y-5 text-center max-w-xl mx-auto shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-stone-900 border border-stone-700 flex items-center justify-center mx-auto text-stone-400">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-amber-400">
                Restored in Chapter {lockedRule.chapterId} · Level {lockedRule.requiredLevel}
              </div>
              <h2 className="text-xl font-serif font-bold text-amber-200">
                {lockedRule.chapterTitle}
              </h2>
              <p className="text-sm font-sans text-stone-400 leading-relaxed">
                {lockedRule.restorationLore}
              </p>
            </div>
            <div className="space-y-1.5 max-w-sm mx-auto">
              <div className="flex justify-between text-xs font-mono text-stone-400">
                <span>Your level</span>
                <span className="text-amber-300">
                  Level {playerLevel} / {lockedRule.requiredLevel}
                </span>
              </div>
              <Progress
                value={Math.min(100, Math.round((playerLevel / lockedRule.requiredLevel) * 100))}
                className="h-2 bg-stone-900"
              />
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/chronicle')}
                className="rounded-xl"
              >
                <BookOpen className="w-4 h-4" />
                <span>View story in Tales</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleSelectPublicRoom('courtyard')}
                className="rounded-xl"
              >
                Return to courtyard
              </Button>
            </div>
          </Card>
        ) : (
          <>
            {activeRoom === 'courtyard' && (
              <CastleCourtyardRoom
                castleState={castleState}
                completedTodayCount={completedTodayCount}
                hasWellnessOrVitalityToday={hasWellnessOrVitalityToday}
                onRingBell={handleRingBell}
                onNavigateRoom={handleSelectPublicRoom}
                onTossFountainCoin={handleTossFountainCoin}
              />
            )}

            {activeRoom === 'throne' && (
              <CastleThroneRoom
                castleState={castleState}
                playerLevel={playerLevel}
                onProclaimDecree={handleProclaimDecree}
                onResolveDilemma={handleResolveDilemma}
                onOpenSecretFireplace={handleOpenSecretFireplace}
                onInspectThrones={handleInspectThrones}
              />
            )}

            {activeRoom === 'reading-room' && (
              <CastleHiddenReadingRoom
                castleState={castleState}
                dailyQuests={dailyQuests}
                hasKnowledgeOrWellnessToday={hasKnowledgeOrWellnessToday}
                onReturnToThrone={() => handleSelectPublicRoom('throne')}
                onSetHearthOath={handleSetHearthOath}
                onLogHearthOathDay={handleLogHearthOathDay}
                onSolveVaultCipher={handleSolveVaultCipher}
                onPullDustyTome={handlePullDustyTome}
              />
            )}

            {activeRoom === 'astronomy' && (
              <CastleAstronomyTower
                castleState={castleState}
                completedTodayCount={completedTodayCount}
                onLightNextStar={handleLightNextStar}
                onPeerTelescope={handlePeerTelescope}
              />
            )}

            {activeRoom === 'cellar' && (
              <CastleWineCellar
                castleState={castleState}
                playerGold={playerGold}
                playerLevel={playerLevel}
                completedTodayCount={completedTodayCount}
                pantryCounts={pantryCounts}
                onSealCask={handleSealCask}
                onUncorkCask={handleUncorkCask}
                onAerateCask={handleAerateCask}
                onInfuseCask={handleInfuseCask}
                onKnockOldBarrel={handleKnockOldBarrel}
              />
            )}

            {activeRoom === 'kitchen' && (
              <CastleKitchen
                castleState={castleState}
                playerGold={playerGold}
                pantryCounts={pantryCounts}
                hasWellnessOrVitalityToday={hasWellnessOrVitalityToday}
                onCookDish={handleCookDish}
                onPeekCauldron={handlePeekCauldron}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function CastlePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#08090c] flex items-center justify-center text-amber-300 font-serif text-sm">
          Opening the gates of Valoreth Castle...
        </div>
      }
    >
      <CastlePageContent />
    </Suspense>
  );
}
