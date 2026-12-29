"use client"

import { logger } from "@/lib/logger";

import { useEffect, useState, useCallback, useRef } from "react"
import { useLocalStorage } from "@/lib/hooks/use-local-storage"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { Tile, TileType, Tile as TileInventoryItem } from '@/types/core-interfaces'
import { MapGrid } from '../components/MapGrid'
import { Switch } from "@/components/ui/switch"
import { useUser } from '@clerk/nextjs'
import { useAuth } from '@clerk/nextjs'
import React from "react"
import { createTileFromNumeric, numericToTileType, tileTypeToNumeric } from "@/lib/grid-loader"
import { Card, CardContent } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { X, Hammer, Move, Package, Trash2, RotateCcw, PlusCircle, MoreVertical, Users, Compass, Tent, ShieldCheck, Crown, Loader2, Map, Sparkles } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useRouter, useSearchParams } from 'next/navigation'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { gainGold, spendGold } from '@/lib/gold-manager'
import {
    generateDailyWanderingEncounters,
    getLocalDateKey,
    type WanderingEncounter,
    type EncounterChoice,
} from '@/lib/realm-wandering-encounters'
import {
    generateRealmTaleSpawns,
    getUndiscoveredAnimalTale,
} from '@/lib/realm-tale-encounters'
import {
    getCompletedStories,
    syncCompletedStoriesFromCloud,
    type StoryAdventure,
} from '@/lib/storybook-manager'
import { gainExperience } from '@/lib/experience-manager'
import { useCreatureStore } from '@/stores/creatureStore'
import { useCitizensStore } from '@/stores/citizensStore'
import { CollectibleRune } from '@/components/runes/collectible-rune'
import { getLandmarkPlaque, type LandmarkPlaque } from '@/lib/settlement-lore'
import { generateMysteryEvent, handleEventOutcome } from '@/lib/mystery-events'
import { cn } from "@/lib/utils"
import Image from 'next/image'
import { getUserPreference, setUserPreference } from "@/lib/user-preferences-manager"

import dynamic from 'next/dynamic';
const TileInventory = dynamic(() => import('@/components/tile-inventory').then(m => m.TileInventory), { ssr: false });
const DungeonModal = dynamic(() => import('@/components/dungeon-modal').then(m => m.DungeonModal), { ssr: false });
const RealmEventModal = dynamic(() => import('@/components/realm-event-modal').then(m => m.RealmEventModal), { ssr: false });
const AbbeyModal = dynamic(() => import('@/components/kingdom/abbey-modal').then(m => m.AbbeyModal), { ssr: false });
const TravelingBardWidget = dynamic(() => import('@/components/traveling-bard-modal').then(m => m.TravelingBardWidget), { ssr: false });
const KingdomSummaryModal = dynamic(() => import('@/components/kingdom-summary-modal').then(m => m.KingdomSummaryModal), { ssr: false });
const StorybookModal = dynamic(() => import('@/components/storybook/storybook-modal').then(m => m.StorybookModal), { ssr: false });
const SeasonalShrineModal = dynamic(() => import('@/components/realm/SeasonalShrineModal').then(m => m.SeasonalShrineModal), { ssr: false });
import { getRareTileByType, type RareTile } from '@/lib/rare-tiles-manager';
import { getUserScopedItem, setUserScopedItem } from '@/lib/user-scoped-storage';
import { getCharacterStats, updateCharacterStats, fetchFreshCharacterStats, addToCharacterStat } from '@/lib/character-stats-service';
import { addToInventory } from '@/lib/inventory-manager';
import { addTileToInventory } from '@/lib/tile-inventory-manager';
import { MonsterSpawn, MonsterType } from '@/types/monsters';
import { checkMonsterSpawn, spawnMonsterOnTile, getMonsterAchievementId } from '@/lib/monster-spawn-manager';
import { RealmAnimationWrapper } from '@/components/realm-animation-wrapper';
import { HeaderSection } from '@/components/HeaderSection';
import { RealmInteractiveScene, type RealmHotspotAction } from '@/components/realm/RealmInteractiveScene';
import { PageGuide } from '@/components/page-guide';
import { LoadingScreen } from '@/components/loading-screen';
import RealmLoading from './loading';


// Import realm utilities and constants
import {
    GRID_COLS,
    INITIAL_ROWS,
    EXPANSION_INCREMENT,
    defaultTile,
    getTileImage,
    createBaseGrid,
    INITIAL_POS
} from './realm-utils';

// Import new custom hooks
import { useRealmAnimals } from '@/hooks/use-realm-animals';
import { useRealmPassiveRewards } from '@/hooks/use-realm-passive-rewards';
import { useRealmGridManager } from '@/hooks/use-realm-grid-manager';
import { useRealmInventory } from '@/hooks/use-realm-inventory';
import { getResolvedLocationName } from '@/lib/location-names';

// Import new data loaders hook

import { useDataLoaders } from '@/hooks/use-data-loaders';
import { useAchievementUnlock } from '@/hooks/use-achievement-unlock';
import { useWeather } from '@/hooks/use-weather';

import { useSound, SOUNDS } from "@/lib/sound-manager"
import { TEXT_CONTENT } from "@/lib/text-content"


// Dynamic imports for performance optimization


const MonsterBattle = dynamic(() => import('@/components/monster-battle').then(mod => ({ default: mod.MonsterBattle })), {
    ssr: false,
    loading: () => null
});
// Import the ErrorBoundary component
import { MedievalErrorBoundary } from "@/components/medieval-error-boundary";


const EnterLocationModal = dynamic(() => import('@/components/enter-location-modal').then(mod => ({ default: mod.EnterLocationModal })), {
    ssr: false
});
const MysteryEventModal = dynamic(() => import('@/components/mystery-event-modal').then(mod => ({ default: mod.MysteryEventModal })), {
    ssr: false
});

const AnimalInteractionModal = dynamic(() => import('@/components/animal-interaction-modal').then(mod => ({ default: mod.AnimalInteractionModal })), {
    ssr: false
});
const SewerPipesModal = dynamic(() => import('@/components/minigames/SewerPipesModal').then(mod => ({ default: mod.SewerPipesModal })), {
    ssr: false
});
const PenguinIceSlideModal = dynamic(() => import('@/components/minigames/PenguinIceSlideModal').then(mod => ({ default: mod.PenguinIceSlideModal })), {
    ssr: false
});
const JoustingTournamentModal = dynamic(() => import('@/components/jousting-modal').then(mod => ({ default: mod.JoustingTournamentModal })), {
    ssr: false
});
const SiegeBattleshipModal = dynamic(() => import('@/components/siege-battleships-modal').then(mod => ({ default: mod.SiegeBattleshipModal })), {
    ssr: false
});

// Utilities and constants (GRID_COLS, INITIAL_ROWS, defaultTile, etc.) moved to realm-utils.ts

const loadInitialGridFromCSV = async (): Promise<Tile[][]> => {
    try {
        const response = await fetch('/data/initial-grid.csv');
        if (!response.ok) throw new Error("CSV not found");
        const csvText = await response.text();
        const lines = csvText.trim().split('\n');
        const gridData = lines.slice(1).map(line =>
            line.split(',').map(num => parseInt(num.trim(), 10))
        );
        return gridData.map((row, y) =>
            row.map((numeric, x) => createTileFromNumeric(numeric, x, y))
        );
    } catch (error) {
        logger.error('Failed to load initial grid from CSV, using default:', error);
        return createBaseGrid();
    }
};

// (Helper getAdjacentPositions moved to realm-utils.ts)

function assignTile(row: Tile[], x: number, tile: Tile) {
    row[x] = {
        ...tile,
        type: 'grass',
        name: 'Grass',
        image: '/images/tiles/grass-tile.webp',
        isVisited: true,
    };
}

// --- Creature achievement requirement mapping ---
// (Moved to realm-utils.ts)

export default function RealmPage() {
    return (
        <React.Suspense fallback={<RealmLoading />}>
            <RealmPageContent />
        </React.Suspense>
    );
}

function RealmPageContent() {
    const { toast } = useToast();
    const { user, isLoaded: isClerkLoaded } = useUser();
    const { getToken } = useAuth();
    const userId = user?.id;
    const searchParams = useSearchParams();
    const visitUserId = searchParams?.get('visit');
    const isVisiting = !!visitUserId && visitUserId !== userId;
    const isGuest = !user;
    const router = useRouter();
    const { discoverCreature } = useCreatureStore();
    const {
        loadGridData,
        saveGridData,
        loadCharacterPosition,
        saveCharacterPosition,
        loadTileInventory,
        saveTileInventory
    } = useDataLoaders();
    const { unlockAchievement } = useAchievementUnlock();
    const { playSound } = useSound();
    const { weather, setWeather } = useWeather();
    const weatherRef = useRef(weather);
    const lastMoveTimeRef = useRef(0);

    // Sync weather ref
    useEffect(() => {
        weatherRef.current = weather;
    }, [weather]);

    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        setIsMounted(true);
    }, []);

    // --- Realm State Management via Hooks ---
    const {
        grid, setGrid,
        isLoading,
        saveStatus,
        characterPosition, setCharacterPosition,
        expansions, expandMap, expandMapByRows,
        autoSave, setAutoSave,
        gridInitialized,
        userPlacedTilesRef,
        recordTilePlacement
    } = useRealmGridManager(userId, isMounted);

    const {
        inventory,
        inventoryAsItems,
        setInventoryAsItems,
        updateTileQuantity
    } = useRealmInventory(userId, isMounted);

    // Animal interaction modal state
    const [lastPlacement, setLastPlacement] = useState<{ x: number; y: number; previousTile: Tile; placedType: string } | null>(null);
    const [animalInteractionModal, setAnimalInteractionModal] = useState<{
        isOpen: boolean;
        animalType: 'horse' | 'sheep' | 'penguin' | 'eagle';
        animalName: string;
    } | null>(null);

    // Minigame modal states
    const [sewerModalOpen, setSewerModalOpen] = useState(false);
    const [penguinSlideModalOpen, setPenguinSlideModalOpen] = useState(false);
    const [joustModalOpen, setJoustModalOpen] = useState(false);
    const [catapultModalOpen, setCatapultModalOpen] = useState(false);
    const sewerModalOpenRef = useRef(sewerModalOpen);
    useEffect(() => { sewerModalOpenRef.current = sewerModalOpen; }, [sewerModalOpen]);
    const penguinSlideModalOpenRef = useRef(penguinSlideModalOpen);
    useEffect(() => { penguinSlideModalOpenRef.current = penguinSlideModalOpen; }, [penguinSlideModalOpen]);
    const realmMapAnchorRef = useRef<HTMLDivElement>(null);

    const scrollRealmMapIntoView = useCallback(() => {
        if (typeof window === 'undefined' || !realmMapAnchorRef.current) return;
        const rect = realmMapAnchorRef.current.getBoundingClientRect();
        if (Math.abs(rect.top) > 40) {
            window.scrollTo({
                top: Math.max(0, window.scrollY + rect.top),
                behavior: 'smooth',
            });
        }
    }, []);

    useEffect(() => {
        const handleOpenSewer = () => setSewerModalOpen(true);
        const handleOpenPenguin = () => setPenguinSlideModalOpen(true);
        const handleOpenJoust = () => setJoustModalOpen(true);
        const handleOpenCatapult = () => setCatapultModalOpen(true);
        const handleOpenAnimalInteraction = (e: Event) => {
            const customEvent = e as CustomEvent;
            if (customEvent.detail) {
                const animalType = (customEvent.detail.animalType || 'penguin') as 'horse' | 'sheep' | 'penguin' | 'eagle';
                const undiscoveredTale = !isVisiting
                    ? getUndiscoveredAnimalTale(animalType, getCompletedStories().map((r) => r.storyId))
                    : null;
                if (undiscoveredTale) {
                    setActiveRealmTale(undiscoveredTale);
                    return;
                }
                setAnimalInteractionModal({
                    isOpen: true,
                    animalType,
                    animalName: customEvent.detail.animalName || 'Penguino',
                });
            }
        };
        window.addEventListener('open-sewer-minigame', handleOpenSewer);
        window.addEventListener('open-penguin-minigame', handleOpenPenguin);
        window.addEventListener('open-jousting-minigame', handleOpenJoust);
        window.addEventListener('open-catapult-siege-minigame', handleOpenCatapult);
        window.addEventListener('open-animal-interaction', handleOpenAnimalInteraction);
        return () => {
            window.removeEventListener('open-sewer-minigame', handleOpenSewer);
            window.removeEventListener('open-penguin-minigame', handleOpenPenguin);
            window.removeEventListener('open-jousting-minigame', handleOpenJoust);
            window.removeEventListener('open-catapult-siege-minigame', handleOpenCatapult);
            window.removeEventListener('open-animal-interaction', handleOpenAnimalInteraction);
        };
    }, []);

    // Hidden long-press 3-row expansion (500,000 gold, no guiding text)
    const SECRET_EXPANSION_COST = 500_000;
    const SECRET_EXPANSION_ROWS = 3;
    const [showSecretExpandModal, setShowSecretExpandModal] = useState(false);
    const [isPurchasingSecretExpand, setIsPurchasingSecretExpand] = useState(false);
    const expandHoldTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const suppressExpandClickRef = useRef(false);

    const cancelExpandHold = () => {
        if (expandHoldTimerRef.current) {
            clearTimeout(expandHoldTimerRef.current);
            expandHoldTimerRef.current = null;
        }
    };

    const handleExpandPointerDown = () => {
        cancelExpandHold();
        expandHoldTimerRef.current = setTimeout(() => {
            suppressExpandClickRef.current = true;
            setShowSecretExpandModal(true);
        }, 650);
    };

    const handleExpandClick = () => {
        if (suppressExpandClickRef.current) {
            suppressExpandClickRef.current = false;
            return;
        }
        if (canExpand) {
            expandMap();
        }
    };

    const handleConfirmSecretExpand = async () => {
        if (isPurchasingSecretExpand) return;
        const freshStats = getCharacterStats();
        if ((freshStats?.gold || 0) < SECRET_EXPANSION_COST) {
            toast({
                title: "Not enough gold",
                description: `You need ${SECRET_EXPANSION_COST.toLocaleString()} gold to chart 3 extra rows.`,
                variant: "destructive",
            });
            return;
        }
        setIsPurchasingSecretExpand(true);
        try {
            const paid = await spendGold(SECRET_EXPANSION_COST, 'realm-secret-expansion');
            if (!paid) {
                toast({
                    title: "Expansion failed",
                    description: "Could not complete the gold payment. Please try again.",
                    variant: "destructive",
                });
                return;
            }
            await expandMapByRows(SECRET_EXPANSION_ROWS);
            setShowSecretExpandModal(false);
        } finally {
            setIsPurchasingSecretExpand(false);
        }
    };

    // Daily Wandering Encounters (strict local-midnight reset, persisted locally + cross-device)
    const todayEncounterDate = getLocalDateKey();
    const [claimedEncounterIds, setClaimedEncounterIds] = useState<string[]>([]);
    const [activeWanderingEncounter, setActiveWanderingEncounter] = useState<WanderingEncounter | null>(null);
    const [encounterOutcome, setEncounterOutcome] = useState<EncounterChoice | null>(null);

    useEffect(() => {
        if (!userId || typeof window === 'undefined') return;
        let cancelled = false;
        const storageKey = `realm_encounters_claimed_${userId}_${todayEncounterDate}`;
        try {
            const localRaw = localStorage.getItem(storageKey);
            if (localRaw) {
                const parsed = JSON.parse(localRaw);
                if (Array.isArray(parsed)) setClaimedEncounterIds(parsed.map(String));
            }
        } catch {}

        getUserPreference('realm_encounters_claimed')
            .then((prefVal: any) => {
                if (cancelled) return;
                if (prefVal && prefVal.date === todayEncounterDate && Array.isArray(prefVal.ids)) {
                    setClaimedEncounterIds((prev) => Array.from(new Set([...prev, ...prefVal.ids.map(String)])));
                }
            })
            .catch(() => {});

        return () => { cancelled = true; };
    }, [userId, todayEncounterDate]);

    const dailyEncounters = React.useMemo(() => {
        if (!userId || !grid || grid.length === 0) return [];
        return generateDailyWanderingEncounters(grid, userId, todayEncounterDate);
    }, [grid, userId, todayEncounterDate]);

    const unclaimedEncounters = React.useMemo(
        () => dailyEncounters.filter((enc) => !claimedEncounterIds.includes(enc.id)),
        [dailyEncounters, claimedEncounterIds]
    );

    // World-Triggered Creature Tales (walking into creatures on the Realm discovers Tales)
    const [completedTaleIds, setCompletedTaleIds] = useState<string[]>([]);
    const [activeRealmTale, setActiveRealmTale] = useState<StoryAdventure | null>(null);

    useEffect(() => {
        const refreshTales = () => {
            setCompletedTaleIds(getCompletedStories().map((r) => r.storyId));
        };
        refreshTales();
        syncCompletedStoriesFromCloud()
            .then((records) => setCompletedTaleIds(records.map((r) => r.storyId)))
            .catch(() => {});
        window.addEventListener('thrivehaven_story_completed', refreshTales);
        return () => window.removeEventListener('thrivehaven_story_completed', refreshTales);
    }, []);

    const realmTaleSpawns = React.useMemo(() => {
        if (!userId || !grid || grid.length === 0 || isVisiting) return [];
        const avoid = unclaimedEncounters.map((e) => ({ x: e.x, y: e.y }));
        return generateRealmTaleSpawns(grid, userId, completedTaleIds, todayEncounterDate, avoid);
    }, [grid, userId, isVisiting, completedTaleIds, todayEncounterDate, unclaimedEncounters]);

    useEffect(() => {
        if (!characterPosition || activeRealmTale || activeWanderingEncounter || isVisiting) return;
        const match = realmTaleSpawns.find(
            (s) => s.x === characterPosition.x && s.y === characterPosition.y
        );
        if (match) {
            setActiveRealmTale(match.story);
        }
    }, [characterPosition, realmTaleSpawns, activeRealmTale, activeWanderingEncounter, isVisiting]);

    // Trigger wandering encounter automatically when hero walks onto its tile
    useEffect(() => {
        if (!characterPosition || activeWanderingEncounter) return;
        const match = unclaimedEncounters.find(
            (enc) => enc.x === characterPosition.x && enc.y === characterPosition.y
        );
        if (match) {
            setEncounterOutcome(null);
            setActiveWanderingEncounter(match);
        }
    }, [characterPosition, unclaimedEncounters, activeWanderingEncounter]);

    const handleResolveWanderingEncounter = async (choice: EncounterChoice) => {
        if (!activeWanderingEncounter || encounterOutcome) return;
        const encId = activeWanderingEncounter.id;

        const nextClaimed = Array.from(new Set([...claimedEncounterIds, encId]));
        setClaimedEncounterIds(nextClaimed);
        setEncounterOutcome(choice);

        if (userId && typeof window !== 'undefined') {
            try {
                localStorage.setItem(
                    `realm_encounters_claimed_${userId}_${todayEncounterDate}`,
                    JSON.stringify(nextClaimed)
                );
            } catch {}
            setUserPreference('realm_encounters_claimed', {
                date: todayEncounterDate,
                ids: nextClaimed,
            }).catch(() => {});
        }

        if (choice.gold > 0) gainGold(choice.gold, 'realm-encounter', { silent: true });
        if (choice.xp > 0) gainExperience(choice.xp, 'realm-encounter');
        if (choice.item && userId) {
            await addToInventory(userId, {
                id: choice.item.id,
                name: choice.item.name,
                image: choice.item.image,
                type: choice.item.type,
                category: choice.item.type,
                rarity: choice.item.rarity,
                quantity: choice.item.quantity,
            } as any).catch(() => {});
        }
    };

    // Realm Tax Collection State (1-hour cooldown, persisted locally + cross-device)
    const REALM_TAX_COOLDOWN_MS = 60 * 60 * 1000;
    const [showRealmSummaryModal, setShowRealmSummaryModal] = useState(false);
    const [realmSummaryRewards, setRealmSummaryRewards] = useState<any[]>([]);
    const [realmLastTaxCollectedAt, setRealmLastTaxCollectedAt] = useState<number | null>(null);
    const [realmTaxNow, setRealmTaxNow] = useState<number>(() => Date.now());

    useEffect(() => {
        if (!userId || typeof window === 'undefined') return;
        let cancelled = false;
        const storageKey = `realm_tax_last_collected_${userId}`;
        try {
            const localRaw = localStorage.getItem(storageKey);
            const localTs = localRaw ? Number(localRaw) : 0;
            if (Number.isFinite(localTs) && localTs > 0) {
                setRealmLastTaxCollectedAt(localTs);
            }
        } catch {}

        getUserPreference('realm_tax_last_collected')
            .then((prefVal) => {
                if (cancelled) return;
                const remoteTs = Number(prefVal);
                if (Number.isFinite(remoteTs) && remoteTs > 0) {
                    setRealmLastTaxCollectedAt((prev) => Math.max(prev || 0, remoteTs));
                }
            })
            .catch(() => {});

        return () => { cancelled = true; };
    }, [userId]);

    useEffect(() => {
        const timer = setInterval(() => setRealmTaxNow(Date.now()), 30_000);
        return () => clearInterval(timer);
    }, []);

    const realmTaxRemainingMs = realmLastTaxCollectedAt
        ? Math.max(0, REALM_TAX_COOLDOWN_MS - (realmTaxNow - realmLastTaxCollectedAt))
        : 0;
    const isRealmTaxReady = realmTaxRemainingMs === 0;
    const realmTaxRemainingMinutes = Math.ceil(realmTaxRemainingMs / 60_000);

    const realmSettlementTiles = React.useMemo(() => {
        if (!grid || !grid.length) return [];
        const settlements: Tile[] = [];
        grid.forEach(row => {
            row.forEach(tile => {
                if (!tile) return;
                const tType = (tile.type ? String(tile.type) : '').toLowerCase();
                const tName = (tile.name || '').toLowerCase();
                if (tType === 'grass' || tType === 'water' || tType === 'tree') return;
                if (
                    tType.includes('city') || tType.includes('town') || tType.includes('abbey') ||
                    tType.includes('settlement') || tType.includes('village') || tType.includes('hamlet') ||
                    tType.includes('castle') || tType.includes('manor') || tType.includes('monastery') ||
                    tType.includes('church') || tType.includes('farm') || tType.includes('house') ||
                    tName.includes('city') || tName.includes('town') || tName.includes('abbey') ||
                    tName.includes('settlement') || tName.includes('village')
                ) {
                    settlements.push(tile);
                }
            });
        });
        return settlements;
    }, [grid]);

    const handleCollectRealmTaxes = async () => {
        if (!isRealmTaxReady) {
            toast({
                title: "Realm taxes already collected",
                description: `Next collection will be ready in ${realmTaxRemainingMinutes}m.`,
            });
            return;
        }

        const CITY_POOL = [
            { id: 'material-silver', name: 'Silver Bars', image: '/images/items/materials/material-silver.webp', rarity: 'rare' },
            { id: 'material-gold', name: 'Gold Nuggets', image: '/images/items/materials/material-gold.webp', rarity: 'rare' },
            { id: 'material-steel', name: 'Steel Ingots', image: '/images/items/materials/material-steel.webp', rarity: 'uncommon' },
            { id: 'material-crystal', name: 'Essence Crystal', image: '/images/items/materials/material-crystal.webp', rarity: 'rare' },
        ];
        const ABBEY_POOL = [
            { id: 'material-water', name: 'Water', image: '/images/items/materials/material-water.webp', rarity: 'common' },
            { id: 'material-crystal', name: 'Essence Crystal', image: '/images/items/materials/material-crystal.webp', rarity: 'rare' },
            { id: 'material-stone', name: 'Cobblestone', image: '/images/items/materials/material-stone.webp', rarity: 'common' },
        ];
        const TOWN_POOL = [
            { id: 'material-logs', name: 'Wooden Logs', image: '/images/items/materials/material-logs.webp', rarity: 'common' },
            { id: 'material-planks', name: 'Wooden Planks', image: '/images/items/materials/material-planks.webp', rarity: 'common' },
            { id: 'material-stone', name: 'Cobblestone', image: '/images/items/materials/material-stone.webp', rarity: 'common' },
            { id: 'material-steel', name: 'Steel Ingots', image: '/images/items/materials/material-steel.webp', rarity: 'uncommon' },
        ];

        const pickMaterialForTile = (tile?: Tile) => {
            const label = `${tile?.type || ''} ${tile?.name || ''}`.toLowerCase();
            const pool =
                label.includes('city') || label.includes('mega') || label.includes('castle')
                    ? CITY_POOL
                    : label.includes('abbey') || label.includes('monastery') || label.includes('church')
                        ? ABBEY_POOL
                        : TOWN_POOL;
            return pool[Math.floor(Math.random() * pool.length)]!;
        };

        const targets = realmSettlementTiles.length > 0
            ? realmSettlementTiles
            : ([
                { name: 'Grand Citadel Realm District', type: 'city' },
                { name: 'Frontier Abbey & Settlement', type: 'abbey' },
            ] as unknown as Tile[]);

        const rewards = targets.map((tile, idx) => {
            const isLucky = Math.random() < 0.25;
            const goldEarned = isLucky ? 220 : 140;
            const experienceEarned = isLucky ? 40 : 25;
            // Every settlement has a 60% chance to yield a real crafting material (first settlement guaranteed)
            const dropped = idx === 0 || isLucky || Math.random() < 0.6 ? pickMaterialForTile(tile) : undefined;
            return {
                tileName: tile.name || 'Realm settlement',
                goldEarned,
                experienceEarned,
                isLucky,
                itemFound: dropped ? { id: dropped.id, image: dropped.image, name: dropped.name, type: 'material', rarity: dropped.rarity } : undefined
            };
        });

        const now = Date.now();
        setRealmLastTaxCollectedAt(now);
        setRealmTaxNow(now);
        if (userId && typeof window !== 'undefined') {
            try {
                localStorage.setItem(`realm_tax_last_collected_${userId}`, String(now));
            } catch {}
            setUserPreference('realm_tax_last_collected', now).catch(() => {});
        }

        const totalGold = rewards.reduce((sum, r) => sum + r.goldEarned, 0);
        const totalExp = rewards.reduce((sum, r) => sum + r.experienceEarned, 0);

        gainGold(totalGold, 'realm-taxes');
        gainExperience(totalExp, 'realm-taxes');

        // Actually deposit every discovered crafting material into the player's inventory
        if (userId) {
            const groupedItems: Record<string, { id: string; name: string; image: string; rarity: string; quantity: number }> = {};
            rewards.forEach((r) => {
                if (!r.itemFound) return;
                const existing = groupedItems[r.itemFound.id];
                if (existing) {
                    existing.quantity += 1;
                } else {
                    groupedItems[r.itemFound.id] = {
                        id: r.itemFound.id,
                        name: r.itemFound.name,
                        image: r.itemFound.image,
                        rarity: r.itemFound.rarity || 'common',
                        quantity: 1,
                    };
                }
            });

            await Promise.all(
                Object.values(groupedItems).map((item) =>
                    addToInventory(userId, {
                        id: item.id,
                        name: item.name,
                        image: item.image,
                        type: 'material',
                        category: 'material',
                        rarity: item.rarity,
                        quantity: item.quantity,
                    } as any).catch(() => {})
                )
            );
        }

        setRealmSummaryRewards(rewards);
        setShowRealmSummaryModal(true);

        toast({
            title: "Realm taxes collected",
            description: `Harvested +${totalGold.toLocaleString()} gold and +${totalExp.toLocaleString()} XP from ${rewards.length} settlements.`,
        });
    };

    // Scout Expedition State (Point 6)
    interface ScoutExpedition {
        scoutName: string;
        scoutFilename: string;
        destination: 'woods' | 'caves' | 'ruins' | 'weekly-abyss';
        startTime: number;
        endTime: number;
        logs: string[];
        goldCost: number;
        gemCost?: number;
        rewardGold: number;
        rewardItems: Array<{ id: string; name: string; quantity: number; emoji: string }>;
        doubleRewards?: boolean;
    }
    const [isExpeditionModalOpen, setIsExpeditionModalOpen] = useState(false);
    const [activeExpedition, setActiveExpedition] = useState<ScoutExpedition | null>(null);
    const [unlockedCitizensList, setUnlockedCitizensList] = useState<any[]>([]);

    // Load active expedition from localStorage
    useEffect(() => {
        if (typeof window !== "undefined" && userId) {
            const saved = localStorage.getItem(`scout_expedition_${userId}`);
            if (saved) {
                try {
                    setActiveExpedition(JSON.parse(saved));
                } catch (e) {}
            }
        }
    }, [userId]);

    // Load unlocked citizens list
    useEffect(() => {
        const fetchCitizens = async () => {
            if (!userId) return;
            try {
                // Ensure citizens are loaded in citizensStore
                const citizensStore = useCitizensStore.getState();
                await citizensStore.loadCitizens(userId);
                setUnlockedCitizensList(citizensStore.citizens);
            } catch (err) {
                console.error('Failed to load citizens for expeditions:', err);
            }
        };
        if (isExpeditionModalOpen) {
            fetchCitizens();
        }
    }, [userId, isExpeditionModalOpen]);

    // Timer effect to dynamically generate progress logs as time passes
    useEffect(() => {
        if (!activeExpedition || !userId) return;

        const interval = setInterval(() => {
            const now = Date.now();
            const elapsedMs = now - activeExpedition.startTime;
            const durationMs = activeExpedition.endTime - activeExpedition.startTime;
            const progress = Math.min(elapsedMs / durationMs, 1);

            // Generate narrative logs based on progress
            const logSteps = activeExpedition.destination === 'weekly-abyss' ? [
        { limit: 0.1, msg: `${activeExpedition.scoutName} crossed the void threshold into the Realm Core.` },
        { limit: 0.3, msg: `Found a floating field of raw ether gems. Handled with protective runes.` },
        { limit: 0.5, msg: `Bypassed a raging chaotic rift vortex safely.` },
        { limit: 0.7, msg: `Explored a grand celestial treasury sanctuary.` },
        { limit: 0.9, msg: `Loaded the containment pack with deep-core crystal clusters.` },
        { limit: 1.0, msg: `Expedition complete! Scout returned with legendary loot.` },
            ] : [
        { limit: 0.1, msg: `${activeExpedition.scoutName} packed gear and entered the wilderness.` },
        { limit: 0.3, msg: `Encountered a fallen tree blocking the trail, cleared a path.` },
        { limit: 0.5, msg: `Spotted a group of wild creatures. Scout stayed hidden and bypassed them.` },
        { limit: 0.7, msg: `Found ruins from the ancient kingdom. Searched the rubble.` },
        { limit: 0.9, msg: `Located a buried chest! Scout is heading back with the goods.` },
        { limit: 1.0, msg: `Expedition complete! Scout returned safely to the grand citadel.` },
            ];

            const currentLogs = [logSteps[0]!.msg];
            logSteps.slice(1).forEach(step => {
                if (progress >= step.limit) {
                    currentLogs.push(step.msg);
                }
            });

            // Update logs in state if changed
            if (currentLogs.length !== activeExpedition.logs.length) {
                const updated = { ...activeExpedition, logs: currentLogs };
                setActiveExpedition(updated);
                localStorage.setItem(`scout_expedition_${userId}`, JSON.stringify(updated));
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [activeExpedition, userId]);

    const startExpedition = async (scout: any, destination: 'woods' | 'caves' | 'ruins' | 'weekly-abyss') => {
        if (!userId) return;

        let goldCost = 10;
        let gemCost = 0;
        let durationMin = 1; // Default Whispering Woods
        let rewardGold = 25;
        let rewardItems: Array<{ id: string; name: string; quantity: number; emoji: string }> = [];

        if (destination === 'woods') {
            goldCost = 10;
            durationMin = 1; // 1 min for testing/demo
            rewardGold = 25;
            rewardItems = [
                { id: 'material-logs', name: 'Wood Logs', quantity: Math.floor(Math.random() * 2) + 2, emoji: '🪵' }
            ];
        } else if (destination === 'caves') {
            goldCost = 25;
            durationMin = 4 * 60; // 4 hours
            rewardGold = 60;
            rewardItems = [
                { id: 'material-stone', name: 'Stone Blocks', quantity: Math.floor(Math.random() * 2) + 2, emoji: '🪨' },
                { id: 'material-steel', name: 'Steel Sheets', quantity: 1, emoji: '⛓️' }
            ];
        } else if (destination === 'ruins') {
            goldCost = 50;
            durationMin = 8 * 60; // 8 hours
            rewardGold = 120;
            rewardItems = [
                { id: 'material-crystal', name: 'Crystal', quantity: 1, emoji: '🔮' },
                { id: 'material-steel', name: 'Steel Sheets', quantity: Math.floor(Math.random() * 2) + 1, emoji: '⛓️' }
            ];
        } else if (destination === 'weekly-abyss') {
            gemCost = 5;
            durationMin = 7 * 24 * 60; // 7 days (weekly)
            rewardGold = 500;
            rewardItems = [
                { id: 'material-crystal', name: 'Void Crystal', quantity: 5, emoji: '🔮' },
                { id: 'material-steel', name: 'Steel Sheets', quantity: 5, emoji: '⛓️' }
            ];
        }

        if (destination === 'weekly-abyss') {
            if ((characterStats.gems ?? 0) < gemCost) {
                toast({
                    title: "Insufficient Gems",
                    description: `You need ${gemCost} gems to launch this weekly expedition. You have ${characterStats.gems ?? 0} gems.`,
                    variant: "destructive"
                });
                return;
            }
        } else {
            if (characterStats.gold < goldCost) {
                toast({
                    title: "Insufficient Gold",
                    description: `You need ${goldCost} gold to launch this expedition. You have ${characterStats.gold} gold.`,
                    variant: "destructive"
                });
                return;
            }
        }

        try {
            // Deduct cost
            if (destination === 'weekly-abyss') {
                await addToCharacterStat('gems', -gemCost, 'weekly-scout');
            } else {
                await gainGold(-goldCost, 'expedition-cost');
            }
            const stats = getCharacterStats();
            if (stats) setCharacterStats({
                gold: stats.gold ?? 0,
                level: stats.level ?? 1,
                experience: stats.experience ?? 0,
                gems: stats.gems ?? 0
            });

            // Determine if double rewards occur (15% chance)
            const doubleRewards = Math.random() < 0.15;

            const now = Date.now();
            const endTime = now + durationMin * 60 * 1000;
            const newExpedition: ScoutExpedition = {
                scoutName: scout.name,
                scoutFilename: scout.filename,
                destination,
                startTime: now,
                endTime,
                logs: [
                    destination === 'weekly-abyss'
            ? `${scout.name} crossed the void threshold into the Realm Core.`
            : `${scout.name} packed gear and entered the wilderness.`
                ],
                goldCost,
                gemCost,
                rewardGold,
                rewardItems,
                doubleRewards
            };

            setActiveExpedition(newExpedition);
            localStorage.setItem(`scout_expedition_${userId}`, JSON.stringify(newExpedition));

            toast({
        title: "Expedition Launched!",
                description: `${scout.name} has set off for the ${
                    destination === 'woods' ? 'Whispering Woods' : 
                    destination === 'caves' ? 'Shimmering Caves' : 
                    destination === 'ruins' ? 'Forgotten Ruins' : 'Realm Core Abyss'
        }.${doubleRewards ? " Good fortune follows them (Double Rewards active)!" : ""}`,
            });
        } catch (err) {
            console.error('Failed to launch expedition:', err);
        }
    };

    const claimExpeditionRewards = async () => {
        if (!activeExpedition || !userId) return;

        try {
            // Check double rewards
            const multiplier = activeExpedition.doubleRewards ? 2 : 1;
            const finalGold = activeExpedition.rewardGold * multiplier;
            const finalXp = 50 * multiplier;
            
            // Award Gold
            await gainGold(finalGold, 'expedition-reward');
            
            // Award XP
            await gainExperience(finalXp, 'expedition-reward');

            // Add items to inventory
            const claimedItems = [];
            for (const item of activeExpedition.rewardItems) {
                const finalItem = {
                    ...item,
                    quantity: item.quantity * multiplier
                };
                await addToInventory(userId, finalItem as any);
                claimedItems.push(finalItem);
            }

            // Sync stats
            const stats = getCharacterStats();
            if (stats) setCharacterStats({
                gold: stats.gold ?? 0,
                level: stats.level ?? 1,
                experience: stats.experience ?? 0,
                gems: stats.gems ?? 0
            });

            toast({
        title: activeExpedition.doubleRewards ? "Scout Returned! DOUBLE REWARDS!" : "Scout Returned!",
                description: `Expedition complete! Received +${finalGold} Gold, +${finalXp} XP, and resources: ${claimedItems.map(i => `${i.quantity}x ${i.name} ${i.emoji}`).join(', ')}.${activeExpedition.doubleRewards ? " (Double rewards applied!)" : ""}`,
                className: "bg-zinc-900 border-amber-500/50 border text-white shadow-2xl"
            });

            // Dispatch inventory update
            window.dispatchEvent(new Event('character-inventory-update'));

            // Clear state
            setActiveExpedition(null);
            localStorage.removeItem(`scout_expedition_${userId}`);
        } catch (err) {
            console.error('Failed to claim rewards:', err);
        }
    };

    const [availableFood, setAvailableFood] = useState<any[]>([]);

    const fetchFoodForAnimal = useCallback(async () => {
        try {
            const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
            const res = await fetchWithAuth('/api/inventory?category=food');
            let foodList = [];
            if (res.ok) {
                const data = await res.json();
                foodList = data.data || [];
            }

            // Check tile inventory for Water
            if (userId) {
                const { loadTileInventory } = await import('@/lib/data-loaders');
                const tileInv = await loadTileInventory(userId);
                if (tileInv && typeof tileInv === 'object') {
                    const waterItem = tileInv['water'] || tileInv['material-water'];
                    if (waterItem && waterItem.quantity > 0) {
                        foodList.push({
                            id: 'material-water',
                            name: 'Water',
                            quantity: waterItem.quantity,
                            emoji: '💧'
                        });
                    }
                }
            }

            setAvailableFood(foodList);
        } catch (err) {
            logger.error('Failed to fetch food for animal:', err);
        }
    }, [userId]);

    const openAnimalOrTale = useCallback((modal: { isOpen: boolean; animalType: 'horse' | 'sheep' | 'penguin' | 'eagle'; animalName: string } | null) => {
        if (modal?.isOpen && !isVisiting) {
            const undiscoveredTale = getUndiscoveredAnimalTale(
                modal.animalType,
                getCompletedStories().map((r) => r.storyId)
            );
            if (undiscoveredTale) {
                setActiveRealmTale(undiscoveredTale);
                return;
            }
        }
        setAnimalInteractionModal(modal);
    }, [isVisiting]);

    const {
        horsePos, eaglePos, isHorsePresent, isPenguinPresent, penguinPos,
        sheepPos, isSheepPresent, horseCaught, sheepCaught, penguinCaught,
        handleAnimalInteraction, setIsPenguinPresent
    } = useRealmAnimals(grid, isMounted, characterPosition, openAnimalOrTale);

    const handleAnimalFeed = async (animalType: string, itemId: string) => {
        try {
            const defId = animalType === 'sheep' ? '901' : animalType === 'horse' ? '902' : '903';
            const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
            const res = await fetchWithAuth('/api/creatures/interact', {
                method: 'POST',
                body: JSON.stringify({
                    definitionId: defId,
                    action: 'feed',
                    itemId
                })
            });

            if (res.ok) {
                const data = await res.json();
                toast({
          title: "Animal Fed!",
                    description: data.message,
                });
                if (animalType === 'penguin') {
                    setIsPenguinPresent(false);
                }
                setAnimalInteractionModal(null);
                // Refresh character stats to show buff if we add that later
                window.dispatchEvent(new CustomEvent('character-stats-update'));
            } else {
                toast({ title: "Error", description: "Failed to feed animal", variant: "destructive" });
            }
        } catch (err) {
            logger.error('Error feeding animal:', err);
        }
    };

    useEffect(() => {
        if (animalInteractionModal?.isOpen) {
            fetchFoodForAnimal();
        }
    }, [animalInteractionModal?.isOpen, fetchFoodForAnimal]);

    const {
        passiveRewards,
        handleCollectRewards
    } = useRealmPassiveRewards(grid, isMounted);

    // Track visit for New Player Checklist
    useEffect(() => {
        if (user) {
            setUserPreference('onboarding_realm_visited', true)
        }
    }, [user])

    const [showInventory, setShowInventory] = useState(false);
    const [selectedTile, setSelectedTile] = useState<TileInventoryItem | null>(null);
    const [mobileNudgeCoord, setMobileNudgeCoord] = useState<{ x: number; y: number } | null>(null);
    const [gameMode, setGameMode] = useState<'build' | 'move' | 'destroy'>('move');
    const [hasVisitedRealm, setHasVisitedRealm] = useState(false);
    const [modalState, setModalState] = useState<{ isOpen: boolean; locationType: 'city' | 'town'; locationName: string } | null>(null);
    const [shouldRevealImage, setShouldRevealImage] = useState(true);

    const [isIntroPlaying, setIsIntroPlaying] = useState(false);

    // Monster battle state
    const [battleOpen, setBattleOpen] = useState(false);
    const [currentMonster, setCurrentMonster] = useState<MonsterType>('dragon');

    // Tile size state for animal positioning
    const [tileSize, setTileSize] = useState(80);

    const [activeEvent, setActiveEvent] = useState<string | null>(null);
    const [pyramidEvent, setPyramidEvent] = useState<{ open: boolean; success: boolean } | null>(null);
    // Keep mobile placement nudge coord aligned when a tile is selected
    useEffect(() => {
        if (selectedTile) {
            setMobileNudgeCoord(prev => prev ?? { x: characterPosition.x, y: characterPosition.y });
        } else {
            setMobileNudgeCoord(null);
        }
    }, [selectedTile, characterPosition.x, characterPosition.y]);

    const [abbeyEventOpen, setAbbeyEventOpen] = useState(false);
    const [landmarkPlaque, setLandmarkPlaque] = useState<LandmarkPlaque | null>(null);
    const [wellEvent, setWellEvent] = useState<{ open: boolean; pact: any; availableHabits: any[]; loading: boolean } | null>(null);
    const [selectedWellCategory, setSelectedWellCategory] = useState<string>('all');
    const [sphinxEvent, setSphinxEvent] = useState<{ open: boolean; blocked: boolean; completedCount: number } | null>(null);
    const prevPositionRef = useRef({ x: INITIAL_POS.x, y: INITIAL_POS.y });

    useEffect(() => {
        if (!grid.length) return;
        const currentTile = grid[characterPosition.y]?.[characterPosition.x];
        if (currentTile && currentTile.type !== 'sphinx-gates') {
            prevPositionRef.current = { x: characterPosition.x, y: characterPosition.y };
        }
    }, [characterPosition, grid]);
    const [castleEvent, setCastleEvent] = useState<{ open: boolean, result?: string, reward?: string } | null>(null);
    const [dungeonEvent, setDungeonEvent] = useState<{ open: boolean, questionIndex: number, score: number, prevNumber: number, questions: { fact: string, number: number }[], result?: string } | null>(null);
    const [caveEvent, setCaveEvent] = useState<{ open: boolean, result?: string } | null>(null);
    const [mysteryEvent, setMysteryEvent] = useState<{ open: boolean, event: any, choice?: string } | null>(null);
    const [castleDiceRolling, setCastleDiceRolling] = useState(false);
    const [castleDiceValue, setCastleDiceValue] = useState<number | null>(null);
    const [lastMysteryTile, setLastMysteryTile] = useState<{ x: number; y: number } | null>(null);
    const [mysteryEventCompleted, setMysteryEventCompleted] = useState(false);
    const [isChestClaiming, setIsChestClaiming] = useState(false);
    const [isPyramidClaiming, setIsPyramidClaiming] = useState(false);
    const [canopyEvent, setCanopyEvent] = useState<{ open: boolean; pact: any; availableHabits: any[]; loading: boolean } | null>(null);
    const [obeliskEvent, setObeliskEvent] = useState<{ open: boolean; alreadyCompleted: boolean; loading: boolean } | null>(null);
    const [fairyRingEvent, setFairyRingEvent] = useState<{ open: boolean; rolled: boolean; rollResult?: number; rewardMessage?: string } | null>(null);
    const [activeShrine, setActiveShrine] = useState<RareTile | null>(null);
    const [isCanopyClaiming, setIsCanopyClaiming] = useState(false);
    const [isObeliskClaiming, setIsObeliskClaiming] = useState(false);
    const [isFairyClaiming, setIsFairyClaiming] = useState(false);
    const [currentTime, setCurrentTime] = useState(Date.now());

    // Timer effect to keep countdowns alive
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(Date.now());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const [characterStats, setCharacterStats] = useState({ gold: 0, level: 1, experience: 0, gems: 0 });
    const [monsters, setMonsters] = useState<MonsterSpawn[]>([]);
    const [monsterEvent, setMonsterEvent] = useState<{ open: boolean; monster: MonsterSpawn | null }>({ open: false, monster: null });



    // Achievement catch-up hook
    const { triggerCatchUp } = require('@/hooks/use-achievement-catch-up').useAchievementCatchUp();

    useEffect(() => {
        // Load initial stats
        const stats = getCharacterStats();
        if (stats) setCharacterStats({
            gold: stats.gold ?? 0,
            level: stats.level ?? 1,
            experience: stats.experience ?? 0,
            gems: stats.gems ?? 0
        });

        // Fetch fresh stats from server
        if (userId) {
            fetchFreshCharacterStats().then(freshStats => {
                if (freshStats) setCharacterStats({
                    gold: freshStats.gold ?? 0,
                    level: freshStats.level ?? 1,
                    experience: freshStats.experience ?? 0,
                    gems: freshStats.gems ?? 0
                });
            });
            // Trigger achievement catch-up when visiting realm page
            triggerCatchUp(true);
        }
    }, [userId, triggerCatchUp]);

    // Level 25 Ship Unlock Celebration
    useEffect(() => {
        if (characterStats.level >= 25 && userId) {
            const key = `ship_unlock_shown_${userId}`;
            const shown = localStorage.getItem(key);
            if (!shown) {
                toast({
          title: "‍High Seas Unlocked!",
                    description: "Level 25 Reached! You can now traverse Water tiles with your Pirate Ship!",
                    duration: 5000,
                    className: "bg-blue-900 border-2 border-amber-500 text-yellow-100 font-bold"
                });
                playSound('level_up');
                localStorage.setItem(key, 'true');
            }
        }
    }, [characterStats.level, userId, toast, playSound]);


    // Load monsters
    useEffect(() => {
        if (!isClerkLoaded || !user) return;

        const fetchMonsters = async () => {
            try {
                const res = await fetch('/api/monster-spawns');
                const data = await res.json();
                if (data.success) {
                    setMonsters(data.data);
                }
            } catch (error) {
                logger.error('Error fetching monsters:', error);
            }
        };
        fetchMonsters();

        // Listen for spawn events
        window.addEventListener('monster-spawned', fetchMonsters);
        return () => window.removeEventListener('monster-spawned', fetchMonsters);
    }, [isClerkLoaded, user]);

    const handleMonsterClick = (monster: MonsterSpawn) => {
        setMonsterEvent({ open: true, monster });
    };

    const handleBattleComplete = async (won: boolean, goldEarned: number, xpEarned: number) => {
        if (won && monsterEvent.monster) {
            const currentMonsterId = monsterEvent.monster.id;
            const monsterX = monsterEvent.monster.x;
            const monsterY = monsterEvent.monster.y;

            // Mark as defeated
            try {
                await fetch('/api/monster-spawn', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: currentMonsterId, defeated: true })
                });
                // Remove from local state (Overlay)
                setMonsters(prev => prev.filter(m => m.id !== currentMonsterId));

                // Sync with Grid State (Legacy/Fallback)
                setGrid(prev => {
                    const next = prev.map(row => [...row]);
                    if (next[monsterY]?.[monsterX]) {
                        const tile = next[monsterY][monsterX];
                        if (tile) {
                            tile.hasMonster = undefined;
                            tile.monsterAchievementId = undefined;
                        }
                    }
                    return next;
                });

                playSound(SOUNDS.BATTLE_WIN);
                toast({
                    title: TEXT_CONTENT.realm.toasts.monsterDefeated.title,
                    description: TEXT_CONTENT.realm.toasts.monsterDefeated.desc,
                });
            } catch (error) {
                logger.error("Error marking monster defeated:", error);
            }
        }
        setMonsterEvent({ open: false, monster: null });
    };

    // Mystery tile transformation effect
    useEffect(() => {
        if (mysteryEventCompleted && lastMysteryTile) {
            setGrid(prev => {
                const next = prev.map(row => [...row]);
                const x = lastMysteryTile.x;
                const y = lastMysteryTile.y;
                if (next[y]?.[x]) {
                    next[y][x] = { ...defaultTile('grass'), x, y, id: `grass-${x}-${y}`, revealed: true };
                }
                return next;
            });
            setMysteryEventCompleted(false);
            setLastMysteryTile(null);
        }
    }, [mysteryEventCompleted, lastMysteryTile, setGrid]);
    const [inventoryTab, setInventoryTab] = useState<'place' | 'buy' | 'guide'>('place');
    const closeBtnRef = useRef<HTMLButtonElement>(null);


    // State Refs for Event Listeners and Handlers to avoid stale closures
    const gameModeRef = useRef(gameMode);
    const characterPositionRef = useRef(characterPosition);
    const gridRef = useRef(grid);
    const showInventoryRef = useRef(showInventory);
    const selectedTileRef = useRef(selectedTile);
    const inventoryRef = useRef(inventory);
    const monstersRef = useRef(monsters);

    // Keep Refs synced with state
    useEffect(() => {
        gameModeRef.current = gameMode;
        characterPositionRef.current = characterPosition;
        gridRef.current = grid;
        showInventoryRef.current = showInventory;
        selectedTileRef.current = selectedTile;
        inventoryRef.current = inventory;
        monstersRef.current = monsters;
    }, [gameMode, characterPosition, grid, showInventory, selectedTile, inventory, monsters]);

    // Handler for tile size changes from MapGrid
    const handleTileSizeChange = useCallback((newTileSize: number) => {
        setTileSize(newTileSize);
    }, []);

    // --- Interaction Handlers ---
    // (Local handlers moved to hooks)


    // Place tile: update grid and send only the changed tile to backend
    const handlePlaceTile = async (x: number, y: number) => {
        const currentGrid = gridRef.current;
        const currentGameMode = gameModeRef.current;
        const currentSelectedTile = selectedTileRef.current;
        const currentInventory = inventoryRef.current;

        // Check for monster battle first (regardless of game mode)
        const clickedTile = currentGrid[y]?.[x];
        if (clickedTile?.hasMonster) {
            setCurrentMonster(clickedTile.hasMonster as MonsterType);
            setBattleOpen(true);
            return;
        }

        // Handle movement if in move mode
        if (currentGameMode === 'move') {
            handleCharacterMove(x, y);
            return;
        }

        // Handle tile destruction if in destroy mode
        if (currentGameMode === 'destroy') {
            handleDestroyTile(x, y);
            return;
        }

        if (currentGameMode !== 'build' || !currentSelectedTile) {
            if (clickedTile?.type === 'well' || (clickedTile?.type as string)?.toLowerCase().includes('well')) {
                const stored = typeof window !== 'undefined' ? localStorage.getItem('well-focus-pact') : null;
                let currentPact = null;
                if (stored) {
                    try { currentPact = JSON.parse(stored); } catch (e) {}
                }
                setWellEvent({ open: true, pact: currentPact, availableHabits: [], loading: true });
                fetch(`/api/quests?t=${Date.now()}`)
                    .then(r => r.json())
                    .then(data => {
                        if (Array.isArray(data)) {
                            if (currentPact) {
                                const match = data.find((q: any) => q.id === currentPact.habitId);
                                if (match && match.completed) {
                                    currentPact.completed = true;
                                }
                            }
                            const uncompleted = data.filter((q: any) => !q.completed);
                            setWellEvent(prev => prev?.open ? { ...prev, pact: currentPact, availableHabits: uncompleted, loading: false } : null);
                        } else {
                            setWellEvent(prev => prev?.open ? { ...prev, pact: currentPact, availableHabits: [], loading: false } : null);
                        }
                    })
                    .catch(() => {
                        setWellEvent(prev => prev?.open ? { ...prev, pact: currentPact, availableHabits: [], loading: false } : null);
                    });
                return;
            }
            return;
        }

        // Check if we have the tile in inventory (either from main inventory or selectedTile)
        const tileToPlace = currentInventory[currentSelectedTile.type];
        const hasTileInInventory = tileToPlace && (tileToPlace.owned ?? 0) > 0;
        const hasTileInSelected = currentSelectedTile && (currentSelectedTile.quantity ?? 0) > 0;

        if (!hasTileInInventory && !hasTileInSelected) {
            toast({
                title: TEXT_CONTENT.realm.toasts.inventoryEmpty.title,
                description: TEXT_CONTENT.realm.toasts.inventoryEmpty.desc,
                variant: "destructive",
            });
            return;
        }

        // Use the selectedTile if it has quantity, otherwise fall back to inventory
        const tileToUse = hasTileInSelected ? currentSelectedTile : tileToPlace;
        if (!tileToUse) return;

        const isSiegeEngine = tileToUse.type?.startsWith('siege_') || (tileToUse.id && String(tileToUse.id).startsWith('siege_'));

        if (isSiegeEngine) {
            const ALLOWED_SIEGE_TILES = ['grass', 'ice', 'crossroad', 'straightroad', 'cornerroad', 'tsplitroad'];
            const targetType = clickedTile?.type || grid[y]?.[x]?.type || '';
            if (!ALLOWED_SIEGE_TILES.includes(targetType)) {
                toast({
                    title: "Invalid placement",
                    description: "Siege engines can only be placed on open terrain or roads (grass, ice, or road tiles) so wheels and tracks can move!",
                    variant: "destructive"
                });
                return;
            }
        }

        // Record previous tile for undo
        if (clickedTile) {
            setLastPlacement({ x, y, previousTile: { ...clickedTile }, placedType: currentSelectedTile.type });
        }

        // Optimistically update the UI first
        setGrid(prevGrid => {
            const newGrid = prevGrid.map(row => row.slice());
            if (newGrid[y]?.[x]) {
                const targetTile = newGrid[y][x];
                
                if (isSiegeEngine) {
                    newGrid[y][x] = {
                        ...targetTile,
                        placedSiegeEngine: {
                            id: tileToUse.id || tileToUse.type,
                            type: (tileToUse.type || tileToUse.id) as any,
                            name: tileToUse.name || tileToUse.type || 'Siege Engine',
                            rotation: 0,
                            image: tileToUse.image || `/images/kingdom-tiles/${tileToUse.type || tileToUse.id}.webp`
                        }
                    };
                } else {
                    newGrid[y][x] = {
                        ...tileToUse,
                        id: tileToUse.id || tileToUse.type || 'tile',
                        x,
                        y,
                        owned: 1
                    } as Tile;
                }
            }
            return newGrid;
        });

        // Update inventory and placement counts via hooks
        const tileType = currentSelectedTile.type;
        const userPlacedKey = `${tileType}_tiles_placed`;
        updateTileQuantity(tileType, -1);
        recordTilePlacement(tileType);
        checkAchievementProgress('place', tileType);

        logger.debug('[Realm] User placed tile:', tileType, 'Total:', userPlacedTilesRef.current[userPlacedKey]);

        // Update selectedTile quantity if it has one
        if (hasTileInSelected && currentSelectedTile.quantity !== undefined) {
            setSelectedTile(prev => prev ? { ...prev, quantity: Math.max(0, (prev.quantity || 0) - 1) } : null);
        }

        // Save tile to backend with meta properties (for cross-browser sync)
        try {
            const tileTypeNum = isSiegeEngine ? 2 : (tileTypeToNumeric[tileType] || 2);
            const metaObj: Record<string, any> = {};
            if (isSiegeEngine) {
                metaObj['placedSiegeEngine'] = {
                    id: tileToUse.id || tileToUse.type,
                    type: (tileToUse.type || tileToUse.id) as any,
                    name: tileToUse.name || tileToUse.type || 'Siege Engine',
                    rotation: 0,
                    image: tileToUse.image || `/images/kingdom-tiles/${tileToUse.type || tileToUse.id}.webp`
                };
            }
            const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
            const res = await fetchWithAuth('/api/realm-tiles', {
                method: 'POST',
                body: JSON.stringify({ x, y, tile_type: tileTypeNum, meta: metaObj })
            });

            if (!res.ok) {
                // Revert
                updateTileQuantity(tileType, 1);
                setGrid(prev => {
                    const next = [...prev];
                    if (next[y] && clickedTile) next[y][x] = clickedTile as Tile;
                    return next;
                });
                toast({ title: 'Error', description: 'Failed to place tile', variant: 'destructive' });
            } else {
                // Determine the new grid state for saving and spawning checks
                const updatedGrid = currentGrid.map(row => row.map(t => ({ ...t })));
                if (updatedGrid[y]?.[x]) {
                    updatedGrid[y][x] = {
                        ...tileToUse,
                        id: tileToUse.id || tileToUse.type || 'tile',
                        x,
                        y,
                        owned: 1
                    } as Tile;
                }

                // Immediately save the full grid state
                if (userId) {
                    saveGridData(userId, updatedGrid).catch(e => logger.error('Failed to background save grid:', e));
                }

                // Immediately save the full grid state
                if (userId) {
                    saveGridData(userId, updatedGrid).catch(e => logger.error('Failed to background save grid:', e));
                }

                const spawnResult = checkMonsterSpawn(updatedGrid, tileType, monstersRef.current);
                if (spawnResult.shouldSpawn && spawnResult.position && spawnResult.monsterType) {
                    const success = spawnMonsterOnTile(currentGrid, spawnResult.position.x, spawnResult.position.y, spawnResult.monsterType as any);
                    if (success) {
                        playSound(SOUNDS.MONSTER_SPAWN);
                        toast({ title: TEXT_CONTENT.realm.toasts.monsterAppeared.title, description: TEXT_CONTENT.realm.toasts.monsterAppeared.desc.replace("{type}", spawnResult.monsterType!) });

                        // Add to UI state optimistically
                        setMonsters(prev => [
                            ...prev,
                            {
                                id: 'temp-' + Date.now(), // Temporary ID until refresh, but functionality holds
                                user_id: userId || '',
                                x: spawnResult.position!.x,
                                y: spawnResult.position!.y,
                                monster_type: spawnResult.monsterType!,
                                spawned_at: new Date().toISOString(),
                                defeated: false,
                                reward_claimed: false
                            }
                        ]);

                        // Add to grid state (legacy support if needed by other components)
                        setGrid(prev => {
                            const next = [...prev];
                            const tile = next[spawnResult.position!.y]?.[spawnResult.position!.x];
                            if (tile) {
                                tile.hasMonster = spawnResult.monsterType as MonsterType;
                                tile.monsterAchievementId = getMonsterAchievementId(spawnResult.monsterType as MonsterType);
                            }
                            return next;
                        });
                    }
                }
            }
        } catch (err) {
            logger.error('Error placing tile:', err);
        }
    };

    // Undo last tile placement handler
    const handleUndoPlacement = useCallback(async () => {
        if (!lastPlacement) return;
        const { x, y, previousTile, placedType } = lastPlacement;

        // Restore grid tile
        setGrid(prevGrid => {
            const newGrid = prevGrid.map(row => row.slice());
            if (newGrid[y]?.[x]) {
                newGrid[y][x] = { ...previousTile };
            }
            return newGrid;
        });

        // Refund placed tile
        updateTileQuantity(placedType as TileType, 1);

        // Persist previous tile to backend
        try {
            const prevNumeric = tileTypeToNumeric[previousTile.type] || 2;
            const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
            await fetchWithAuth('/api/realm-tiles', {
                method: 'POST',
                body: JSON.stringify({ x, y, tile_type: prevNumeric, meta: {} })
            });
            toast({
                title: "Placement undone",
                description: `Restored previous tile and refunded 1x ${placedType}.`,
            });
        } catch (e) {
            logger.error('[Realm] Failed to undo placement:', e);
        }

        setLastPlacement(null);
    }, [lastPlacement, updateTileQuantity, toast]);

    const handleCharacterMove = (x: number, y: number) => {
        const currentGameMode = gameModeRef.current; // Use ref!
        const currentGrid = gridRef.current;

        if (currentGameMode === 'move') {
            // Check if the target tile is walkable
            const targetTile = currentGrid[y]?.[x];

            // Check for empty tile
            if (!targetTile || targetTile.type === 'empty') {
                toast({
          title: "Uncharted Territory",
                    description: "The void stretches before you! Place a tile to claim this mysterious land.",
                    variant: "destructive",
                });
                return;
            }

            const blockedTiles = ['mountain', 'lava', 'volcano'];
            if (characterStats.level < 25) blockedTiles.push('water');

            if (targetTile && blockedTiles.includes(targetTile.type)) {
                toast({
                    title: TEXT_CONTENT.realm.toasts.cannotMove.title,
                    description: targetTile.type === 'water' && characterStats.level < 25
                        ? "You need Level 25 to sail!"
                        : TEXT_CONTENT.realm.toasts.cannotMove.desc.replace("{type}", targetTile.type),
                    variant: "destructive",
                });
                return;
            }

            // Check for monster battle
            if (targetTile?.hasMonster) {
                setCurrentMonster(targetTile.hasMonster as MonsterType);
                setBattleOpen(true);
                return;
            }

            setCharacterPosition(x, y);
        }
    };

    const handleTileSelection = (tile: TileInventoryItem | null) => {
        // Check if tile can be selected - either from main inventory (owned) or from tile itself (quantity)
        const hasMainInventory = tile?.type && inventory[tile.type] && ((inventory[tile.type]?.owned) ?? 0) > 0;
        const hasTileQuantity = tile && (tile.quantity ?? 0) > 0;

        if (hasMainInventory || hasTileQuantity) {
            setSelectedTile(tile);
            setGameMode('build');
        } else {
            setSelectedTile(null);
        }
    };


    // Helper to track stats and unlock related creatures
    // Uses combined counters for related tile types to ensure proper milestone tracking
    const checkAchievementProgress = (action: 'destroy' | 'place', tileType: string) => {
        // Normalize tile types into groups for proper counting
        let counterKey = tileType;
        if (tileType === 'tree' || tileType === 'jungle' || tileType === 'farmland') counterKey = 'forest'; // Combine with forest
        if (tileType === 'snow') counterKey = 'ice'; // Combine snow with ice
        if (tileType === 'oasis' || tileType === 'coral_reef') counterKey = 'water'; // Combine with water
        if (tileType === 'town' || tileType === 'settlement' || tileType === 'megapolis' || tileType === 'abbey') counterKey = 'city'; // Combine settlements with city

        const key = `stats_${action}_${counterKey}`;
        const current = parseInt(localStorage.getItem(key) || '0');
        const newVal = current + 1;
        localStorage.setItem(key, newVal.toString());

        // Persist tile-clear counters to cloud so cross-device catch-up & progress stay accurate
        if (action === 'destroy' && (counterKey === 'forest' || counterKey === 'mountain')) {
            setUserPreference(key, newVal);
        }

        // Helper to unlock both locally and on server (guarded so >= thresholds never double-fire)
        const unlock = (creatureId: string, name: string, description: string) => {
            if (useCreatureStore.getState().isCreatureDiscovered(creatureId)) return;
            discoverCreature(creatureId);
            unlockAchievement({
                achievementId: creatureId,
                achievementName: name,
                description: description
            });
        };

        // Forest Destruction (Flamio line) - counts both 'forest' and 'tree' together
        if (action === 'destroy' && counterKey === 'forest') {
            if (newVal >= 1) unlock('001', 'Flamio', 'A fiery creature awakened by clearing woodland.');
            if (newVal >= 5) unlock('002', 'Embera', 'A bolder fire spirit drawn to cleared groves.');
            if (newVal >= 10) unlock('003', 'Vulcana', 'The elder flame spirit, master of cleared timberlands.');
        }
        // Mountain Destruction (Rockie line)
        if (action === 'destroy' && counterKey === 'mountain') {
            if (newVal >= 1) unlock('010', 'Rockie', 'A small rock creature unearthed when quarrying mountain rock.');
            if (newVal >= 5) unlock('011', 'Buldour', 'A heavy granite spirit shaped by persistent quarrying.');
            if (newVal >= 10) unlock('012', 'Montano', 'The ancient mountain titan, master of carved peaks.');
        }

        // Placement Achievements
        if (action === 'place') {
      // Random hidden tile discovery (25% chance on unexplored tile placement)
            if (Math.random() < 0.25) {
                const discoveries = [
                    { name: 'Ancient Dragon Skull', gold: 500, emoji: '🐉' },
                    { name: 'Buried Crown Jewels', gold: 750, emoji: '👑' },
                    { name: 'Forgotten Rune Pot', gems: 15, gold: 200, emoji: '🏺' }
                ];
                const item = discoveries[Math.floor(Math.random() * discoveries.length)];
                if (item) {
                    addToCharacterStat('gold', item.gold);
                    if (item.gems) addToCharacterStat('gems', item.gems);

                    toast({
                        title: `${item.emoji} DISCOVERED HIDDEN RELIC!`,
                        description: `Uncovered an ${item.name} while placing tile! Sold to treasury for +${item.gold} Gold${item.gems ? ' & +' + item.gems + ' Gems' : ''}!`,
                    });
                }
            }

            // Count existing matching tiles on the live grid too so cross-device players always unlock reliably
            const countOnGrid = (types: string[]) =>
                (gridRef.current || []).reduce(
                    (sum, row) => sum + (row || []).filter((t) => t && types.includes(String(t.type))).length,
                    0
                );

            // Water (Dolphio line)
            if (counterKey === 'water') {
                const total = Math.max(newVal, countOnGrid(['water', 'oasis', 'coral_reef']));
                if (total >= 1) unlock('004', 'Dolphio', 'A playful water creature that appears when expanding waterways.');
                if (total >= 5) unlock('005', 'Divero', 'A seasoned tide dweller, guardian of growing lakes.');
                if (total >= 10) unlock('006', 'Flippur', 'The sovereign of vast waterways across the frontier.');
            }
            // Forest/Grass (Leaf line) - counts forest, tree, grass together
            if (counterKey === 'forest' || counterKey === 'grass') {
                const forestGrassKey = `stats_place_forest_grass`;
                const fgCurrent = parseInt(localStorage.getItem(forestGrassKey) || '0');
                const fgNewVal = fgCurrent + 1;
                localStorage.setItem(forestGrassKey, fgNewVal.toString());
                const total = Math.max(fgNewVal, countOnGrid(['forest', 'tree', 'jungle', 'farmland']));

                if (total >= 1) unlock('007', 'Leaf', 'A small woodland spirit that appears when planting new trees.');
                if (total >= 5) unlock('008', 'Oaky', 'A sturdy forest guardian watching over growing groves.');
                if (total >= 10) unlock('009', 'Seqoio', 'The towering forest spirit, overseer of deep woodlands.');
            }
            // Ice (Icey line)
            if (counterKey === 'ice') {
                const total = Math.max(newVal, countOnGrid(['ice', 'snow']));
                if (total >= 1) unlock('013', 'Icey', 'A frost spirit drawn to newly frozen tundra.');
                if (total >= 5) unlock('014', 'Blizzey', 'A playful snow spirit thriving in winter reaches.');
                if (total >= 10) unlock('015', 'Hailey', 'The frost sovereign ruling over vast frozen expanses.');
            }
            // Cities & Settlements (Sparky / Boulty / Voulty electric line)
            if (counterKey === 'city') {
                const total = Math.max(newVal, countOnGrid(['city', 'town', 'settlement', 'megapolis', 'abbey']));
                if (total >= 1) unlock('016', 'Sparky', 'A crackling spark spirit drawn to the hum of new settlements.');
                if (total >= 5) unlock('017', 'Boulty', 'A swift storm creature drawn to growing city networks.');
                if (total >= 10) unlock('018', 'Voulty', 'The high-voltage guardian of thriving city networks.');
            }
        }
    };

    const handleMoveTile = (x: number, y: number) => {
        const currentGrid = gridRef.current;
        const tile = currentGrid[y]?.[x];
        if (!tile || tile.type === 'empty') return;

        const isLegacySiege = tile.type?.startsWith('siege_');
        const siegeEngine = tile.placedSiegeEngine || (isLegacySiege ? {
            id: tile.type,
            type: tile.type as any,
            name: tile.name || tile.type,
            rotation: tile.rotation || 0,
            image: `/images/kingdom-tiles/${tile.type}.webp`
        } : null);

        if (siegeEngine) {
            // Remove siege engine from current spot, restoring base grass terrain
            setGrid(prev => {
                const next = prev.map(row => [...row]);
                if (next[y]?.[x]) {
                    if (next[y][x]!.placedSiegeEngine) {
                        const { placedSiegeEngine, ...restTile } = next[y][x]!;
                        next[y][x] = restTile as Tile;
                    } else {
                        // Replace legacy tile spot with clean grass tile
                        next[y][x] = { ...defaultTile('grass'), x, y, id: `grass-${x}-${y}` };
                    }
                }
                return next;
            });

            // Immediately clear source tile in Supabase database so cross-browser state stays in sync
            (async () => {
                try {
                    const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
                    await fetchWithAuth('/api/realm-tiles', {
                        method: 'POST',
                        body: JSON.stringify({ x, y, tile_type: 2, meta: { placedSiegeEngine: null } })
                    });
                } catch (e) {
                    logger.error('[Realm] Failed to clear source siege tile on server:', e);
                }
            })();

            setSelectedTile({
                id: siegeEngine.id,
                type: (siegeEngine.type || siegeEngine.id) as any,
                name: siegeEngine.name || siegeEngine.id,
                quantity: 1,
                image: siegeEngine.image || `/images/kingdom-tiles/${siegeEngine.id}.webp`
            } as any);
            setGameMode('build');

            toast({
                title: "Moving Siege Engine",
                description: `Select a new location for ${siegeEngine.name || siegeEngine.id}.`
            });
            return;
        }

        // Standard building/tile move
        setSelectedTile(tile as any);
        setGameMode('build');
    };

    const handleDestroyTile = async (x: number, y: number) => {
        const targetTile = grid[y]?.[x];
        if (!targetTile || targetTile.type === 'empty') return;

        const isLegacySiege = targetTile.type?.startsWith('siege_');
        const siegeEngine = targetTile.placedSiegeEngine || (isLegacySiege ? {
            id: targetTile.type,
            type: targetTile.type as any,
            name: targetTile.name || targetTile.type,
            rotation: targetTile.rotation || 0,
            image: `/images/kingdom-tiles/${targetTile.type}.webp`
        } : null);

        if (siegeEngine) {
            setGrid(prev => {
                const next = prev.map(row => [...row]);
                if (next[y]?.[x]) {
                    if (next[y][x]!.placedSiegeEngine) {
                        const { placedSiegeEngine, ...restTile } = next[y][x]!;
                        next[y][x] = restTile as Tile;
                    } else {
                        // Replace legacy tile spot with clean grass tile
                        next[y][x] = { ...defaultTile('grass'), x, y, id: `grass-${x}-${y}` };
                    }
                }
                return next;
            });

            const localSandbox = (() => {
                try { return JSON.parse(localStorage.getItem('sandbox-inventory') || '{}'); }
                catch { return {}; }
            })();
            localSandbox[siegeEngine.id] = (localSandbox[siegeEngine.id] || 0) + 1;
            localStorage.setItem('sandbox-inventory', JSON.stringify(localSandbox));
            window.dispatchEvent(new Event('inventory-updated'));
            window.dispatchEvent(new Event('tile-inventory-update'));

            // Persist siege engine removal to backend for cross-browser sync
            try {
                const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
                await fetchWithAuth('/api/realm-tiles', {
                    method: 'POST',
                    body: JSON.stringify({ x, y, tile_type: 2, meta: { placedSiegeEngine: null } })
                });
            } catch (err) {
                logger.error('Failed to sync siege engine removal to server:', err);
            }

            toast({
        title: `${siegeEngine.name || siegeEngine.id} Stashed!`,
                description: "Returned to your Siege Engine inventory."
            });
            return;
        }

        if (!window.confirm(`Are you sure you want to destroy this ${targetTile.type} tile?`)) return;

        const originalTile = { ...targetTile };

        // Optimistic update
        setGrid(prev => {
            const next = [...prev];
            if (next[y]) next[y][x] = { ...defaultTile('empty'), x, y, id: `empty-${x}-${y}` };
            return next;
        });

        try {
            const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
            const res = await fetchWithAuth('/api/realm-tiles', {
                method: 'POST',
                body: JSON.stringify({ x, y, tile_type: 0 })
            });

            if (!res.ok) throw new Error('Failed to delete tile');

      toast({ title: "Devastated!", description: "The tile has been removed." });

            // Check destruction achievements
            checkAchievementProgress('destroy', originalTile.type);

            // Weather: Snowy Drop Chance
            if (weather === 'snowy' && (originalTile.type === 'forest' || originalTile.type === 'grass')) {
                if (Math.random() < 0.4) { // 40% chance
                    gainExperience(100, 'winter-forage');
                    toast({ title: TEXT_CONTENT.realm.toasts.winterForage.title, description: TEXT_CONTENT.realm.toasts.winterForage.desc, className: "bg-blue-900 border-blue-500 text-blue-100" });
                }
            }
        } catch (err) {
            setGrid(prev => {
                const next = [...prev];
                if (next[y]) next[y][x] = originalTile;
                return next;
            });
            toast({ title: 'Error', description: 'Failed to delete tile', variant: 'destructive' });
        }
    };

    const transformTile = async (x: number, y: number, newType: string) => {
        const numericType = (tileTypeToNumeric as any)[newType];

        // Optimistic update
        setGrid(prev => {
            const next = [...prev];
            if (next[y]) {
                // Keep some props like rotation? No, reset to default for new type.
                next[y][x] = {
                    ...defaultTile(newType as any),
                    x, y,
                    id: `${newType}-${x}-${y}`,
                    image: getTileImage(newType as any),
                    isVisited: true
                };
            }
            return next;
        });

        try {
            const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
            const res = await fetchWithAuth('/api/realm-tiles', {
                method: 'POST',
                body: JSON.stringify({ x, y, tile_type: numericType })
            });
            if (!res.ok) throw new Error('Failed to transform tile');
        } catch (err) {
            logger.error('Transform failed', err);
        }
    };


    // --- Helper Functions and Side Effects ---
    const nextExpansionLevel = (expansions + 1) * 5;
    const canExpand = characterStats.level >= nextExpansionLevel;

    // Handler to reset the map to the initial grid
    const handleResetMap = async () => {
        if (!window.confirm("Are you sure you want to reset your entire realm? This cannot be undone!")) return;
        try {
            const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
            const res = await fetchWithAuth('/api/realm-tiles/reset', {
                method: 'POST'
            });
            if (res.ok) {
                window.location.reload();
            } else {
                throw new Error('Failed to reset map');
            }
        } catch (err) {
            toast({ title: 'Error', description: 'Failed to reset map', variant: 'destructive' });
        }
    };



    // Keyboard movement handlers
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // Block realm character movement when minigame modals are active
            if (penguinSlideModalOpenRef.current || sewerModalOpenRef.current) {
                return;
            }

            const active = document.activeElement as HTMLElement | null;
            const isTyping = Boolean(
                active &&
                (['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName) || active.isContentEditable)
            );
            if (isTyping) return;

            // Open inventory with 'i' key if not in an input/textarea
            if (event.key === 'i' || event.key === 'I') {
                if (!showInventoryRef.current) {
                    setShowInventory(true);
                    toast({
                        title: TEXT_CONTENT.realm.toasts.inventoryOpened.title,
                        description: TEXT_CONTENT.realm.toasts.inventoryOpened.desc,
                    });
                }
                return;
            }

            const isArrowKey = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key);
            const isWasdKey = ['w', 'W', 'a', 'A', 's', 'S', 'd', 'D'].includes(event.key);

            // Prevent browser window scrolling on arrow keys (even when throttled!)
            if (isArrowKey) {
                event.preventDefault();
            }

            // STRICT MODE CHECK: Only allow movement in 'move' mode
            if (gameModeRef.current !== 'move') {
                return;
            }

            if (!isArrowKey && !isWasdKey) {
                return;
            }

            // If still looking at the page header above the map, bring the playable map into view
            if (realmMapAnchorRef.current) {
                const rect = realmMapAnchorRef.current.getBoundingClientRect();
                if (rect.top > 100) {
                    scrollRealmMapIntoView();
                }
            }

            // Movement throttling based on weather
            const now = Date.now();
            const minDelay = weatherRef.current === 'snowy' ? 300 : 150;
            if (now - lastMoveTimeRef.current < minDelay) return;
            lastMoveTimeRef.current = now;

            const currentPos = characterPositionRef.current;
            const currentGrid = gridRef.current;
            let newX = currentPos.x;
            let newY = currentPos.y;

            switch (event.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    newY = Math.max(0, currentPos.y - 1);
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    newY = Math.min(currentGrid.length - 1, currentPos.y + 1);
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    newX = Math.max(0, currentPos.x - 1);
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    newX = Math.min((currentGrid[0]?.length ?? 0) - 1, currentPos.x + 1);
                    break;
                default:
                    return;
            }

            // Check if the target tile is walkable
            const targetTile = currentGrid[newY]?.[newX];

            // Check for empty tile
            if (!targetTile || targetTile.type === 'empty') {
                toast({
          title: "Uncharted Territory",
                    description: "The void stretches before you! Place a tile to claim this mysterious land.",
                    variant: "destructive",
                });
                return;
            }

            const blockedTiles = ['mountain', 'lava', 'volcano'];
            if (characterStats.level < 25) blockedTiles.push('water');

            if (targetTile && blockedTiles.includes(targetTile.type)) {
                toast({
                    title: TEXT_CONTENT.realm.toasts.cannotMove.title,
                    description: targetTile.type === 'water' && characterStats.level < 25
                        ? "You need Level 25 to sail!"
                        : TEXT_CONTENT.realm.toasts.cannotMove.desc.replace("{type}", targetTile.type),
                    variant: "destructive",
                });
                return;
            }

            // Check for monster battle
            if (targetTile?.hasMonster) {
                setCurrentMonster(targetTile.hasMonster as MonsterType);
                setBattleOpen(true);
                return;
            }

            if (newX !== currentPos.x || newY !== currentPos.y) {
                setCharacterPosition(newX, newY);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [toast, setCharacterPosition, setShowInventory, characterStats.level, scrollRealmMapIntoView]); // Minimal dependencies

    // Effect to handle landing on special tiles
    useEffect(() => {
        if (!grid.length || !grid[characterPosition.y]?.[characterPosition.x]) return;
        const currentTile = grid[characterPosition.y]?.[characterPosition.x];
        if (currentTile) {
            // Check for monster battle first
            if (currentTile.hasMonster) {
                setCurrentMonster(currentTile.hasMonster as MonsterType);
                setBattleOpen(true);
                return;
            }

            switch (currentTile.type) {
                case 'coral_reef': {
                    setActiveEvent(currentTile.type);
                    transformTile(characterPosition.x, characterPosition.y, 'water');
                    break;
                }
                case 'floating_island':
                case 'crystal_cavern':
                case 'jungle':
                case 'ruins':
                case 'graveyard':
                case 'oasis':
                case 'farmland': {
                    setActiveEvent(currentTile.type);
                    transformTile(characterPosition.x, characterPosition.y, 'grass');
                    break;
                }
                case 'castle': {
                    setCastleEvent({ open: true });
                    break;
                }
                case 'dungeon': {
                    // Example trivia questions (replace with real medieval facts)
                    const questions = [
                        { fact: 'How many castles are in England? (1,500)', number: 1500 },
                        { fact: 'How many knights in a typical round table? (12)', number: 12 },
                        { fact: 'How many years did the Hundred Years\' War last? (116)', number: 116 },
                        { fact: 'How many towers in the Tower of London? (21)', number: 21 },
                        { fact: 'How many wives did King Henry VIII have? (6)', number: 6 },
                        { fact: 'How many crusades were there? (9)', number: 9 },
                        { fact: 'How many people could fit in a medieval jousting arena? (5,000)', number: 5000 },
                        { fact: 'How many bouncy castles are there in the world? (10,000)', number: 10000 },
                        { fact: 'How many years did the Black Death last? (7)', number: 7 },
                        { fact: 'How many dragons in St. George\'s legend? (1)', number: 1 },
                        { fact: 'How many pages in the Magna Carta? (4)', number: 4 },
                        { fact: 'How many steps in a castle spiral staircase? (100)', number: 100 },
                        { fact: 'How many shields in a knight\'s armory? (20)', number: 20 },
                        { fact: 'How many candles in a grand medieval feast? (200)', number: 200 },
                        { fact: 'How many bells in Notre Dame? (10)', number: 10 },
                        { fact: 'How many kings in a deck of cards? (4)', number: 4 },
                        { fact: 'How many arrows in a longbowman\'s quiver? (24)', number: 24 },
                        { fact: 'How many castles in Wales? (600)', number: 600 },
                        { fact: 'How many knights in the Order of the Garter? (24)', number: 24 },
                        { fact: 'How many years did the War of the Roses last? (32)', number: 32 },
                    ];
                    // Shuffle and pick 5 questions
                    const shuffledRequestions = [...questions].sort(() => 0.5 - Math.random());
                    const selectedQuestions = shuffledRequestions.slice(0, 5);
                    if (selectedQuestions.length > 0 && selectedQuestions[0]) {
                        setDungeonEvent({ open: true, questionIndex: 0, score: 0, prevNumber: selectedQuestions[0].number, questions: selectedQuestions });
                    }
                    break;
                }
                case 'cave': {
                    setCaveEvent({ open: true });
                    break;
                }
                case 'city':
                    setModalState({ isOpen: true, locationType: 'city', locationName: getResolvedLocationName('city', currentTile?.name, characterPosition) });
                    break;
                case 'town':
                    setModalState({ isOpen: true, locationType: 'town', locationName: getResolvedLocationName('town', currentTile?.name, characterPosition) });
                    break;
                case 'settlement':
                    setModalState({ isOpen: true, locationType: 'town', locationName: getResolvedLocationName('settlement', currentTile?.name, characterPosition) });
                    break;
                case 'megapolis':
                    setModalState({ isOpen: true, locationType: 'city', locationName: getResolvedLocationName('city', currentTile?.name, characterPosition) });
                    break;
                case 'mystery':
                    setLastMysteryTile({ x: characterPosition.x, y: characterPosition.y });
                    // Generate and show mystery event modal
                    const mysteryEvent = generateMysteryEvent();
                    if (mysteryEvent) {
                        setMysteryEvent({ open: true, event: mysteryEvent });
                    }
                    break;
                case 'pyramid': {
                    logger.debug("[Realm Landing] Stepped on pyramid tile at:", characterPosition);
                    const checkPyramid = async () => {
                        try {
                            const res = await fetch(`/api/quests?t=${Date.now()}`);
                            const data = await res.json();
                            if (data && Array.isArray(data)) {
                                const allCompleted = data.length > 0 && data.every((q: any) => q.completed);
                                logger.debug("[Realm Landing] Pyramid check complete. Success:", allCompleted);
                                setPyramidEvent({ open: true, success: allCompleted });
                            } else {
                                logger.warn("[Realm Landing] Pyramid check did not receive a valid array");
                                setPyramidEvent({ open: true, success: false });
                            }
                        } catch (error) {
                            logger.error("Failed to check pyramid", error);
                            setPyramidEvent({ open: true, success: false });
                        }
                    };
                    checkPyramid();
                    break;
                }
                case 'abbey': {
                    setAbbeyEventOpen(true);
                    break;
                }
                case 'whispering-well': {
                    logger.debug("[Realm Landing] Stepped on whispering-well tile at:", characterPosition);
                    const checkWell = async () => {
                        setWellEvent({ open: true, pact: null, availableHabits: [], loading: true });
                        try {
                            const res = await fetch(`/api/quests?t=${Date.now()}`);
                            const data = await res.json();
                            
                            const stored = localStorage.getItem('well-focus-pact');
                            let currentPact = null;
                            if (stored) {
                                try {
                                    currentPact = JSON.parse(stored);
                                } catch (e) {}
                            }

                            if (data && Array.isArray(data)) {
                                if (currentPact) {
                                    const match = data.find((q: any) => q.id === currentPact.habitId);
                                    if (match && match.completed) {
                                        currentPact.completed = true;
                                    }
                                }
                                const uncompleted = data.filter((q: any) => !q.completed);
                                logger.debug("[Realm Landing] Well check complete. Active Pact:", currentPact, "Uncompleted quests count:", uncompleted.length);
                                setWellEvent({
                                    open: true,
                                    pact: currentPact,
                                    availableHabits: uncompleted,
                                    loading: false
                                });
                            } else {
                                logger.warn("[Realm Landing] Well check did not receive a valid array");
                                setWellEvent({
                                    open: true,
                                    pact: currentPact,
                                    availableHabits: [],
                                    loading: false
                                });
                            }
                        } catch (error) {
                            logger.error("Failed to load well pact options", error);
                            setWellEvent({ open: true, pact: null, availableHabits: [], loading: false });
                        }
                    };
                    checkWell();
                    break;
                }
                case 'sphinx-gates': {
                    logger.debug("[Realm Landing] Stepped on sphinx-gates tile at:", characterPosition);
                    const checkSphinxGates = async () => {
                        try {
                            const [questsRes, challengesRes] = await Promise.all([
                                fetch(`/api/quests?t=${Date.now()}`),
                                fetch(`/api/challenges?t=${Date.now()}`)
                            ]);
                            const [questsData, challengesData] = await Promise.all([
                                questsRes.json(),
                                challengesRes.json()
                            ]);

                            let completedCount = 0;
                            if (questsData && Array.isArray(questsData)) {
                                completedCount += questsData.filter((q: any) => q.completed).length;
                            }
                            if (challengesData && Array.isArray(challengesData)) {
                                completedCount += challengesData.filter((c: any) => c.completed).length;
                            }

                            logger.debug("[Realm Landing] Sphinx check complete. Completed count:", completedCount);
                            if (completedCount >= 3) {
                                toast({
                                    title: "Sphinx's Gates Pass",
                                    description: "The Sphinxes bow their heads. Your daily discipline allows you passage!",
                                });
                            } else {
                                setSphinxEvent({ open: true, blocked: true, completedCount });
                                setCharacterPosition(prevPositionRef.current.x, prevPositionRef.current.y);
                            }
                        } catch (error) {
                            logger.error("Failed to check sphinx gates", error);
                        }
                    };
                    checkSphinxGates();
                    break;
                }
                case 'whispering-canopy': {
                    logger.debug("[Realm Landing] Stepped on whispering-canopy tile at:", characterPosition);
                    const checkCanopy = async () => {
                        setCanopyEvent({ open: true, pact: null, availableHabits: [], loading: true });
                        try {
                            const res = await fetch(`/api/quests?t=${Date.now()}`);
                            const data = await res.json();
                            
                            const stored = localStorage.getItem('canopy-focus-pact');
                            let currentPact = null;
                            if (stored) {
                                try {
                                    currentPact = JSON.parse(stored);
                                } catch (e) {}
                            }

                            if (data && Array.isArray(data)) {
                                if (currentPact) {
                                    const match = data.find((q: any) => q.id === currentPact.habitId);
                                    if (match && match.completed) {
                                        currentPact.completed = true;
                                    }
                                }
                                const uncompleted = data.filter((q: any) => !q.completed);
                                logger.debug("[Realm Landing] Canopy check complete. Active Pact:", currentPact, "Uncompleted quests count:", uncompleted.length);
                                setCanopyEvent({
                                    open: true,
                                    pact: currentPact,
                                    availableHabits: uncompleted,
                                    loading: false
                                });
                            } else {
                                setCanopyEvent({
                                    open: true,
                                    pact: currentPact,
                                    availableHabits: [],
                                    loading: false
                                });
                            }
                        } catch (error) {
                            logger.error("Failed to load canopy pact options", error);
                            setCanopyEvent({ open: true, pact: null, availableHabits: [], loading: false });
                        }
                    };
                    checkCanopy();
                    break;
                }
                case 'frostfire-obelisk': {
                    logger.debug("[Realm Landing] Stepped on frostfire-obelisk tile at:", characterPosition);
                    const checkObelisk = async () => {
                        setObeliskEvent({ open: true, alreadyCompleted: false, loading: true });
                        try {
                            const res = await fetch(`/api/quests?t=${Date.now()}`);
                            const data = await res.json();
                            if (data && Array.isArray(data)) {
                                const allCompleted = data.length > 0 && data.every((q: any) => q.completed);
                                setObeliskEvent({
                                    open: true,
                                    alreadyCompleted: allCompleted,
                                    loading: false
                                });
                            } else {
                                setObeliskEvent({
                                    open: true,
                                    alreadyCompleted: false,
                                    loading: false
                                });
                            }
                        } catch (error) {
                            logger.error("Failed to check frostfire obelisk status", error);
                            setObeliskEvent({ open: true, alreadyCompleted: false, loading: false });
                        }
                    };
                    checkObelisk();
                    break;
                }
                case 'fairy-ring': {
                    logger.debug("[Realm Landing] Stepped on fairy-ring tile at:", characterPosition);
                    setFairyRingEvent({ open: true, rolled: false });
                    break;
                }
                default: {
                    const shrine = getRareTileByType(currentTile.type);
                    if (shrine) {
                        setActiveShrine(shrine);
                        break;
                    }
                    const plaque = getLandmarkPlaque(currentTile.type, characterPosition.x, characterPosition.y);
                    if (plaque) {
                        setLandmarkPlaque(plaque);
                    }
                    break;
                }
            }
        }
    }, [characterPosition, grid, toast, setModalState, setCastleEvent, setDungeonEvent, setCaveEvent, setMysteryEvent, setLastMysteryTile, getToken, setCharacterPosition, setPyramidEvent, setWellEvent, setSphinxEvent, setCanopyEvent, setObeliskEvent, setFairyRingEvent]);

    const handleResetPosition = () => {
        setCharacterPosition(INITIAL_POS.x, INITIAL_POS.y);
        toast({
            title: TEXT_CONTENT.realm.toasts.positionReset.title,
            description: TEXT_CONTENT.realm.toasts.positionReset.desc,
        });
    };

    useEffect(() => {
        if (!isLoading && grid.length && characterPosition) {
            const tile = grid[characterPosition.y]?.[characterPosition.x];
            const blockedTiles = ['mountain', 'lava', 'volcano'];
            if (characterStats.level < 25) blockedTiles.push('water');

            if (!tile || blockedTiles.includes(tile.type)) {
                setCharacterPosition(INITIAL_POS.x, INITIAL_POS.y);
            }
        }
    }, [isLoading, grid, characterPosition, setCharacterPosition, characterStats.level]);

    // Focus trap for inventory panel
    useEffect(() => {
        if (showInventory) {
            // Focus the close button when inventory opens
            closeBtnRef.current?.focus();
            const handleKeyDown = (e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                    setShowInventory(false);
                }
                // Trap focus inside the panel
                if (e.key === 'Tab' && showInventory) {
                    const panel = document.getElementById('tile-inventory-panel');
                    if (!panel) return;
                    const focusable = panel.querySelectorAll<HTMLElement>(
                        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                    );
                    const first = focusable[0];
                    const last = focusable[focusable.length - 1];
                    if (!first || !last) return;
                    if (e.shiftKey) {
                        if (document.activeElement === first) {
                            e.preventDefault();
                            last.focus();
                        }
                    } else {
                        if (document.activeElement === last) {
                            e.preventDefault();
                            first.focus();
                        }
                    }
                }
            };
            window.addEventListener('keydown', handleKeyDown);
            return () => window.removeEventListener('keydown', handleKeyDown);
        }
        return undefined;
    }, [showInventory]);


    const handleDeleteTile = async (x: number, y: number) => {
        const targetTile = grid[y]?.[x];
        if (!targetTile || targetTile.type === 'empty') return;

        // If tile contains a placed siege engine (e.g. cannon, catapult), stash the engine and restore the underlying base terrain tile (grass/path)
        if (targetTile.placedSiegeEngine || targetTile.type?.startsWith('siege_')) {
            const engineName = targetTile.placedSiegeEngine?.name || targetTile.name || 'Siege Engine';
            const engineId = targetTile.placedSiegeEngine?.id || targetTile.placedSiegeEngine?.type || targetTile.type;

            setGrid(prev => {
                const next = [...prev];
                if (next[y]?.[x]) {
                    if (next[y][x].placedSiegeEngine) {
                        const { placedSiegeEngine, ...restTile } = next[y][x];
                        next[y][x] = restTile as Tile;
                    } else {
                        // Legacy siege tile -> convert base terrain to grass
                        next[y][x] = { ...defaultTile('grass'), x, y, id: `grass-${x}-${y}` };
                    }
                }
                return next;
            });

            // Add siege engine back into sandbox inventory
            const localSandbox = (() => {
                try { return JSON.parse(localStorage.getItem('sandbox-inventory') || '{}'); }
                catch { return {}; }
            })();
            if (engineId) {
                localSandbox[engineId] = (localSandbox[engineId] || 0) + 1;
                localStorage.setItem('sandbox-inventory', JSON.stringify(localSandbox));
            }
            window.dispatchEvent(new Event('inventory-updated'));
            window.dispatchEvent(new Event('tile-inventory-update'));

            // Persist siege engine removal to backend for cross-browser sync
            try {
                const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
                await fetchWithAuth('/api/realm-tiles', {
                    method: 'POST',
                    body: JSON.stringify({ x, y, tile_type: 2, meta: { placedSiegeEngine: null } })
                });
            } catch (err) {
                logger.error('Failed to sync siege engine deletion to server:', err);
            }

            toast({
        title: `${engineName} Stashed!`,
                description: `Returned to your Siege Engine inventory.`,
            });
            return;
        }

        if (targetTile.type === 'pyramid' || targetTile.type === 'sphinx-gates' || targetTile.type === 'whispering-canopy' || targetTile.type === 'frostfire-obelisk' || targetTile.type === 'fairy-ring') {
            toast({
                title: "Ancient Landmark",
                description: "This ancient landmark is permanently rooted in the realm and cannot be destroyed!",
                variant: "destructive"
            });
            return;
        }

        if (!window.confirm(`Are you sure you want to destroy this ${targetTile.type} tile?`)) return;

        const originalTile = { ...targetTile };

        // Optimistic update for non-siege terrain tiles
        setGrid(prev => {
            const next = [...prev];
            if (next[y]) next[y][x] = { ...defaultTile('empty'), x, y, id: `empty-${x}-${y}` };
            return next;
        });

        try {
            const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
            const res = await fetchWithAuth('/api/realm-tiles', {
                method: 'POST',
                body: JSON.stringify({ x, y, tile_type: 0 })
            });

            if (!res.ok) {
                throw new Error('Failed to delete tile');
            }
      toast({ title: "Devastated!", description: "The tile has been removed." });
        } catch (err) {
            // Revert
            setGrid(prev => {
                const next = [...prev];
                if (next[y]) next[y][x] = originalTile;
                return next;
            });
            toast({ title: 'Error', description: 'Failed to delete tile', variant: 'destructive' });
        }
    };

    const handleRotateTile = async (x: number, y: number) => {
        const currentGrid = gridRef.current;
        const tile = currentGrid[y]?.[x];

        if (!tile || tile.type === 'empty') return;

        if (tile.placedSiegeEngine) {
            const engine = tile.placedSiegeEngine;
            const nextRotation = (((engine.rotation || 0) + 90) % 360) as 0 | 90 | 180 | 270;
            setGrid(prev => {
                const next = prev.map(row => [...row]);
                if (next[y]?.[x]) {
                    next[y][x] = {
                        ...next[y][x]!,
                        placedSiegeEngine: {
                            ...engine,
                            rotation: nextRotation
                        }
                    };
                }
                return next;
            });
            toast({
                title: `Rotated ${engine.name || engine.id}`,
                description: `Rotated to ${nextRotation}°.`
            });
            return;
        }

        // Optimistic update
        const currentRotation = tile.rotation || 0;
        const newRotation = (currentRotation + 90) % 360 as 0 | 90 | 180 | 270;

        setGrid(prev => {
            const next = prev.map(row => [...row]);
            if (next[y]?.[x]) {
                next[y][x] = { ...next[y][x]!, rotation: newRotation };
            }
            return next;
        });

        // Persist
        try {
            const tileTypeNum = tileTypeToNumeric[tile.type] || 0;
            // Assuming the API handles merging meta or we just set rotation. 
            // If the API overwrites meta, we might lose other meta data if any exists.
            // Currently meta seems unused for other things, so safe to overwrite or merge if API supports it.
            // The API code I saw earlier upserts, so it replaces the row's meta if provided.
            // But we should probably preserve existing meta if we can?
            // Since we don't have existing meta in local state usually (except maybe 'revealed'?), 
            // let's just send rotation.

            const { fetchWithAuth } = await import('@/lib/fetchWithAuth');
            await fetchWithAuth('/api/realm-tiles', {
                method: 'POST',
                body: JSON.stringify({
                    x,
                    y,
                    tile_type: tileTypeNum,
                    meta: { rotation: newRotation }
                })
            });

            toast({
                title: TEXT_CONTENT.realm.toasts.immovable.title,
                description: TEXT_CONTENT.realm.toasts.immovable.desc.replace("{type}", tile.type),
                variant: "destructive",
            });
        } catch (e) {
            logger.error('Failed to rotate tile:', e);
            toast({ title: 'Error', description: 'Failed to save rotation', variant: 'destructive' });
        }
    };

    // Debug selectedTile changes
    useEffect(() => {
        // Removed debugging log
    }, [selectedTile]);

    if (!isMounted) return null;

    if (isLoading) {
        return <RealmLoading />;
    }

    return (
        <div className={cn(
            "relative min-h-screen"
        )}>
            {isVisiting && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] bg-zinc-900 text-white px-6 py-3 rounded-2xl border-2 border-amber-500/30  shadow-[0_0_40px_rgba(245,158,11,0.15)] flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/30">
                        <Users className="w-6 h-6 text-amber-500" />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-bold tracking-wider text-sm text-amber-400 italic">{TEXT_CONTENT.realm.header.envoyMode}</span>
                        <span className="text-xs text-amber-200/60 font-medium">{TEXT_CONTENT.realm.header.envoyDesc}</span>
                    </div>
                    <Button
                        size="sm"
                        variant="secondary"
                        className="h-9 px-4 rounded-xl bg-amber-600 text-black hover:bg-amber-500 border-none ml-2 font-bold"
                        onClick={() => router.push('/city/Grand Citadel/tavern?tab=allies')}
                    >
                        {TEXT_CONTENT.realm.header.returnHome}
                    </Button>
                </div>
            )}

            <div className="container mx-auto px-4 pt-4 pb-3 max-w-7xl space-y-4">
                {/* Compact Realm Header + Collect Taxes + Laguz Rune + PageGuide */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-300 tracking-tight">
                        {isVisiting ? TEXT_CONTENT.realm.header.envoyTitle : TEXT_CONTENT.realm.header.title}
                    </h1>
                    <div className="flex items-center gap-2 flex-wrap">
                        {!isVisiting && (
                            <div className="flex items-center gap-1.5">
                                <Button
                                    onClick={handleCollectRealmTaxes}
                                    disabled={!isRealmTaxReady}
                                    className={cn(
                                        "font-serif font-bold text-xs sm:text-sm px-4 py-2 h-9 flex items-center gap-1.5 animate-in fade-in zoom-in duration-300",
                                        isRealmTaxReady
                                            ? "btn-rpg-emerald shadow-lg shadow-emerald-950/50"
                                            : "bg-zinc-900/85 border border-amber-700/35 text-amber-200/70 cursor-not-allowed hover:bg-zinc-900/85"
                                    )}
                                >
                                    <span>
                                        {isRealmTaxReady
                                            ? `Collect realm taxes (${realmSettlementTiles.length || 2})`
                                            : `Realm taxes ready in ${realmTaxRemainingMinutes}m`}
                                    </span>
                                </Button>
                                <CollectibleRune
                                    id="laguz_realm"
                                    runeId="laguz"
                                    symbol="ᛚ"
                                    name="Laguz"
                                    meaning="Living water, creative flow, and intuitive depth"
                                    className="text-amber-300"
                                />
                            </div>
                        )}
                        <PageGuide
                            title={TEXT_CONTENT.realm.guide.title}
                            subtitle={TEXT_CONTENT.realm.header.subtitle || TEXT_CONTENT.realm.guide.subtitle}
                            sections={[
                                {
                                    title: TEXT_CONTENT.realm.guide.exploration.title,
                                    icon: Compass,
                                    content: TEXT_CONTENT.realm.guide.exploration.content
                                },
                                {
                                    title: TEXT_CONTENT.realm.guide.building.title,
                                    icon: Tent,
                                    content: TEXT_CONTENT.realm.guide.building.content
                                },
                                {
                                    title: TEXT_CONTENT.realm.guide.combat.title,
                                    icon: ShieldCheck,
                                    content: TEXT_CONTENT.realm.guide.combat.content
                                },
                                {
                                    title: TEXT_CONTENT.realm.guide.towns.title,
                                    icon: Compass,
                                    content: TEXT_CONTENT.realm.guide.towns.content
                                }
                            ]}
                        />
                    </div>
                </div>

                {/* Full-width interactive Realm header scene preserving realm-header.webp */}
                <RealmInteractiveScene
                    gameMode={gameMode}
                    inventoryOpen={showInventory}
                    isVisiting={isVisiting}
                    expeditionReady={Boolean(activeExpedition && activeExpedition.endTime <= Date.now())}
                    onAction={(action: RealmHotspotAction) => {
                        if (action === 'kingdom') {
                            router.push('/kingdom');
                        } else if (action === 'explore') {
                            setGameMode('move');
                            setShowInventory(false);
                            realmMapAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        } else if (action === 'build') {
                            setGameMode('build');
                            setShowInventory(false);
                            realmMapAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        } else if (action === 'tiles') {
                            setShowInventory(true);
                        } else if (action === 'expeditions') {
                            setIsExpeditionModalOpen(true);
                        }
                    }}
                />
            </div>
            <RealmAnimationWrapper
                isAnimating={false}
                onImageReveal={setShouldRevealImage}
            >
                {/* Traveling Bard Visit Widget */}
                <TravelingBardWidget level={characterStats.level} displayName={(characterStats as any).display_name || 'Hero'} />

                {/* Top Toolbar */}
                <div ref={realmMapAnchorRef} />
                {!isVisiting && (
                    <div className="flex items-center justify-between bg-zinc-800/95 backdrop-blur-md z-30 overflow-visible border-b border-zinc-700/50 sticky top-0 shadow-lg">
                        {/* On mobile, make action rows horizontally scrollable and touch-friendly */}
                        <div className="flex flex-1 flex-col gap-2 overflow-visible">
                            {/* Main Action Buttons - Always visible */}
                            <div className="flex items-center gap-2 overflow-x-auto flex-nowrap md:gap-3 md:overflow-visible p-2 text-xs sm:text-sm" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                                <Button
                                    variant={gameMode === 'move' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setGameMode('move')}
                                    className={cn(
                                        "flex items-center gap-2 min-w-[44px] min-h-[44px]",
                                        gameMode === 'move'
                                            ? "bg-blue-500 text-white hover:bg-blue-600"
                                            : "bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-600"
                                    )}
                                    aria-label="movement-mode-button"
                                >
                                    <Move className="w-4 h-4" />
                                    <span className="hidden md:inline">{TEXT_CONTENT.realm.modes.move}</span>
                                </Button>
                                <Button
                                    variant={gameMode === 'build' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setGameMode('build')}
                                    className={cn(
                                        "flex items-center gap-2 min-w-[44px] min-h-[44px]",
                                        gameMode === 'build'
                                            ? "bg-amber-500 text-white hover:bg-amber-600"
                                            : "bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-600"
                                    )}
                                    aria-label="build-mode-button"
                                >
                                    <Hammer className="w-4 h-4" />
                                    <span className="hidden md:inline">{TEXT_CONTENT.realm.modes.build}</span>
                                </Button>
                                <Button
                                    variant={gameMode === 'destroy' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setGameMode('destroy')}
                                    className={cn(
                                        "flex items-center gap-2 min-w-[44px] min-h-[44px] md:hidden",
                                        gameMode === 'destroy'
                                            ? "bg-red-500 text-white hover:bg-red-600"
                                            : "bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-600"
                                    )}
                                    aria-label="destroy-mode-button"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    <span className="hidden md:inline">{TEXT_CONTENT.realm.modes.destroy}</span>
                                </Button>
                                {lastPlacement && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleUndoPlacement}
                                        className="flex items-center gap-1.5 min-w-[44px] min-h-[44px] bg-zinc-900 border-amber-500/40 text-amber-300 hover:bg-zinc-800 shadow-sm"
                                        aria-label="Undo last placement"
                                    >
                                        <RotateCcw className="w-4 h-4 text-amber-400" />
                                        <span className="hidden md:inline">Undo</span>
                                    </Button>
                                )}
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div
                                            className="flex items-center select-none"
                                            onPointerDown={handleExpandPointerDown}
                                            onPointerUp={cancelExpandHold}
                                            onPointerLeave={cancelExpandHold}
                                            onPointerCancel={cancelExpandHold}
                                            onContextMenu={(e) => e.preventDefault()}
                                        >
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleExpandClick}
                                                disabled={!canExpand}
                                                aria-label="Expand Map"
                                                className={cn(
                                                    "flex items-center gap-2 min-w-[44px] min-h-[44px]",
                                                    !canExpand && "opacity-50 cursor-not-allowed"
                                                )}
                                            >
                                                <PlusCircle className="w-4 h-4" />
                                                <span className="hidden sm:inline">{TEXT_CONTENT.realm.modes.expand}</span>
                                            </Button>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent
                                        side="top"
                                        className="bg-zinc-900 text-white border-amber-800/30"
                                    >
                                        {canExpand
                                            ? TEXT_CONTENT.realm.modes.expandTooltip
                                            : TEXT_CONTENT.realm.modes.expandLocked.replace("{level}", String(nextExpansionLevel)).replace("{current}", String(characterStats.level))}
                                    </TooltipContent>
                                </Tooltip>

                                {!isVisiting && dailyEncounters.length > 0 && (
                                    <div
                                        title="Walk onto glowing markers on your Realm map to claim daily encounters"
                                        className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-950/50 border border-amber-600/35 text-xs font-serif text-amber-200"
                                    >
                                        <Compass className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                        <span>
                                            Encounters {dailyEncounters.length - unclaimedEncounters.length}/{dailyEncounters.length}
                                        </span>
                                    </div>
                                )}

                                {selectedTile && (
                                    <div className="hidden sm:flex items-center gap-3 bg-zinc-900 border border-amber-500/30 rounded-lg px-3 py-1 mr-1 shadow-inner shadow-black/50 animate-in fade-in zoom-in-95 duration-200">
                                        <div className="flex flex-col items-start min-w-[60px]">
                                            <span className="text-[9px] text-zinc-400  tracking-wider font-semibold">{TEXT_CONTENT.realm.modes.selected}</span>
                                            <span className="text-xs font-bold text-amber-400 truncate max-w-[100px]">{selectedTile.name}</span>
                                        </div>
                                        <div className="h-6 w-px bg-zinc-700 mx-1"></div>
                                        <div className="text-xs font-mono text-zinc-300">
                                            x{selectedTile.quantity ?? 0}
                                        </div>
                                    </div>
                                )}

                                {/* Expeditions Button (Shown inline on desktop/landscape md:flex, in More menu on mobile) */}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsExpeditionModalOpen(true)}
                                    className="hidden md:flex items-center gap-2 min-w-[44px] min-h-[44px] bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-600"
                                >
                                    <Compass className="w-4 h-4 text-emerald-400" />
                                    <span>Expeditions</span>
                                </Button>

                                {/* World Map Button */}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => router.push('/worldmap')}
                                    className="hidden md:flex items-center gap-2 min-w-[44px] min-h-[44px] bg-zinc-800 text-white hover:bg-zinc-700 border-zinc-600"
                                >
                                    <Map className="w-4 h-4 text-amber-400" />
                                    <span>World Map</span>
                                </Button>

                                {/* Inventory Button */}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowInventory(!showInventory)}
                                    className="hidden md:flex items-center gap-2 min-w-[44px] min-h-[44px]"
                                    aria-label="toggle-inventory-button"
                                >
                                    <Package className="w-4 h-4" />
                                    <span>{TEXT_CONTENT.realm.modes.inventory}</span>
                                </Button>

                                {/* Kebab Menu for Secondary & Mobile Actions */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex items-center gap-2 min-w-[44px] min-h-[44px]"
                                            aria-label="more-actions-menu"
                                        >
                                            <MoreVertical className="w-4 h-4" />
                                            <span className="hidden sm:inline">{TEXT_CONTENT.realm.modes.more}</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-52 bg-zinc-950 border-amber-900/40 text-zinc-100 p-1.5 shadow-2xl font-serif">
                                        {/* Mobile Menu Action Items (Hidden on desktop md:hidden) */}
                                        <DropdownMenuItem onClick={() => setIsExpeditionModalOpen(true)} className="md:hidden flex items-center gap-2 font-semibold text-emerald-400 cursor-pointer">
                                            <Compass className="w-4 h-4 text-emerald-400" />
                                            Expeditions
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => router.push('/worldmap')} className="md:hidden flex items-center gap-2 font-semibold text-amber-400 cursor-pointer">
                                            <Map className="w-4 h-4 text-amber-400" />
                                            World Map
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => setShowInventory(!showInventory)} className="md:hidden flex items-center gap-2 font-semibold text-amber-200 cursor-pointer">
                                            <Package className="w-4 h-4" />
                                            {TEXT_CONTENT.realm.modes.inventory}
                                        </DropdownMenuItem>
                                        
                                        <div className="h-px bg-zinc-800 my-1 md:hidden" />

                                        <DropdownMenuItem onClick={handleResetPosition} className="flex items-center gap-2 cursor-pointer">
                                            <RotateCcw className="w-4 h-4 text-zinc-400" />
                                            {TEXT_CONTENT.realm.menu.resetPosition}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={handleResetMap} className="flex items-center gap-2 text-red-400 hover:text-red-300 focus:text-red-300 focus:bg-red-950/30 cursor-pointer">
                                            <Trash2 className="w-4 h-4" />
                                            {TEXT_CONTENT.realm.menu.resetRealm}
                                        </DropdownMenuItem>
                                        
                                        {/* Auto Save Toggle */}
                                        <div className="px-2 py-2 mt-1 border-t border-zinc-800/60">
                                            <div className="flex items-center justify-between">
                                                <label htmlFor="auto-save-switch-menu" className="text-xs font-semibold text-zinc-300 cursor-pointer">{TEXT_CONTENT.realm.menu.autoSave}</label>
                                                <Switch id="auto-save-switch-menu" checked={autoSave} onCheckedChange={setAutoSave} />
                                            </div>
                                        </div>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    </div>
                )}

                {modalState && (
                    <EnterLocationModal
                        isOpen={modalState.isOpen}
                        onClose={() => setModalState(null)}
                        locationType={modalState.locationType}
                        locationName={modalState.locationName}
                    />
                )}
                {animalInteractionModal && (
                    <AnimalInteractionModal
                        isOpen={animalInteractionModal.isOpen}
                        onClose={() => setAnimalInteractionModal(null)}
                        animalType={animalInteractionModal.animalType}
                        animalName={animalInteractionModal.animalName}
                        availableFood={availableFood}
                        onFeed={(itemId) => handleAnimalFeed(animalInteractionModal.animalType, itemId)}
                        onInteract={() => handleAnimalInteraction(animalInteractionModal.animalType)}
                    />
                )}
                {sewerModalOpen && (
                    <SewerPipesModal
                        isOpen={sewerModalOpen}
                        onClose={() => setSewerModalOpen(false)}
                    />
                )}
                {penguinSlideModalOpen && (
                    <PenguinIceSlideModal
                        isOpen={penguinSlideModalOpen}
                        onClose={() => setPenguinSlideModalOpen(false)}
                    />
                )}
                {joustModalOpen && (
                    <JoustingTournamentModal
                        isOpen={joustModalOpen}
                        onClose={() => setJoustModalOpen(false)}
                    />
                )}
                {catapultModalOpen && (
                    <SiegeBattleshipModal
                        isOpen={catapultModalOpen}
                        onClose={() => setCatapultModalOpen(false)}
                    />
                )}
                {/* Map Area - Restored to fixed to ensure original rendering logic works */}
                <div className="fixed inset-0 top-[60px] z-0 bg-zinc-900">
                    <MapGrid
                        grid={grid}
                        playerPosition={characterPosition}
                        onTileClick={handlePlaceTile}
                        playerLevel={characterStats.level}
                        onTileSizeChange={handleTileSizeChange}
                        penguinPos={penguinPos}
                        horsePos={horsePos}
                        sheepPos={sheepPos}
                        eaglePos={eaglePos}
                        isPenguinPresent={isPenguinPresent}
                        isHorsePresent={isHorsePresent}
                        isSheepPresent={isSheepPresent}
                        horseCaught={horseCaught}
                        sheepCaught={sheepCaught}
                        penguinCaught={penguinCaught}
                        monsters={monsters}
                        onMonsterClick={handleMonsterClick}
                        wanderingEncounters={isVisiting ? [] : unclaimedEncounters}
                        onWanderingEncounterClick={(enc) => {
                            setCharacterPosition(enc.x, enc.y);
                            setEncounterOutcome(null);
                            setActiveWanderingEncounter(enc);
                        }}
                        taleSpawns={isVisiting ? [] : realmTaleSpawns}
                        onTaleSpawnClick={(spawn) => {
                            setCharacterPosition(spawn.x, spawn.y);
                            setActiveRealmTale(spawn.story);
                        }}
                        onTileMove={handleMoveTile}
                        onTileRotate={handleRotateTile}
                        onTileDelete={handleDestroyTile}
                        onCenterHero={scrollRealmMapIntoView}
                    />
                </div>
                {/* Overlay Inventory Panel */}
                <Sheet open={showInventory} onOpenChange={setShowInventory} modal={false}>
                    <SheetContent side="right" className="w-full sm:w-[500px] bg-zinc-900/95 border-zinc-700 p-0 overflow-hidden flex flex-col z-[50]">
                        <SheetHeader className="px-6 py-4 border-b border-zinc-800 bg-zinc-900 text-left shrink-0">
                            <SheetTitle className="text-2xl font-medieval text-amber-500 flex items-center gap-2">
                                <span className="text-3xl"></span>
                                {TEXT_CONTENT.realm.inventory.title}
                            </SheetTitle>
                            <SheetDescription className="text-zinc-400">
                                {TEXT_CONTENT.realm.inventory.desc}
                            </SheetDescription>
                        </SheetHeader>
                        <div className="flex-1 overflow-hidden p-0 relative min-h-0">
                            <MedievalErrorBoundary componentName="TileInventory">
                                <TileInventory
                                    tiles={Array.isArray(inventoryAsItems) ? inventoryAsItems : []}
                                    selectedTile={selectedTile}
                                    onSelectTile={handleTileSelection}
                                    onUpdateTiles={setInventoryAsItems}
                                    activeTab={inventoryTab}
                                    setActiveTab={setInventoryTab}
                                    onOutOfTiles={(tile) => setInventoryTab('buy')}
                                    userLevel={characterStats.level}
                                />
                            </MedievalErrorBoundary>
                        </div>
                    </SheetContent>
                </Sheet>

                {/* Event Modals */}
                {activeEvent && (
                    <RealmEventModal
                        isOpen={!!activeEvent}
                        onClose={() => setActiveEvent(null)}
                        tileType={activeEvent}
                        onWeatherChange={setWeather}
                    />
                )}
                {castleEvent?.open && (
                    <Dialog open={castleEvent.open} onOpenChange={() => setCastleEvent(null)}>
                        <DialogContent aria-label="Castle Event Royal Audience" role="dialog" aria-modal="true">
                            <DialogHeader>
                                <DialogTitle>{TEXT_CONTENT.realm.events.castle.title}</DialogTitle>
                                <DialogDescription>{TEXT_CONTENT.realm.events.castle.desc}</DialogDescription>
                            </DialogHeader>
                            {!castleEvent.result ? (
                                <div className="flex flex-col items-center space-y-4">
                                    <div className="h-16 flex items-center justify-center">
                                        <div className="w-16 h-16 flex items-center justify-center rounded-lg border-4 border-amber-700 bg-zinc-900 text-4xl font-bold text-amber-400 select-none" style={{ transition: 'background 0.2s' }}>
                                            {castleDiceRolling
                                                ? Math.ceil(Math.random() * 6)
                                                : castleDiceValue || 1}
                                        </div>
                                    </div>
                                    <Button aria-label="Roll Dice" disabled={castleDiceRolling} onClick={async () => {
                                        setCastleDiceRolling(true);
                                        setCastleDiceValue(null);
                                        let roll = 1;
                                        const interval = setInterval(() => {
                                            roll = Math.ceil(Math.random() * 6);
                                            setCastleDiceValue(roll);
                                        }, 100);
                                        await new Promise(res => setTimeout(res, 1000));
                                        clearInterval(interval);
                                        setCastleDiceRolling(false);
                                        setCastleDiceValue(roll);
                                        let result = '';
                                        let reward = '';
                                        if (roll <= 2) {
                                            result = TEXT_CONTENT.realm.events.castle.result1.replace("{roll}", String(roll));
                                            reward = '+20 gold';
                                            gainGold(20, 'castle-event');
                                        } else if (roll <= 4) {
                                            result = TEXT_CONTENT.realm.events.castle.result2.replace("{roll}", String(roll));
                                            reward = '+40 XP';
                                            gainExperience(40, 'castle-event');
                                        } else {
                                            const attributes = ['Loyalty', 'Defense', 'Wisdom', 'Courage', 'Honor'];
                                            const attr = attributes[Math.floor(Math.random() * attributes.length)] || 'Honor';
                                            result = TEXT_CONTENT.realm.events.castle.result3.replace("{attr}", attr).replace("{roll}", String(roll));
                                            reward = `+1 ${attr}`;
                                            // Add attribute to inventory or show toast (implement as needed)
                                        }
                                        setTimeout(() => setCastleEvent({ open: true, result, reward }), 500);
                                    }}>{castleDiceRolling ? (
                                        <span className="flex items-center gap-2">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Rolling...
                                        </span>
                                    ) : "Roll Dice"}</Button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="text-lg font-semibold text-center">{castleEvent.result}</div>
                                    <Button aria-label="Close" onClick={() => setCastleEvent(null)}>{TEXT_CONTENT.realm.events.castle.close}</Button>
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                )}
                {dungeonEvent?.open && dungeonEvent?.questions && (
                    <DungeonModal
                        isOpen={dungeonEvent.open}
                        onClose={() => setDungeonEvent(null)}
                        questions={dungeonEvent.questions}
                    />
                )}

                {/* Scout Expedition Dialog (Point 6) */}
                <Dialog open={isExpeditionModalOpen} onOpenChange={setIsExpeditionModalOpen}>
                    <DialogContent className="w-[94vw] sm:max-w-[700px] bg-[#14110f] border border-amber-500/40 text-zinc-100 p-0 overflow-hidden shadow-2xl rounded-2xl flex flex-col max-h-[88dvh]">
                        {/* Compact Title Bar */}
                        <div className="px-5 py-4 border-b border-amber-900/30 bg-zinc-950/60 shrink-0 pr-12">
                            <DialogHeader className="text-left space-y-1">
                                <div className="flex items-center justify-between gap-3 flex-wrap">
                                    <DialogTitle className="text-lg sm:text-xl font-serif text-amber-300 font-bold flex items-center gap-2.5">
                                        <span className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
                                            <Compass className="w-4 h-4 text-amber-400" />
                                        </span>
                                        <span>Royal scout expeditions</span>
                                    </DialogTitle>
                                    <div className="flex items-center gap-2 text-xs font-mono">
                                        <span className="px-2 py-0.5 rounded-md bg-amber-950/60 border border-amber-500/30 text-amber-300">
                                            {characterStats.gold.toLocaleString()} gold
                                        </span>
                                        <span className="px-2 py-0.5 rounded-md bg-fuchsia-950/50 border border-fuchsia-500/30 text-fuchsia-300">
                                            {(characterStats.gems ?? 0).toLocaleString()} gems
                                        </span>
                                    </div>
                                </div>
                                <DialogDescription className="text-zinc-400 text-xs">
                                    Send a citizen to gather crafting materials and claim royal treasury gold.
                                </DialogDescription>
                            </DialogHeader>
                        </div>

                        {activeExpedition ? (
                            <div className="p-5 space-y-4 overflow-y-auto flex-1">
                                {/* Active Scout Portrait */}
                                <div className="flex items-center gap-4 bg-zinc-950/80 p-4 rounded-xl border border-zinc-800">
                                    <div className="relative w-14 h-14 bg-zinc-900 rounded-full border border-amber-500/30 p-2 overflow-hidden flex items-center justify-center shrink-0">
                                        {activeExpedition.scoutFilename && (
                                            <Image
                                                src={activeExpedition.scoutFilename.startsWith('Mythic')
                                                    ? `/images/Mythics/${activeExpedition.scoutFilename}?v=4`
                                                    : `/images/creatures/${activeExpedition.scoutFilename}`
                                                }
                                                alt={activeExpedition.scoutName}
                                                fill
                                                sizes="56px"
                                                className="object-contain"
                                            />
                                        )}
                                    </div>
                                    <div className="flex-1 text-left">
                                        <h3 className="font-bold text-amber-300 text-base font-serif">{activeExpedition.scoutName}</h3>
                                        <p className="text-zinc-400 text-xs mt-0.5">
                                            Exploring:{' '}
                                            <span className="text-zinc-200 font-medium">
                                                {activeExpedition.destination === 'woods'
                                                    ? 'Whispering woods'
                                                    : activeExpedition.destination === 'caves'
                                                    ? 'Shimmering caves'
                                                    : activeExpedition.destination === 'weekly-abyss'
                                                    ? 'Realm core abyss'
                                                    : 'Forgotten ruins'}
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                {/* Timer and Progress */}
                                <div className="space-y-2 bg-zinc-950/80 p-4 rounded-xl border border-zinc-800 text-center">
                                    {currentTime >= activeExpedition.endTime ? (
                                        <div className="text-emerald-400 font-bold text-sm">Expedition complete! Scout has returned.</div>
                                    ) : (
                                        <div className="space-y-2">
                                            <span className="text-xs text-zinc-400 font-medium">Time remaining</span>
                                            <div className="text-amber-400 font-bold text-2xl font-mono">
                                                {(() => {
                                                    const diff = activeExpedition.endTime - currentTime;
                                                    if (diff <= 0) return "00:00:00";
                                                    const hrs = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
                                                    const mins = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
                                                    const secs = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
                                                    return `${hrs}:${mins}:${secs}`;
                                                })()}
                                            </div>
                                            {/* Progress Bar */}
                                            <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className="bg-amber-500 h-2 transition-all"
                                                    style={{
                                                        width: `${Math.min(((currentTime - activeExpedition.startTime) / (activeExpedition.endTime - activeExpedition.startTime)) * 100, 100)}%`
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Log Screen */}
                                <div className="space-y-1.5">
                                    <span className="text-xs text-zinc-400 font-medium text-left block">Expedition log</span>
                                    <ScrollArea className="h-32 min-h-[76px] bg-zinc-950/80 rounded-xl p-3 border border-zinc-800 font-mono text-xs text-zinc-300">
                                        <div className="flex flex-col gap-2 text-left">
                                            {activeExpedition.logs.map((log, index) => (
                                                <div key={index} className="leading-relaxed border-l-2 border-amber-500/30 pl-2">{log}</div>
                                            ))}
                                        </div>
                                    </ScrollArea>
                                </div>

                                {/* Claim / Wait Button */}
                                {currentTime >= activeExpedition.endTime ? (
                                    <Button
                                        onClick={claimExpeditionRewards}
                                        className="w-full h-11 font-serif font-bold text-sm rounded-xl shadow-lg bg-amber-500 hover:bg-amber-400 text-zinc-950"
                                    >
                                        Claim scout rewards
                                    </Button>
                                ) : (
                                    <Button disabled className="w-full h-11 bg-zinc-800 text-zinc-400 font-serif font-bold text-sm rounded-xl border border-zinc-700">
                                        Exploring...
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <ExpeditionLauncher
                                citizens={unlockedCitizensList}
                                gold={characterStats.gold}
                                gems={characterStats.gems ?? 0}
                                onLaunch={startExpedition}
                            />
                        )}
                    </DialogContent>
                </Dialog>

                {monsterEvent.open && monsterEvent.monster && (
                    <MonsterBattle
                        isOpen={monsterEvent.open}
                        onClose={() => setMonsterEvent({ open: false, monster: null })}
                        monsterType={monsterEvent.monster.monster_type}
                        onBattleComplete={handleBattleComplete}
                    />
                )}
                {/* Cave Event Modal */}
                {caveEvent?.open && (
                    <Dialog open={caveEvent.open} onOpenChange={() => setCaveEvent(null)}>
                        <DialogContent className="sm:max-w-[420px] bg-zinc-950 border-zinc-800 text-zinc-100 max-h-[88dvh] overflow-y-auto custom-scrollbar p-0">
                            <div className="absolute inset-0 bg-blue-500/5 opacity-40 pointer-events-none blur-[100px]" />

                            <div className="relative z-10 p-6 flex flex-col items-center">
                                <DialogHeader className="w-full text-center items-center px-4 sm:px-6">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-blue-500/30 text-xs font-bold  tracking-widest mb-4 text-blue-400">
                                        <Compass className="w-3 h-3" />
                                        Exploration Event
                                    </div>
                                    <DialogTitle className="text-3xl font-serif text-white tracking-tight mb-2">
                                        {TEXT_CONTENT.realm.events.cave.title}
                                    </DialogTitle>
                                    <DialogDescription className="text-zinc-400 text-center leading-relaxed max-w-[280px]">
                                        {TEXT_CONTENT.realm.events.cave.desc}
                                    </DialogDescription>
                                </DialogHeader>

                                {/* Cave Display */}
                                <div className="relative w-full flex flex-col items-center py-8">
                                    <div className="relative group">
                                        <div className="absolute inset-0 rounded-full blur-3xl animate-pulse scale-150 opacity-20 bg-blue-500" />
                                        <div className="absolute -inset-4 border border-dashed rounded-full animate-spin-slow opacity-30 border-blue-400" style={{ animationDuration: '15s' }} />
                                        <div className="relative w-48 h-48 rounded-full border-4 shadow-2xl overflow-hidden p-1 bg-zinc-900 border-blue-500/30">
                                            <div className="relative w-full h-full rounded-full overflow-hidden border border-white/10">
                                                <Image
                                                    src="/images/tiles/cave-tile.webp"
                                                    alt="Ancient Cave"
                                                    fill
                                                    className="object-cover"
                                                    priority
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {!caveEvent.result ? (
                                    <div className="w-full space-y-3 mt-4">
                                        <Button className="w-full h-12 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg border-t border-white/10"
                                            onClick={() => {
                                                const roll = Math.random();
                                                if (roll < 0.2) {
                                                    setCaveEvent({ open: true, result: TEXT_CONTENT.realm.events.cave.res1a });
                                                    gainGold(80, 'cave-event');
                                                } else {
                                                    setCaveEvent({ open: true, result: TEXT_CONTENT.realm.events.cave.res1b });
                                                }
                                            }}>{TEXT_CONTENT.realm.events.cave.path1}</Button>
                                        <Button className="w-full h-12 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-xl"
                                            onClick={() => {
                                                const roll = Math.random();
                                                if (roll < 0.1) {
                                                    setCaveEvent({ open: true, result: TEXT_CONTENT.realm.events.cave.res2a });
                                                    gainExperience(120, 'cave-event');
                                                } else {
                                                    setCaveEvent({ open: true, result: TEXT_CONTENT.realm.events.cave.res2b });
                                                }
                                            }}>{TEXT_CONTENT.realm.events.cave.path2}</Button>
                                        <Button variant="ghost" className="w-full h-12 text-zinc-400 hover:text-white"
                                            onClick={() => {
                                                const roll = Math.random();
                                                if (roll < 0.9) {
                                                    setCaveEvent({ open: true, result: TEXT_CONTENT.realm.events.cave.res3a });
                                                    gainGold(10, 'cave-event');
                                                } else {
                                                    setCaveEvent({ open: true, result: TEXT_CONTENT.realm.events.cave.res3b });
                                                    gainGold(-10, 'cave-event');
                                                }
                                            }}>{TEXT_CONTENT.realm.events.cave.path3}</Button>
                                    </div>
                                ) : (
                                    <div className="w-full text-center space-y-6 py-4">
                                        <div className="text-xl font-medium text-blue-100">{caveEvent.result}</div>
                                        <Button className="w-full h-12 bg-blue-600 hover:bg-blue-500 text-white rounded-xl" onClick={() => setCaveEvent(null)}>
                                            {TEXT_CONTENT.realm.events.cave.close}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </DialogContent>
                    </Dialog>
                )}

                {/* Mystery Event Modal */}
                <MysteryEventModal
                    isOpen={!!mysteryEvent?.open}
                    onClose={() => setMysteryEvent(null)}
                    event={mysteryEvent?.event || null}
                    isProcessing={!!mysteryEvent?.choice}
                    onChoice={(choice) => {
                        setMysteryEvent({ ...mysteryEvent!, choice });
                        handleEventOutcome(mysteryEvent!.event, choice, user?.id);
                        setMysteryEventCompleted(true);
                        setTimeout(() => setMysteryEvent(null), 2000);
                    }}
                />

                {/* Monster Battle Component */}
                <MonsterBattle
                    isOpen={battleOpen}
                    onClose={() => setBattleOpen(false)}
                    monsterType={currentMonster}
                    onBattleComplete={(won, gold, xp) => {
                        if (won) {
                            toast({ title: TEXT_CONTENT.realm.toasts.victory.title, description: TEXT_CONTENT.realm.toasts.victory.desc.replace("{gold}", String(gold)).replace("{xp}", String(xp)) });
                            // Update grid
                            setGrid(prev => {
                                const next = [...prev];
                                const tile = next[characterPosition.y]?.[characterPosition.x];
                                if (tile) {
                                    tile.hasMonster = undefined;
                                    tile.monsterAchievementId = undefined;
                                }
                                return next;
                            });
                        } else {
                            toast({ title: TEXT_CONTENT.realm.toasts.defeat.title, description: TEXT_CONTENT.realm.toasts.defeat.desc, variant: "destructive" });
                        }
                    }}
                />

                {abbeyEventOpen && (
                    <AbbeyModal
                        open={abbeyEventOpen}
                        onOpenChange={setAbbeyEventOpen}
                        coordinates={characterPosition}
                    />
                )}

                {landmarkPlaque && (
                    <Dialog open={!!landmarkPlaque} onOpenChange={() => setLandmarkPlaque(null)}>
                        <DialogContent className="w-[90%] sm:max-w-[360px] bg-gradient-to-b from-[#1a140d] via-zinc-950 to-zinc-950 border border-amber-700/50 text-amber-50 rounded-2xl p-5 shadow-2xl">
                            <DialogHeader className="text-center items-center space-y-2">
                                <DialogTitle className="font-serif text-lg font-bold text-amber-300">
                                    {landmarkPlaque.title}
                                </DialogTitle>
                                <DialogDescription className="font-serif italic text-sm text-amber-100/85 leading-relaxed">
                                    &ldquo;{landmarkPlaque.inscription}&rdquo;
                                </DialogDescription>
                            </DialogHeader>
                        </DialogContent>
                    </Dialog>
                )}

                {/* Monolith of Devotion (Pyramid) Modal */}
                {pyramidEvent?.open && (
                    <Dialog open={pyramidEvent.open} onOpenChange={() => setPyramidEvent(null)}>
                        <DialogContent className="w-[92%] sm:max-w-[420px] bg-zinc-950 border-zinc-800 text-zinc-100 max-h-[88dvh] overflow-y-auto custom-scrollbar p-6 rounded-2xl">
                            <div className="absolute inset-0 bg-amber-500/5 opacity-40 pointer-events-none blur-[100px]" />
                            <DialogHeader className="text-center items-center px-4 sm:px-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-amber-500/30 text-xs font-bold  tracking-widest mb-4 text-amber-400">
                                    <Crown className="w-3 h-3" />
                                    Monolith of Devotion
                                </div>
                                <DialogTitle className="text-3xl font-serif text-white tracking-tight mb-2 break-words">
                                    The Sun Pyramid
                                </DialogTitle>
                                <DialogDescription className="text-zinc-400 text-center leading-relaxed">
                                    An ancient structure built to celebrate unbroken discipline. Its gates only open for the fully committed.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex flex-col items-center justify-center my-6 space-y-4">
                                <div className="text-6xl filter drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]">
                  {pyramidEvent.success ? "" : ""}
                                </div>
                                <div className="text-center">
                                    {pyramidEvent.success ? (
                                        <p className="text-green-400 font-bold text-lg">Daily Habits Complete!</p>
                                    ) : (
                                        <p className="text-amber-500/80 font-medium text-sm">Habits Incomplete</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-4">
                                {pyramidEvent.success ? (
                                    <>
                                        <p className="text-sm text-zinc-300 text-center leading-relaxed">
                                            The glyphs on the pyramid walls glow with warm solar energy. Your devotion has awakened the monolith!
                                        </p>
                                        <Button
                                            className="w-full font-bold font-serif py-3 rounded-xl shadow-lg"
                                            disabled={isPyramidClaiming}
                                            onClick={async () => {
                                                const today = new Date().toDateString();
                                                const lastClaimed = localStorage.getItem('pyramid-last-claimed');
                                                if (lastClaimed === today) {
                                                    toast({
                                                        title: "Already Claimed",
                                                        description: "You have already received the Monolith's blessing today. Return tomorrow!",
                                                    });
                                                    setPyramidEvent(null);
                                                } else {
                                                    setIsPyramidClaiming(true);
                                                    try {
                                                        await Promise.all([
                                                            gainGold(50, 'pyramid-event'),
                                                            gainExperience(100, 'pyramid-event')
                                                        ]);
                                                        localStorage.setItem('pyramid-last-claimed', today);
                                                        toast({
                              title: "Devotion Awakened! ",
                                                            description: "You received +50 Gold and +100 XP!",
                                                        });
                                                    } catch (err) {
                                                        console.error("Failed to claim solar blessing:", err);
                                                    } finally {
                                                        setIsPyramidClaiming(false);
                                                        setPyramidEvent(null);
                                                    }
                                                }
                                            }}
                                        >
                                            {isPyramidClaiming ? (
                                                <span className="flex items-center gap-2">
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Claiming Blessing...
                                                </span>
                                            ) : (
                        "Claim Solar Blessing "
                                            )}
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-sm text-zinc-400 text-center leading-relaxed">
                                            The Monolith stands silent and cold. Finish all your daily habits in the quest log to unlock its ancient power.
                                        </p>
                                        <Button
                                            className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-zinc-850 py-3 rounded-xl font-bold"
                                            onClick={() => setPyramidEvent(null)}
                                        >
                                            Return to Journey
                                        </Button>
                                    </>
                                )}
                            </div>
                        </DialogContent>
                    </Dialog>
                )}

                {/* Whispering Well of Focus Modal */}
                {wellEvent?.open && (
                    <Dialog open={wellEvent.open} onOpenChange={() => setWellEvent(null)}>
                        <DialogContent className="w-[92%] sm:max-w-[440px] bg-zinc-950 border-zinc-800 text-zinc-100 p-6 rounded-2xl max-h-[88dvh] flex flex-col overflow-y-auto custom-scrollbar">
                            <div className="absolute inset-0 bg-blue-500/5 opacity-40 pointer-events-none blur-[100px]" />
                            <DialogHeader className="text-center items-center shrink-0 px-4 sm:px-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-blue-500/30 text-xs font-semibold mb-3 text-blue-400">
                                    <Compass className="w-3.5 h-3.5" />
                                    Whispering well
                                </div>
                                <DialogTitle className="text-2xl sm:text-3xl font-serif text-white tracking-tight mb-2">
                                    Well of focus
                                </DialogTitle>
                                <DialogDescription className="text-zinc-400 text-center leading-relaxed text-xs">
                                    Peer into the ancient waters. Seal a focus pact on a single daily task to summon a treasure chest.
                                </DialogDescription>
                            </DialogHeader>

                            {wellEvent.loading ? (
                                <div className="h-40 flex items-center justify-center text-amber-500/50 animate-pulse text-sm">
                                    Consulting the water spirits...
                                </div>
                            ) : wellEvent.pact ? (
                                <div className="space-y-4 my-4">
                                    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 text-center">
                                        <p className="text-[10px] text-zinc-500 font-bold mb-1">Active pact</p>
                                        <p className="text-lg font-bold text-amber-400 font-serif">&quot;{wellEvent.pact.habitName}&quot;</p>
                                        <p className="text-xs text-zinc-400 mt-2">
                                            {wellEvent.pact.completed ? (
                                                <span className="text-green-400 font-bold">Task completed! </span>
                                            ) : (
                                                <span>Status: Incomplete in quest log</span>
                                            )}
                                        </p>
                                    </div>

                                    {wellEvent.pact.completed ? (
                                        <Button
                                            className="w-full font-bold font-serif py-3 rounded-xl shadow-lg"
                                            disabled={isChestClaiming}
                                            onClick={async () => {
                                                const rewards: any[] = [
                                                    { id: 'material-wood', name: 'Elder Wood', quantity: 4, emoji: '🪵', type: 'material', category: 'material', rarity: 'common' },
                                                    { id: 'material-stone', name: 'Ironstone Blocks', quantity: 3, emoji: '🪨', type: 'material', category: 'material', rarity: 'common' },
                                                    { id: 'material-iron', name: 'Raw Iron Ore', quantity: 2, emoji: '⛏️', type: 'material', category: 'material', rarity: 'uncommon' },
                                                    { id: 'material-crystal', name: 'Ember Crystals', quantity: 2, emoji: '💎', type: 'material', category: 'material', rarity: 'rare' },
                                                    { id: 'food-red', name: 'Crimson Fish Food', quantity: 3, emoji: '🐠', type: 'food', category: 'food', rarity: 'common' }
                                                ];
                                                
                                                const rand1 = rewards[Math.floor(Math.random() * rewards.length)];
                                                const rand2 = rewards[(Math.floor(Math.random() * rewards.length) + 1) % rewards.length];
                                                
                                                setIsChestClaiming(true);
                                                try {
                                                    if (userId && rand1 && rand2) {
                                                        await Promise.all([
                                                            addToInventory(userId, rand1),
                                                            addToInventory(userId, rand2)
                                                        ]);
                                                    }
                                                    await gainGold(30, 'well-event');
                                                    
                                                    localStorage.removeItem('well-focus-pact');
                                                    toast({
                            title: "Focus pact fulfilled! ",
                                                        description: `You obtained 30 Gold, ${rand1?.quantity}x ${rand1?.name}, and ${rand2?.quantity}x ${rand2?.name}!`,
                                                    });
                                                } catch (err) {
                                                    console.error("Failed to claim focus chest:", err);
                                                } finally {
                                                    setIsChestClaiming(false);
                                                    setWellEvent(null);
                                                }
                                            }}
                                        >
                                            {isChestClaiming ? (
                                                <span className="flex items-center justify-center gap-2">
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Opening chest...
                                                </span>
                                            ) : (
                        "Open focus chest "
                                            )}
                                        </Button>
                                    ) : (
                                        <p className="text-xs text-zinc-400 text-center">
                                            Complete this task in your daily quest board to unlock the well&apos;s floating chest!
                                        </p>
                                    )}

                                    <Button
                                        className="w-full font-bold font-serif py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 shrink-0"
                                        onClick={() => {
                                            setWellEvent(null);
                                            setSewerModalOpen(true);
                                        }}
                                    >
                                        <span>Enter sewers</span>
                                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                    </Button>

                                    <Button
                                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 py-3 rounded-xl"
                                        onClick={() => setWellEvent(null)}
                                    >
                                        Return to map
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-3.5 my-3 flex-1 min-h-0 flex flex-col">
                                    <p className="text-xs text-zinc-400 text-center leading-relaxed shrink-0">
                                        Choose one uncompleted task from your quest board. Pledging to focus on it will seal a pact. Complete it to claim your reward chest!
                                    </p>
                                    {wellEvent.availableHabits.length === 0 ? (
                                        <p className="text-sm text-center text-green-400 font-bold py-4">
                                            All habits are complete today! Return tomorrow to seal a new pact.
                                        </p>
                                    ) : (
                                        <>
                                            {(() => {
                                                const availableCategories = Array.from(new Set(wellEvent.availableHabits.map((h: any) => (h.category || 'other').toLowerCase())));
                                                const filteredHabits = selectedWellCategory === 'all'
                                                    ? wellEvent.availableHabits
                                                    : wellEvent.availableHabits.filter((h: any) => (h.category || '').toLowerCase() === selectedWellCategory.toLowerCase());

                                                return (
                                                    <div className="space-y-2 flex-1 min-h-0 flex flex-col">
                                                        {availableCategories.length > 1 && (
                                                            <div className="flex flex-wrap gap-1.5 justify-center py-0.5 shrink-0">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setSelectedWellCategory('all')}
                                                                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                                                                        selectedWellCategory === 'all'
                                                                            ? 'bg-blue-600 text-white shadow-sm'
                                                                            : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                                                                    }`}
                                                                >
                                                                    All ({wellEvent.availableHabits.length})
                                                                </button>
                                                                {availableCategories.map(cat => {
                                                                    const count = wellEvent.availableHabits.filter((h: any) => (h.category || '').toLowerCase() === cat).length;
                                                                    return (
                                                                        <button
                                                                            key={cat}
                                                                            type="button"
                                                                            onClick={() => setSelectedWellCategory(cat)}
                                                                            className={`px-2.5 py-1 rounded-full text-[11px] font-medium capitalize transition-all ${
                                                                                selectedWellCategory === cat
                                                                                    ? 'bg-blue-600 text-white shadow-sm'
                                                                                    : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                                                                            }`}
                                                                        >
                                                                            {cat} ({count})
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}

                                                        {/* Scrollable Habit List with guaranteed visible, smooth inside scroll */}
                                                        <div 
                                                            className="overflow-y-auto max-h-[200px] sm:max-h-[240px] pr-1.5 space-y-2 border border-zinc-850 rounded-xl p-2.5 bg-zinc-900/50 [scrollbar-width:thin] [scrollbar-color:rgba(59,130,246,0.45)_rgba(24,24,27,0.6)] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-zinc-950/60 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-blue-500/40 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-blue-400/80"
                                                            tabIndex={0}
                                                            role="region"
                                                            aria-label="Available focus habits list"
                                                        >
                                                            {filteredHabits.length === 0 ? (
                                                                <p className="text-xs text-center text-zinc-500 py-3">No habits in this category.</p>
                                                            ) : (
                                                                filteredHabits.map((habit: any) => (
                                                                    <div 
                                                                        key={habit.id}
                                                                        onClick={() => {
                                                                            const today = new Date().toDateString();
                                                                            localStorage.setItem('well-focus-pact', JSON.stringify({
                                                                                habitId: habit.id,
                                                                                habitName: habit.name || habit.title,
                                                                                targetDate: today,
                                                                                completed: false
                                                                            }));
                                                                            toast({
                                        title: "Pact sealed ",
                                                                                description: `You have sworn a pact of focus on "${habit.name || habit.title}"!`,
                                                                            });
                                                                            setWellEvent(null);
                                                                        }}
                                                                        className="p-2.5 border border-zinc-800/80 hover:border-blue-500/60 hover:bg-blue-500/10 rounded-lg text-xs cursor-pointer transition-all flex items-center justify-between gap-2 group"
                                                                    >
                                                                        <span className="font-medium text-zinc-200 group-hover:text-white truncate">{habit.name || habit.title}</span>
                                                                        <span className="text-[10px] text-blue-400 font-semibold px-2 py-0.5 rounded-md bg-blue-950/40 border border-blue-500/20 capitalize shrink-0">
                                                                            {habit.category || 'Quest'}
                                                                        </span>
                                                                    </div>
                                                                ))
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </>
                                    )}
                                    <Button
                                        className="w-full font-bold font-serif py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 shrink-0"
                                        onClick={() => {
                                            setWellEvent(null);
                                            setSewerModalOpen(true);
                                        }}
                                    >
                                        <span>Enter sewers</span>
                                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                    </Button>
                                    <Button
                                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 py-2.5 rounded-xl text-xs shrink-0"
                                        onClick={() => setWellEvent(null)}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                )}

                {/* Sphinx's Gates Modal */}
                {sphinxEvent?.open && (
                    <Dialog open={sphinxEvent.open} onOpenChange={() => setSphinxEvent(null)}>
                        <DialogContent className="w-[92%] sm:max-w-[420px] bg-zinc-950 border-zinc-900 text-zinc-100 max-h-[88dvh] overflow-y-auto custom-scrollbar p-6 rounded-2xl">
                            <div className="absolute inset-0 bg-red-950/10 opacity-30 pointer-events-none blur-[100px]" />
                            <DialogHeader className="text-center items-center px-4 sm:px-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-red-500/30 text-xs font-bold  tracking-widest mb-4 text-red-400">
                                    <ShieldCheck className="w-3 h-3" />
                                    Sphinx&apos;s Gates
                                </div>
                                <DialogTitle className="text-3xl font-serif text-white tracking-tight mb-2">
                                    Halt, Adventurer!
                                </DialogTitle>
                            </DialogHeader>

                            <div className="flex flex-col items-center justify-center my-6 space-y-4">
                                <div className="text-6xl filter drop-shadow-[0_0_15px_rgba(239,68,68,0.4)]">
                                                  </div>
                                <div className="text-center space-y-2">
                                    <p className="text-red-400 font-bold text-lg font-serif">Passage Blocked!</p>
                                    <p className="text-sm text-zinc-400 max-w-[280px] mx-auto leading-relaxed">
                                        &quot;Only those who have completed at least <span className="text-amber-400 font-bold">3 daily habits</span> today may pass through our gates. You have only completed <span className="text-red-400 font-bold">{sphinxEvent.completedCount}</span>.&quot;
                                    </p>
                                </div>
                            </div>

                            <Button
                                className="w-full font-bold font-serif py-3 rounded-xl shadow-lg"
                                onClick={() => setSphinxEvent(null)}
                            >
                                Revert and complete quests
                            </Button>
                        </DialogContent>
                    </Dialog>
                )}

                {/* Whispering Canopy Modal */}
                {canopyEvent?.open && (
                    <Dialog open={canopyEvent.open} onOpenChange={() => setCanopyEvent(null)}>
                        <DialogContent className="w-[92%] sm:max-w-[420px] bg-zinc-950 border-zinc-800 text-zinc-100 max-h-[88dvh] overflow-y-auto custom-scrollbar p-6 rounded-2xl">
                            <div className="absolute inset-0 bg-emerald-950/10 opacity-30 pointer-events-none blur-[100px]" />
                            <DialogHeader className="text-center items-center px-4 sm:px-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-emerald-500/30 text-xs font-bold  tracking-widest mb-4 text-emerald-400">
                                    <Tent className="w-3 h-3" />
                                    Whispering Canopy
                                </div>
                                <DialogTitle className="text-3xl font-serif text-white tracking-tight mb-2">
                                    Druid&apos;s Sanctuary
                                </DialogTitle>
                            </DialogHeader>

                            {canopyEvent.loading ? (
                                <div className="flex flex-col items-center justify-center py-8">
                                    <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-2" />
                                    <p className="text-sm text-zinc-400">Consulting the ancient trees...</p>
                                </div>
                            ) : canopyEvent.pact ? (
                                <div className="space-y-4 mt-4">
                                    <div className="bg-zinc-900/60 p-4 border border-zinc-800 rounded-xl space-y-2">
                                        <p className="text-xs  text-emerald-400 font-bold tracking-wider">Active Focus Pledge</p>
                                        <p className="text-sm font-medium text-white">{canopyEvent.pact.title}</p>
                                        <p className="text-xs text-zinc-400 mt-2">
                                            {canopyEvent.pact.completed ? (
                                                <span className="text-green-400 font-bold">TASK COMPLETED! </span>
                                            ) : (
                                                <span>Status: Incomplete in Quest Log</span>
                                            )}
                                        </p>
                                    </div>

                                    {canopyEvent.pact.completed ? (
                                        <Button
                                            className="w-full font-bold font-serif py-3 rounded-xl shadow-lg"
                                            disabled={isCanopyClaiming}
                                            onClick={async () => {
                                                setIsCanopyClaiming(true);
                                                try {
                                                    if (userId) {
                                                        await Promise.all([
                                                            addToInventory(userId, { id: 'material-herb', name: 'Fey Herbs', quantity: 2, emoji: '🌿', type: 'material', category: 'material', rarity: 'rare' }),
                                                            gainExperience(40, 'canopy-event')
                                                        ]);
                                                    }
                                                    localStorage.removeItem('canopy-focus-pact');
                                                    toast({
                            title: "Focus Pact Fulfilled! ",
                                                        description: "You obtained +2x Fey Herbs and +40 XP!",
                                                    });
                                                } catch (err) {
                                                    console.error("Failed to claim canopy blessing:", err);
                                                } finally {
                                                    setIsCanopyClaiming(false);
                                                    setCanopyEvent(null);
                                                }
                                            }}
                                        >
                                            {isCanopyClaiming ? (
                                                <span className="flex items-center justify-center gap-2">
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Gathering Herbs...
                                                </span>
                                            ) : (
                        "Gather Fey Herbs "
                                            )}
                                        </Button>
                                    ) : (
                                        <>
                                            <p className="text-xs text-zinc-400 text-center">
                                                Complete this task in your daily Quest board to claim fey ingredients!
                                            </p>
                                            <Button
                                                className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 py-3 rounded-xl"
                                                onClick={() => setCanopyEvent(null)}
                                            >
                                                Return to Journey
                                            </Button>
                                        </>
                                    )}
                                </div>
                            ) : canopyEvent.availableHabits.length === 0 ? (
                                <div className="space-y-4 mt-4 text-center">
                                    <p className="text-sm text-zinc-400 leading-relaxed">
                                        You have no uncompleted habits right now. All your quests are done, or no active tasks were found. Return tomorrow!
                                    </p>
                                    <Button
                                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 py-3 rounded-xl"
                                        onClick={() => setCanopyEvent(null)}
                                    >
                                        Return to Journey
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4 mt-4">
                                    <p className="text-sm text-zinc-400 leading-relaxed text-center">
                                        Select an active habit. Complete it to unlock rare fey herbs at the canopy!
                                    </p>
                                    <div className="max-h-[220px] overflow-y-auto space-y-1.5 custom-scrollbar pr-1">
                                        {canopyEvent.availableHabits.map((q: any) => (
                                            <button
                                                key={q.id}
                                                className="w-full text-left p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-950/10 text-xs transition-all text-zinc-300 flex items-center justify-between"
                                                disabled={isCanopyClaiming}
                                                onClick={async () => {
                                                    setIsCanopyClaiming(true);
                                                    try {
                                                        const pact = {
                                                            habitId: q.id,
                                                            title: q.title,
                                                            completed: false,
                                                            timestamp: Date.now()
                                                        };
                                                        localStorage.setItem('canopy-focus-pact', JSON.stringify(pact));
                                                        toast({
                              title: "Pledge Sealed! ",
                                                            description: `You have pledged to complete: "${q.title}"`,
                                                        });
                                                    } finally {
                                                        setIsCanopyClaiming(false);
                                                        setCanopyEvent(null);
                                                    }
                                                }}
                                            >
                                                <span className="truncate mr-2 font-medium">{q.title}</span>
                                                <span className="shrink-0 text-[10px] text-emerald-400 font-bold  tracking-wider">PLEDGE</span>
                                            </button>
                                        ))}
                                    </div>
                                    <Button
                                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 py-2.5 rounded-xl text-xs"
                                        onClick={() => setCanopyEvent(null)}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                )}

                {/* Frostfire Obelisk Modal */}
                <SeasonalShrineModal
                    shrine={activeShrine}
                    onClose={() => setActiveShrine(null)}
                />
                {obeliskEvent?.open && (
                    <Dialog open={obeliskEvent.open} onOpenChange={() => setObeliskEvent(null)}>
                        <DialogContent className="w-[92%] sm:max-w-[420px] bg-zinc-950 border-zinc-800 text-zinc-100 max-h-[88dvh] overflow-y-auto custom-scrollbar p-6 rounded-2xl">
                            <div className="absolute inset-0 bg-blue-950/10 opacity-30 pointer-events-none blur-[100px]" />
                            <DialogHeader className="text-center items-center px-4 sm:px-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-blue-500/30 text-xs font-bold  tracking-widest mb-4 text-blue-400">
                                    <Compass className="w-3 h-3" />
                                    Frostfire Obelisk
                                </div>
                                <DialogTitle className="text-3xl font-serif text-white tracking-tight mb-2">
                                    The Glacial Core
                                </DialogTitle>
                            </DialogHeader>

                            {obeliskEvent.loading ? (
                                <div className="flex flex-col items-center justify-center py-8">
                                    <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-2" />
                                    <p className="text-sm text-zinc-400">Absorbing frost energy...</p>
                                </div>
                            ) : obeliskEvent.alreadyCompleted ? (
                                <div className="space-y-4 mt-4 text-center">
                                    <p className="text-sm text-zinc-300 leading-relaxed">
                                        Your daily habits are fully completed today! The Glacial Obelisk glows with power.
                                    </p>
                                    <Button
                                        className="w-full font-bold font-serif py-3 rounded-xl shadow-lg"
                                        disabled={isObeliskClaiming}
                                        onClick={async () => {
                                            const today = new Date().toDateString();
                                            const lastClaimed = localStorage.getItem('obelisk-last-claimed');
                                            if (lastClaimed === today) {
                                                toast({
                                                    title: "Already Claimed",
                                                    description: "You have already received the Obelisk's glacial blessing today.",
                                                });
                                                setObeliskEvent(null);
                                            } else {
                                                setIsObeliskClaiming(true);
                                                try {
                                                    if (userId) {
                                                        await Promise.all([
                                                            addToInventory(userId, { id: 'material-crystal', name: 'Glacial Shard', quantity: 1, emoji: '❄️', type: 'material', category: 'material', rarity: 'rare' }),
                                                            gainGold(25, 'obelisk-event')
                                                        ]);
                                                    }
                                                    localStorage.setItem('obelisk-last-claimed', today);
                                                    toast({
                            title: "Glacial blessing obtained! ",
                                                        description: "You received +1 Glacial Shard and +25 Gold!",
                                                    });
                                                } catch (err) {
                                                    console.error("Failed to claim obelisk:", err);
                                                } finally {
                                                    setIsObeliskClaiming(false);
                                                    setObeliskEvent(null);
                                                }
                                            }
                                        }}
                                    >
                                        {isObeliskClaiming ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Absorbing shard...
                                            </span>
                                        ) : (
                      "Claim glacial touch "
                                        )}
                                    </Button>
                                    <Button
                                        className="w-full font-bold font-serif py-3 rounded-xl shadow-lg flex items-center justify-center gap-2"
                                        onClick={() => {
                                            setObeliskEvent(null);
                                            setPenguinSlideModalOpen(true);
                                        }}
                                    >
                                        <span>Help Penguino escape</span>
                                        <span className="text-base"></span>
                                    </Button>
                                    <Button
                                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 py-2 rounded-xl text-xs"
                                        onClick={() => setObeliskEvent(null)}
                                    >
                                        Return to journey
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-3 mt-4">
                                    <p className="text-sm text-zinc-400 leading-relaxed text-center">
                                        Your daily habits are not yet completed. You can seal a frozen pact for 50 Gold to obtain a **Streak Freeze Scroll** to protect your streak.
                                    </p>
                                    <div className="p-3 bg-zinc-900 rounded-xl border border-zinc-800 flex justify-between items-center text-xs">
                                        <span className="text-zinc-400">Pact cost</span>
                                        <span className="font-bold text-amber-400">50 Gold</span>
                                    </div>
                                    <Button
                                        className="w-full font-bold font-serif py-3 rounded-xl shadow-lg"
                                        disabled={isObeliskClaiming}
                                        onClick={async () => {
                                            if (characterStats.gold < 50) {
                                                toast({
                                                    title: "Not enough gold",
                                                    description: `You need 50 Gold to purchase the Streak Freeze Pact. You have ${characterStats.gold} Gold.`,
                                                    variant: "destructive"
                                                });
                                                setObeliskEvent(null);
                                                return;
                                            }
                                            setIsObeliskClaiming(true);
                                            try {
                                                if (userId) {
                                                    await Promise.all([
                                                        gainGold(-50, 'obelisk-streak-freeze'),
                                                        addTileToInventory(userId, { id: 'streak-scroll', type: 'streak-scroll', name: 'Streak Scroll', quantity: 1, cost: 500, connections: [] })
                                                    ]);
                                                }
                                                toast({
                          title: "Streak freeze activated! ",
                                                    description: "Deducted 50 Gold. A Streak Scroll has been added to your bag!",
                                                });
                                            } catch (err) {
                                                console.error("Failed to buy streak freeze:", err);
                                            } finally {
                                                setIsObeliskClaiming(false);
                                                setObeliskEvent(null);
                                            }
                                        }}
                                    >
                                        {isObeliskClaiming ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Sealing pact...
                                            </span>
                                        ) : (
                      "Activate streak freeze (50g) "
                                        )}
                                    </Button>
                                    <Button
                                        className="w-full font-bold font-serif py-3 rounded-xl shadow-lg flex items-center justify-center gap-2"
                                        onClick={() => {
                                            setObeliskEvent(null);
                                            setPenguinSlideModalOpen(true);
                                        }}
                                    >
                                        <span>Help Penguino escape</span>
                                        <span className="text-base"></span>
                                    </Button>
                                    <Button
                                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 py-2.5 rounded-xl text-xs mt-1"
                                        onClick={() => setObeliskEvent(null)}
                                    >
                                        Return to journey
                                    </Button>
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                )}

                {/* Fairy Ring Modal */}
                {fairyRingEvent?.open && (
                    <Dialog open={fairyRingEvent.open} onOpenChange={() => setFairyRingEvent(null)}>
                        <DialogContent className="w-[92%] sm:max-w-[420px] bg-zinc-950 border-zinc-800 text-zinc-100 max-h-[88dvh] overflow-y-auto custom-scrollbar p-6 rounded-2xl">
                            <div className="absolute inset-0 bg-amber-950/10 opacity-30 pointer-events-none blur-[100px]" />
                            <DialogHeader className="text-center items-center px-4 sm:px-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-amber-500/30 text-xs font-bold  tracking-widest mb-4 text-amber-400">
                                    <Crown className="w-3 h-3" />
                                    Fairy Ring
                                </div>
                                <DialogTitle className="text-3xl font-serif text-white tracking-tight mb-2">
                                    The Pixie Ring
                                </DialogTitle>
                            </DialogHeader>

                            {fairyRingEvent.rolled ? (
                                <div className="space-y-4 mt-4 text-center">
                                    <div className="text-5xl animate-bounce">‍</div>
                                    <p className="text-lg font-serif font-bold text-amber-400">Roll Result: {fairyRingEvent.rollResult}</p>
                                    <p className="text-sm text-zinc-300 leading-relaxed pr-2 pl-2">
                                        {fairyRingEvent.rewardMessage}
                                    </p>
                                    <Button
                                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 py-3 rounded-xl"
                                        onClick={() => setFairyRingEvent(null)}
                                    >
                                        Return to Journey
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4 mt-4">
                                    <p className="text-sm text-zinc-400 leading-relaxed text-center">
                                        Step inside the mushroom ring to deal with the pixies! You can play the Pixie Dance dice game once per day, or leave an offering.
                                    </p>
                                    <div className="grid grid-cols-2 gap-3 mt-4">
                                        <div className="flex flex-col items-center bg-zinc-900 p-3 rounded-xl border border-zinc-800 space-y-2">
                                            <span className="text-3xl"></span>
                                            <span className="text-xs font-bold text-zinc-200">Pixie Dance</span>
                                            <p className="text-[10px] text-zinc-500 text-center">Roll the die: win Pixie Dust or risk gold loss.</p>
                                            <Button
                                                className="w-full font-bold text-xs py-1.5 rounded-lg mt-2"
                                                disabled={isFairyClaiming}
                                                onClick={async () => {
                                                    if (!userId) return;
                                                    const today = new Date().toDateString();
                                                    const lastPlayed = localStorage.getItem('fairy-last-played');
                                                    if (lastPlayed === today) {
                                                        toast({
                                                            title: "Already Danced",
                                                            description: "You have already danced with the pixies today. Return tomorrow!",
                                                        });
                                                        return;
                                                    }
                                                    setIsFairyClaiming(true);
                                                    try {
                                                        const roll = Math.ceil(Math.random() * 6);
                                                        let msg = "";
                                                        if (roll <= 2) {
                                                            await gainGold(-15, 'fairy-ring-event');
                              msg = "The pixies tickled you and stole 15 Gold! ‍";
                                                        } else if (roll <= 4) {
                                                            await Promise.all([
                                                                gainGold(-10, 'fairy-ring-event'),
                                                                addToInventory(userId, { id: 'material-wood', name: 'Elder Wood', quantity: 3, emoji: '🪵', type: 'material', category: 'material', rarity: 'common' })
                                                            ]);
                              msg = "The pixies traded your 10 Gold for 3x Elder Wood! ";
                                                        } else {
                                                            await Promise.all([
                                                                addToInventory(userId, { id: 'material-crystal', name: 'Pixie Dust', quantity: 1, emoji: '✨', type: 'material', category: 'material', rarity: 'rare' }),
                                                                gainGold(50, 'fairy-ring-event'),
                                                                gainExperience(50, 'fairy-ring-event')
                                                            ]);
                              msg = "The pixies blessed you! You received Pixie Dust, 50 Gold, and 50 XP! ";
                                                        }
                                                        localStorage.setItem('fairy-last-played', today);
                                                        setFairyRingEvent({
                                                            open: true,
                                                            rolled: true,
                                                            rollResult: roll,
                                                            rewardMessage: msg
                                                        });
                                                    } catch (err) {
                                                        console.error("Fairy ring roll failed:", err);
                                                    } finally {
                                                        setIsFairyClaiming(false);
                                                    }
                                                }}
                                            >
                                                Dance
                                            </Button>
                                        </div>

                                        <div className="flex flex-col items-center bg-zinc-900 p-3 rounded-xl border border-zinc-800 space-y-2">
                                            <span className="text-3xl"></span>
                                            <span className="text-xs font-bold text-zinc-200">Gold Offering</span>
                                            <p className="text-[10px] text-zinc-500 text-center">Drop 10 Gold for a guaranteed random material.</p>
                                            <Button
                                                className="w-full bg-zinc-950 text-zinc-300 border border-zinc-850 text-xs py-1.5 rounded-lg mt-2 hover:bg-zinc-900"
                                                disabled={isFairyClaiming}
                                                onClick={async () => {
                                                    if (!userId) return;
                                                    if (characterStats.gold < 10) {
                                                        toast({
                                                            title: "Not Enough Gold",
                                                            description: "You need 10 Gold to leave an offering.",
                                                            variant: "destructive"
                                                        });
                                                        return;
                                                    }
                                                    setIsFairyClaiming(true);
                                                    try {
                                                        const materials: any[] = [
                                                            { id: 'material-wood', name: 'Elder Wood', quantity: 2, emoji: '🪵', type: 'material', category: 'material', rarity: 'common' },
                                                            { id: 'material-stone', name: 'Ironstone Blocks', quantity: 2, emoji: '🪨', type: 'material', category: 'material', rarity: 'common' },
                                                            { id: 'material-iron', name: 'Raw Iron Ore', quantity: 1, emoji: '⛏️', type: 'material', category: 'material', rarity: 'uncommon' }
                                                        ];
                                                        const selectedMat = materials[Math.floor(Math.random() * materials.length)] || materials[0]!;
                                                        await Promise.all([
                                                            gainGold(-10, 'fairy-ring-offering'),
                                                            addToInventory(userId, selectedMat)
                                                        ]);
                                                        toast({
                              title: "Offering Left ",
                                                            description: `You left 10 Gold. The ring glowed and rewarded you with ${selectedMat.quantity}x ${selectedMat.name}!`,
                                                        });
                                                    } catch (err) {
                                                        console.error("Offering failed:", err);
                                                    } finally {
                                                        setIsFairyClaiming(false);
                                                        setFairyRingEvent(null);
                                                    }
                                                }}
                                            >
                                                Offer 10g
                                            </Button>
                                        </div>
                                    </div>
                                    <Button
                                        className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 py-2.5 rounded-xl text-xs mt-2"
                                        onClick={() => setFairyRingEvent(null)}
                                    >
                                        Return to Journey
                                    </Button>
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                )}

                {/* Realm Tax Summary Modal */}
                <KingdomSummaryModal
                    isOpen={showRealmSummaryModal}
                    onClose={() => setShowRealmSummaryModal(false)}
                    rewards={realmSummaryRewards}
          title="Realm Tax Receipt "
                    description="Taxes and resources harvested from cities, towns, abbeys, and settlements across your sandbox realm."
                />

                {/* World-Triggered Creature Tale Modal */}
                <StorybookModal
                    isOpen={Boolean(activeRealmTale)}
                    onClose={() => setActiveRealmTale(null)}
                    story={activeRealmTale}
                    onCompleted={(rec) => {
                        setCompletedTaleIds((prev) => Array.from(new Set([...prev, rec.storyId])));
                    }}
                />

                {/* Daily Wandering Encounter Modal */}
                <Dialog
                    open={Boolean(activeWanderingEncounter)}
                    onOpenChange={(open) => {
                        if (!open) {
                            setActiveWanderingEncounter(null);
                            setEncounterOutcome(null);
                        }
                    }}
                >
                    <DialogContent className="bg-zinc-950 border border-amber-600/40 text-amber-50 max-w-sm">
                        {activeWanderingEncounter && (
                            <>
                                <div className="flex flex-col items-center text-center gap-3 pt-1">
                                    <div className="relative w-24 h-24 rounded-2xl bg-amber-950/30 border border-amber-500/30 p-2 flex items-center justify-center">
                                        <Image
                                            src={activeWanderingEncounter.image}
                                            alt={activeWanderingEncounter.title}
                                            fill
                                            unoptimized
                                            sizes="96px"
                                            className="object-contain p-2"
                                        />
                                    </div>
                                    <DialogHeader className="text-center items-center">
                                        <span className="text-[11px] font-mono text-amber-400/85">
                                            {activeWanderingEncounter.subtitle}
                                        </span>
                                        <DialogTitle className="font-serif text-xl text-amber-200">
                                            {activeWanderingEncounter.title}
                                        </DialogTitle>
                                        <DialogDescription className="text-zinc-300 text-sm leading-relaxed">
                                            {encounterOutcome ? encounterOutcome.outcomeText : activeWanderingEncounter.description}
                                        </DialogDescription>
                                    </DialogHeader>
                                </div>

                                {!encounterOutcome ? (
                                    <div className="flex flex-col gap-2 pt-2">
                                        {activeWanderingEncounter.choices.map((choice) => (
                                            <Button
                                                key={choice.id}
                                                variant="outline"
                                                onClick={() => handleResolveWanderingEncounter(choice)}
                                                className="w-full h-auto py-3 px-4 border-amber-700/40 bg-zinc-900/80 hover:bg-amber-950/50 hover:border-amber-500/60 text-amber-100 font-serif text-sm justify-between text-left"
                                            >
                                                <span>{choice.label}</span>
                                                <span className="text-[11px] font-sans text-amber-300/85 bg-amber-950/50 border border-amber-600/30 px-2 py-0.5 rounded-md shrink-0 ml-2">
                                                    {choice.tag}
                                                </span>
                                            </Button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="space-y-3 pt-2">
                                        <div className="rounded-xl bg-amber-950/30 border border-amber-500/30 p-3 flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
                                            <span className="text-amber-300 font-bold">+{encounterOutcome.gold} gold</span>
                                            <span className="text-zinc-500">•</span>
                                            <span className="text-emerald-300 font-bold">+{encounterOutcome.xp} XP</span>
                                            {encounterOutcome.item && (
                                                <>
                                                    <span className="text-zinc-500">•</span>
                                                    <span className="text-amber-100 font-bold">
                                                        {encounterOutcome.item.quantity}x {encounterOutcome.item.name}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                        <Button
                                            onClick={() => {
                                                setActiveWanderingEncounter(null);
                                                setEncounterOutcome(null);
                                            }}
                                            className="w-full btn-rpg-emerald font-serif font-bold"
                                        >
                                            Continue exploring
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Hidden Long-Press 3-Row Expansion Confirmation */}
                <Dialog open={showSecretExpandModal} onOpenChange={setShowSecretExpandModal}>
                    <DialogContent className="bg-zinc-950 border border-amber-600/40 text-amber-50 max-w-sm">
                        <DialogHeader>
                            <DialogTitle className="font-serif text-amber-200">
                                Charter 3 extra rows
                            </DialogTitle>
                            <DialogDescription className="text-zinc-400 text-sm">
                                Push the southern frontier 3 rows deeper right away for 500,000 gold.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
                            <Button
                                variant="outline"
                                onClick={() => setShowSecretExpandModal(false)}
                                className="w-full sm:w-auto border-amber-800/40 text-amber-200 hover:bg-amber-950/40"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleConfirmSecretExpand}
                                disabled={isPurchasingSecretExpand}
                                className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-zinc-950 font-serif font-bold"
                            >
                                {isPurchasingSecretExpand ? "Expanding..." : "Pay 500,000 gold"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Mobile Precision Nudge D-Pad for Sandbox Tile Placement */}
                {selectedTile && mobileNudgeCoord && (
                    <div className="sm:hidden fixed bottom-24 left-1/2 -translate-x-1/2 z-40 bg-zinc-950/95 border border-amber-500/40 rounded-2xl p-3 shadow-2xl backdrop-blur-md flex flex-col items-center gap-2 max-w-[260px] w-[90%] animate-in fade-in slide-in-from-bottom-4">
                        <div className="flex items-center justify-between w-full text-xs font-serif">
                            <span className="text-amber-300 font-bold truncate max-w-[140px]">
                                {selectedTile.name}
                            </span>
                            <span className="font-mono text-[10px] text-zinc-400 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
                                ({mobileNudgeCoord.x}, {mobileNudgeCoord.y})
                            </span>
                            <button
                                onClick={() => setSelectedTile(null)}
                                className="text-zinc-400 hover:text-zinc-200 text-xs px-1"
                                aria-label="Cancel selection"
                            >
                                            </button>
                        </div>

                        {/* Directional Nudge D-Pad */}
                        <div className="grid grid-cols-3 gap-1.5 w-28 h-28 my-0.5 items-center justify-items-center">
                            <div />
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0 bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-amber-300 text-xs"
                                onClick={() => setMobileNudgeCoord(prev => prev ? ({ ...prev, y: Math.max(0, prev.y - 1) }) : prev)}
                                aria-label="Nudge up"
                            >
                                ▲
                            </Button>
                            <div />
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0 bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-amber-300 text-xs"
                                onClick={() => setMobileNudgeCoord(prev => prev ? ({ ...prev, x: Math.max(0, prev.x - 1) }) : prev)}
                                aria-label="Nudge left"
                            >
                                ◀
                            </Button>
                            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-[10px] text-amber-400 font-mono">
                                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0 bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-amber-300 text-xs"
                                onClick={() => setMobileNudgeCoord(prev => prev ? ({ ...prev, x: Math.min((grid[0]?.length || 1) - 1, prev.x + 1) }) : prev)}
                                aria-label="Nudge right"
                            >
                                ▶
                            </Button>
                            <div />
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-8 h-8 p-0 bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-amber-300 text-xs"
                                onClick={() => setMobileNudgeCoord(prev => prev ? ({ ...prev, y: Math.min(grid.length - 1, prev.y + 1) }) : prev)}
                                aria-label="Nudge down"
                            >
                                ▼
                            </Button>
                            <div />
                        </div>

                        {/* Place Confirmation Button */}
                        <Button
                            size="sm"
                            className="w-full font-serif font-bold text-xs h-8 shadow-md"
                            onClick={() => {
                                if (mobileNudgeCoord) {
                                    handlePlaceTile(mobileNudgeCoord.x, mobileNudgeCoord.y);
                                }
                            }}
                        >
                            Place tile ({mobileNudgeCoord.x}, {mobileNudgeCoord.y})
                        </Button>
                    </div>
                )}
            </RealmAnimationWrapper>
        </div >
    );
}

function ExpeditionLauncher({
    citizens,
    gold,
    gems,
    onLaunch
}: {
    citizens: any[];
    gold: number;
    gems: number;
    onLaunch: (scout: any, destination: 'woods' | 'caves' | 'ruins' | 'weekly-abyss') => void;
}) {
    const [selectedScoutId, setSelectedScoutId] = useState<string>(() => citizens[0]?.id || '');
    const [selectedDestination, setSelectedDestination] = useState<'woods' | 'caves' | 'ruins' | 'weekly-abyss'>('woods');

    const selectedScout = citizens.find(c => c.id === selectedScoutId) || citizens[0] || null;

    const destinations = [
        { id: 'woods', name: 'Whispering woods', duration: '1 min', cost: 10, gemCost: 0, reward: 'Wood logs', desc: 'Quick patrol through nearby woods to gather timber.' },
        { id: 'caves', name: 'Shimmering caves', duration: '4 hrs', cost: 25, gemCost: 0, reward: 'Stone & steel', desc: 'Delve into abandoned mines to excavate stone and ore.' },
        { id: 'ruins', name: 'Forgotten ruins', duration: '8 hrs', cost: 50, gemCost: 0, reward: 'Crystals & steel', desc: 'Search ancient ruins for crystals and rare materials.' },
        { id: 'weekly-abyss', name: 'Realm core abyss', duration: '7 days', cost: 0, gemCost: 5, reward: 'Void crystals', desc: 'Weekly deep-core expedition with a 15% double reward chance.' }
    ] as const;

    const activeDest = destinations.find(d => d.id === selectedDestination)!;

    const hasEnoughCurrency = activeDest.id === 'weekly-abyss'
        ? gems >= (activeDest.gemCost || 0)
        : gold >= activeDest.cost;

    return (
        <div className="flex flex-col flex-1 min-h-0">
            {/* Scrollable 2-Column Body */}
            <div className="p-5 overflow-y-auto flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 text-left">
                    {/* Column 1: Choose a scout */}
                    <div className="sm:col-span-5 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-amber-200/90">1. Choose a scout</label>
                            <span className="text-[11px] text-zinc-500 font-mono">{citizens.length} ready</span>
                        </div>
                        {citizens.length === 0 ? (
                            <div className="bg-zinc-950/60 p-4 border border-zinc-800 rounded-xl text-center text-xs text-zinc-400">
                                No citizens available. Unlock citizens in the Kingdom page first.
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 max-h-[168px] sm:max-h-[304px] overflow-y-auto pr-1 custom-scrollbar">
                                {citizens.map((scout) => {
                                    const selected = selectedScout?.id === scout.id;
                                    return (
                                        <button
                                            key={scout.id}
                                            type="button"
                                            onClick={() => setSelectedScoutId(scout.id)}
                                            className={cn(
                                                "flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all",
                                                selected
                                                    ? "border-amber-400 bg-amber-500/15 shadow-[0_0_12px_rgba(245,158,11,0.18)]"
                                                    : "border-zinc-800/90 bg-zinc-950/40 hover:border-zinc-700 hover:bg-zinc-900/60"
                                            )}
                                        >
                                            <div className={cn(
                                                "relative w-9 h-9 rounded-full bg-zinc-900 border p-1 flex items-center justify-center shrink-0 overflow-hidden",
                                                selected ? "border-amber-400/70" : "border-zinc-700/80"
                                            )}>
                                                <Image
                                                    src={scout.isMythic
                                                        ? `/images/Mythics/${scout.filename}?v=4`
                                                        : `/images/creatures/${scout.filename}`
                                                    }
                                                    alt={scout.name}
                                                    fill
                                                    sizes="36px"
                                                    className="object-contain"
                                                />
                                            </div>
                                            <span className={cn(
                                                "text-xs font-semibold truncate flex-1",
                                                selected ? "text-amber-200" : "text-zinc-200"
                                            )}>
                                                {scout.name}
                                            </span>
                                            {selected && (
                                                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 mr-1" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Column 2: Select destination */}
                    <div className="sm:col-span-7 flex flex-col gap-2">
                        <label className="text-xs font-semibold text-amber-200/90">2. Select destination</label>
                        <div className="space-y-2">
                            {destinations.map((dest) => {
                                const selected = selectedDestination === dest.id;
                                return (
                                    <button
                                        key={dest.id}
                                        type="button"
                                        onClick={() => setSelectedDestination(dest.id)}
                                        className={cn(
                                            "w-full p-3 rounded-xl border text-left flex justify-between items-start gap-3 transition-all",
                                            selected
                                                ? "border-amber-400 bg-amber-500/10 shadow-[0_0_14px_rgba(245,158,11,0.14)]"
                                                : "border-zinc-800/90 bg-zinc-950/40 hover:border-zinc-700 hover:bg-zinc-900/60"
                                        )}
                                    >
                                        <div className="space-y-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className={cn(
                                                    "text-sm font-serif font-bold",
                                                    selected ? "text-amber-200" : "text-zinc-100"
                                                )}>
                                                    {dest.name}
                                                </span>
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700/80 text-emerald-300 font-medium">
                                                    {dest.reward}
                                                </span>
                                            </div>
                                            <span className="text-xs text-zinc-400 block leading-snug">{dest.desc}</span>
                                        </div>
                                        <div className="text-right flex flex-col items-end gap-1 shrink-0 pt-0.5">
                                            <span className="text-[11px] font-mono text-zinc-400">{dest.duration}</span>
                                            <span className={cn(
                                                "text-xs font-mono font-bold",
                                                dest.id === 'weekly-abyss' ? "text-fuchsia-300" : "text-amber-400"
                                            )}>
                                                {dest.id === 'weekly-abyss' ? `${dest.gemCost} gems` : `${dest.cost} gold`}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Sticky Launch Footer */}
            <div className="px-5 py-3.5 border-t border-amber-900/30 bg-zinc-950/85 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-zinc-400 truncate">
                    {selectedScout ? (
                        <>
                            Dispatching <span className="text-amber-200 font-semibold">{selectedScout.name}</span> to{' '}
                            <span className="text-zinc-200 font-semibold">{activeDest.name}</span>
                        </>
                    ) : (
                        'Select a scout to begin'
                    )}
                </div>
                <Button
                    onClick={() => selectedScout && onLaunch(selectedScout, selectedDestination)}
                    disabled={!selectedScout || !hasEnoughCurrency}
                    className="w-full sm:w-auto sm:min-w-[210px] h-10 font-serif font-bold text-sm rounded-xl shadow-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {!selectedScout
                        ? 'Select a scout'
                        : !hasEnoughCurrency
                        ? (activeDest.id === 'weekly-abyss' ? 'Not enough gems' : 'Not enough gold')
                        : `Launch scout (${activeDest.id === 'weekly-abyss' ? `${activeDest.gemCost} gems` : `${activeDest.cost} gold`})`
                    }
                </Button>
            </div>
        </div>
    );
}
