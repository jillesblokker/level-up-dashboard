"use client"

import { logger } from "@/lib/logger";
import { useEffect, useState, useCallback, useRef, useMemo } from "react"
import { useLocalStorage } from "@/lib/hooks/use-local-storage"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { useUser } from "@clerk/nextjs"
import { fetchWithAuth } from "@/lib/fetchWithAuth"
import { unwrapApiResponse } from "@/lib/api-response-unwrapper"
import QuestCard from "@/components/quest-card"
import { toast } from "sonner"
import { HeaderSection } from "@/components/HeaderSection"
import { ArrowLeft, ArrowRight, ChevronDown, Loader2, TrendingUp, Sparkles, ScrollText, Flame, Map, Plus, Clock, Wind, Star, Swords, Crown, Compass, Sun, Zap } from "lucide-react"
import { useGameStore } from "@/stores/game-store"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { formatGold } from "@/lib/utils"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { motion } from "framer-motion"
import { TEXT_CONTENT } from "@/lib/text-content"
import { MorningFocusCard } from "@/components/daily-hub/MorningFocusCard"
import { MasteryFocusStrip } from "@/components/daily-hub/MasteryFocusStrip"
import { SundayRealmChronicleCard } from "@/components/chronicle/SundayRealmChronicleCard"
import { DailyHubInteractiveScene } from "@/components/daily-hub/DailyHubInteractiveScene"
import { PageGuide } from "@/components/page-guide"
import { getPageGuideProps } from "@/lib/page-guides-content"
import { NewcomerChecklistCard } from "@/components/daily-hub/NewcomerChecklistCard"
import { WelcomeBackBanner } from "@/components/daily-hub/WelcomeBackBanner"
import { OfflineSyncBanner } from "@/components/offline-sync-banner"
import { getOnboardingState, ONBOARDING_UNLOCK_ALL_KEY } from "@/lib/onboarding-progression"
import { analyzeWeeklyHabitPatterns, ScribeCompletionRecord } from "@/lib/scribe-pattern-note"
import { useCitizensStore, isHarvestReady } from "@/stores/citizensStore"

import { hapticHeavy, hapticMedium } from '@/lib/haptics'
import dynamic from 'next/dynamic'
import { getLocalDateKey } from '@/lib/castle-service';
const NewPlayerProgress = dynamic(
    () => import('@/components/onboarding/NewPlayerProgress').then((mod) => mod.NewPlayerProgress),
    { ssr: false }
)
const KingdomAwakeningCard = dynamic(
    () => import('@/components/daily-hub/KingdomAwakeningCard').then((mod) => mod.KingdomAwakeningCard),
    { ssr: false }
)
const ScribePatternCard = dynamic(
    () => import('@/components/daily-hub/ScribePatternCard').then((mod) => mod.ScribePatternCard),
    { ssr: false }
)
const HabitGuardian = dynamic(
    () => import('@/components/kingdom/habit-guardian').then((mod) => mod.HabitGuardian),
    { ssr: false }
)
const ActiveTimersLedger = dynamic(
    () => import('@/components/active-timers-ledger').then((mod) => mod.ActiveTimersLedger),
    { ssr: false }
)
const WeeklyChallengesCard = dynamic(
    () => import('@/components/weekly-challenges-card').then((mod) => mod.WeeklyChallengesCard),
    { ssr: false }
)
const ChroniclesCard = dynamic(
    () => import('@/components/chronicles-card').then((mod) => mod.ChroniclesCard),
    { ssr: false }
)
const ConsistencyChart = dynamic(
    () => import('@/components/consistency-chart').then((mod) => mod.ConsistencyChart),
    { ssr: false, loading: () => <div className="animate-pulse h-40 bg-zinc-900 rounded-xl border border-zinc-800" /> }
)
const DailyRoutineModal = dynamic(
    () => import('@/components/daily-routine-modal').then((mod) => mod.DailyRoutineModal),
    { ssr: false }
)
const RoyalPotCard = dynamic(
    () => import('@/components/royal-pot-card').then((mod) => mod.RoyalPotCard),
    { ssr: false, loading: () => <div className="animate-pulse h-64 bg-zinc-900/60 rounded-2xl border border-amber-900/30" /> }
)
const RealmCampersCard = dynamic(
    () => import('@/components/realm-campers-card').then((mod) => mod.RealmCampersCard),
    { ssr: false, loading: () => <div className="animate-pulse h-64 bg-zinc-900/60 rounded-2xl border border-amber-900/30" /> }
)
const DragonHatcheryCard = dynamic(
    () => import('@/components/dragon-hatchery-card').then((mod) => mod.DragonHatcheryCard),
    { ssr: false, loading: () => <div className="animate-pulse h-64 bg-zinc-900/60 rounded-2xl border border-amber-900/30" /> }
)
import NextImage from "next/image"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { getCurrentChapter, getNextChapter } from "@/lib/chronicles-data"
import { getUserAlliances, checkInToAlliance, Alliance } from "@/lib/alliance-manager"
import { useToast } from "@/components/ui/use-toast"
import { useSound, SOUNDS, playSFX } from "@/lib/sound-manager"
import { CheckCircle2, Shield } from "lucide-react"
import { MedievalOrbIcon } from "@/components/ui/medieval-orb-icon"
import { generatePack } from "@/lib/pack-generator"
import { saveOwnedPack, OwnedPack } from "@/lib/owned-packs-service"
import { getQuestKindling, loadQuestKindlingMap, QuestKindlingMap } from "@/lib/quest-kindling"
import { getUserPreference, setUserPreference } from "@/lib/user-preferences-manager"
import { getLocalCalendarDateString } from "@/lib/dragon-hatchery"

interface Quest {
    id: string
    name: string
    description: string
    category: string
    difficulty: 'easy' | 'medium' | 'hard' | 'epic'
    completed: boolean
    xpReward?: number
    goldReward?: number
}

interface CharacterStats {
    level: number
    experience: number
    experienceToNextLevel: number
    gold: number
    streakDays: number
}

interface GoldTransaction {
    id: string
    amount: number
    transaction_type: 'gain' | 'spend'
    created_at: string
}

const POSSIBLE_BUFFS = [
    {
        id: 'potion-exp',
        name: 'Exp draught',
        effect: '+25% quest EXP',
        durationHours: 2,
        image: '/images/items/potion/potion-exp.webp',
        theme: {
            border: 'border-emerald-500/30 hover:border-emerald-400/55',
            bg: 'bg-gradient-to-b from-emerald-950/25 via-zinc-950 to-zinc-950',
            previewBg: 'bg-gradient-to-b from-emerald-950/50 to-zinc-950/90 border-emerald-500/25',
            badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/35'
        }
    },
    {
        id: 'potion-gold',
        name: 'Gold surge',
        effect: '+20% habit gold',
        durationHours: 4,
        image: '/images/items/potion/potion-gold.webp',
        theme: {
            border: 'border-amber-500/30 hover:border-amber-400/55',
            bg: 'bg-gradient-to-b from-amber-950/25 via-zinc-950 to-zinc-950',
            previewBg: 'bg-gradient-to-b from-amber-950/50 to-zinc-950/90 border-amber-500/25',
            badge: 'bg-amber-950/80 text-amber-300 border-amber-500/35'
        }
    },
    {
        id: 'potion-focus',
        name: 'Focus tonic',
        effect: '+15% dungeon attack',
        durationHours: 2,
        image: '/images/items/potion/potion-stormbreaker.webp',
        theme: {
            border: 'border-purple-500/30 hover:border-purple-400/55',
            bg: 'bg-gradient-to-b from-purple-950/25 via-zinc-950 to-zinc-950',
            previewBg: 'bg-gradient-to-b from-purple-950/50 to-zinc-950/90 border-purple-500/25',
            badge: 'bg-purple-950/80 text-purple-300 border-purple-500/35'
        }
    },
    {
        id: 'potion-sage',
        name: 'Sage brew',
        effect: '+10% expedition essences',
        durationHours: 6,
        image: '/images/items/potion/potion-honor-elixir.webp',
        theme: {
            border: 'border-teal-500/30 hover:border-teal-400/55',
            bg: 'bg-gradient-to-b from-teal-950/25 via-zinc-950 to-zinc-950',
            previewBg: 'bg-gradient-to-b from-teal-950/50 to-zinc-950/90 border-teal-500/25',
            badge: 'bg-teal-950/80 text-teal-300 border-teal-500/35'
        }
    }
]

function getPotionImageForPerk(perkName?: string): string {
    const lower = (perkName || '').toLowerCase();
    const match = POSSIBLE_BUFFS.find((b) => lower.includes(b.name.toLowerCase()));
    if (match) return match.image;
    if (lower.includes('gold')) return '/images/items/potion/potion-gold.webp';
    if (lower.includes('focus') || lower.includes('attack')) return '/images/items/potion/potion-stormbreaker.webp';
    if (lower.includes('sage') || lower.includes('essence')) return '/images/items/potion/potion-honor-elixir.webp';
    return '/images/items/potion/potion-exp.webp';
}

export function DailyHubClient() {
    const { user } = useUser()
    const router = useRouter()
    const activePartnerId = useGameStore(state => state.activePartnerId)

    const [stats, setStats] = useState<CharacterStats>({
        level: 1,
        experience: 0,
        experienceToNextLevel: 100,
        gold: 0,
        streakDays: 0
    })
    const [favoritedQuests, setFavoritedQuests] = useState<Quest[]>([])
    const [loading, setLoading] = useState(true)
    const [completedQuestIds, setCompletedQuestIds] = useState<Set<string>>(new Set())
    const [weeklyGoldEarned, setWeeklyGoldEarned] = useState(0)
    const [kindlingMap, setKindlingMap] = useState<QuestKindlingMap>({})
    const [lastRestDayDate, setLastRestDayDate] = useState<string | null>(null)
    const [restingTodaySubmitting, setRestingTodaySubmitting] = useState(false)
    const [onboardingUnlockedAll, setOnboardingUnlockedAll] = useState(false)
    const [recentCompletions, setRecentCompletions] = useState<ScribeCompletionRecord[]>([])
    const [hubTab, setHubTab] = useState<'today' | 'sanctuary' | 'progress'>('today')

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const tabParam = new URLSearchParams(window.location.search).get('tab');
            if (tabParam === 'today' || tabParam === 'sanctuary' || tabParam === 'progress') {
                setHubTab(tabParam);
            }
        }
    }, []);

    // Yesterday's Report Card State
    const [showReportCard, setShowReportCard] = useState(false)
    const [yesterdayReport, setYesterdayReport] = useState<{
        completedQuestsCount: number;
        goldEarned: number;
        xpEarned: number;
        milestonesUnlocked: number;
        archetype?: string;
    } | null>(null)

    // Active Perks State & Timer
    const [activePerks, setActivePerks] = useState<any[]>([])
    const [potionInventoryCounts, setPotionInventoryCounts] = useState<Record<string, number>>({})
    const [timeState, setTimeState] = useState(Date.now())
    const [rival, setRival] = useState<{ displayName: string; xpDifference: number } | null>(null)

    // Citizens State
    const citizens = useCitizensStore(state => state.citizens);
    const loadCitizens = useCitizensStore(state => state.loadCitizens);
    useEffect(() => {
        if (stats.level <= 1) return;
        const current = getCurrentChapter(stats.level);
        try {
            const key = 'thrivehaven_last_seen_chronicle_chapter';
            const prevId = parseInt(localStorage.getItem(key) || '0', 10) || 0;
            if (prevId > 0 && current.id > prevId) {
                toast.success(`New Chronicle chapter unlocked: ${current.title}`);
            }
            if (current.id > prevId) {
                localStorage.setItem(key, String(current.id));
            }
        } catch {}
    }, [stats.level]);

    const citizensReadyCount = useMemo(() => citizens.filter(isHarvestReady).length, [citizens, timeState]);

    const onboardingState = useMemo(
        () =>
            getOnboardingState({
                level: stats.level,
                totalHabitsCompleted: Math.max(completedQuestIds.size, recentCompletions.length),
                skipped: onboardingUnlockedAll,
            }),
        [stats.level, completedQuestIds.size, recentCompletions.length, onboardingUnlockedAll]
    );

    const handleUnlockAllOnboarding = useCallback(() => {
        setOnboardingUnlockedAll(true);
        try {
            localStorage.setItem(ONBOARDING_UNLOCK_ALL_KEY, 'true');
        } catch { }
    }, []);

    const topVirtueToday = useMemo(() => {
        const counts: Record<string, number> = {};
        favoritedQuests.forEach((q) => {
            if (completedQuestIds.has(q.id) && q.category) {
                const k = q.category.toLowerCase();
                counts[k] = (counts[k] || 0) + 1;
            }
        });
        let best: string | undefined;
        let bestCount = 0;
        for (const [k, v] of Object.entries(counts)) {
            if (v > bestCount) {
                bestCount = v;
                best = k;
            }
        }
        return best;
    }, [favoritedQuests, completedQuestIds]);

    const scribeNote = useMemo(() => {
        const todayStr = new Date().toISOString().slice(0, 10);
        const mergedCompletions: ScribeCompletionRecord[] =
            recentCompletions.length > 0
                ? recentCompletions
                : Array.from(completedQuestIds).map((id) => {
                    const q = favoritedQuests.find((item) => item.id === id);
                    return {
                        date: todayStr,
                        questId: id,
                        category: q?.category,
                        title: q?.name,
                    };
                });
        return analyzeWeeklyHabitPatterns(
            mergedCompletions,
            favoritedQuests.map((q) => ({ id: q.id, title: q.name, category: q.category }))
        );
    }, [recentCompletions, completedQuestIds, favoritedQuests]);

    useEffect(() => {
        if (!user) return;

        loadCharacterStats()
        loadFavoritedQuests()
        loadWeeklyGoldStats()
        loadActivePerks()
        loadPotionInventory()
        loadCitizens(user.id)
        loadQuestKindlingMap().then(setKindlingMap)
        getUserPreference('last_honest_rest_day').then((val) => {
            if (typeof val === 'string') setLastRestDayDate(val);
        })
        try {
            if (localStorage.getItem(ONBOARDING_UNLOCK_ALL_KEY) === 'true') {
                setOnboardingUnlockedAll(true);
            }
        } catch { }
        fetchWithAuth('/api/quests/history?days=7')
            .then((res) => (res.ok ? res.json() : null))
            .then((raw) => {
                if (!raw) return;
                const data = unwrapApiResponse<any>(raw);
                const rows: any[] = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.completions)
                        ? data.completions
                        : Array.isArray(data?.history)
                            ? data.history
                            : [];
                const mapped: ScribeCompletionRecord[] = rows
                    .map((r: any) => ({
                        date: String(r.completed_date || r.completed_at || r.date || '').slice(0, 10),
                        category: r.category || r.quest_category || undefined,
                        questId: r.quest_id || r.questId || undefined,
                        title: r.title || r.quest_title || undefined,
                    }))
                    .filter((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.date));
                setRecentCompletions(mapped);
            })
            .catch(() => { });

        const handleStatsUpdate = () => {
            loadCharacterStats();
            loadWeeklyGoldStats();
        };
        const handleKindlingUpdated = (e: Event) => {
            const detail = (e as CustomEvent<QuestKindlingMap>).detail;
            if (detail) setKindlingMap(detail);
            else loadQuestKindlingMap().then(setKindlingMap);
        };

        window.addEventListener('character-stats-update', handleStatsUpdate);
        window.addEventListener('quest-kindling-updated', handleKindlingUpdated);
        return () => {
            window.removeEventListener('character-stats-update', handleStatsUpdate);
            window.removeEventListener('quest-kindling-updated', handleKindlingUpdated);
        };
    }, [user])

    // Trigger confetti explosion on 5/10 habit target sweet spot
    useEffect(() => {
        const count = completedQuestIds.size;
        if (count === 5 || count === 10 || count === 15 || count === 20) {
            try {
                hapticHeavy();
                import('canvas-confetti').then(m => m.default({
                    particleCount: 80,
                    spread: 70,
                    origin: { y: 0.6 }
                })).catch(() => { });
            } catch (e) {
                // Fail-safe
            }
        }
    }, [completedQuestIds.size])

    useEffect(() => {
        const loadRivalStats = async () => {
            if (!user?.id || !stats.experience) return;
            try {
                const res = await fetchWithAuth('/api/leaderboard?sortBy=experience&limit=100');
                if (res.ok) {
                    const json = await res.json();
                    if (json.success && Array.isArray(json.data)) {
                        const myIndex = json.data.findIndex((item: any) => item.userId === user.id);
                        if (myIndex > 0) {
                            const rivalItem = json.data[myIndex - 1];
                            const diff = (rivalItem.value || 0) - stats.experience;
                            if (diff > 0) {
                                setRival({
                                    displayName: rivalItem.displayName,
                                    xpDifference: diff
                                });
                            } else {
                                setRival(null);
                            }
                        } else {
                            setRival(null);
                        }
                    }
                }
            } catch (error) {
                logger.error('Failed to load rival stats:', error);
            }
        };
        loadRivalStats();
    }, [user?.id, stats.experience]);

    const [lowEnergyDate, setLowEnergyDate] = useState<string>(() => {
        if (typeof window === 'undefined') return '';
        try {
            return localStorage.getItem('thrivehaven_low_energy_date') || '';
        } catch {
            return '';
        }
    });
    const todayLocalDate = getLocalCalendarDateString(new Date(timeState));
    const isLowEnergyDay = lowEnergyDate === todayLocalDate;
    const isRestDayToday = lastRestDayDate === todayLocalDate;
    const daysSinceLastRest = useMemo(() => {
        if (!lastRestDayDate) return 999;
        const a = new Date(`${todayLocalDate}T00:00:00`).getTime();
        const b = new Date(`${lastRestDayDate}T00:00:00`).getTime();
        if (Number.isNaN(a) || Number.isNaN(b)) return 999;
        return Math.floor((a - b) / 86400000);
    }, [lastRestDayDate, todayLocalDate]);
    const canTakeRestDay = !isRestDayToday && daysSinceLastRest >= 7;

    const handleTakeHonestRestDay = async () => {
        if (restingTodaySubmitting || !canTakeRestDay) return;
        setRestingTodaySubmitting(true);
        try {
            await setUserPreference('last_honest_rest_day', todayLocalDate);
            setLastRestDayDate(todayLocalDate);
            toast.success("Honest rest day active", {
                description: "Your streak ember stays shielded today without guilt.",
            });
        } catch {
            toast.error("Could not activate rest day");
        } finally {
            setRestingTodaySubmitting(false);
        }
    };

    const isAtRisk = useMemo(() => {
        if (isRestDayToday) return false;
        if (stats.streakDays <= 0) return false;
        const hasCompletedToday = favoritedQuests.some(q => q.completed);
        if (hasCompletedToday) return false;
        const currentHour = new Date(timeState).getHours();
        return currentHour >= 18; // After 6 PM local time
    }, [isRestDayToday, stats.streakDays, favoritedQuests, timeState]);

    // Cooldown/Timer Tic
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeState(Date.now())
        }, 1000)
        return () => clearInterval(timer)
    }, [])

    // Daily Login Report Card Check
    useEffect(() => {
        const checkDailyReportCard = async () => {
            if (!user) return;

            const todayStr = getLocalDateKey();
            const lastSeenDay = localStorage.getItem('last_seen_day');

            if (lastSeenDay !== todayStr) {
                try {
                    const res = await fetchWithAuth('/api/daily-report');
                    if (res.ok) {
                        const data = await res.json();
                        setYesterdayReport(data);
                        setShowReportCard(true);
                    }
                } catch (err) {
                    logger.error('Failed to load daily login report card:', err);
                }
                localStorage.setItem('last_seen_day', todayStr);
            }
        };

        if (user) {
            checkDailyReportCard();
        }
    }, [user]);

    const loadActivePerks = async () => {
        try {
            const [perksRes, modsRes] = await Promise.all([
                fetchWithAuth('/api/active-perks').catch(() => null),
                fetchWithAuth('/api/active-modifiers').catch(() => null),
            ])

            const merged: any[] = []
            const seenIds = new Set<string>()
            const now = Date.now()

            if (perksRes?.ok) {
                const json = await perksRes.json()
                for (const p of json.data || []) {
                    const key = String(p.perk_id || p.id || p.name || '')
                    if (key) seenIds.add(key)
                    merged.push(p)
                }
            }

            if (modsRes?.ok) {
                const modJson = await modsRes.json()
                const mods: any[] = Array.isArray(modJson?.modifiers)
                    ? modJson.modifiers
                    : Array.isArray(modJson)
                        ? modJson
                        : []
                for (const m of mods) {
                    const expMs = m.expires_at ? new Date(m.expires_at).getTime() : 0
                    if (expMs <= now) continue
                    const modKey = String(m.modifier_type || m.id || m.name || '')
                    if (modKey && seenIds.has(modKey)) continue
                    if (modKey) seenIds.add(modKey)
                    merged.push({
                        id: m.id || modKey,
                        perk_id: modKey,
                        name: m.name || modKey,
                        expires_at: m.expires_at,
                        active: true,
                    })
                }
            }

            setActivePerks(merged)
        } catch (error) {
            logger.error('Failed to load active perks on daily hub:', error)
        }
    }

    const loadPotionInventory = async () => {
        try {
            const invRes = await fetchWithAuth('/api/inventory')
            if (!invRes.ok) return
            const invJson = await invRes.json()
            const invData: any = unwrapApiResponse(invJson) || []
            const items: any[] = Array.isArray(invData) ? invData : (invData.items || [])
            const counts: Record<string, number> = {}
            const matchers: Record<string, string[]> = {
                'potion-exp': ['potion-exp', 'exp draught', 'exp potion'],
                'potion-gold': ['potion-gold', 'gold surge', 'gold potion'],
                'potion-focus': ['potion-focus', 'focus tonic', 'mana potion', 'stormbreaker'],
                'potion-sage': ['potion-sage', 'sage brew', 'health potion', 'honor elixir'],
            }
            for (const buff of POSSIBLE_BUFFS) {
                const keys = matchers[buff.id] || [buff.id, buff.name.toLowerCase()]
                const total = items.reduce((sum, item) => {
                    const idLower = String(item.id || '').toLowerCase()
                    const nameLower = String(item.name || '').toLowerCase()
                    const matched = keys.some((k) => idLower === k || idLower.includes(k) || nameLower.includes(k))
                    return matched ? sum + Number(item.quantity || 0) : sum
                }, 0)
                counts[buff.id] = total
            }
            setPotionInventoryCounts(counts)
        } catch (error) {
            logger.warn('Failed to load potion inventory on daily hub:', error)
        }
    }

    const [activatingBuffId, setActivatingBuffId] = useState<string | null>(null)

    const handleActivateBuff = async (buff: typeof POSSIBLE_BUFFS[0]) => {
        const ownedQty = potionInventoryCounts[buff.id] || 0
        if (ownedQty <= 0) {
            router.push('/kingdom?tab=alchemy')
            return
        }
        setActivatingBuffId(buff.id)
        try {
            // Check and consume matching potion from inventory
            const matchers: Record<string, string[]> = {
                'potion-exp': ['potion-exp', 'exp draught', 'exp potion'],
                'potion-gold': ['potion-gold', 'gold surge', 'gold potion'],
                'potion-focus': ['potion-focus', 'focus tonic', 'mana potion', 'stormbreaker'],
                'potion-sage': ['potion-sage', 'sage brew', 'health potion', 'honor elixir'],
            }
            const keys = matchers[buff.id] || [buff.id, buff.name.toLowerCase()]
            try {
                const invRes = await fetchWithAuth('/api/inventory')
                if (invRes.ok) {
                    const invJson = await invRes.json()
                    const invData: any = unwrapApiResponse(invJson) || []
                    const items = Array.isArray(invData) ? invData : (invData.items || [])
                    const match = items.find((i: any) => {
                        const idLower = String(i.id || '').toLowerCase()
                        const nameLower = String(i.name || '').toLowerCase()
                        return Number(i.quantity || 0) > 0 && keys.some((k) => idLower === k || idLower.includes(k) || nameLower.includes(k))
                    })
                    if (match) {
                        await fetchWithAuth('/api/inventory', {
                            method: 'DELETE',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ itemId: match.id, quantity: 1 })
                        })
                    }
                }
            } catch (err) {
                logger.warn('Inventory check during buff activation:', err)
            }

            // Post to active perks
            const expiresAt = new Date(Date.now() + buff.durationHours * 60 * 60 * 1000).toISOString()
            await fetchWithAuth('/api/active-perks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    perk_name: buff.name,
                    effect: buff.effect,
                    expires_at: expiresAt
                })
            })

            // Sync to localStorage as reliable fallback
            try {
                const stored = localStorage.getItem('active-potion-perks') || '{}'
                const perks = JSON.parse(stored)
                perks[buff.name] = { effect: buff.effect, expiresAt }
                localStorage.setItem('active-potion-perks', JSON.stringify(perks))
            } catch (err) {
                logger.warn('Error saving active perk to localStorage:', err)
            }

            setPotionInventoryCounts(prev => ({ ...prev, [buff.id]: Math.max(0, (prev[buff.id] || 1) - 1) }))
            toast.success("Buff active", { description: `${buff.name} enabled for ${buff.durationHours}h` })
            await Promise.all([loadActivePerks(), loadPotionInventory()])
        } catch (error) {
            logger.error('Failed to activate buff:', error)
            toast.error("Buff failed")
        } finally {
            setActivatingBuffId(null)
        }
    }

    const loadCharacterStats = async () => {
        try {
            const response = await fetchWithAuth('/api/character-stats')
            if (response.ok) {
                const rawJson = await response.json()
                const data: any = unwrapApiResponse(rawJson)
                if (data) {
                    setStats({
                        level: data.level || data.stats?.level || 1,
                        experience: data.experience || data.stats?.experience || 0,
                        experienceToNextLevel: data.experienceToNextLevel || 100,
                        gold: data.gold || data.stats?.gold || 0,
                        streakDays: data.streakDays || 0
                    })
                }

                // Trigger random encounter check for daily login
                try {
                    const { checkAndTriggerEncounter } = await import('@/lib/encounter-trigger-service');
                    checkAndTriggerEncounter('login');
                } catch (e) {
                    logger.warn('Login encounter check error:', e);
                }
            }
        } catch (error) {
            logger.error('Failed to load character stats:', error)
        }
    }

    const loadWeeklyGoldStats = async () => {
        try {
            const response = await fetchWithAuth('/api/gold-transactions?limit=100')
            if (response.ok) {
                const result = await response.json()
                const data: any = unwrapApiResponse(result)
                const transactions: GoldTransaction[] = Array.isArray(data) ? data : (data?.data || data?.transactions || [])

                const sevenDaysAgo = new Date()
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

                const weeklyGold = transactions
                    .filter(t => {
                        const transactionDate = new Date(t.created_at)
                        return transactionDate >= sevenDaysAgo && t.transaction_type === 'gain'
                    })
                    .reduce((sum, t) => sum + t.amount, 0)

                setWeeklyGoldEarned(weeklyGold)
            }
        } catch (error) {
            logger.error('Failed to load weekly gold stats:', error)
        }
    }

    const loadFavoritedQuests = async () => {
        try {
            logger.debug(`[Daily Hub] ${TEXT_CONTENT.dailyHub.log.loading}`)

            let favoriteIds: string[] = []
            try {
                const favoritesResponse = await fetchWithAuth('/api/quests/favorites')
                if (favoritesResponse.ok) {
                    const favoritesData = await favoritesResponse.json()
                    const favUnwrapped: any = unwrapApiResponse(favoritesData)
                    favoriteIds = favUnwrapped?.favorites || (Array.isArray(favUnwrapped) ? favUnwrapped : [])
                }
            } catch (err) {
                logger.warn('Failed to fetch favorite ids:', err)
            }

            const questsResponse = await fetchWithAuth(`/api/quests?t=${Date.now()}`)
            if (questsResponse.ok) {
                const questsData = await questsResponse.json()
                const questsUnwrapped: any = unwrapApiResponse(questsData)
                const allQuests = Array.isArray(questsUnwrapped) ? questsUnwrapped : (questsUnwrapped?.quests || [])

                const favoritedQuestSet = new Set(
                    favoriteIds.map((id: any) => String(id).toLowerCase())
                )

                let favoriteQuests = allQuests.filter((q: any) => {
                    const idLower = String(q.id || '').toLowerCase()
                    const nameLower = String(q.name || q.title || '').toLowerCase()
                    return favoritedQuestSet.has(idLower) || favoritedQuestSet.has(nameLower)
                })

                if (favoriteQuests.length === 0 && allQuests.length > 0) {
                    favoriteQuests = allQuests.slice(0, 6)
                } else {
                    favoriteQuests = favoriteQuests.slice(0, 6)
                }

                const mappedFavoriteQuests = favoriteQuests.map((q: any) => ({
                    ...q,
                    difficulty: ['easy', 'medium', 'hard', 'epic'].includes(q.difficulty) ? q.difficulty : 'medium'
                }))

                setFavoritedQuests(mappedFavoriteQuests)

                const completed = new Set<string>()
                allQuests.forEach((q: any) => {
                    if (q.completed) completed.add(q.id)
                })
                setCompletedQuestIds(completed)
            }
        } catch (error) {
            logger.error('Error loading favorited quests, retaining local cache:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleCompleteQuest = async (quest: Quest, mode: 'full' | 'kindling' = 'full') => {
        if (completedQuestIds.has(quest.id)) return

        // Immediate Optimistic Update
        import('canvas-confetti').then(m => m.default({ particleCount: 40, spread: 60, origin: { y: 0.7 } })).catch(() => { });
        const nextCount = completedQuestIds.size + 1;
        if (nextCount === 5) {
            toast.success("Target hit", { description: "+25% streak multiplier unlocked" });
        }
        setCompletedQuestIds(prev => new Set(prev).add(quest.id))
        setFavoritedQuests(prev => prev.map(q =>
            q.id === quest.id ? { ...q, completed: true } : q
        ))

        try {
            fetchWithAuth('/api/quests/smart-completion', {
                method: 'POST',
                body: JSON.stringify({ questId: quest.id, completed: true, mode })
            })
                .then(() => {
                    window.dispatchEvent(new CustomEvent('habit-completed', {
                        detail: { questId: quest.id, category: quest.category, mode }
                    }));
                    window.dispatchEvent(new CustomEvent('questCompleted', {
                        detail: { questId: quest.id }
                    }));
                    loadCharacterStats()
                    loadWeeklyGoldStats()
                })
                .catch(err => {
                    logger.warn('[Daily Hub] Smart completion network error, retaining optimistic state:', err);
                });
        } catch (error) {
            logger.error('Failed to complete quest server sync:', error)
        }
    }

    const handleUndoQuest = async (quest: Quest) => {
        if (!completedQuestIds.has(quest.id)) return

        setCompletedQuestIds(prev => {
            const next = new Set(prev)
            next.delete(quest.id)
            return next
        })
        setFavoritedQuests(prev => prev.map(q =>
            q.id === quest.id ? { ...q, completed: false } : q
        ))

        try {
            fetchWithAuth('/api/quests/smart-completion', {
                method: 'POST',
                body: JSON.stringify({ questId: quest.id, completed: false })
            })
                .then(() => {
                    window.dispatchEvent(new Event('character-stats-update'))
                    loadCharacterStats()
                    loadWeeklyGoldStats()
                })
                .catch(err => {
                    logger.warn('[Daily Hub] Undo quest network error:', err)
                })
        } catch (error) {
            logger.error('Failed to undo quest:', error)
        }
    }

    const getPerkTimeRemaining = (expiresAt: string) => {
        const diff = new Date(expiresAt).getTime() - timeState;
        if (diff <= 0) return "Expired";

        const totalSecs = Math.floor(diff / 1000);
        const hours = Math.floor(totalSecs / 3600);
        const mins = Math.floor((totalSecs % 3600) / 60);
        const secs = totalSecs % 60;

        if (hours > 0) {
            return `${hours}h ${mins}m ${secs}s`;
        }
        if (mins > 0) {
            return `${mins}m ${secs}s`;
        }
        return `${secs}s`;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <div className="text-center space-y-4">
                    <Loader2 className="w-12 h-12 text-amber-500 animate-spin mx-auto" />
                    <p className="text-amber-200/70 text-lg animate-pulse">{TEXT_CONTENT.dailyHub.loading.spinner}</p>
                </div>
            </div>
        )
    }
    const getTimeBasedGreeting = () => {
        const hour = new Date().getHours()
        const name = user?.firstName || "Jilles"
        if (hour < 5) return `Good night, ${name}`
        if (hour < 12) return `Good morning, ${name}`
        if (hour < 18) return `Good afternoon, ${name}`
        return `Good evening, ${name}`
    }

    const getLoreSummary = () => {
        if (!yesterdayReport) return "";
        const quests = yesterdayReport.completedQuestsCount || 0;
        const gold = yesterdayReport.goldEarned || 0;
        const title = user?.firstName || "Squire";
        const currentChapter = getCurrentChapter(stats.level);

        if (quests === 0) {
            return `During a day of peaceful respite, ${title} gathered strength to prepare for the epic battles ahead, chronicling events under Chapter ${currentChapter.id}: ${currentChapter.title}.`;
        }

        let text = `Yesterday, ${title} conquered ${quests} ${quests === 1 ? 'quest' : 'quests'}`;
        if (gold > 0) {
            text += ` and brought back ${gold} gold to the treasury`;
        }
        text += `, keeping the dark magic of Necrion at bay and advancing the records of Chapter ${currentChapter.id}: ${currentChapter.title}.`;
        return text;
    };

    return (
        <div className="min-h-screen bg-black pb-28 md:pb-16 relative">
            {/* Mobile Back Button (Point 24) */}
            <div className="absolute top-4 left-4 z-50 md:hidden">
                <Link href="/kingdom">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="bg-black/60 backdrop-blur-md border border-amber-900/30 text-amber-500 hover:text-amber-400 text-xs font-bold"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                        Kingdom
                    </Button>
                </Link>
                <PageGuide {...getPageGuideProps('daily-hub')} />
            </div>

            {/* Interactive Morning Overlook Scene */}
            <DailyHubInteractiveScene greeting={getTimeBasedGreeting()} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 relative z-10 space-y-5 md:space-y-6">
                {/* 7-day progressive onboarding card for newcomers (hidden automatically for veterans) */}
                {!onboardingState.isComplete && (
                    <KingdomAwakeningCard
                        state={onboardingState}
                        onUnlockAll={handleUnlockAllOnboarding}
                    />
                )}

                {/* Mobile 10-second Quick Check-In strip (only when uncompleted favorites exist) */}
                {(() => {
                    const pendingFavorites = favoritedQuests.filter((q) => !completedQuestIds.has(q.id)).slice(0, 3);
                    if (pendingFavorites.length === 0) return null;
                    return (
                        <div className="md:hidden rounded-2xl bg-zinc-950/95 border border-amber-800/45 p-3.5 shadow-xl space-y-2.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-serif font-bold text-amber-300">
                                    Quick check-in ({completedQuestIds.size}/5 today)
                                </span>
                                <Link href="/quests" className="text-xs text-amber-400 hover:text-amber-300">
                                    All quests
                                </Link>
                            </div>
                            <div className="flex flex-col gap-2">
                                {pendingFavorites.map((q) => (
                                    <button
                                        key={q.id}
                                        type="button"
                                        onClick={() => handleCompleteQuest(q, 'full')}
                                        className="w-full flex items-center justify-between gap-2 rounded-xl bg-zinc-900/90 hover:bg-amber-950/40 border border-amber-900/35 px-3 py-2.5 text-left transition-colors active:scale-[0.99]"
                                    >
                                        <span className="text-xs font-medium text-zinc-100 truncate">{q.name}</span>
                                        <span className="text-xs font-mono text-emerald-300 bg-emerald-950/60 border border-emerald-700/40 px-2 py-0.5 rounded-md shrink-0">
                                            Done
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })()}

                {/* Offline sync status + Level 1-3 newcomer guide + zero-guilt welcome-back banner */}
                <OfflineSyncBanner />
                <NewcomerChecklistCard
                    playerLevel={stats.level}
                    completedTodayCount={completedQuestIds.size}
                    totalQuestsCount={favoritedQuests.length}
                />
                <WelcomeBackBanner
                    completedTodayCount={completedQuestIds.size}
                    isLowEnergyDay={isLowEnergyDay}
                    onEnableLowEnergyDay={() => {
                        const todayKey = getLocalCalendarDateString();
                        setLowEnergyDate(todayKey);
                        try {
                            localStorage.setItem('thrivehaven_low_energy_date', todayKey);
                        } catch {}
                        setUserPreference('low_energy_day', todayKey).catch(() => {});
                    }}
                />

                {/* BENTO ROW 1 — Expedition command & core momentum */}
                <MasteryFocusStrip />
                <SundayRealmChronicleCard onlyOnSunday showChronicleLink />
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 items-stretch">
                    {/* Bento Tile 1A: Hero companion & morning focus */}
                    <MorningFocusCard
                        streakDays={stats.streakDays}
                        isAtRisk={isAtRisk}
                        activePartner={citizens.find(c => c.id === activePartnerId)}
                        completedCount={completedQuestIds.size}
                        isRestDayToday={isRestDayToday}
                        canTakeRestDay={canTakeRestDay}
                        daysSinceLastRest={daysSinceLastRest}
                        restingTodaySubmitting={restingTodaySubmitting}
                        onTakeHonestRestDay={handleTakeHonestRestDay}
                        isLowEnergyDay={isLowEnergyDay}
                        onToggleLowEnergyDay={() => {
                            const todayKey = getLocalCalendarDateString();
                            const nextVal = isLowEnergyDay ? '' : todayKey;
                            setLowEnergyDate(nextVal);
                            try {
                                localStorage.setItem('thrivehaven_low_energy_date', nextVal);
                            } catch {}
                            setUserPreference('low_energy_day', nextVal).catch(() => {});
                        }}
                        topVirtueToday={topVirtueToday}
                        collectableTaxesCount={
                            typeof window !== 'undefined'
                                ? parseInt(localStorage.getItem('kingdom_collectable_taxes_count') || '0', 10) || 0
                                : 0
                        }
                    />

                    {/* Bento Tile 1B: Core realm momentum & stats */}
                    <div className="lg:col-span-7 flex flex-col gap-4 md:gap-5">
                        {/* 3 Balanced Metric Tiles */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* Habits today card */}
                            <Card className="rounded-2xl bg-gradient-to-br from-purple-950/35 via-zinc-950 to-zinc-950 border-amber-900/35 shadow-xl overflow-hidden relative group hover:border-purple-500/40 transition-all flex flex-col">
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/15 to-transparent opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                <CardContent className="p-5 relative z-10 flex flex-col flex-1">
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="text-xs text-purple-200/80 font-medium tracking-wide">Habits today</p>
                                            <div className="w-8 h-8 rounded-full bg-purple-950/70 border border-purple-500/30 flex items-center justify-center shrink-0">
                                                <Swords className="w-4 h-4 text-purple-300" />
                                            </div>
                                        </div>
                                        <div className="flex items-baseline gap-2 mt-2">
                                            <span className="text-4xl font-bold text-white font-mono tabular-nums">{completedQuestIds.size}</span>
                                            <span className="text-xs text-purple-400">done today</span>
                                        </div>
                                    </div>
                                    <div className="mt-auto pt-4 border-t border-purple-900/30 flex items-center justify-between text-xs text-zinc-400">
                                        <span>Daily target</span>
                                        <span className="text-amber-400 font-mono tabular-nums font-bold">5 habits</span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Level card */}
                            <Card className="rounded-2xl bg-gradient-to-br from-blue-950/35 via-zinc-950 to-zinc-950 border-amber-900/35 shadow-xl overflow-hidden relative group hover:border-blue-500/40 transition-all flex flex-col">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/15 to-transparent opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                <CardContent className="p-5 relative z-10 flex flex-col flex-1">
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="text-xs text-blue-200/80 font-medium tracking-wide">Level {stats.level}</p>
                                            {/* Avatar with circular ring */}
                                            <div className="relative h-10 w-10 flex items-center justify-center shrink-0">
                                                <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                                                    <circle cx="20" cy="20" r="16" className="stroke-zinc-900" strokeWidth="2.5" fill="transparent" />
                                                    <circle
                                                        cx="20"
                                                        cy="20"
                                                        r="16"
                                                        className="stroke-blue-500 drop-shadow-[0_0_4px_rgba(59,130,246,0.5)]"
                                                        strokeWidth="2.5"
                                                        fill="transparent"
                                                        strokeDasharray={2 * Math.PI * 16}
                                                        strokeDashoffset={2 * Math.PI * 16 * (1 - Math.min(1, stats.experience / stats.experienceToNextLevel))}
                                                        strokeLinecap="round"
                                                    />
                                                </svg>
                                                <div className="h-7 w-7 rounded-full overflow-hidden border border-blue-900/40 bg-zinc-900 relative flex items-center justify-center">
                                                    {user?.imageUrl ? (
                                                        <NextImage src={user.imageUrl} alt="Avatar" fill sizes="28px" className="object-cover" />
                                                    ) : (
                                                        <span className="text-xs font-bold text-blue-400">Lvl</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-baseline gap-1.5 mt-2 flex-wrap" title={`${stats.experience.toLocaleString()} / ${stats.experienceToNextLevel.toLocaleString()} XP`}>
                                            <AnimatedNumber value={stats.experience} formatFn={formatGold} className="text-2xl font-bold text-white font-mono tabular-nums" />
                                            <span className="text-xs text-blue-400 font-mono tabular-nums whitespace-nowrap">/ {formatGold(stats.experienceToNextLevel)} xp</span>
                                        </div>
                                        <div className="mt-2.5 h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-blue-950/60">
                                            <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-500" style={{ width: `${Math.min(100, (stats.experience / Math.max(1, stats.experienceToNextLevel)) * 100)}%` }} />
                                        </div>
                                    </div>

                                    {/* Chronicles Chapter */}
                                    {(() => {
                                        const nextChapter = getNextChapter(stats.level);
                                        if (!nextChapter) return null;
                                        const currentChapterData = getCurrentChapter(stats.level);
                                        const totalLevelsInChapter = nextChapter.levelRequirement - currentChapterData.levelRequirement;
                                        const levelsCompletedInChapter = stats.level - currentChapterData.levelRequirement;
                                        const chapterProgress = (levelsCompletedInChapter / totalLevelsInChapter) * 100;
                                        const levelsRemaining = nextChapter.levelRequirement - stats.level;
                                        return (
                                            <div className="mt-auto pt-3 border-t border-blue-900/30 space-y-1">
                                                <div className="flex items-center justify-between text-xs text-zinc-400 gap-2">
                                                    <span className="truncate">{nextChapter.title}</span>
                                                    <span className="font-mono tabular-nums text-xs text-amber-400 shrink-0">{levelsRemaining} lvl</span>
                                                </div>
                                                <div className="h-1 bg-zinc-950 rounded-full overflow-hidden">
                                                    <div className="h-full bg-amber-500 transition-all duration-700" style={{ width: `${chapterProgress}%` }} />
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </CardContent>
                            </Card>

                            {/* Treasury card */}
                            <Card className="rounded-2xl bg-gradient-to-br from-amber-950/35 via-zinc-950 to-zinc-950 border-amber-900/35 shadow-xl overflow-hidden relative group hover:border-yellow-500/40 transition-all flex flex-col">
                                <div className="absolute inset-0 bg-gradient-to-br from-yellow-900/15 to-transparent opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                <CardContent className="p-5 relative z-10 flex flex-col flex-1">
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="text-xs text-yellow-200/80 font-medium tracking-wide">Treasury</p>
                                            <div className="w-8 h-8 rounded-full bg-amber-950/70 border border-amber-500/35 flex items-center justify-center shadow-inner overflow-hidden shrink-0">
                                                <NextImage src="/images/items/materials/royal-token.webp" alt="Gold" width={22} height={22} className="object-contain" />
                                            </div>
                                        </div>
                                        <div className="flex items-baseline gap-2 mt-2">
                                            <AnimatedNumber value={stats.gold} formatFn={formatGold} className="text-3xl font-bold text-white font-mono tabular-nums" title={`${stats.gold.toLocaleString()} gold`} />
                                            <span className="text-xs text-yellow-500 font-semibold">gold</span>
                                        </div>
                                    </div>
                                    <div className="mt-auto pt-4 border-t border-yellow-900/30 flex items-center gap-1.5">
                                        <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                        <span className="text-xs text-emerald-400 font-medium tabular-nums">
                                            {(() => {
                                                const earnedToday = favoritedQuests
                                                    .filter(q => q.completed)
                                                    .reduce((sum, q) => sum + (q.goldReward || 15), 0);
                                                const displayGold = Math.max(weeklyGoldEarned, earnedToday, completedQuestIds.size * 15);
                                                return displayGold > 0
                                                    ? `+${formatGold(displayGold)} gold earned`
                                                    : "Earn gold from habits & taxes";
                                            })()}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Free Daily Mystery Chest Quick Claim Widget embedded in Row 1 */}
                        <DailyChestStatusWidget />
                    </div>
                </div>

                {/* Unified 3-tab hub switcher matching app-wide Tabs design */}
                <Tabs
                    value={hubTab}
                    onValueChange={(val) => setHubTab(val as 'today' | 'sanctuary' | 'progress')}
                    className="w-full space-y-5 md:space-y-6"
                >
                    <TabsList className="grid grid-cols-3 w-full bg-zinc-950/95 border border-amber-900/35 rounded-2xl p-1.5 shadow-lg">
                        <TabsTrigger value="today" className="w-full font-serif text-xs sm:text-sm">
                            <Sun className="w-4 h-4 shrink-0" />
                            <span>Today</span>
                        </TabsTrigger>
                        <TabsTrigger value="sanctuary" className="w-full font-serif text-xs sm:text-sm">
                            <Flame className="w-4 h-4 shrink-0" />
                            <span>Sanctuary</span>
                        </TabsTrigger>
                        <TabsTrigger value="progress" className="w-full font-serif text-xs sm:text-sm">
                            <Compass className="w-4 h-4 shrink-0" />
                            <span>Progress</span>
                        </TabsTrigger>
                    </TabsList>

                    {/* TAB 1: TODAY — Habits-first calm morning view */}
                    <TabsContent value="today" className="mt-0 space-y-5 md:space-y-6">
                        {/* BENTO ROW 2 — Habit execution & active perks */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 items-stretch">
                            {/* Bento Tile 2A: Favorite quests */}
                            <div id="favorites-section" className="lg:col-span-7 flex flex-col gap-4 rounded-2xl bg-zinc-950/95 border border-amber-900/35 p-5 shadow-xl">
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                                                <Zap className="w-4 h-4 text-amber-400" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold text-amber-300 font-serif">Favorite quests</h3>
                                                <p className="text-xs text-zinc-400">Your core daily priority quests</p>
                                            </div>
                                        </div>
                                        <Link href="/quests">
                                            <Button variant="ghost" size="sm" className="text-amber-400 hover:text-amber-300 hover:bg-amber-950/30 text-xs gap-1">
                                                View all <ArrowRight className="w-3.5 h-3.5" />
                                            </Button>
                                        </Link>
                                    </div>

                                    {rival && (
                                        <div className="mb-4 bg-zinc-900/60 border border-purple-900/40 rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                                                <span className="text-zinc-300">
                                                    Your rival <strong className="text-purple-400">{rival.displayName}</strong> is only <strong className="text-yellow-400">{rival.xpDifference} XP</strong> ahead.
                                                </span>
                                            </div>
                                            <span className="text-xs text-purple-300/80 font-bold tracking-wide bg-purple-950/40 px-2 py-0.5 rounded border border-purple-900/30 shrink-0">
                                                Close the gap!
                                            </span>
                                        </div>
                                    )}

                                    {favoritedQuests.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-amber-900/30 p-8 flex flex-col items-center justify-center text-center">
                                            <ScrollText className="w-10 h-10 text-amber-700/60 mb-3" />
                                            <h4 className="text-sm font-bold text-amber-400 mb-1">No favorited habits yet</h4>
                                            <p className="text-xs text-zinc-400 max-w-sm mb-4">
                                                Favorite habits on your quest board to track and complete them here every morning.
                                            </p>
                                            <Link href="/quests">
                                                <Button size="sm" className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold text-xs rounded-xl">
                                                    Pick favorite quests
                                                </Button>
                                            </Link>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                            {favoritedQuests.map((quest, index) => {
                                                const fallbackByDifficulty: Record<string, { xp: number; gold: number }> = {
                                                    easy: { xp: 10, gold: 15 },
                                                    medium: { xp: 20, gold: 25 },
                                                    hard: { xp: 35, gold: 40 },
                                                    epic: { xp: 50, gold: 60 },
                                                };
                                                const fb = fallbackByDifficulty[quest.difficulty] || fallbackByDifficulty['medium']!;
                                                const rawXp = quest.xpReward || (quest as any).experience_reward || fb.xp;
                                                const rawGold = quest.goldReward || (quest as any).gold_reward || fb.gold;
                                                return (
                                                <motion.div
                                                    key={quest.id}
                                                    initial={{ opacity: 0, y: 15 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: 0.05 * index }}
                                                    className="h-full"
                                                >
                                                    <QuestCard
                                                        title={quest.name}
                                                        description={quest.description}
                                                        category={quest.category}
                                                        difficulty={quest.difficulty}
                                                        hideDifficulty
                                                        progress={quest.completed ? 1 : 0}
                                                        maxProgress={1}
                                                        reward={{
                                                            experience: rawXp,
                                                            gold: rawGold
                                                        }}
                                                        status={quest.completed ? 'completed' : 'not-started'}
                                                        kindlingText={getQuestKindling(kindlingMap, quest.id, quest.name)}
                                                        onComplete={() => handleCompleteQuest(quest, 'full')}
                                                        onKindlingComplete={() => handleCompleteQuest(quest, 'kindling')}
                                                        onUndo={() => handleUndoQuest(quest)}
                                                        onClick={() => router.push('/quests')}
                                                    />
                                                </motion.div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Bento Tile 2B: Active buffs & Alliance daily oath */}
                            <div className="lg:col-span-5 flex flex-col gap-4 md:gap-5">
                                {/* Active Buffs Card */}
                                <Card className="bg-zinc-950/95 border border-amber-900/35 shadow-xl rounded-2xl flex flex-col flex-1">
                                    <CardHeader className="pb-3 pt-5 px-5 border-b border-amber-900/20">
                                        <div className="flex items-center justify-between gap-2">
                                            <CardTitle className="text-base font-serif font-bold text-amber-300 flex items-center gap-2">
                                                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                                                <span>Potions</span>
                                            </CardTitle>
                                            <Badge variant="outline" className={cn("text-xs font-mono px-2 py-0.5 shrink-0", activePerks.length > 0 ? "border-emerald-500/40 text-emerald-400 bg-emerald-950/40" : "border-amber-500/30 text-amber-400/80 bg-amber-950/20")}>
                                                {activePerks.length} active
                                            </Badge>
                                        </div>
                                        <CardDescription className="text-zinc-400 text-xs">
                                            Temporary passive bonuses currently active
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="p-5 space-y-4 flex flex-col flex-1">
                                        {/* Active Perks List (if any active) */}
                                        {activePerks.length > 0 && (
                                            <div className="space-y-2 pt-1">
                                                <div className="flex items-center justify-between text-xs font-mono text-amber-300 tracking-wide font-bold">
                                                    <span>Active infusions</span>
                                                    <span className="text-zinc-400">{activePerks.length} running</span>
                                                </div>
                                                {Array.isArray(activePerks) && activePerks.map((perk, index) => {
                                                    const totalDuration = perk.created_at ? (new Date(perk.expires_at).getTime() - new Date(perk.created_at).getTime()) : (24 * 60 * 60 * 1000);
                                                    const remaining = new Date(perk.expires_at).getTime() - Date.now();
                                                    const progress = Math.max(0, Math.min(100, (remaining / totalDuration) * 100));

                                                    return (
                                                        <div key={perk.id || index} className="p-2.5 bg-zinc-900/90 rounded-xl border border-amber-500/30 flex flex-col gap-2 shadow-sm">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <div className="flex items-center gap-2.5 min-w-0">
                                                                    <div className="relative w-9 h-9 rounded-lg bg-zinc-950 border border-amber-500/30 shrink-0 overflow-hidden">
                                                                        <NextImage
                                                                            src={getPotionImageForPerk(perk.perk_name)}
                                                                            alt={perk.perk_name || "Active elixir"}
                                                                            fill
                                                                            sizes="36px"
                                                                            className="object-cover object-center"
                                                                        />
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <h5 className="font-bold text-xs text-white font-sans normal-case truncate">{perk.perk_name}</h5>
                                                                        <p className="text-xs text-zinc-400 font-sans truncate">{perk.effect}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-1 text-xs font-mono font-bold text-amber-300 bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded-full shrink-0">
                                                                    <Clock className="w-3 h-3" />
                                                                    <span>{getPerkTimeRemaining(perk.expires_at)}</span>
                                                                </div>
                                                            </div>
                                                            <div className="h-1 w-full bg-zinc-950 rounded-full overflow-hidden border border-white/5">
                                                                <div className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-1000" style={{ width: `${progress}%` }} />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* Available Draughts list */}
                                        <div className="flex-1 flex flex-col space-y-2.5 pt-1">
                                            <div className="flex items-center justify-between text-xs text-zinc-400 font-sans">
                                                <span className="font-bold text-zinc-300 tracking-wide font-mono text-xs">
                                                    {activePerks.length === 0 ? "Available potions" : "More potions"}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3.5 flex-1 auto-rows-fr">
                                                {POSSIBLE_BUFFS.map(buff => {
                                                    const ownedCount = potionInventoryCounts[buff.id] || 0;
                                                    return (
                                                        <div
                                                            key={buff.id}
                                                            className={cn(
                                                                "p-2.5 sm:p-3 rounded-xl border flex flex-col gap-3 h-full transition-all shadow-sm group",
                                                                buff.theme.bg,
                                                                buff.theme.border
                                                            )}
                                                        >
                                                            {/* Fill: artwork grows to use available vertical space so nothing is cropped or wasted */}
                                                            <div className={cn(
                                                                "relative w-full flex-1 aspect-square sm:aspect-auto min-h-[190px] rounded-lg border overflow-hidden",
                                                                buff.theme.previewBg
                                                            )}>
                                                                <NextImage
                                                                    src={buff.image}
                                                                    alt={buff.name}
                                                                    fill
                                                                    sizes="(max-width: 640px) 280px, 240px"
                                                                    className="object-cover object-center transition-transform duration-300 group-hover:-translate-y-0.5 hover:border-amber-500/50"
                                                                />
                                                                <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                                                                <span className="absolute top-2 left-2 text-xs font-mono font-bold px-2 py-0.5 rounded-md border border-white/15 bg-zinc-950/85 text-zinc-200 backdrop-blur-sm">
                                                                    {ownedCount} in bag
                                                                </span>
                                                                <span className={cn(
                                                                    "absolute top-2 right-2 text-xs font-mono font-bold px-2 py-0.5 rounded-md border backdrop-blur-sm shadow-sm",
                                                                    buff.theme.badge
                                                                )}>
                                                                    {buff.durationHours}h
                                                                </span>
                                                            </div>

                                                            {/* Hug: title, effect, and CTA stay compact at the bottom with zero dead space */}
                                                            <div className="shrink-0 flex flex-col gap-2.5">
                                                                <div className="px-0.5 text-center">
                                                                    <h5 className="font-bold text-sm text-white font-serif normal-case leading-snug">{buff.name}</h5>
                                                                    <p className="text-xs text-zinc-400 font-sans leading-snug mt-0.5">
                                                                        {buff.effect}
                                                                    </p>
                                                                </div>
                                                                {ownedCount > 0 ? (
                                                                    <Button
                                                                        variant="default"
                                                                        size="sm"
                                                                        onClick={() => handleActivateBuff(buff)}
                                                                        disabled={activatingBuffId === buff.id}
                                                                        className="w-full"
                                                                    >
                                                                        {activatingBuffId === buff.id ? "Using..." : "Use"}
                                                                    </Button>
                                                                ) : (
                                                                    <Link href="/kingdom?tab=alchemy" className="w-full">
                                                                        <Button
                                                                            size="sm"
                                                                            variant="outline"
                                                                            className="w-full"
                                                                        >
                                                                            Brew
                                                                        </Button>
                                                                    </Link>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="mt-auto pt-3 border-t border-amber-900/20 flex items-center justify-between text-xs font-sans">
                                            <span className="text-zinc-500">Need more potions?</span>
                                            <Link href="/market" className="text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1 transition-colors">
                                                Grand Apotheca <ArrowRight className="w-3 h-3" />
                                            </Link>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Alliance Daily Oath Widget */}
                                <AllianceDailyOathWidget />
                            </div>
                        </div>

                        {/* Royal Scribe's Weekly Pattern Note (dismissible) */}
                        <ScribePatternCard note={scribeNote} />

                        {/* Weekly Challenges */}
                        <WeeklyChallengesCard quests={favoritedQuests} weeklyGoldEarned={Math.max(weeklyGoldEarned, completedQuestIds.size * 15)} />

                        {/* Quick actions */}
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4"
                        >
                            <Link href="/kingdom" className="block">
                                <Button variant="default" className="w-full h-auto py-4 md:py-5 flex flex-col items-center gap-2 transition-all group">
                                    <Crown className="w-6 h-6 text-amber-200 group-hover:-translate-y-0.5 hover:border-amber-500/50 transition-transform" />
                                    <span className="font-serif">Enter kingdom</span>
                                </Button>
                            </Link>
                            <Link href="/realm" className="block">
                                <Button variant="outline" className="w-full h-auto py-4 md:py-5 flex flex-col items-center gap-2 transition-all group">
                                    <Map className="w-6 h-6 text-amber-400 group-hover:-translate-y-0.5 hover:border-amber-500/50 transition-transform" />
                                    <span className="font-serif">Enter realm</span>
                                </Button>
                            </Link>
                            <Link href="/quests" className="block">
                                <Button variant="outline" className="w-full h-auto py-4 md:py-5 flex flex-col items-center gap-2 transition-all group">
                                    <ScrollText className="w-6 h-6 text-amber-400 group-hover:-translate-y-0.5 hover:border-amber-500/50 transition-transform" />
                                    <span className="font-serif">See quests</span>
                                </Button>
                            </Link>
                            <Link href="/quests?new=true" className="block">
                                <Button variant="outline" className="w-full h-auto py-4 md:py-5 flex flex-col items-center gap-2 transition-all group">
                                    <Plus className="w-6 h-6 text-amber-400 group-hover:-translate-y-0.5 hover:border-amber-500/50 transition-transform" />
                                    <span className="font-serif">New quest</span>
                                </Button>
                            </Link>
                        </motion.div>
                    </TabsContent>

                    {/* TAB 2: SANCTUARY — Dragon hatchery, Realm campers & Royal pot */}
                    <TabsContent value="sanctuary" className="mt-0 space-y-5 md:space-y-6">
                        {onboardingState.unlockedIds.includes('hatchery') && (
                            <DragonHatcheryCard habitsCompletedTodayHint={completedQuestIds.size} />
                        )}
                        {onboardingState.unlockedIds.includes('harbor') && (
                            <RealmCampersCard />
                        )}
                        {onboardingState.unlockedIds.includes('market') && (
                            <RoyalPotCard />
                        )}
                        {!onboardingState.unlockedIds.includes('market') && (
                            <div className="rounded-2xl border border-amber-900/35 bg-zinc-950/80 p-6 text-center space-y-2">
                                <p className="text-sm font-serif font-bold text-amber-300">Sanctuary awakening</p>
                                <p className="text-xs text-zinc-400">Complete 5 daily habits to welcome the Royal Pot, Realm Campers, and Dragon Hatchery.</p>
                            </div>
                        )}
                    </TabsContent>

                    {/* TAB 3: PROGRESS — Charts, Timers, Chronicles & Habit loop guide */}
                    <TabsContent value="progress" className="mt-0 space-y-5 md:space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 items-stretch">
                            <div className="lg:col-span-6 flex flex-col [&>*]:flex-1">
                                <ConsistencyChart />
                            </div>
                            <div className="lg:col-span-6 flex flex-col [&>*]:flex-1">
                                <ActiveTimersLedger />
                            </div>
                        </div>

                        {(() => {
                            const nextChap = getNextChapter(stats.level);
                            if (!nextChap) return null;
                            return (
                                <div className="rounded-xl border border-amber-900/35 bg-zinc-950/85 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                    <div className="flex items-center gap-2 text-zinc-300 min-w-0">
                                        <ScrollText className="w-4 h-4 text-amber-400 shrink-0" />
                                        <span className="truncate">
                                            Next Chronicle chapter at <strong className="text-amber-300">Level {nextChap.levelRequirement}</strong>: {nextChap.title}
                                        </span>
                                    </div>
                                    <span className="text-xs font-mono text-zinc-400 shrink-0">
                                        {Math.max(1, nextChap.levelRequirement - stats.level)} lvls to go
                                    </span>
                                </div>
                            );
                        })()}

                        <ChroniclesCard currentLevel={stats.level} />

                        {/* Habit loop guide */}
                        <details className="group rounded-2xl border border-amber-900/40 bg-zinc-950/80 p-4 transition-all shadow-xl">
                            <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-serif font-bold text-amber-400 [&::-webkit-details-marker]:hidden">
                                <span className="flex items-center gap-2">
                                    <ScrollText className="w-4 h-4 text-amber-400" />
                                    <span>Habit guide</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-xs font-sans font-normal text-zinc-400">
                                    <span className="group-open:hidden">Tap to view loop</span>
                                    <span className="hidden group-open:inline">Hide guide</span>
                                    <ChevronDown className="w-4 h-4 text-amber-400 transition-transform duration-200 group-open:rotate-180" />
                                </span>
                            </summary>
                            <div className="pt-4 flex flex-col lg:flex-row gap-6 items-center border-t border-amber-900/20 mt-3">
                                <div className="w-full lg:w-5/12 space-y-3">
                                    <div className="flex gap-3 items-center">
                                        <span className="w-6 h-6 rounded-full bg-amber-950 border border-amber-700/50 flex items-center justify-center text-xs font-bold text-amber-400 shrink-0">1</span>
                                        <span className="text-xs text-zinc-300"><strong>Daily habits:</strong> Complete routines to earn gold and essences.</span>
                                    </div>
                                    <div className="flex gap-3 items-center">
                                        <span className="w-6 h-6 rounded-full bg-amber-950 border border-amber-700/50 flex items-center justify-center text-xs font-bold text-amber-400 shrink-0">2</span>
                                        <span className="text-xs text-zinc-300"><strong>Expanding realm:</strong> Use materials to place and upgrade tiles.</span>
                                    </div>
                                    <div className="flex gap-3 items-center">
                                        <span className="w-6 h-6 rounded-full bg-amber-950 border border-amber-700/50 flex items-center justify-center text-xs font-bold text-amber-400 shrink-0">3</span>
                                        <span className="text-xs text-zinc-300"><strong>Kingdom taxes:</strong> Harvest passive resources from your settlement.</span>
                                    </div>
                                    <div className="flex gap-3 items-center">
                                        <span className="w-6 h-6 rounded-full bg-amber-950 border border-amber-700/50 flex items-center justify-center text-xs font-bold text-amber-400 shrink-0">4</span>
                                        <span className="text-xs text-zinc-300"><strong>Allies &amp; dares:</strong> Race friends to hit your daily sweet spot.</span>
                                    </div>
                                    <div className="flex gap-3 items-center">
                                        <span className="w-6 h-6 rounded-full bg-amber-950 border border-amber-700/50 flex items-center justify-center text-xs font-bold text-amber-400 shrink-0">5</span>
                                        <span className="text-xs text-zinc-300"><strong>Character stats:</strong> Level attributes and unlock titles.</span>
                                    </div>
                                </div>
                                <div className="w-full lg:w-7/12 aspect-[16/10] sm:aspect-[16/9] min-h-[240px] sm:min-h-[320px] lg:min-h-[360px] relative rounded-xl overflow-hidden border border-amber-900/30 shrink-0 bg-zinc-950/90">
                                    <NextImage
                                        src="/images/placeholders/gameplay-loop.webp"
                                        alt="Gameplay loop"
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 58vw"
                                        className="object-contain p-2 sm:p-3"
                                    />
                                </div>
                            </div>
                        </details>

                        <HabitGuardian favoritedQuests={favoritedQuests} />
                        <NewPlayerProgress />
                    </TabsContent>
                </Tabs>
            </div>

            {/* Daily Opening Routine Sequence & Overnight Chronicle Modal (Unified) */}
            <DailyRoutineModal
                isOpen={showReportCard}
                onClose={() => setShowReportCard(false)}
                yesterdayStats={{
                    questsCompleted: yesterdayReport?.completedQuestsCount || completedQuestIds.size || 5,
                    streak: stats.streakDays || 7,
                    goldEarned: yesterdayReport?.goldEarned || (completedQuestIds.size || 5) * 15,
                    xpEarned: yesterdayReport?.xpEarned || 1205,
                    milestonesUnlocked: yesterdayReport?.milestonesUnlocked || 0,
                    archetype: yesterdayReport?.archetype || 'Adventurer',
                }}
                loreSummary={getLoreSummary()}
                activePartnerName={citizens.find(c => c.id === activePartnerId)?.name}
                activePartnerBond={(() => {
                    const partner = citizens.find(c => c.id === activePartnerId);
                    return partner ? Math.floor(partner.affection / 100) + 1 : 1;
                })()}
                citizensReadyCount={citizensReadyCount}
            />
        </div>
    )
}

function AllianceDailyOathWidget() {
    const { user } = useUser();
    const { toast } = useToast();
    const { playSound } = useSound();
    const [alliances, setAlliances] = useState<Alliance[]>([]);
    const [loading, setLoading] = useState(true);
    const [checkingIn, setCheckingIn] = useState(false);

    useEffect(() => {
        if (user?.id) {
            getUserAlliances(user.id).then(data => {
                setAlliances(data || []);
                setLoading(false);
            });
        }
    }, [user?.id]);

    if (loading) return null;

    const myAlliance = alliances[0];

    if (!myAlliance) {
        return (
            <Card className="bg-gradient-to-r from-zinc-950 via-amber-950/20 to-zinc-950 border border-amber-900/35 shadow-xl p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0">
                        <Shield className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-bold text-amber-300 text-sm font-serif">Alliance daily oath</h4>
                        <p className="text-xs text-zinc-400">Join an alliance to swear daily oaths and earn House Cup virtue rewards.</p>
                    </div>
                </div>
                <Link href="/social" className="w-full sm:w-auto">
                    <Button size="sm" className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded-xl text-xs whitespace-nowrap normal-case">
                        Find alliance
                    </Button>
                </Link>
            </Card>
        );
    }

    const streak = myAlliance.myStreak?.current || 0;
    const checkedInToday = myAlliance.myStreak?.checkedInToday || false;

    const handleCheckIn = async () => {
        if (checkingIn || checkedInToday) return;
        setCheckingIn(true);
        const result = await checkInToAlliance(myAlliance.id);
        setCheckingIn(false);

        if (result.success) {
            playSound(SOUNDS.ALLIANCE_OATH);
            import('canvas-confetti').then(m => m.default({ particleCount: 60, spread: 70, origin: { y: 0.6 } })).catch(() => { });
            toast({
                title: "Alliance oath sworn",
                description: `You have fulfilled your daily oath for ${myAlliance.name}. Streak: ${result.streak || streak + 1} days.`,
            });
            setAlliances(prev => prev.map(a => a.id === myAlliance.id ? {
                ...a,
                myStreak: { current: result.streak || streak + 1, checkedInToday: true, lastCheckIn: new Date().toISOString() }
            } : a));
        } else {
            toast({
                title: "Oath status",
                description: result.message || "Failed to check in.",
                variant: result.message?.includes('already') ? "default" : "destructive"
            });
        }
    };

    return (
        <Card className={cn(
            "relative overflow-hidden border shadow-xl p-5 rounded-2xl transition-all duration-300",
            checkedInToday
                ? "bg-gradient-to-r from-emerald-950/35 via-zinc-950 to-zinc-950 border-emerald-500/30"
                : "bg-gradient-to-r from-amber-950/35 via-zinc-950 to-zinc-950 border-amber-500/40"
        )}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-bold text-amber-300 text-sm font-serif">{myAlliance.name}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-400 font-semibold">
                            <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400 shrink-0" />
                            <span>{streak} day oath streak</span>
                        </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                        {checkedInToday
                            ? "Daily oath sworn. Your loyalty empowers the House Cup."
                            : "Swear today's oath for +10 House Cup virtue points."}
                    </p>
                </div>

                <Button
                    variant={checkedInToday ? "secondary" : "default"}
                    onClick={handleCheckIn}
                    disabled={checkedInToday || checkingIn}
                    className="w-full sm:w-auto min-h-[44px] px-5 shrink-0"
                >
                    {checkingIn ? (
                        <span className="flex items-center gap-1.5"><Loader2 className="w-4 h-4 animate-spin" /> Swearing...</span>
                    ) : checkedInToday ? (
                        <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Sworn</span>
                    ) : (
                        <span>Swear oath</span>
                    )}
                </Button>
            </div>
        </Card>
    );
}

function DailyChestStatusWidget() {
    const [isReady, setIsReady] = useState(true);
    const [mounted, setMounted] = useState(false);
    const [timeUntilReset, setTimeUntilReset] = useState("");
    const [isClaiming, setIsClaiming] = useState(false);
    const router = useRouter();

    const updateStatus = useCallback(() => {
        try {
            const todayStr = new Date().toDateString();
            const stored = localStorage.getItem("claimed_packs_timestamps");
            if (!stored) {
                setIsReady(true);
            } else {
                const parsed = JSON.parse(stored);
                const lastClaimed = parsed["free_daily"];
                if (!lastClaimed) {
                    setIsReady(true);
                } else {
                    const lastDateStr = new Date(lastClaimed).toDateString();
                    // Strict calendar date matching: if claimed today, not ready until midnight
                    setIsReady(lastDateStr !== todayStr);
                }
            }

            // Calculate time remaining until local midnight
            const now = new Date();
            const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
            const diffMs = Math.max(0, midnight.getTime() - now.getTime());
            const hours = Math.floor(diffMs / (1000 * 60 * 60));
            const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            setTimeUntilReset(`${hours}h ${minutes}m`);
        } catch {
            setIsReady(true);
        }
    }, []);

    useEffect(() => {
        setMounted(true);
        updateStatus();
        const interval = setInterval(updateStatus, 15000);
        return () => clearInterval(interval);
    }, [updateStatus]);

    const handleClaim = () => {
        if (isClaiming) return;
        setIsClaiming(true);

        try {
            // 1. Generate daily pack
            const generatedPackData = generatePack("free_daily", Math.random);
            const newOwnedPack: OwnedPack = {
                id: `owned_pack_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                packTypeId: "free_daily",
                packTitle: "Free Daily Pack",
                shortLabel: "Daily",
                purchasedAt: Date.now(),
                packData: generatedPackData,
            };

            // 2. Save pack to owned inventory
            saveOwnedPack(newOwnedPack);

            // 3. Update claimed pack timestamps
            let timestamps: Record<string, number> = {};
            try {
                const stored = localStorage.getItem("claimed_packs_timestamps");
                if (stored) timestamps = JSON.parse(stored);
            } catch { }
            timestamps["free_daily"] = Date.now();
            localStorage.setItem("claimed_packs_timestamps", JSON.stringify(timestamps));

            // 4. Confetti celebration & SFX
            import('canvas-confetti').then(m => m.default({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 },
                colors: ["#f59e0b", "#fbbf24", "#fcd34d", "#10b981", "#ffffff"],
            })).catch(() => { });
            playSFX("sparkle");
            hapticMedium();

            toast.success("Chest claimed", { description: "Added to card vault" });
            updateStatus();
        } catch (e) {
            toast.error("Claim failed");
        } finally {
            setIsClaiming(false);
        }
    };

    if (!mounted) return null;

    return (
        <div
            className={cn(
                "w-full flex-1 rounded-2xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden transition-all duration-300",
                isReady
                    ? "bg-gradient-to-br from-amber-950/40 via-zinc-950 to-zinc-950 border border-amber-500/50 shadow-[0_0_24px_rgba(245,158,11,0.14)]"
                    : "bg-gradient-to-br from-amber-950/20 via-zinc-950 to-zinc-950 border border-amber-900/35 shadow-xl"
            )}
        >
            {/* Top-left header & subtitle */}
            <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                    <h4 className="font-bold text-base text-amber-300 font-serif leading-tight">
                        Daily chest
                    </h4>
                    <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                        {isReady
                            ? "Claim your free daily pack of creature cards and essences."
                            : `Opened today · Next chest arrives in ${timeUntilReset}.`}
                    </p>
                </div>
                <span
                    className={cn(
                        "inline-flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-1 rounded-full border shrink-0",
                        isReady
                            ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                            : "bg-emerald-950/60 border-emerald-500/30 text-emerald-300"
                    )}
                >
                    {isReady ? (
                        <>
                            <Sparkles className="w-3 h-3" />
                            <span>Ready</span>
                        </>
                    ) : (
                        <>
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Claimed</span>
                        </>
                    )}
                </span>
            </div>

            {/* Centered hero chest showcase filling available vertical space */}
            <div className="flex-1 w-full flex items-center justify-center p-3 relative min-h-[140px] overflow-hidden">
                <div
                    className={cn(
                        "absolute w-40 h-40 rounded-full blur-3xl pointer-events-none",
                        isReady ? "bg-amber-500/15" : "bg-amber-500/5"
                    )}
                />
                <div
                    className={cn(
                        "relative w-full h-full min-h-[128px] max-w-[190px] max-h-[190px] aspect-square p-2 hover-chest-wobble cursor-pointer",
                        !isReady && "opacity-85"
                    )}
                >
                    <NextImage
                        src="/images/items/artifacts/royal-pot-chest.webp"
                        alt="Daily treasure chest"
                        fill
                        sizes="190px"
                        className="object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.7)]"
                    />
                </div>
            </div>

            {/* Bottom row: Side-by-side actions (stacked on narrow mobile) */}
            <div className="flex flex-col sm:flex-row items-stretch gap-2.5 w-full pt-3 border-t border-amber-900/25">
                <Button
                    variant={isReady ? "default" : "secondary"}
                    size="sm"
                    onClick={handleClaim}
                    disabled={!isReady || isClaiming}
                    className="flex-1 h-10 text-xs"
                >
                    {isClaiming ? "Claiming..." : isReady ? "Claim" : `Resets in ${timeUntilReset}`}
                </Button>

                <Link href="/market?tab=mystic-shop" className="flex-1">
                    <Button
                        size="sm"
                        className="w-full h-10 text-xs font-medium rounded-xl px-4 bg-zinc-900 hover:bg-zinc-800 border border-amber-900/40 text-amber-200 flex items-center justify-center gap-1.5"
                    >
                        <span>Mystic bazaar</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                </Link>
            </div>
        </div>
    );
}

