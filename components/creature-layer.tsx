import { logger } from "@/lib/logger";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CreatureDefinition, CREATURE_DEFINITIONS } from '@/lib/creature-mapping';
import { isDistrictWorksiteMatch } from '@/lib/district-work';
import { CreatureSprite } from './creature-sprite';
import { Tile } from '@/types/tiles';
import { useUser } from '@clerk/nextjs';
import { useCitizensStore, isCitizenHungry, isHarvestReady, FOOD_DAYS_MAP, isFoodItem, getFoodActiveDays, formatFoodDisplayName, Citizen } from '@/stores/citizensStore';
import { getInventory, removeFromInventory } from '@/lib/inventory-manager';
import { useGameStore } from '@/stores/game-store';
import { loadTileInventory } from '@/lib/data-loaders';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { gainGold } from '@/lib/gold-manager';
import { getCharacterStats, addToCharacterStat } from '@/lib/character-stats-service';
import { Heart, Sparkles, Star, Clock, Coins, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { pickPetDailyNudge } from '@/lib/pet-daily-nudges';
import { STORY_ADVENTURES } from '@/components/storybook/stories-data';
import { StoryAdventure } from '@/lib/storybook-manager';
import { StorybookModal } from '@/components/storybook/storybook-modal';

interface CreatureLayerProps {
    grid: Tile[][];
    tileSize: number;
    mapType: 'kingdom' | 'realm';
    playerPosition?: { x: number; y: number }; // Optional: actual player position for tooltips
    onCreatureClick?: (creature: ActiveCreature) => void;
}

interface ActiveCreature {
    instanceId: string;
    definitionId: string;
    position: { row: number; col: number };
    lastPosition?: { row: number; col: number } | undefined;
    targetPosition: { row: number; col: number };
    state: 'idle' | 'walking' | 'indoors';
    facing: 'left' | 'right';
    indoorsUntil?: number | undefined;
}

const CITIZEN_TITLES: Record<string, string> = {
    '001': 'Forge-Master',
    '002': 'Flame-Weaver',
    '003': 'Embersmith',
    '004': 'Tide-Caller',
    '005': 'Deep Diver',
    '006': 'Ocean Guardian',
    '007': 'Forest Guide',
    '008': 'Ancient Sprout',
    '009': 'Wood Warden',
    '010': 'Granite Builder',
    '011': 'Stone Mason',
    '012': 'Mountain Shaper',
    '013': 'Frost Weaver',
    '014': 'Glacier Sentinel',
    '015': 'Winter Sage'
};

export function getUnifiedChatterPool(
    def: any, 
    questStats: { total: number; completed: number } | null,
    playerName: string = 'Traveler',
    playerTitle: string = 'Lord'
): string[] {
    const citizenTitle = CITIZEN_TITLES[def.id] || 'Elder';
    
    // Greetings: direct character speech
    const base = (def.greetings || []).map((greet: string) => greet);

    if (!questStats) return base;

    const allCompleted = questStats.total > 0 && questStats.completed === questStats.total;
    const progressRatio = questStats.total > 0 ? questStats.completed / questStats.total : 0;

    let progressQuotes: string[] = [];

    switch (def.type) {
        case 'fire':
            if (allCompleted) {
                progressQuotes = [
                    `Great job, ${playerName}. The kettle is almost ready — that wraps up today's list.`,
                    `Everything done before sunset, ${playerTitle}? As ${citizenTitle}, I am honestly impressed.`,
                    `The forge fire can finally rest, ${playerName}. Good timing always beats wild sparks.`
                ];
            } else if (progressRatio > 0.5) {
                progressQuotes = [
                    `Halfway through today's shift, ${playerName}. Steady heat, no burning the toast.`,
                    `Nice warm flame going now, ${playerTitle}. Only a couple of habits left to go.`,
                    `Even my tea stayed hot today, ${playerName}. Keep that steady pace.`
                ];
            } else {
                progressQuotes = [
                    `Excuse me, ${playerName}, the fireplace is getting a little cold over here.`,
                    `No need for fireworks, ${playerTitle} — just one small habit will warm things up.`,
                    `As ${citizenTitle}, I should mention that cold coal refuses to light itself.`
                ];
            }
            break;
        case 'water':
            if (allCompleted) {
                progressQuotes = [
                    `Smooth water from bank to bridge, ${playerTitle}. You earned a proper sit-down.`,
                    `Very calm tide today, ${playerName}. Not a single water pipe rattling.`,
                    `Every pond filled without flooding the town square, ${playerName}. Nicely done.`
                ];
            } else if (progressRatio > 0.5) {
                progressQuotes = [
                    `Good steady flow now, ${playerName}. Almost through the afternoon.`,
                    `The canal looks great, ${playerTitle}. No rush — just keep swimming.`,
                    `Smooth sailing so far, ${playerName}. Want a glass of water yourself?`
                ];
            } else {
                progressQuotes = [
                    `The waterwheel is whistling at us, ${playerName}. Mind tossing one bucket in?`,
                    `Quiet harbor today, ${playerTitle}. Even a small splash gets the canal moving.`,
                    `Sorry about the wet boots, ${playerName}, but the water pipes could use a hand.`
                ];
            }
            break;
        case 'earth':
            if (allCompleted) {
                progressQuotes = [
                    `Every stone lined up nice and straight, ${playerTitle}. Solid building work.`,
                    `As ${citizenTitle}, I declare the floor strong enough for a polite tea party.`,
                    `Great work, ${playerName}. Even the cobblestones look proud of themselves.`
                ];
            } else if (progressRatio > 0.5) {
                progressQuotes = [
                    `Neat progress so far, ${playerTitle}. Just two more blocks to finish the arch.`,
                    `Steady stone wins the afternoon, ${playerName}. No need to lift the whole hill.`,
                    `That wall is already looking much straighter, ${playerName}.`
                ];
            } else {
                progressQuotes = [
                    `Excuse me, ${playerName}, a tiny pebble seems to be blocking the south wall.`,
                    `One small stone before dinner is plenty, ${playerTitle}. Save the mountain for Tuesday.`,
                    `Even big castles start with someone sweeping a single doorstep, ${playerName}.`
                ];
            }
            break;
        case 'nature':
            if (allCompleted) {
                progressQuotes = [
                    `All garden beds watered, ${playerName}. Even the ferns look a bit smug.`,
                    `Very peaceful meadow today, ${playerTitle}. Nothing left to worry about.`,
                    `Everything is green and calm, ${playerName} — just how Valoreth should feel.`
                ];
            } else if (progressRatio > 0.5) {
                progressQuotes = [
                    `The new sprouts are growing nicely, ${playerName}. Nearly done for the day.`,
                    `Nice bit of sunlight on the leaves already, ${playerTitle}. Keep growing.`,
                    `Almost through the garden list, ${playerName}. Tea is waiting by the hedge.`
                ];
            } else {
                progressQuotes = [
                    `The herbs look a little thirsty, ${playerName}. Want to water one small patch?`,
                    `No panic, ${playerTitle} — oak trees always take their time, though one seed today helps.`,
                    `A quick walk outside would cheer both of us up, ${playerName}.`
                ];
            }
            break;
        case 'ice':
            if (allCompleted) {
                progressQuotes = [
                    `Cool, calm, and all checked off, ${playerName}. Very neat.`,
                    `Clean work today, ${playerTitle}. Not a single bit of clutter left out.`,
                    `As ${citizenTitle}, I can confirm the winter watch is completely tidy, ${playerName}.`
                ];
            } else if (progressRatio > 0.5) {
                progressQuotes = [
                    `Looking crisp and steady, ${playerName}. Only a few items left on the list.`,
                    `Great pace, ${playerTitle}. Never rush in the snow — it's bad for the ankles.`,
                    `Clear head and dry boots, ${playerName}. Nearly at the finish line.`
                ];
            } else {
                progressQuotes = [
                    `Bit chilly out here today, ${playerName}. Want to clear one quick habit to warm up?`,
                    `Snowstorm? Hardly — just a light drizzle, ${playerTitle}. Let's start small.`,
                    `Even glaciers move forward slowly, ${playerName}, as long as they remember which way is north.`
                ];
            }
            break;
        default: // special, monster, animals
            if (allCompleted) {
                progressQuotes = [
                    `Everything finished cleanly before dark, ${playerName}. Even Drakon approves from his chimney.`,
                    `A great win for calm, steady habits today, ${playerTitle}.`,
                    `Clear skies over the meadow today, ${playerName} — hardly any fog left at all.`,
                    `Alright then, ${playerName}, that looks like a proper day's work.`
                ];
            } else if (progressRatio > 0.5) {
                progressQuotes = [
                    `The fog of The Unfinished is clearing nicely, ${playerTitle}. Keep it up.`,
                    `Great rhythm today, ${playerName} — just remember to stop for tea later.`,
                    `More than halfway through today's list, ${playerName}. Nicely done.`
                ];
            } else {
                progressQuotes = [
                    `Light grey fog near the gate, ${playerName}. One small checkmark will clear it.`,
                    `Careful not to write King Necrion's impossible list of twenty, ${playerTitle}. Just try one.`,
                    `Bit damp out here, ${playerName} — let's knock out the easiest habit first.`
                ];
            }
            break;
    }

    const contextualQuotes: string[] = [];
    const now = new Date();
    const hour = now.getHours();
    if (hour >= 5 && hour < 10) {
        contextualQuotes.push(`Early start, ${playerName}. Even the courtyard pigeons are still yawning.`);
    } else if (hour >= 22 || hour < 5) {
        contextualQuotes.push(`Still up at this hour, ${playerTitle}? Do not forget to save some energy for tomorrow.`);
    }
    if (now.getDay() === 0) {
        contextualQuotes.push(`Quiet Sunday in Valoreth, ${playerName}. Good day to glance at the weekly chronicle.`);
    }
    if (questStats.completed >= 10) {
        contextualQuotes.push(`${questStats.completed} habits already today, ${playerTitle}? The scribes can barely keep ink in the quill.`);
    }

    return [...base, ...progressQuotes, ...contextualQuotes];
}

interface CitizenWithChatterProps {
    creature: ActiveCreature;
    def: any;
    isPlayerOnTile: boolean;
    isSleepy: boolean;
    questStats: { total: number; completed: number } | null;
    citizen: any;
    isHarvestReady: boolean;
    totalRows: number;
    totalCols: number;
    dailyEncounter: {
        date: string;
        citizenId: string;
        materialId: string;
        amount: number;
        completed: boolean;
        text: string;
        rewardGold: number;
        rewardGems?: number | undefined;
    } | null;
}

function CitizenWithChatter({
    creature,
    def,
    isPlayerOnTile,
    isSleepy,
    questStats,
    citizen,
    isHarvestReady,
    totalRows,
    totalCols,
    dailyEncounter
}: CitizenWithChatterProps) {
    const [chatter, setChatter] = useState<{ text: string; href?: string; ctaLabel?: string } | null>(null);
    const [visible, setVisible] = useState(false);
    const { user } = useUser();
    const router = useRouter();

    const hasEncounter = dailyEncounter && dailyEncounter.citizenId === def.id;

    useEffect(() => {
        const playerName = user?.firstName || 'Traveler';
        const playerTitle = getCharacterStats()?.title || 'Lord';
        const basePool = getUnifiedChatterPool(def, questStats, playerName, playerTitle);
        
        // Add quest requests to the pool if active
        const pool = hasEncounter && !dailyEncounter.completed
            ? [...basePool, "Traveler, I have a request for you!", "Could you spare some raw materials?"]
            : basePool;

        // Set chatter periodically
        const triggerChatter = () => {
            // Higher chance (50% vs 30%) if there is an active quest
            const chance = hasEncounter && !dailyEncounter.completed ? 0.5 : 0.3;
            if (Math.random() < chance) {
                const useActionNudge = (!hasEncounter || dailyEncounter.completed) && Math.random() < 0.45;
                if (useActionNudge) {
                    const nudge = pickPetDailyNudge({
                        speakerName: def?.name,
                        hasHarvestReadyCitizens: isHarvestReady,
                    });
                    setChatter({ text: nudge.text, href: nudge.href, ctaLabel: nudge.ctaLabel });
                    setVisible(true);
                    setTimeout(() => {
                        setVisible(false);
                    }, 7500);
                } else {
                    const randomPhrase = pool[Math.floor(Math.random() * pool.length)];
                    if (randomPhrase) {
                        setChatter({ text: randomPhrase });
                        setVisible(true);
                        setTimeout(() => {
                            setVisible(false);
                        }, 6000);
                    }
                }
            }
        };

        const interval = setInterval(() => {
            if (typeof document !== 'undefined' && document.hidden) return;
            triggerChatter();
        }, 20000);
        // Trigger once shortly after mount
        const initialTimeout = setTimeout(triggerChatter, Math.random() * 8000 + 2000);

        return () => {
            clearInterval(interval);
            clearTimeout(initialTimeout);
        };
    }, [questStats, def, hasEncounter, dailyEncounter]);

    return (
        <div className="relative w-full h-full">
            {/* Quest Exclamation Mark (Point 3) */}
            {hasEncounter && !dailyEncounter.completed && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-[25] animate-bounce pointer-events-none drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]">
                    <div className="bg-amber-500 text-black font-extrabold rounded-full w-5 h-5 flex items-center justify-center border-2 border-yellow-300 shadow text-xs select-none">
                        !
                    </div>
                </div>
            )}

            {/* Speech Bubble — edge-aware so tooltips never clip outside the Kingdom map viewport */}
            {chatter && (() => {
                const isTopEdge = creature.position.row <= 0;
                const isLeftEdge = creature.position.col <= 0;
                const isRightEdge = creature.position.col >= Math.max(1, totalCols) - 1;

                const verticalPos = isTopEdge ? "top-full mt-1.5" : "-top-14";
                const horizontalPos = isLeftEdge
                    ? "left-0"
                    : isRightEdge
                        ? "right-0"
                        : "left-1/2 -translate-x-1/2";
                const tailHorizontal = isLeftEdge
                    ? "left-4"
                    : isRightEdge
                        ? "right-4"
                        : "left-1/2 -translate-x-1/2";
                const tailVertical = isTopEdge
                    ? "-top-1 border-l border-t"
                    : "-bottom-1 border-r border-b";

                const isActionable = Boolean(chatter.href && visible);

                return (
                    <div
                        onClick={
                            isActionable
                                ? (e) => {
                                    e.stopPropagation();
                                    if (chatter.href) router.push(chatter.href);
                                }
                                : undefined
                        }
                        role={isActionable ? "button" : undefined}
                        tabIndex={isActionable ? 0 : undefined}
                        onKeyDown={
                            isActionable
                                ? (e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        if (chatter.href) router.push(chatter.href);
                                    }
                                }
                                : undefined
                        }
                        className={cn(
                            "absolute z-[30] bg-zinc-950/95 text-[10px] text-amber-100 px-2.5 py-1.5 rounded-xl border border-amber-500/40 shadow-2xl transition-all duration-500 min-w-[135px] max-w-[180px] text-center font-serif leading-relaxed select-none",
                            isActionable
                                ? "pointer-events-auto cursor-pointer hover:border-amber-400/80 hover:bg-zinc-900"
                                : "pointer-events-none",
                            verticalPos,
                            horizontalPos,
                            visible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-2"
                        )}
                    >
                        <span>{chatter.text}</span>
                        {chatter.href && chatter.ctaLabel && (
                            <span className="mt-1 flex items-center justify-center gap-1 text-[9px] font-sans font-bold text-amber-300">
                                <span>{chatter.ctaLabel}</span>
                                <ArrowRight className="w-2.5 h-2.5" />
                            </span>
                        )}
                        {/* Edge-aware bubble tail */}
                        <div className={cn("absolute w-2 h-2 bg-zinc-950 border-amber-500/40 rotate-45", tailVertical, tailHorizontal)} />
                    </div>
                );
            })()}

            {/* Visual Sprite */}
            <div className="absolute inset-x-0 bottom-0 top-0">
                <CreatureSprite
                    creature={def}
                    isPlayerOnTile={isPlayerOnTile}
                    tileSize={100}
                    isFavorite={citizen?.favorite || false}
                    isHarvestReady={isHarvestReady}
                    isSleepy={isSleepy}
                    facing={creature.facing}
                    isWalking={creature.state === 'walking'}
                />
            </div>
        </div>
    );
}

export function CreatureLayer({ grid, mapType, playerPosition, onCreatureClick }: Omit<CreatureLayerProps, 'tileSize'>) {
    const [activeCreatures, setActiveCreatures] = useState<ActiveCreature[]>([]);
    const [playerTile, setPlayerTile] = useState<{ row: number; col: number } | null>(null);
    const { user, isLoaded } = useUser();
    const containerRef = useRef<HTMLDivElement>(null);

    const { toast } = useToast();
    const loadCitizens = useCitizensStore(state => state.loadCitizens);
    const citizens = useCitizensStore(state => state.citizens);
    const feedCitizen = useCitizensStore(state => state.feedCitizen);
    const harvestCitizen = useCitizensStore(state => state.harvestCitizen);
    const isSleepy = useCitizensStore(state => state.isSleepy);
    const offlineCatchup = useCitizensStore(state => state.offlineCatchup);
    const clearOfflineCatchup = useCitizensStore(state => state.clearOfflineCatchup);
    const activePartnerId = useGameStore(state => state.activePartnerId);

    const [selectedCitizenId, setSelectedCitizenId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [inventoryFoods, setInventoryFoods] = useState<{ id: string; name: string; quantity: number; emoji: string }[]>([]);
    const [isInteracting, setIsInteracting] = useState(false);
    const [quoteIndex, setQuoteIndex] = useState(0);

    const [questStats, setQuestStats] = useState<{ total: number; completed: number } | null>(null);
    
    // Daily Citizen Encounters / Whispers (Point 3)
    interface DailyEncounter {
        date: string;
        citizenId: string;
        materialId: string;
        amount: number;
        completed: boolean;
        text: string;
        rewardGold: number;
        rewardGems?: number | undefined;
    }
    const [dailyEncounter, setDailyEncounter] = useState<DailyEncounter | null>(null);
    const [materialsCount, setMaterialsCount] = useState<Record<string, number>>({});
    const [selectedStory, setSelectedStory] = useState<StoryAdventure | null>(null);

    const refreshInventory = useCallback(async () => {
        if (!user?.id) return;
        try {
            const items = await getInventory(user.id);
            const counts: Record<string, number> = {};
            items.forEach(item => {
                counts[item.id] = item.quantity;
            });
            setMaterialsCount(counts);
        } catch (e) {
            console.error('Failed to load inventory for daily encounter check:', e);
        }
    }, [user]);

    // Load inventory on mount or when modal opens
    useEffect(() => {
        if (user) {
            refreshInventory();
        }
    }, [user, isModalOpen, refreshInventory]);

    // Setup daily encounter
    useEffect(() => {
        if (!isLoaded || !user?.id || citizens.length === 0) return;

        const todayStr = new Date().toISOString().slice(0, 10);
        const storedStr = localStorage.getItem('daily_kingdom_encounter');
        
        let encounter: DailyEncounter | null = null;
        if (storedStr) {
            try {
                const parsed = JSON.parse(storedStr);
                if (parsed && parsed.date === todayStr) {
                    encounter = parsed;
                }
            } catch (e) {}
        }

        if (!encounter) {
            // Pick a random citizen
            const randomCitizen = citizens[Math.floor(Math.random() * citizens.length)];
            if (randomCitizen) {
                const materials = [
                    { id: 'material-logs', name: 'Wood Logs', emoji: '🪵', verb: 'build a sturdier fence', rare: false },
                    { id: 'material-stone', name: 'Stone Blocks', emoji: '🪨', verb: 'reinforce the foundation', rare: false },
                    { id: 'material-steel', name: 'Steel Sheets', emoji: '⛓️', verb: 'mend some rusted tools', rare: true },
                    { id: 'material-crystal', name: 'Crystal', emoji: '🔮', verb: 'power a magic lantern', rare: true },
                    { id: 'material-planks', name: 'Planks', emoji: '🪵', verb: 'build a warm cabin floor', rare: false },
                    { id: 'material-stone-block', name: 'Polished Stone', emoji: '🪨', verb: 'pave the pathways', rare: true }
                ];
                 const mat = materials[Math.floor(Math.random() * materials.length)]!;
                 const stats = getCharacterStats();
                 const playerLevel = stats?.level || 1;

                // Scale material quantity based on player level
                let amount = 1;
                if (playerLevel > 25) {
                    amount = mat.rare 
                        ? Math.floor(Math.random() * 3) + 4   // 4-6 rare items
                        : Math.floor(Math.random() * 9) + 10; // 10-18 normal items
                } else if (playerLevel > 10) {
                    amount = mat.rare
                        ? Math.floor(Math.random() * 2) + 2   // 2-3 rare items
                        : Math.floor(Math.random() * 5) + 4;  // 4-8 normal items
                } else {
                    amount = mat.rare
                        ? Math.floor(Math.random() * 2) + 1   // 1-2 rare items
                        : Math.floor(Math.random() * 3) + 1;  // 1-3 normal items
                }

                // Scale Gold reward: Gold reward = amount * (30 + level * 2)
                const rewardGold = amount * (30 + Math.min(playerLevel * 2, 60));

                // Scale Gems reward
                let rewardGems: number | undefined = undefined;
                if (mat.rare) {
                    rewardGems = playerLevel >= 25 ? 4 : playerLevel >= 15 ? 2 : 1;
                } else {
                    const hasGemReward = playerLevel >= 15 || Math.random() < 0.25;
                    if (hasGemReward) rewardGems = 1;
                }
                
                encounter = {
                    date: todayStr,
                    citizenId: randomCitizen.id,
                    materialId: mat.id,
                    amount,
                    completed: false,
                    text: `needs ${amount}x ${mat.name} ${mat.emoji} to ${mat.verb}`,
                    rewardGold,
                    rewardGems
                };
                localStorage.setItem('daily_kingdom_encounter', JSON.stringify(encounter));
            }
        }

        setDailyEncounter(encounter);
    }, [isLoaded, user, citizens]);

    useEffect(() => {
        if (!user) return;
        const fetchQuests = async () => {
            try {
                const res = await fetch(`/api/quests?t=${Date.now()}`);
                if (res.ok) {
                    const questsList = await res.json();
                    if (Array.isArray(questsList)) {
                        const total = questsList.length;
                        const completed = questsList.filter((q: any) => q.completed).length;
                        setQuestStats({ total, completed });
                    }
                }
            } catch (err) {
                logger.warn('[CreatureLayer] Failed to fetch quest stats:', err);
            }
        };
        fetchQuests();
    }, [user]);

    // Get the selected citizen object from the store dynamically
    const selectedCitizen = citizens.find(c => c.id === selectedCitizenId) || null;

    // Rotate quotes every 4 seconds when modal is open
    useEffect(() => {
        if (!isModalOpen || !selectedCitizen || !selectedCitizen.greetings || selectedCitizen.greetings.length <= 1) {
            return;
        }
        
        // Reset to 0 when opening a new citizen
        const interval = setInterval(() => {
            setQuoteIndex(prev => (prev + 1) % selectedCitizen.greetings.length);
        }, 4000);

        return () => clearInterval(interval);
    }, [isModalOpen, selectedCitizen]);

    // Update player tile when playerPosition prop changes
    useEffect(() => {
        if (playerPosition) {
            setPlayerTile({ row: playerPosition.y, col: playerPosition.x });
        }
    }, [playerPosition]);

    // Load citizens when user is available
    useEffect(() => {
        if (isLoaded && user?.id) {
            loadCitizens(user.id).then(() => {
                if (activePartnerId) {
                    // Run autopilot harvest silently in the background (no startup gold toast)
                    useCitizensStore.getState().triggerAutopilotHarvest(user.id, activePartnerId).catch(() => {});
                }
            });
        }
    }, [isLoaded, user?.id, loadCitizens, activePartnerId]);

    // Sync active, fed citizens to maps (capped at 12, prioritizing favorites)
    useEffect(() => {
        if (!isLoaded || !user) return;
        if (citizens.length === 0) return;

        // Get all active and fed citizens (excluding animals, which are handled separately)
        const activeFed = citizens.filter(c => c.active);

        // Prioritize favorites and cap at 12
        const prioritized = [...activeFed].sort((a, b) => {
            if (a.favorite && !b.favorite) return -1;
            if (!a.favorite && b.favorite) return 1;
            return 0;
        });
        const capped = prioritized.slice(0, 12);
        const cappedIds = new Set(capped.map(c => c.id));
        const currentPlayerLevel = getCharacterStats()?.level || 1;
        const shouldSpawnValandriel = mapType === 'realm' && currentPlayerLevel >= 50;
        if (shouldSpawnValandriel) {
            cappedIds.add('020');
        }

        setActiveCreatures(prev => {
            // Keep existing creatures that are still active/fed/capped
            const next = prev.filter(c => cappedIds.has(c.definitionId));

            // Track already-occupied tiles so newly spawned beings never stack
            const occupied = new Set<string>(
                next.map(c => `${c.position.row},${c.position.col}`)
            );
            if (playerPosition) {
                occupied.add(`${playerPosition.y},${playerPosition.x}`);
            }

            // Find which capped citizens are NOT yet spawned
            const spawnedIds = new Set(next.map(c => c.definitionId));
            const toSpawn = capped.filter(c => !spawnedIds.has(c.id));

            toSpawn.forEach(c => {
                const spawnPoint = findRandomSpawnPoint(grid, c.type, c.districtRole, occupied, mapType);
                if (spawnPoint) {
                    occupied.add(`${spawnPoint.row},${spawnPoint.col}`);
                    next.push({
                        instanceId: `${c.id}-${Date.now()}-${Math.random()}`,
                        definitionId: c.id,
                        position: spawnPoint,
                        targetPosition: spawnPoint,
                        state: 'idle',
                        facing: Math.random() < 0.5 ? 'left' : 'right',
                    });
                }
            });

            // Spawn Queen Valandriel on the Realm map once the player reaches Level 50
            if (shouldSpawnValandriel && !spawnedIds.has('020')) {
                const royalSpawn = findRandomSpawnPoint(grid, 'nature', undefined, occupied, mapType);
                if (royalSpawn) {
                    occupied.add(`${royalSpawn.row},${royalSpawn.col}`);
                    next.push({
                        instanceId: `020-${Date.now()}-${Math.random()}`,
                        definitionId: '020',
                        position: royalSpawn,
                        targetPosition: royalSpawn,
                        state: 'idle',
                        facing: 'right',
                    });
                }
            }

            return next;
        });
    }, [citizens, grid, isLoaded, user, mapType]);

    // Natural Wandering Logic (Kingdom & Realm) — occupancy-aware, anti-ping-pong,
    // worksite perimeter patrolling, and living-world indoors/visiting cycles
    const dailyEncounterRef = useRef(dailyEncounter);
    dailyEncounterRef.current = dailyEncounter;
    const playerPosRef = useRef(playerPosition);
    playerPosRef.current = playerPosition;

    useEffect(() => {
        if (activeCreatures.length === 0) return;

        const moveCreature = (creature: ActiveCreature, allCreatures: ActiveCreature[]): ActiveCreature => {
            const citizen = citizens.find(c => c.id === creature.definitionId);
            const def = citizen || CREATURE_DEFINITIONS[creature.definitionId];
            if (!def) return creature;

            const now = Date.now();
            const occupied = new Set<string>();
            for (const other of allCreatures) {
                if (other.instanceId !== creature.instanceId && other.state !== 'indoors') {
                    occupied.add(`${other.position.row},${other.position.col}`);
                }
            }
            if (mapType === 'realm' && playerPosRef.current) {
                occupied.add(`${playerPosRef.current.y},${playerPosRef.current.x}`);
            }

            const neighbors = getNeighbors(creature.position, grid);

            // 1. Handle creatures currently resting indoors / visiting a settlement
            if (creature.state === 'indoors') {
                if (creature.indoorsUntil && now < creature.indoorsUntil) {
                    return creature;
                }
                // Time to step back outside onto an unoccupied adjacent tile
                const exitCandidates = neighbors.filter(n => n.tile && !occupied.has(`${n.row},${n.col}`));
                const preferredExit = exitCandidates.filter(n => n.tile && !isInteractiveActionTile(n.tile, mapType));
                const pool = preferredExit.length > 0 ? preferredExit : exitCandidates;
                if (pool.length > 0) {
                    const exitTile = pool[Math.floor(Math.random() * pool.length)]!;
                    const facing: 'left' | 'right' =
                        exitTile.col < creature.position.col ? 'left' :
                        exitTile.col > creature.position.col ? 'right' : creature.facing;
                    return {
                        ...creature,
                        lastPosition: creature.position,
                        position: { row: exitTile.row, col: exitTile.col },
                        targetPosition: { row: exitTile.row, col: exitTile.col },
                        state: 'walking',
                        facing,
                        indoorsUntil: undefined,
                    };
                }
                // All adjacent tiles temporarily full — wait a moment inside
                return { ...creature, indoorsUntil: now + 4000 };
            }

            // 2. Living-world indoors/visiting check (go home to rest or visit a settlement)
            const hasActiveQuest =
                dailyEncounterRef.current &&
                !dailyEncounterRef.current.completed &&
                dailyEncounterRef.current.citizenId === def.id;
            const harvestPending = citizen ? isHarvestReady(citizen) : false;

            if (!hasActiveQuest && !harvestPending) {
                const shelterNeighbor = neighbors.find(n => n.tile && isRestShelterTile(n.tile, mapType));
                if (shelterNeighbor && Math.random() < 0.16) {
                    const restMs = 12000 + Math.random() * 14000; // 12–26s indoors
                    const facing: 'left' | 'right' =
                        shelterNeighbor.col < creature.position.col ? 'left' :
                        shelterNeighbor.col > creature.position.col ? 'right' : creature.facing;
                    return {
                        ...creature,
                        lastPosition: creature.position,
                        position: { row: shelterNeighbor.row, col: shelterNeighbor.col },
                        targetPosition: { row: shelterNeighbor.row, col: shelterNeighbor.col },
                        state: 'indoors',
                        facing,
                        indoorsUntil: now + restMs,
                    };
                }
            }

            // 3. Collect unoccupied walkable neighbors
            const districtRole = 'districtRole' in def ? def.districtRole : undefined;
            const walkable = neighbors.filter(n => {
                if (!n.tile) return false;
                if (occupied.has(`${n.row},${n.col}`)) return false;
                return (
                    isHabitatMatch(n.tile, def.type) ||
                    isCommutableTile(n.tile) ||
                    (districtRole && mapType === 'kingdom' && isDistrictWorksiteMatch(n.tile.type, districtRole))
                );
            });

            if (walkable.length === 0) {
                return { ...creature, state: 'idle' };
            }

            const targetWorksite =
                districtRole && mapType === 'kingdom'
                    ? findNearestDistrictWorksite(grid, creature.position, districtRole)
                    : null;

            // 4. Score candidates: prefer open non-action tiles, avoid ping-pong & crowding,
            //    and patrol the perimeter around assigned Kingdom worksites
            const scored = walkable.map(n => {
                let score = Math.random() * 12; // natural organic jitter
                const isAction = isInteractiveActionTile(n.tile!, mapType);

                // Strongly prefer resting on roads/meadows/ambient terrain rather than camping on modal tiles
                score += isAction ? -24 : 26;

                // Anti-ping-pong momentum: avoid stepping straight back to the previous tile
                if (creature.lastPosition && n.row === creature.lastPosition.row && n.col === creature.lastPosition.col) {
                    score -= 22;
                }

                // Soft personal-space repulsion from nearby beings
                let nearbyOthers = 0;
                for (const other of allCreatures) {
                    if (other.instanceId === creature.instanceId || other.state === 'indoors') continue;
                    const dist = Math.abs(other.position.row - n.row) + Math.abs(other.position.col - n.col);
                    if (dist <= 1) nearbyOthers++;
                }
                score -= nearbyOthers * 14;

                // Kingdom district patrol: hang out on roads/meadows adjacent to worksite (distance 1-2)
                if (targetWorksite) {
                    const d = Math.abs(n.row - targetWorksite.row) + Math.abs(n.col - targetWorksite.col);
                    if (d === 1 && !isAction) score += 22;
                    else if (d === 2 && !isAction) score += 12;
                    else if (d === 0) score -= 10; // don't camp dead-center on the building
                    else score -= Math.min(d * 3, 18);
                }

                // Habitat affinity bonus
                if (isHabitatMatch(n.tile!, def.type)) score += 8;

                return { neighbor: n, score };
            });

            scored.sort((a, b) => b.score - a.score);
            const topPick = scored[0]?.neighbor;
            if (!topPick) return { ...creature, state: 'idle' };

            const facing: 'left' | 'right' =
                topPick.col < creature.position.col ? 'left' :
                topPick.col > creature.position.col ? 'right' : creature.facing;

            return {
                ...creature,
                lastPosition: creature.position,
                position: { row: topPick.row, col: topPick.col },
                targetPosition: { row: topPick.row, col: topPick.col },
                state: 'walking',
                facing,
            };
        };

        // Independent staggered timers on BOTH Kingdom and Realm
        const timers = new Set<NodeJS.Timeout>();
        let cancelled = false;

        activeCreatures.forEach((initialCreature) => {
            const targetId = initialCreature.instanceId;

            const scheduleNextMove = (initialStagger = false) => {
                if (cancelled) return;

                let speedMultiplier = 1;
                if (mapType === 'kingdom') {
                    const stats = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('character-stats') || '{}') : {};
                    const streak = stats.streak || 0;
                    const hasChaosRift = (stats.missedHabits || stats.uncompletedQuestsCount || 0) > 10;
                    speedMultiplier = Math.min(Math.max(1 + (streak * 0.12), 0.6), 2.2);
                    if (hasChaosRift) speedMultiplier = 0.4;
                }

                const minDelay = (mapType === 'kingdom' ? 2800 : 3200) / speedMultiplier;
                const maxDelay = (mapType === 'kingdom' ? 8500 : 8500) / speedMultiplier;
                const delay = initialStagger
                    ? 800 + Math.random() * 4500
                    : Math.random() * (maxDelay - minDelay) + minDelay;

                const timer = setTimeout(() => {
                    timers.delete(timer);
                    if (cancelled) return;

                    if (typeof document !== 'undefined' && document.hidden) {
                        scheduleNextMove();
                        return;
                    }

                    let landedOnActionTile = false;
                    let didWalk = false;

                    setActiveCreatures(prev => {
                        const idx = prev.findIndex(c => c.instanceId === targetId);
                        if (idx === -1) return prev;
                        const current = prev[idx]!;
                        const updated = moveCreature(current, prev);
                        didWalk = updated.state === 'walking';
                        const tile = grid[updated.position.row]?.[updated.position.col];
                        landedOnActionTile = updated.state !== 'indoors' && !!tile && isInteractiveActionTile(tile, mapType);
                        const copy = [...prev];
                        copy[idx] = updated;
                        return copy;
                    });

                    // Return to calm idle breathing once the 2.4s glide completes
                    if (didWalk) {
                        const idleTimer = setTimeout(() => {
                            timers.delete(idleTimer);
                            if (cancelled) return;
                            setActiveCreatures(prev =>
                                prev.map(c =>
                                    c.instanceId === targetId && c.state === 'walking'
                                        ? { ...c, state: 'idle' }
                                        : c
                                )
                            );
                        }, 2400);
                        timers.add(idleTimer);
                    }

                    // If a being briefly transited an action tile, nudge it off quickly
                    if (landedOnActionTile) {
                        const quickStep = setTimeout(() => {
                            timers.delete(quickStep);
                            scheduleNextMove(false);
                        }, 1800 + Math.random() * 1000);
                        timers.add(quickStep);
                    } else {
                        scheduleNextMove();
                    }
                }, delay);

                timers.add(timer);
            };

            scheduleNextMove(true);
        });

        return () => {
            cancelled = true;
            timers.forEach(t => clearTimeout(t));
            timers.clear();
        };
    }, [grid, activeCreatures.length, mapType, citizens]);

    // Track Player Position (Kingdom Mouse Hover or Realm playerPosition)
    useEffect(() => {
        if (mapType === 'realm') return; // Realm uses playerPosition prop

        const handleGlobalMouseMove = (e: MouseEvent) => {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();

            // Check if mouse is inside the grid
            if (
                e.clientX >= rect.left &&
                e.clientX <= rect.right &&
                e.clientY >= rect.top &&
                e.clientY <= rect.bottom
            ) {
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                if (!grid || grid.length === 0 || !grid[0]) return;
                const cols = grid[0].length;
                const rows = grid.length;
                const tileWidth = rect.width / cols;
                const tileHeight = rect.height / rows;

                const col = Math.floor(x / tileWidth);
                const row = Math.floor(y / tileHeight);

                setPlayerTile({ row, col });
            } else {
                setPlayerTile(null);
            }
        };

        window.addEventListener('mousemove', handleGlobalMouseMove);
        return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
    }, [grid, mapType]);

    const loadLayerInventoryFood = async (userId: string) => {
        const inv = await getInventory(userId);

        // Also merge local kingdom-tile-items (e.g. fresh fish caught on kingdom tiles)
        const allItems: any[] = [...(Array.isArray(inv) ? inv : [])];
        if (typeof window !== 'undefined') {
            try {
                const localTileItems = JSON.parse(localStorage.getItem('kingdom-tile-items') || '[]');
                if (Array.isArray(localTileItems)) {
                    localTileItems.forEach((lt: any) => {
                        if (lt && lt.id && !allItems.some(i => i.id === lt.id)) {
                            allItems.push(lt);
                        }
                    });
                }
            } catch {}
        }

        const foodItems: { id: string; name: string; quantity: number; emoji: string }[] = [];
        const seen = new Set<string>();

        allItems
            .filter(item => isFoodItem(item) && (item.quantity || 0) > 0)
            .forEach(item => {
                const cleanId = (item.id || '').toLowerCase().replace(/\.[^/.]+$/, '').replace(/-item$/, '');
                if (!seen.has(cleanId)) {
                    seen.add(cleanId);
                    const { name, emoji } = formatFoodDisplayName(item.id, item.name, item.emoji);
                    foodItems.push({
                        id: item.id,
                        name,
                        quantity: item.quantity,
                        emoji
                    });
                }
            });

        const tileInv = await loadTileInventory(userId);
        if (tileInv && typeof tileInv === 'object') {
            Object.entries(tileInv).forEach(([rawKey, value]) => {
                const key = rawKey === 'water' ? 'material-water' : rawKey;
                const qty = typeof value === 'number' ? value : (value?.quantity ?? 0);
                const cleanKey = key.toLowerCase().replace(/\.[^/.]+$/, '').replace(/-item$/, '');
                if (isFoodItem({ id: key, name: typeof value === 'object' ? value?.name : undefined }) && qty > 0) {
                    if (!seen.has(cleanKey)) {
                        seen.add(cleanKey);
                        const rawName = typeof value === 'object' && value?.name ? value.name : key;
                        const rawEmoji = typeof value === 'object' && value?.emoji ? value.emoji : undefined;
                        const { name, emoji } = formatFoodDisplayName(key, rawName, rawEmoji);
                        foodItems.push({
                            id: key,
                            name,
                            quantity: qty,
                            emoji
                        });
                    }
                }
            });
        }
        return foodItems;
    };

    useEffect(() => {
        if (!isModalOpen || !user?.id) return;
        const refreshFoods = async () => {
            try {
                const items = await loadLayerInventoryFood(user.id);
                setInventoryFoods(items);
            } catch (e) {
                logger.error('Failed to reload layer inventory food:', e);
            }
        };
        window.addEventListener('character-inventory-update', refreshFoods);
        window.addEventListener('tile-inventory-update', refreshFoods);
        return () => {
            window.removeEventListener('character-inventory-update', refreshFoods);
            window.removeEventListener('tile-inventory-update', refreshFoods);
        };
    }, [isModalOpen, user?.id]);

    const handleCreatureClick = async (creature: ActiveCreature) => {
        if (!user) return;
        
        if (isSleepy) {
            toast({
                title: "Citizens are sleepy! Zzz...",
                description: "Complete a daily habit to wake them up!",
                variant: "destructive"
            });
            return;
        }

        const citizen = citizens.find(c => c.id === creature.definitionId);
        if (!citizen) return;

        setSelectedCitizenId(citizen.id);
        setQuoteIndex(0); // Reset quote when opening
        setIsModalOpen(true);

        if (user?.id) {
            try {
                const foodItems = await loadLayerInventoryFood(user.id);
                setInventoryFoods(foodItems);
            } catch (error) {
                logger.error('Failed to load inventory food for modal:', error);
            }
        }
    };

    const handleFeed = async (foodId: string) => {
        if (!user?.id || !selectedCitizenId) return;
        setIsInteracting(true);
        try {
            const success = await feedCitizen(user.id, selectedCitizenId, foodId);
            if (success) {
                const feedEmoji = foodId.includes('water') ? '💧' : '🐟';
                toast({
                    title: `Citizen fed! ${feedEmoji}`,
                    description: `${selectedCitizen?.name} has been fed! They are happy and active.`,
                });
                
                // Dispatch event so other pages (like Character inventory) sync up
                window.dispatchEvent(new Event('character-inventory-update'));
                window.dispatchEvent(new Event('tile-inventory-update'));
                
                // Reload food
                const foodItems = await loadLayerInventoryFood(user.id);
                setInventoryFoods(foodItems);
            } else {
                toast({
                    title: "Feeding failed",
                    description: "You don't have enough food in your inventory.",
                    variant: "destructive"
                });
            }
        } catch (error) {
            logger.error('Failed to feed citizen:', error);
        } finally {
            setIsInteracting(false);
        }
    };

    const getCitizenSynergy = useCallback((citizenId: string) => {
        const citizen = citizens.find(c => c.id === citizenId);
        if (!citizen) return { multiplier: 1, elementMatch: false, roadMatch: false, tileName: 'Vacant' };

        const creature = activeCreatures.find(c => c.definitionId === citizenId);
        if (!creature) return { multiplier: 1, elementMatch: false, roadMatch: false, tileName: 'Vacant' };

        const tile = grid[creature.position.row]?.[creature.position.col];
        if (!tile) return { multiplier: 1, elementMatch: false, roadMatch: false, tileName: 'Vacant' };

        const neighbors = getNeighbors(creature.position, grid);
        const adjacentWorksiteMatch = Boolean(
            citizen.districtRole &&
            neighbors.some(n => n.tile && isDistrictWorksiteMatch(n.tile.type, citizen.districtRole))
        );
        const elementMatch = isHabitatMatch(tile, citizen.type) || adjacentWorksiteMatch;
        const roadMatch =
            tile.type?.toLowerCase()?.includes('road') ||
            tile.type?.toLowerCase()?.includes('path') ||
            neighbors.some(n => n.tile && (
                n.tile.type?.toLowerCase()?.includes('road') ||
                n.tile.type?.toLowerCase()?.includes('path')
            ));

        let multiplier = 1;
        if (elementMatch) multiplier += 0.25;
        if (roadMatch) multiplier += 0.10;

        return {
            multiplier,
            elementMatch,
            roadMatch,
            tileName: tile.name || tile.type || 'Vacant'
        };
    }, [citizens, activeCreatures, grid]);

    const handleHarvest = async (multiplier?: number) => {
        if (!user?.id || !selectedCitizenId || !selectedCitizen) return;
        setIsInteracting(true);
        try {
            const success = await harvestCitizen(user.id, selectedCitizenId, multiplier);
            if (success) {
                toast({
                    title: "Harvest Collected! 🪙",
                    description: `Successfully collected daily rewards from ${selectedCitizen.name}!`,
                });
                
                // Dispatch event for any other listeners
                window.dispatchEvent(new Event('character-inventory-update'));
                setIsModalOpen(false);
            }
        } catch (error) {
            logger.error('Failed to harvest citizen:', error);
        } finally {
            setIsInteracting(false);
        }
    };

    const handleFulfillRequest = async () => {
        if (!user?.id || !dailyEncounter || dailyEncounter.completed || !selectedCitizen) return;
        
        const owned = materialsCount[dailyEncounter.materialId] || 0;
        if (owned < dailyEncounter.amount) {
            toast({
                title: "Missing Materials",
                description: "You don't have enough materials to fulfill this request.",
                variant: "destructive"
            });
            return;
        }

        setIsInteracting(true);
        try {
            await removeFromInventory(user.id, dailyEncounter.materialId, dailyEncounter.amount);
            
            // Award gold
            await gainGold(dailyEncounter.rewardGold, 'daily-encounter-request');
            
            // Award gems if present
            if (dailyEncounter.rewardGems) {
                await addToCharacterStat('gems', dailyEncounter.rewardGems, 'daily-encounter-request');
            }
            
            // Trigger coin burst animation
            window.dispatchEvent(new CustomEvent('coin-burst', {
                detail: { amount: dailyEncounter.rewardGold, x: window.innerWidth / 2, y: window.innerHeight / 2 }
            }));

            // Update state and localStorage
            const updated = { ...dailyEncounter, completed: true };
            setDailyEncounter(updated);
            localStorage.setItem('daily_kingdom_encounter', JSON.stringify(updated));

            const gemText = dailyEncounter.rewardGems ? ` and +${dailyEncounter.rewardGems} Gems 💎` : '';
            toast({
                title: "🔧 Request Fulfilled!",
                description: `You helped ${selectedCitizen.name} and received +${dailyEncounter.rewardGold} Gold${gemText}!`,
                className: "bg-zinc-900 border-amber-500/50 border text-white shadow-2xl"
            });

            // Dispatch event so other pages (like Character inventory) sync up
            window.dispatchEvent(new Event('character-inventory-update'));

            // Refresh inventory
            refreshInventory();
        } catch (e) {
            console.error('Error fulfilling daily request:', e);
            toast({
                title: "Request Failed",
                description: "An error occurred while transferring materials.",
                variant: "destructive"
            });
        } finally {
            setIsInteracting(false);
        }
    };


    if (!grid || grid.length === 0 || !grid[0]) return null;

    const rows = grid.length;
    const cols = grid[0].length;

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 pointer-events-none z-10"
        >
            {/* Offline Catch-up Modal */}
            <Dialog open={!!offlineCatchup} onOpenChange={(open) => {
                if (!open && offlineCatchup) clearOfflineCatchup();
            }}>
                <DialogContent
                    className="w-[min(90vw,400px)] max-h-[90vh] overflow-y-auto p-0 shadow-2xl rounded-2xl bg-gradient-to-b from-amber-950/90 via-zinc-950 to-zinc-950 border border-amber-700/30 shadow-amber-500/10 text-white animate-in zoom-in-95 duration-200"
                    role="dialog"
                    aria-label="offline-catchup-modal"
                >
                    {/* Hidden a11y header */}
                    <DialogHeader className="sr-only">
                        <DialogTitle>While You Were Away...</DialogTitle>
                        <DialogDescription>Your active citizens gathered resources while you were gone!</DialogDescription>
                    </DialogHeader>

                    {/* Background glow */}
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-3xl opacity-20 bg-amber-900/30" />
                    </div>

                    {/* Portrait & Title Section */}
                    <div className="relative z-10 flex flex-col items-center pt-10 pb-4 px-6">
                        <div className="relative group">
                            {/* Pulsing glow */}
                            <div className="absolute inset-0 rounded-full blur-3xl animate-pulse scale-150 opacity-20 bg-amber-900/30" />
                            {/* Rotating ring */}
                            <div
                                className="absolute -inset-4 border border-dashed rounded-full opacity-30 text-amber-400 border-amber-500"
                                style={{ animation: 'spin 15s linear infinite' }}
                            />
                            {/* Portrait circle */}
                            <div className="relative w-36 h-36 rounded-full border-4 shadow-2xl overflow-hidden p-1 bg-zinc-900 border-amber-700/30 group-hover:scale-105 transition-transform duration-500">
                                <div className="relative w-full h-full rounded-full overflow-hidden border border-white/10 flex items-center justify-center bg-zinc-950">
                                    <Image
                                        src="/images/placeholders/report_scroll.webp"
                                        alt="Offline Catch-up"
                                        fill
                                        className="object-cover p-1 drop-shadow-[0_0_20px_rgba(251,191,36,0.4)]"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 pointer-events-none" />
                                </div>
                            </div>
                            {/* Sparkle decorations */}
                            <Sparkles className="absolute -top-3 -right-3 w-5 h-5 animate-pulse opacity-60 text-amber-400" />
                            <Star className="absolute -bottom-2 -left-3 w-5 h-5 animate-pulse opacity-40 text-amber-400" style={{ animationDelay: '0.5s' }} />
                        </div>

                        {/* Name & description */}
                        <h2 className="mt-6 text-2xl font-serif font-semibold text-center text-amber-400">
                            While You Were Away...
                        </h2>
                        <p className="mt-2 text-zinc-300/80 text-sm leading-relaxed text-center">
                            Your active citizens gathered resources while you were gone!
                        </p>
                    </div>

                    {/* Resources & Items Data */}
                    {offlineCatchup && (
                        <div className="relative z-10 px-6 pb-6 space-y-4">
                            {offlineCatchup.gold > 0 && (
                                <div className="bg-zinc-900 p-4 rounded-xl border border-amber-900/20 text-center flex items-center justify-center gap-3">
                                    <span className="text-3xl">🪙</span>
                                    <div className="text-left">
                                        <div className="text-xl font-bold text-yellow-500">{offlineCatchup.gold} Gold</div>
                                        <div className="text-[10px] text-zinc-400 font-bold tracking-wider">Found by your citizens</div>
                                    </div>
                                </div>
                            )}

                            {Object.values(offlineCatchup.items).length > 0 && (
                                <div className="space-y-3">
                                    <h3 className="text-xs tracking-widest text-amber-500/70 text-center font-semibold">Items Gathered</h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        {Object.values(offlineCatchup.items).map((item, idx) => (
                                            <div key={idx} className="bg-zinc-900 p-3 rounded-xl border border-amber-900/20 flex items-center gap-3">
                                                <span className="text-2xl drop-shadow-md">{item.emoji}</span>
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-sm font-bold text-amber-100 truncate pr-2">{item.name}</span>
                                                    <span className="text-xs text-zinc-400">x{item.quantity}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Action button */}
                    <div className="relative z-10 px-6 pb-6">
                        <Button
                            className="w-full h-11 text-white rounded-xl bg-amber-600 hover:bg-amber-500 shadow-lg font-bold transition-all"
                            onClick={clearOfflineCatchup}
                        >
                            Claim Rewards
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {activeCreatures.map(creature => {
                const citizen = citizens.find(c => c.id === creature.definitionId);
                const def = citizen || CREATURE_DEFINITIONS[creature.definitionId];
                if (!def) {
                    logger.warn('[CreatureLayer] No definition found for creature:', creature.definitionId);
                    return null;
                }

                const isPlayerOnTile = !!playerTile && playerTile.row === creature.position.row && playerTile.col === creature.position.col;

        const isIndoors = creature.state === 'indoors';
        const currentTile = grid[creature.position.row]?.[creature.position.col];
        const isOnActionTile = !isIndoors && !!currentTile && isInteractiveActionTile(currentTile, mapType);

        return (
            <div
                key={creature.instanceId}
                className={cn(
                    "absolute transition-all ease-in-out pointer-events-none z-20",
                    isIndoors ? "opacity-0 scale-75" : "opacity-100 scale-100"
                )}
                style={{
                    top: `${(creature.position.row / rows) * 100}%`,
                    left: `${(creature.position.col / cols) * 100}%`,
                    width: `${(1 / cols) * 100}%`,
                    height: `${(1 / rows) * 100}%`,
                    transitionDuration: isIndoors ? '600ms' : '2400ms'
                }}
            >
                <div
                    className={cn(
                        "relative w-full h-full transition-transform duration-500 ease-out",
                        isOnActionTile ? "-translate-x-[22%] translate-y-[18%] scale-[0.82]" : ""
                    )}
                >
                    {/* Compact Non-Blocking Hit Area — never swallows clicks meant for an action tile's center */}
                    {!isIndoors && (
                        <div
                            className={cn(
                                "group absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer z-30 flex items-center justify-center rounded-full transition-transform duration-200 hover:scale-110",
                                isOnActionTile ? "w-[36%] h-[36%]" : "w-[48%] h-[48%]"
                            )}
                            title={def.name}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleCreatureClick(creature);
                            }}
                        >
                            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-950/95 border border-amber-500/40 px-1.5 py-0.5 text-xs font-serif text-amber-200 shadow-lg">
                                {def.name}
                            </span>
                        </div>
                    )}

                    <CitizenWithChatter
                        creature={creature}
                        def={def}
                        isPlayerOnTile={isPlayerOnTile}
                        isSleepy={isSleepy}
                        questStats={questStats}
                        citizen={citizen}
                        isHarvestReady={citizen ? isHarvestReady(citizen) : false}
                        totalRows={rows}
                        totalCols={cols}
                        dailyEncounter={dailyEncounter}
                    />
                </div>
            </div>
        );
            })}

            {/* Citizen Interaction Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent 
                    className="w-[min(92vw,420px)] max-w-none p-0 overflow-hidden shadow-2xl rounded-2xl bg-gradient-to-b from-zinc-900 via-zinc-950 to-zinc-950 border border-zinc-800 shadow-amber-500/5 text-white max-h-[88dvh] flex flex-col"
                >
                    <DialogHeader className="sr-only">
                        <DialogTitle>{selectedCitizen?.name || "Citizen interaction"}</DialogTitle>
                        <DialogDescription>Interact with your realm citizen</DialogDescription>
                    </DialogHeader>

                    {/* Ambient category glow */}
                    <div className="absolute inset-0 pointer-events-none">
                        <div className={`absolute top-1/4 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-3xl opacity-20 ${
                            selectedCitizen?.type === 'fire' ? 'bg-red-500' :
                            selectedCitizen?.type === 'water' ? 'bg-blue-500' :
                            selectedCitizen?.type === 'earth' ? 'bg-amber-600' :
                            selectedCitizen?.type === 'nature' ? 'bg-emerald-500' :
                            selectedCitizen?.type === 'ice' ? 'bg-cyan-400' :
                            selectedCitizen?.type === 'monster' ? 'bg-purple-600' : 'bg-yellow-500'
                        }`} />
                    </div>

                    <div 
                        className="overflow-y-auto flex-1 min-h-0 [scrollbar-width:thin] [scrollbar-color:rgba(245,158,11,0.3)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-amber-500/30 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-amber-400/60 !border-0 !border-none"
                        tabIndex={0}
                        aria-label="Citizen interaction details"
                    >
                        <div className="relative z-10 flex flex-col items-center pt-8 pb-4 px-6">
                        {/* Portrait */}
                        <div className="relative w-32 h-32 flex items-center justify-center bg-zinc-900 rounded-full border-2 border-zinc-800 shadow-xl p-4">
                            <div className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                                {selectedCitizen && (() => {
                                    let fn = selectedCitizen.filename || (selectedCitizen.id ? `${selectedCitizen.id}.webp` : `${selectedCitizen.name}.webp`);
                                    if (fn.endsWith('.png')) fn = fn.replace(/\.png$/i, '.webp');
                                    else if (!fn.endsWith('.webp')) fn = `${fn}.webp`;
                                    const imgSrc = selectedCitizen.isMythic ? `/images/Mythics/${fn}?v=7` : `/images/creatures/${fn}`;

                                    return (
                                        <div className="w-24 h-24 relative">
                                            <Image
                                                src={imgSrc}
                                                alt={selectedCitizen.name}
                                                fill
                                                sizes="96px"
                                                className="object-contain drop-shadow-md"
                                                onError={(e) => {
                                                    logger.warn('Failed to load modal citizen image:', selectedCitizen.name);
                                                    (e.target as any).src = '/images/placeholders/creature.webp';
                                                }}
                                            />
                                        </div>
                                    );
                                })()}
                            </div>
                            {selectedCitizen?.favorite && (
                                <div className="absolute top-0 right-0 bg-amber-500 text-black rounded-full p-1.5 border-2 border-yellow-300 shadow-lg z-20 translate-x-1 -translate-y-1">
                                    <Star className="w-3.5 h-3.5 fill-current" />
                                </div>
                            )}
                        </div>

                        {/* Title & Habitat badge */}
                        <h2 className="mt-4 text-2xl font-serif font-semibold text-center text-amber-500">
                            {selectedCitizen?.name}
                        </h2>
                        
                        <div className="mt-1 flex items-center gap-1.5">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${
                                selectedCitizen?.type === 'fire' ? 'bg-red-950/40 text-red-400 border-red-900/50' :
                                selectedCitizen?.type === 'water' ? 'bg-blue-950/40 text-blue-400 border-blue-900/50' :
                                selectedCitizen?.type === 'earth' ? 'bg-amber-950/40 text-amber-600 border-amber-900/50' :
                                selectedCitizen?.type === 'nature' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50' :
                                selectedCitizen?.type === 'ice' ? 'bg-cyan-400/20 text-cyan-300 border-cyan-800/50' :
                                selectedCitizen?.type === 'monster' ? 'bg-purple-950/40 text-purple-400 border-purple-900/50' :
                                'bg-yellow-950/40 text-yellow-400 border-yellow-900/50'
                            }`}>
                                {selectedCitizen?.type} citizen
                            </span>
                            {selectedCitizen?.isMythic && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-900/40 text-purple-300 border border-purple-800/50 flex items-center gap-0.5">
                                    <Sparkles className="w-2.5 h-2.5" /> Mythic
                                </span>
                            )}
                        </div>

                        {/* Speech Bubble / Greeting */}
                        <div className="mt-4 bg-zinc-900 border border-zinc-800/60 rounded-xl px-4 py-3 text-zinc-300 text-xs text-center italic max-w-xs w-full min-h-[76px] flex items-center justify-center relative transition-opacity duration-300">
                            {(() => {
                                if (!selectedCitizen) return null;
                                const playerName = user?.firstName || 'Traveler';
                                const playerTitle = getCharacterStats()?.title || 'Lord';
                                const pool = getUnifiedChatterPool(selectedCitizen, questStats, playerName, playerTitle);
                                const rawQuote = pool[quoteIndex % (pool.length || 1)] || "";
                                const cleanQuote = rawQuote.replace(/^["“”']+|["“”']+$/g, '').trim();
                                return <span className="leading-relaxed line-clamp-3">&ldquo;{cleanQuote}&rdquo;</span>;
                            })()}
                            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-zinc-900 rotate-45 border-t border-l border-zinc-800/60" />
                        </div>
                    </div>

                    {/* Actions Panel */}
                    <div className="relative z-10 px-6 pb-6 flex flex-col gap-2">
                        {/* Synergy Info */}
                        {(() => {
                            const synergy = selectedCitizen ? getCitizenSynergy(selectedCitizen.id) : { multiplier: 1, elementMatch: false, roadMatch: false, tileName: 'Vacant' };
                            return (
                                <div className="bg-zinc-900 border border-zinc-800/40 rounded-xl p-3 flex flex-col gap-2 text-[11px] mb-1">
                                    <div className="flex justify-between items-center text-zinc-400 pb-1.5 border-b border-zinc-800/50">
                                        <span>Habitat Location:</span>
                                        <span className="font-semibold text-zinc-200 capitalize">{synergy.tileName}</span>
                                    </div>
                                    <div className="flex flex-col gap-1.5 mt-0.5">
                                        {synergy.elementMatch ? (
                                            <div className="flex items-center justify-between text-emerald-400 bg-emerald-950/20 border border-emerald-900/30 px-2.5 py-1 rounded">
                                                <span className="flex items-center gap-1.5"><span className="text-emerald-500 font-black">✓</span> Element Match</span>
                                                <span className="text-[10px] font-mono font-semibold">+25%</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-between text-zinc-500 bg-zinc-900/30 border border-zinc-900/20 px-2.5 py-1 rounded">
                                                <span className="flex items-center gap-1.5"><span className="text-zinc-600 font-bold">✗</span> Element Match</span>
                                                <span className="text-[10px] font-mono">--</span>
                                            </div>
                                        )}
                                        
                                        {synergy.roadMatch ? (
                                            <div className="flex items-center justify-between text-emerald-400 bg-emerald-950/20 border border-emerald-900/30 px-2.5 py-1 rounded">
                                                <span className="flex items-center gap-1.5"><span className="text-emerald-500 font-black">✓</span> Trade Route Match</span>
                                                <span className="text-[10px] font-mono font-semibold">+10%</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-between text-zinc-500 bg-zinc-900/30 border border-zinc-900/20 px-2.5 py-1 rounded">
                                                <span className="flex items-center gap-1.5"><span className="text-zinc-600 font-bold">✗</span> Trade Route Match</span>
                                                <span className="text-[10px] font-mono">--</span>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className="flex justify-between items-center text-zinc-400 border-t border-zinc-800/50 pt-2 mt-0.5">
                                        <span>Production Rate:</span>
                                        <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200 font-mono text-xs">
                                            {synergy.multiplier.toFixed(2)}x Yield
                                        </span>
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Daily Request Panel (Point 3) */}
                        {selectedCitizen && dailyEncounter && dailyEncounter.citizenId === selectedCitizen.id && (
                            <div className="bg-zinc-900 border border-amber-500/30 rounded-xl p-3 flex flex-col gap-2.5 text-xs mb-1">
                                <div className="flex items-center gap-1.5 text-amber-400 font-bold border-b border-zinc-800/50 pb-1.5">
                                    <span>👑 Daily Citizen Request</span>
                                </div>
                                <p className="text-zinc-300 text-[11px] leading-relaxed italic">
                                    &ldquo;{selectedCitizen.name} {dailyEncounter.text}.&rdquo;
                                </p>
                                
                                {dailyEncounter.completed ? (
                                    <div className="bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 font-bold rounded-lg py-2 text-center text-[11px] flex items-center justify-center gap-1">
                                        <span>✓ Request Completed! (+{dailyEncounter.rewardGold} Gold{dailyEncounter.rewardGems ? `, +${dailyEncounter.rewardGems} Gems 💎` : ''})</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-2">
                                        <div className="flex justify-between items-center text-[10px] text-zinc-400">
                                            <span>Required Material:</span>
                                            <span className="font-semibold text-zinc-200">
                                                {dailyEncounter.amount}x {
                                                    dailyEncounter.materialId === 'material-logs' ? 'Wood Logs 🪵' : 
                                                    dailyEncounter.materialId === 'material-stone' ? 'Stone Blocks 🪨' : 
                                                    dailyEncounter.materialId === 'material-steel' ? 'Steel Sheets ⛓️' :
                                                    dailyEncounter.materialId === 'material-crystal' ? 'Crystal 🔮' :
                                                    dailyEncounter.materialId === 'material-planks' ? 'Planks 🪵' :
                                                    dailyEncounter.materialId === 'material-stone-block' ? 'Polished Stone 🪨' : 'Materials 📦'
                                                }
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] text-zinc-400">
                                            <span>Your Inventory:</span>
                                            <span className={cn(
                                                "font-semibold",
                                                (materialsCount[dailyEncounter.materialId] || 0) >= dailyEncounter.amount ? "text-emerald-400" : "text-red-400"
                                            )}>
                                                {materialsCount[dailyEncounter.materialId] || 0} owned
                                            </span>
                                        </div>

                                        <Button
                                            onClick={handleFulfillRequest}
                                            disabled={isInteracting || (materialsCount[dailyEncounter.materialId] || 0) < dailyEncounter.amount}
                                            className="w-full h-9 mt-1 bg-amber-600 hover:bg-amber-500 text-black font-semibold text-[11px] rounded-lg"
                                        >
                                            Fulfill Request (+{dailyEncounter.rewardGold} Gold{dailyEncounter.rewardGems ? `, +${dailyEncounter.rewardGems} Gems 💎` : ''})
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {selectedCitizen && dailyEncounter && !dailyEncounter.completed && dailyEncounter.citizenId !== selectedCitizen.id && (
                            <div className="bg-zinc-900/50 border border-zinc-800/40 rounded-xl p-3 flex flex-col gap-1.5 text-xs mb-1">
                                <p className="text-zinc-400 text-xs italic font-serif leading-relaxed text-center">
                                    {(() => {
                                        const questGiver = citizens.find(c => c.id === dailyEncounter.citizenId);
                                        return questGiver 
                                            ? `“I don't need help at the moment, but I heard ${questGiver.name} was in need of assistance”` 
                                            : `“I don't need help at the moment.”`;
                                    })()}
                                </p>
                            </div>
                        )}

                        {/* 🪶 Lands of Galzyr Storybook Encounter Entry */}
                        {(() => {
                            if (!selectedCitizen) return null;
                            const citizenId = String(selectedCitizen.id || '');
                            const citizenName = String(selectedCitizen.name || '').toLowerCase();
                            
                            const matchingStory = STORY_ADVENTURES.find(s => 
                                s.characters.some(c => c.name.toLowerCase().includes(citizenName)) ||
                                (citizenId === '016' && s.id === 'story-sparky-pace') ||
                                (citizenId === '106' && s.id === 'story-sparky-pace') ||
                                (citizenId === '007' && s.id === 'story-leaf-tidy') ||
                                (citizenId === '010' && s.id === 'story-leaf-tidy') ||
                                (citizenId === '001' && s.id === 'story-flamio-sleep') ||
                                (citizenId === '008' && s.id === 'story-oaky-stretch') ||
                                (citizenId === '004' && s.id === 'story-oaky-stretch') ||
                                (citizenId === '903' && s.id === 'story-penguin-walk') ||
                                (citizenId === '020' && s.id === 'story-valandriel-charter')
                            );

                            if (!matchingStory) return null;

                            return (
                                <div className="bg-gradient-to-r from-amber-950/60 via-zinc-900 to-zinc-950 border border-amber-500/40 rounded-xl p-3 flex items-center justify-between gap-3 text-xs mb-1 font-serif shadow-md">
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-xl">🪶</span>
                                        <div>
                                            <span className="font-bold text-amber-300 text-xs block">Book of adventures</span>
                                            <span className="text-[10px] text-zinc-400 font-sans line-clamp-1">{matchingStory.title}</span>
                                        </div>
                                    </div>
                                    <Button
                                        size="sm"
                                        onClick={() => {
                                            setIsModalOpen(false);
                                            setSelectedStory(matchingStory);
                                        }}
                                        className="bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs h-8 px-3 rounded-lg shadow shrink-0"
                                    >
                                        Read fable ✨
                                    </Button>
                                </div>
                            );
                        })()}

                        {/* Cooldown or Harvest Button */}
                        {selectedCitizen && isHarvestReady(selectedCitizen) ? (
                            <Button
                                onClick={() => {
                                    const synergy = getCitizenSynergy(selectedCitizen.id);
                                    handleHarvest(synergy.multiplier);
                                }}
                                disabled={isInteracting}
                                className="w-full h-11 btn-rpg-emerald rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all hover:-translate-y-0.5 font-serif font-bold text-xs"
                            >
                                <Coins className="w-4 h-4 text-amber-300" /> Collect gold 💰
                            </Button>
                        ) : selectedCitizen && !isCitizenHungry(selectedCitizen) ? (
                            <div className="bg-zinc-950 border border-zinc-800/40 rounded-xl p-3 flex flex-col items-center justify-center gap-1">

                                <span className="text-xs text-zinc-400">Next gold harvest available in:</span>
                                <div className="text-amber-500 font-semibold text-sm flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" /> 
                                    {(() => {
                                        if (!selectedCitizen.lastHarvestedAt) return "Ready!";
                                        const nextHarvest = new Date(selectedCitizen.lastHarvestedAt).getTime() + 24 * 60 * 60 * 1000;
                                        const diff = nextHarvest - Date.now();
                                        if (diff <= 0) return "Ready!";
                                        const hrs = Math.floor(diff / (1000 * 60 * 60));
                                        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                        return `${hrs}h ${mins}m`;
                                    })()}
                                </div>
                            </div>
                        ) : null}

                        {/* Feeding Section if Hungry */}
                        {selectedCitizen && isCitizenHungry(selectedCitizen) && (
                            <div className="flex flex-col gap-2">
                                <div className="text-center text-xs text-red-400 font-semibold mb-1 flex items-center justify-center gap-1">
                                    😋 Needs fish food to wander map & produce gold!
                                </div>
                                {inventoryFoods.length === 0 ? (
                                    <Button disabled className="w-full h-11 bg-zinc-800 text-zinc-500 rounded-xl border border-zinc-700">
                                        No fish food in inventory 🐟
                                    </Button>
                                ) : (
                                    <div className="flex flex-col gap-1.5">
                                        {inventoryFoods.map(food => (
                                            <Button
                                                key={food.id}
                                                onClick={() => handleFeed(food.id)}
                                                disabled={isInteracting}
                                                className="w-full h-11 btn-rpg-emerald rounded-xl flex items-center justify-between px-4 shadow-md font-serif font-bold text-xs"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span>{food.emoji}</span>
                                                    <span className="text-xs font-semibold">{food.name} (x{food.quantity})</span>
                                                </div>
                                                <span className="text-[10px] bg-zinc-950/80 text-amber-200 px-2 py-0.5 rounded-md font-mono border border-amber-500/30">
                                                    +{getFoodActiveDays(food.id, food)} day{getFoodActiveDays(food.id, food) !== 1 ? 's' : ''} active
                                                </span>
                                            </Button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <Button
                            variant="ghost"
                            onClick={() => setIsModalOpen(false)}
                            className="w-full h-10 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 rounded-xl mt-1 text-xs"
                        >
                            Close
                        </Button>
                    </div>
                </div>
                </DialogContent>
            </Dialog>

            {/* 🪶 Lands of Galzyr / Sleeping Gods Storybook Encounter Modal */}
            <StorybookModal
                isOpen={!!selectedStory}
                onClose={() => setSelectedStory(null)}
                story={selectedStory}
            />
        </div>
    );
}

// --- Helpers ---

function isCommutableTile(tile: Tile): boolean {
    const t = tile.type?.toLowerCase() || 'vacant';
    return t === 'vacant' || t.includes('road') || t.includes('path') || t.includes('grass') || t.includes('cobble');
}

/**
 * Returns true if clicking this tile opens a modal, event, or settlement view.
 * Beings prefer not to camp on these tiles and automatically offset to the corner
 * with a tighter hitbox when transiting through them.
 */
function isInteractiveActionTile(tile: Tile, mapType: 'kingdom' | 'realm'): boolean {
    const t = tile.type?.toLowerCase() || 'vacant';
    if (
        t === 'vacant' ||
        t === 'empty' ||
        t === 'grass' ||
        t === 'plain' ||
        t === 'dirt' ||
        t === 'forest' ||
        t === 'mountain' ||
        t === 'water' ||
        t === 'desert' ||
        t === 'snow' ||
        t === 'ice' ||
        t.includes('road') ||
        t.includes('path') ||
        t.includes('cobble') ||
        t.includes('bridge') ||
        t.includes('canal')
    ) {
        return false;
    }
    return mapType === 'kingdom' || mapType === 'realm';
}

/**
 * Returns true for cozy buildings / settlements where beings can duck inside
 * for a short rest or visit with friends, making the world feel alive.
 */
function isRestShelterTile(tile: Tile, mapType: 'kingdom' | 'realm'): boolean {
    const t = tile.type?.toLowerCase() || '';
    if (mapType === 'kingdom') {
        return (
            t.includes('house') ||
            t.includes('cottage') ||
            t.includes('mansion') ||
            t.includes('inn') ||
            t.includes('tavern') ||
            t.includes('bakery') ||
            t.includes('home')
        );
    }
    return (
        t === 'city' ||
        t === 'town' ||
        t === 'village' ||
        t.includes('settlement') ||
        t.includes('inn') ||
        t.includes('tavern')
    );
}

function findNearestDistrictWorksite(
    grid: Tile[][],
    origin: { row: number; col: number },
    districtRole: Citizen['districtRole']
): { row: number; col: number } | null {
    if (!districtRole || !grid) return null;
    let best: { row: number; col: number } | null = null;
    let bestDist = Infinity;
    grid.forEach((row, r) => {
        if (!row) return;
        row.forEach((tile, c) => {
            if (tile && isDistrictWorksiteMatch(tile.type, districtRole)) {
                const dist = Math.abs(r - origin.row) + Math.abs(c - origin.col);
                if (dist < bestDist) {
                    bestDist = dist;
                    best = { row: r, col: c };
                }
            }
        });
    });
    return best;
}

function findRandomSpawnPoint(
    grid: Tile[][],
    habitatType: string,
    districtRole?: Citizen['districtRole'],
    occupied?: Set<string>,
    mapType: 'kingdom' | 'realm' = 'kingdom'
): { row: number; col: number } | null {
    if (!grid) return null;
    const isFree = (r: number, c: number) => !occupied || !occupied.has(`${r},${c}`);
    let validTiles: { row: number; col: number }[] = [];

    // Zeroeth pass: Spawn on open road/meadow tiles ADJACENT to matching district worksite
    if (districtRole && mapType === 'kingdom') {
        const worksites: { row: number; col: number }[] = [];
        grid.forEach((row, r) => {
            if (!row) return;
            row.forEach((tile, c) => {
                if (tile && isDistrictWorksiteMatch(tile.type, districtRole)) {
                    worksites.push({ row: r, col: c });
                }
            });
        });
        for (const ws of worksites) {
            const adj = getNeighbors(ws, grid);
            for (const n of adj) {
                if (n.tile && isFree(n.row, n.col) && !isInteractiveActionTile(n.tile, mapType)) {
                    validTiles.push({ row: n.row, col: n.col });
                }
            }
        }
    }

    // First pass: Strict habitat match on non-action, unoccupied tiles
    if (validTiles.length === 0) {
        grid.forEach((row, r) => {
            if (!row) return;
            row.forEach((tile, c) => {
                if (tile && isFree(r, c) && isHabitatMatch(tile, habitatType) && !isInteractiveActionTile(tile, mapType)) {
                    validTiles.push({ row: r, col: c });
                }
            });
        });
    }

    // Second pass: Unoccupied open grass/vacant/road tiles
    if (validTiles.length === 0) {
        grid.forEach((row, r) => {
            if (!row) return;
            row.forEach((tile, c) => {
                if (tile && isFree(r, c) && isCommutableTile(tile)) {
                    validTiles.push({ row: r, col: c });
                }
            });
        });
    }

    // Final fallback: Any unoccupied habitat match
    if (validTiles.length === 0) {
        grid.forEach((row, r) => {
            if (!row) return;
            row.forEach((tile, c) => {
                if (tile && isFree(r, c) && isHabitatMatch(tile, habitatType)) {
                    validTiles.push({ row: r, col: c });
                }
            });
        });
    }

    if (validTiles.length === 0) return null;
    return validTiles[Math.floor(Math.random() * validTiles.length)] || null;
}

function getNeighbors(pos: { row: number; col: number }, grid: Tile[][]) {
    if (!grid || grid.length === 0) return [];
    const rows = grid.length;
    const cols = grid[0]?.length || 0;
    const neighbors = [];

    // Check Up
    if (pos.row > 0) {
        const upRow = grid[pos.row - 1];
        if (upRow && upRow[pos.col]) {
            neighbors.push({ row: pos.row - 1, col: pos.col, tile: upRow[pos.col] });
        }
    }

    // Check Down
    if (pos.row < rows - 1) {
        const downRow = grid[pos.row + 1];
        if (downRow && downRow[pos.col]) {
            neighbors.push({ row: pos.row + 1, col: pos.col, tile: downRow[pos.col] });
        }
    }

    // Check Left
    if (pos.col > 0) {
        const currentRow = grid[pos.row];
        if (currentRow && currentRow[pos.col - 1]) {
            neighbors.push({ row: pos.row, col: pos.col - 1, tile: currentRow[pos.col - 1] });
        }
    }

    // Check Right
    if (pos.col < cols - 1) {
        const currentRow = grid[pos.row];
        if (currentRow && currentRow[pos.col + 1]) {
            neighbors.push({ row: pos.row, col: pos.col + 1, tile: currentRow[pos.col + 1] });
        }
    }

    return neighbors;
}

function isHabitatMatch(tile: Tile, habitatType: string): boolean {
    // Map tile types to habitat types
    // Kingdom tiles: 'vacant', 'well', 'blacksmith', 'fisherman', 'sawmill', 'windmill', 'grocery', 'castle', 'temple', 'fountain', 'pond', 'foodcourt', 'vegetables', 'wizard', 'mayor', 'inn', 'library', 'mansion', 'jousting', 'archery', 'watchtower'
    // Realm tiles: 'grass', 'water', 'forest', 'mountain', 'desert', 'ice', 'snow', 'cave', 'dungeon', 'castle', 'lava', 'volcano', 'city', 'town', 'mystery'

    const tileType = tile.type?.toLowerCase() || 'vacant';

    // logger.debug('[isHabitatMatch] Checking tile type:', tileType, 'against habitat:', habitatType);

    switch (habitatType) {
        case 'water':
            // Water creatures: ponds, fountains, fisherman areas, water tiles
            return tileType.includes('water') ||
                tileType.includes('pond') ||
                tileType.includes('fountain') ||
                tileType.includes('fisherman') ||
                tileType.includes('well') ||
                tileType.includes('bridge') ||
                tileType.includes('lake') ||
                tileType.includes('river');
        case 'fire':
            // Fire creatures: blacksmith, tavern, inn, kitchen areas, lava
            // Also allow grass/vacant so they aren't stuck if spawned there
            return tileType.includes('blacksmith') ||
                tileType.includes('tavern') ||
                tileType.includes('inn') ||
                tileType.includes('foodcourt') ||
                tileType.includes('lava') ||
                tileType.includes('volcano') ||
                tileType.includes('grass') ||
                tileType === 'vacant';
        case 'earth':
            // Earth creatures: mountains, mines, walls, roads, quarries
            // Also allow grass/vacant
            return tileType.includes('mountain') ||
                tileType.includes('mine') ||
                tileType.includes('wall') ||
                tileType.includes('watchtower') ||
                tileType.includes('road') ||
                tileType.includes('grass') ||
                tileType === 'vacant';
        case 'nature':
            // Nature creatures: forests, farms, gardens, sawmills, windmills
            return tileType.includes('forest') ||
                tileType.includes('farm') ||
                tileType.includes('field') ||
                tileType.includes('lumber') ||
                tileType.includes('sawmill') ||
                tileType.includes('windmill') ||
                tileType.includes('vegetables') ||
                tileType.includes('grass') ||
                tileType === 'vacant';
        case 'ice':
            // Ice creatures: ice tiles, snow, mountains, water (frozen)
            return tileType.includes('ice') ||
                tileType.includes('snow') ||
                tileType.includes('mountain') ||
                tileType.includes('water');
        case 'monster':
            // Monsters: dungeons, caves, castles, vacant areas
            return tileType.includes('dungeon') ||
                tileType.includes('cave') ||
                tileType.includes('castle') ||
                tileType.includes('forest') ||
                tileType.includes('grass') ||
                tileType === 'vacant';
        case 'special':
            // Special creatures: can appear anywhere
            return true;
        default:
            // Default: only vacant tiles
            return tileType === 'vacant' || tileType.includes('grass');
    }
}
