"use client"

import React, { useState, useEffect, useRef, useMemo } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useUser, useAuth, SignedIn, SignedOut, SignIn } from '@clerk/nextjs'
import { logger } from "@/lib/logger";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn, renderSafeNode } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sword, Brain, Crown, Castle, Hammer, Heart, Plus, Trash2, Trophy, Sun, PersonStanding, Pencil, Flame, Star, CheckCircle2, Zap, Scroll, RefreshCw, Shield, Lock, Calendar, BarChart3, Clock } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { HeaderSection } from '@/components/HeaderSection'
import { QuestsNoticeBoardScene } from '@/components/quests/QuestsNoticeBoardScene'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { reconcileQuestList } from '@/lib/quests-persistence'
import { updateCharacterStats, getCharacterStats, addToCharacterStat } from '@/lib/character-stats-service'
import { recordCompletion } from '@/lib/daily-activity-summary-service'
import { useCharacterStats } from '@/hooks/use-character-stats'
import { toast, useToast } from '@/components/ui/use-toast'
import { ToastAction } from "@/components/ui/toast";
import { MedievalErrorBoundary, MedievalErrorBoundary as EnhancedErrorBoundary } from '@/components/medieval-error-boundary'
import { gainGold } from '@/lib/gold-manager';
import { StreakShieldBadge } from '@/components/StreakShieldBadge';
import { FullPageLoading, DataLoadingState } from '@/components/ui/loading-states';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { gainExperience } from '@/lib/experience-manager'
import { gainStrengthFromQuest } from '@/lib/strength-manager'
import { MobileLayoutWrapper, MobileScrollContainer, MobileContentWrapper } from '@/components/mobile-layout-wrapper'
import { CollectibleRune } from '@/components/runes/collectible-rune'
import { removeTileFromInventory } from '@/lib/tile-inventory-manager'
import { KeyboardShortcutsProvider } from '@/components/keyboard-shortcuts'
import { showQuestCompletionToast } from '@/components/enhanced-reward-toast'
import { QuestToggleButton } from '@/components/quest-toggle-button'
import TasksLoading from './loading'
import { useQuestSync } from '@/hooks/useQuestSync'
import { useOfflineSupport } from '@/hooks/useOfflineSupport'
import { SyncStatusIndicator } from '@/components/sync-status-indicator'
import { OfflineQueueIndicator } from '@/components/offline-queue-indicator'
import { ToastContainer, useQuestToasts } from '@/components/enhanced-toast-system'
import { useQuickAdd } from "@/components/quick-add-provider"
import { LoadingScreen } from "@/components/loading-screen"
import { TEXT_CONTENT } from '@/lib/text-content'
import { useCitizensStore } from '@/stores/citizensStore'
import { useGameStore } from '@/stores/game-store'
import { getUserScopedItem, setUserScopedItem, removeUserScopedItem } from '@/lib/user-scoped-storage'

const PageGuide = dynamic(() => import('@/components/page-guide').then(m => m.PageGuide), { ssr: false })
const EmptyQuests = dynamic(() => import('@/components/empty-states').then(m => m.EmptyQuests), { ssr: false })
const AddMilestoneForm = dynamic(() => import('@/components/add-milestone-form').then(m => m.AddMilestoneForm), { ssr: false });
const AddChallengeForm = dynamic(() => import('@/components/add-challenge-form').then(m => m.AddChallengeForm), { ssr: false });
const StreaksHubTab = dynamic(() => import('@/components/streaks/streaks-hub-tab').then(m => m.StreaksHubTab), { ssr: false });
const HeraldTrumpetsOverlay = dynamic(() => import('@/components/ui/HeraldTrumpetsOverlay').then(m => m.HeraldTrumpetsOverlay), { ssr: false });
const QuestOrganization = dynamic(() => import('@/components/quest-organization').then(m => m.QuestOrganization), { ssr: false });
const GameplayLoopIndicator = dynamic(() => import('@/components/gameplay-loop-indicator').then(m => m.GameplayLoopIndicator), { ssr: false });
const ActivityRingsCard = dynamic(() => import('@/components/activity-rings-card').then(m => m.ActivityRingsCard), { ssr: false });
const ChroniclesCard = dynamic(() => import('@/components/chronicles-card').then(m => m.ChroniclesCard), { ssr: false });
const TarotCardDisplay = dynamic(() => import('@/components/tarot-card').then(m => ({ default: m.TarotCardDisplay })), {
  loading: () => (
    <div className="h-full min-h-[440px] flex flex-col rounded-2xl bg-[#0d0b08] border-2 border-[#42311f] shadow-[0_10px_30px_rgba(0,0,0,0.9)] overflow-hidden relative animate-pulse">
      <div className="px-5 py-3.5 border-b border-[#2d2115] bg-gradient-to-r from-[#140e09] via-[#1a130c] to-[#140e09] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-amber-500/50 font-serif">✢</span>
          <div className="h-4 w-24 bg-amber-950/40 rounded" />
        </div>
        <div className="h-3 w-12 bg-amber-950/30 rounded" />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-4">
        <div className="w-full max-w-[260px] aspect-[3/4] rounded-2xl border-2 border-amber-900/30 bg-zinc-950/60 shadow-xl" />
      </div>
    </div>
  ),
  ssr: false,
});
const FriendDareModal = dynamic(() => import('@/components/quests/FriendDareModal').then(m => m.FriendDareModal), { ssr: false });
const MasteryLedger = dynamic(() => import('@/components/mastery-ledger').then(m => m.MasteryLedger), { ssr: false });
const Milestones = dynamic(() => import('@/components/milestones').then(m => m.Milestones), { ssr: false });
const PetitionsTab = dynamic(() => import('@/components/quests/petitions-tab').then(m => m.PetitionsTab), { ssr: false });
import { StreakIndicator } from "@/components/streak-indicator"
import { ResponsiveModal } from "@/components/ui/responsive-modal"
import { QuestMasteryLinkPicker } from "@/components/mastery/QuestMasteryLinkPicker"
import { SubStatLogModal } from "@/components/mastery/SubStatLogModal"
import { SubStat } from "@/lib/mastery-engine"
import { applyQuestToggleToMastery, useMasterySystem } from "@/lib/mastery-service"
import {
  buildWeeklyMapByQuest,
  QuestCompletionRecord,
  QuestTimeSlot,
  toLocalDateKey,
} from "@/lib/quest-analytics"
import { getUserPreference, setUserPreference } from "@/lib/user-preferences-manager"
import { unwrapApiResponse } from "@/lib/api-response-unwrapper"
const QuestYearView = dynamic(
  () => import("@/components/quests/QuestYearView").then((m) => m.QuestYearView),
  { ssr: false }
)
const QuestInsightsView = dynamic(
  () => import("@/components/quests/QuestInsightsView").then((m) => m.QuestInsightsView),
  { ssr: false }
)

interface Quest {
  id: string;
  name: string;
  title?: string;
  description: string;
  category: string;
  difficulty: string;
  xp?: number;
  gold?: number;
  completed: boolean;
  favorited?: boolean;
  date?: Date | string | null | undefined;
  isNew: boolean;
  completionId?: string;
  mandate_period?: string;
  mandate_count?: number;
  is_private?: boolean;
  isPrivate?: boolean;
}

const categoryIcons = {
  might: Sword,
  knowledge: Brain,
  honor: Crown,
  castle: Castle,
  craft: Hammer,
  vitality: Heart,
  wellness: Sun,
  exploration: PersonStanding,
};

const categoryLabels = TEXT_CONTENT.quests.categories;

function getEssenceTypeForCategory(category: string): 'ember_essence' | 'frost_essence' | 'tide_essence' | 'verdant_essence' {
  switch (category.toLowerCase()) {
    case 'might':
    case 'vitality':
      return 'ember_essence';
    case 'knowledge':
    case 'exploration':
      return 'frost_essence';
    case 'wellness':
    case 'honor':
      return 'tide_essence';
    case 'craft':
    case 'castle':
    default:
      return 'verdant_essence';
  }
}

const isCategoryMatchedWithElement = (category: string, elementType: string): boolean => {
  const cat = category.toLowerCase();
  const el = elementType.toLowerCase();
  if (cat.includes('might') || cat.includes('vitality') || cat.includes('strength')) {
    return el === 'fire' || el === 'monster';
  }
  if (cat.includes('wellness') || cat.includes('health') || cat.includes('spirit') || cat.includes('body')) {
    return el === 'water' || el === 'nature' || el === 'ice';
  }
  if (cat.includes('knowledge') || cat.includes('mind') || cat.includes('intellect') || cat.includes('study')) {
    return el === 'ice' || el === 'special' || el === 'water';
  }
  if (cat.includes('castle') || cat.includes('craft') || cat.includes('build') || cat.includes('chore')) {
    return el === 'earth' || el === 'special';
  }
  return false;
};

const questCategories = ['might', 'knowledge', 'honor', 'castle', 'craft', 'vitality', 'wellness', 'exploration'];

const categoryColorMap: Record<string, string> = {
  might: 'text-red-500 border-red-800/30 bg-red-900/10',
  knowledge: 'text-blue-500 border-blue-800/30 bg-blue-900/10',
  honor: 'text-purple-500 border-purple-800/30 bg-purple-900/10',
  castle: 'text-zinc-400 border-zinc-700/30 bg-zinc-900/10',
  craft: 'text-orange-500 border-orange-800/30 bg-orange-900/10',
  vitality: 'text-green-500 border-green-800/30 bg-green-900/10',
  wellness: 'text-teal-500 border-teal-800/30 bg-teal-900/10',
  exploration: 'text-emerald-500 border-emerald-800/30 bg-emerald-900/10'
};

const difficultySettings = {
  easy: { label: TEXT_CONTENT.quests.difficulties.easy, color: 'text-green-400', gold: 10, xp: 20, icon: <Zap className="w-4 h-4" /> },
  medium: { label: TEXT_CONTENT.quests.difficulties.medium, color: 'text-blue-400', gold: 25, xp: 50, icon: <Zap className="w-4 h-4" /> },
  hard: { label: TEXT_CONTENT.quests.difficulties.hard, color: 'text-orange-400', gold: 60, xp: 120, icon: <Flame className="w-4 h-4" /> },
  epic: { label: TEXT_CONTENT.quests.difficulties.epic, color: 'text-purple-400', gold: 150, xp: 300, icon: <Trophy className="w-4 h-4" /> },
};

// --- 4-Day Workout Plan Data ---
const workoutPlan = TEXT_CONTENT.workouts;

const CHALLENGE_STREAKS_KEY = 'challenge-streaks-v1';
const CHALLENGE_LAST_COMPLETED_KEY = 'challenge-last-completed-v1';

// Helper to get streak scrolls from inventory
function getStreakScrollCount() {
  try {
    const inv = JSON.parse(localStorage.getItem('tileInventory') || '{}');
    return inv['streak-scroll']?.quantity || 0;
  } catch {
    return 0;
  }
}
function getStreakBonus(streak: number) {
  // 5 gold per day, capped at 50
  return Math.min(streak * 5, 50);
}

export default function QuestsPage() {
  const { isLoaded: isClerkLoaded, user } = useUser();
  const { getToken } = useAuth();
  const { openQuickAdd } = useQuickAdd();
  const searchParams = useSearchParams();
  const { stats } = useCharacterStats();
  const activePartnerId = useGameStore(s => s.activePartnerId);
  const citizens = useCitizensStore(s => s.citizens);
  const loadCitizens = useCitizensStore(s => s.loadCitizens);
  const userId = user?.id;
  const isUserLoaded = isClerkLoaded;

  useEffect(() => {
    if (userId) {
      loadCitizens(userId);
    }
  }, [userId, loadCitizens]);

  logger.debug('[Challenges Frontend] Component rendered, isClerkLoaded:', isClerkLoaded, 'userId:', userId, 'user:', !!user);

  const [quests, setQuests] = useState<Quest[]>(() => {
    // Instant UI: hydrate from last cached state if from TODAY (user-scoped)
    if (typeof window !== 'undefined') {
      try {
        const cacheDate = getUserScopedItem('quests-cache-date');
        const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
        const cached = getUserScopedItem('quests-cache');
        logger.info('[QUEST-BOARD-DIAGNOSTIC][PAGE ENTER] Hydrating initial state from user-scoped cache', {
          cacheDate,
          todayStr,
          isDateMatch: cacheDate === todayStr,
          hasCachedData: !!cached,
          cachedCount: cached ? (JSON.parse(cached) || []).length : 0,
          cachedCompleted: cached ? (JSON.parse(cached) || []).filter((q: any) => q.completed).map((q: any) => q.name || q.id) : []
        });
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            if (cacheDate === todayStr) {
              return parsed;
            } else {
              // Midnight has passed! Reset completed status to false for new day's un-checked batch
              return parsed.map((q: any) => ({
                ...q,
                completed: false
              }));
            }
          }
        }
      } catch (err) {
        console.error('[QUEST-BOARD-DIAGNOSTIC][PAGE ENTER] Hydration error:', err);
      }
    }
    return [];
  });
  const [activeView, setActiveView] = useState<'forge' | 'ledger' | 'sanctuary' | 'recovery'>('forge');
  const [forgeTab, setForgeTab] = useState<'quests' | 'challenges' | 'milestones' | 'petitions' | 'recovery'>('quests');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allCategories, setAllCategories] = useState<string[]>(questCategories);
  const [mainTab, setMainTab] = useState<'quests' | 'challenges' | 'milestones' | 'recovery'>('quests');

  // Sync tab with URL query param
  useEffect(() => {
    const tab = searchParams?.get('tab');
    if (tab) {
      if (['quests', 'challenges', 'milestones', 'petitions', 'recovery'].includes(tab)) {
        setForgeTab(tab as any);
      }
      if (['forge', 'ledger', 'sanctuary'].includes(tab)) {
        setActiveView(tab as any);
      }
    }
  }, [searchParams]);

  const [questCategory, setQuestCategory] = useState(questCategories[0]);
  const [challengeCategory, setChallengeCategory] = useState<string>("all");
  const [milestoneCategory, setMilestoneCategory] = useState(questCategories[0]);
  const [completedChallenges, setCompletedChallenges] = useState<Record<string, boolean[]>>({});
  const [customChallenges, setCustomChallenges] = useState<Record<string, any[]>>({});
  const [challengeStreaks, setChallengeStreaks] = useState<Record<string, number[]>>({});
  const [challengeLastCompleted, setChallengeLastCompleted] = useState<Record<string, string[]>>({});
  const [newQuest, setNewQuest] = useState({
    name: '',
    description: '',
    category: questCategories[0],
    difficulty: 'medium',
    xp: 0,
    gold: 0,
  });

  const activePartner = citizens.find(c => c.id === activePartnerId);
  const [isPartnerAnimating, setIsPartnerAnimating] = useState(false);
  const [partnerSpeech, setPartnerSpeech] = useState<string | null>(null);
  const [showHeraldTrumpets, setShowHeraldTrumpets] = useState(false);
  const [bossQuestId, setBossQuestId] = useState<string | undefined>();

  // Add missing state variables
  const [streakData, setStreakData] = useState<{ streak_days: number; week_streaks: number; longest_streak?: number }>({ streak_days: 0, week_streaks: 0, longest_streak: 0 });
  const [challengeStreakData, setChallengeStreakData] = useState<{ streak_days: number; week_streaks: number }>({ streak_days: 0, week_streaks: 0 });
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);
  const masterySystem = useMasterySystem();
  const [promptedMastery, setPromptedMastery] = useState<{
    subStat: SubStat;
    questId: string;
  } | null>(null);
  const [questSubView, setQuestSubView] = useState<'today' | 'year' | 'insights'>('today');
  const [yearViewYear, setYearViewYear] = useState<number>(() => new Date().getFullYear());
  const [yearSelectedQuestId, setYearSelectedQuestId] = useState<string | 'all'>('all');
  const [questHistoryCompletions, setQuestHistoryCompletions] = useState<QuestCompletionRecord[]>([]);
  const [questHistoryLoading, setQuestHistoryLoading] = useState(false);
  const [loadedHistoryScope, setLoadedHistoryScope] = useState<string>('');
  const [questTimeSlots, setQuestTimeSlots] = useState<Record<string, QuestTimeSlot>>({});

  // Load optional quest time-of-day tags (user_preferences, zero SQL changes)
  useEffect(() => {
    let active = true;
    getUserPreference('quest_time_slots_v1')
      .then((raw) => {
        if (!active || !raw || typeof raw !== 'object' || Array.isArray(raw)) return;
        setQuestTimeSlots(raw as Record<string, QuestTimeSlot>);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleQuestTimeSlotChange = async (questId: string, slot: QuestTimeSlot) => {
    const next = { ...questTimeSlots };
    if (slot === 'anytime') {
      delete next[questId];
    } else {
      next[questId] = slot;
    }
    setQuestTimeSlots(next);
    try {
      await setUserPreference('quest_time_slots_v1', next);
    } catch {
      // Ignore preference save error
    }
  };

  // Load 7-day history on mount for weekly strips, and full year / 366d when viewing Year or Insights
  useEffect(() => {
    if (!user) return;
    const scope =
      questSubView === 'year'
        ? `year:${yearViewYear}`
        : questSubView === 'insights'
          ? 'days:366'
          : 'days:7';

    // Avoid redundant fetches if full-year data for current year is already loaded and user switches back to Today
    if (
      scope === 'days:7' &&
      (loadedHistoryScope === 'days:366' || loadedHistoryScope === `year:${new Date().getFullYear()}`)
    ) {
      return;
    }
    if (scope === loadedHistoryScope) return;

    let active = true;
    setQuestHistoryLoading(true);
    const url =
      questSubView === 'year'
        ? `/api/quests/history?year=${yearViewYear}`
        : questSubView === 'insights'
          ? '/api/quests/history?days=366'
          : '/api/quests/history?days=7';

    fetchWithAuth(url)
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => {
        if (!active || !raw) return;
        const unwrapped = unwrapApiResponse<{ completions?: QuestCompletionRecord[] }>(raw);
        if (Array.isArray(unwrapped?.completions)) {
          setQuestHistoryCompletions(unwrapped.completions);
          setLoadedHistoryScope(scope);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setQuestHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, questSubView, yearViewYear, loadedHistoryScope]);

  const weeklyCompletionMap = useMemo(
    () => buildWeeklyMapByQuest(questHistoryCompletions),
    [questHistoryCompletions]
  );
  const [editChallengeModalOpen, setEditChallengeModalOpen] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState<any | null>(null);
  const [editMilestoneModalOpen, setEditMilestoneModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<any | null>(null);
  const [deleteMilestoneConfirmOpen, setDeleteMilestoneConfirmOpen] = useState(false);
  const [milestoneToDelete, setMilestoneToDelete] = useState<any | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [questToDelete, setQuestToDelete] = useState<Quest | null>(null);

  // References for undo deletion functionality
  const deleteTimeouts = useRef<{ [key: string]: NodeJS.Timeout }>({});
  const [addChallengeModalOpen, setAddChallengeModalOpen] = useState(false);
  const [showAddChallengeTypeModal, setShowAddChallengeTypeModal] = useState(false);
  const [newChallengeTypeName, setNewChallengeTypeName] = useState('');
  const [editCustomChallengeIdx, setEditCustomChallengeIdx] = useState<number | null>(null);
  const [editCustomChallengeData, setEditCustomChallengeData] = useState<any>(null);
  const [addQuestModalOpen, setAddQuestModalOpen] = useState(false);
  const [addQuestLoading, setAddQuestLoading] = useState(false);
  const [addQuestError, setAddQuestError] = useState<string | null>(null);
  const [favoritedQuests, setFavoritedQuests] = useState<Set<string>>(new Set());
  const [milestones, setMilestones] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = getUserScopedItem('milestones-cache');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch { }
    }
    return [];
  });
  const [challenges, setChallenges] = useState<any[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = getUserScopedItem('challenges-cache');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch { }
    }
    return [];
  });
  const [activeModifiers, setActiveModifiers] = useState<any[]>([]);
  const [addMilestoneModalOpen, setAddMilestoneModalOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const dailyResetInitiated = useRef(false);
  const [manualResetLoading, setManualResetLoading] = useState(false);
  const [characterStats, setCharacterStats] = useState({
    level: 1,
    experience: 0,
    gold: 0,
    xpToNextLevel: 100
  });

  // User preferences for gamification (standard 10 quests/day)
  const [dailyGoal, setDailyGoal] = useState<number>(10);
  const [prDailyQuests, setPrDailyQuests] = useState<number>(0);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState<number>(10);


  // --- Realtime Sync ---
  const [syncError, setSyncError] = useState<string | null>(null);

  const { syncNow, isSyncing, lastSync } = useQuestSync({
    onQuestsUpdate: async () => {
      logger.debug('[Quest Sync] Syncing quests with fetchWithAuth...');
      try {
        const res = await fetchWithAuth(`/api/quests?t=${Date.now()}`);

        if (!res.ok) {
          throw new Error(`Failed to fetch quests: ${res.status}`);
        }

        const data: Quest[] = await res.json();

        // Smart merge: Match by ID, Name, and Title across devices
        setQuests(prevQuests => {
          const serverList = Array.isArray(data) ? data : ((data as any)?.quests || []);
          if (!serverList || serverList.length === 0) return prevQuests;

          const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
          const cacheDate = getUserScopedItem('quests-cache-date');
          const isSameDay = cacheDate === todayStr;

          const nextQuests = reconcileQuestList(serverList, prevQuests, isSameDay);

          try {
            setUserScopedItem('quests-cache', JSON.stringify(nextQuests));
            setUserScopedItem('quests-cache-date', todayStr);
          } catch { }

          return nextQuests;
        });
        logger.info('[QUEST-SYNC-VERIFY] Quests background sync completed cleanly with timezone header', { count: data?.length || 0 });
      } catch (error) {
        logger.error('[Quest Sync] Error syncing quests:', error);
        throw error;
      }
    },
    onCharacterStatsUpdate: async () => {
      logger.debug('[Quest Sync] Syncing character stats...');
      // Trigger character stats update
      window.dispatchEvent(new Event('character-stats-update'));
    },
    onError: (error) => {
      logger.error('[Quest Sync] Sync error:', error);
      setSyncError(error.message);
      // Clear error after 5 seconds
      setTimeout(() => setSyncError(null), 5000);
    },
  });

  const [isRetrievingData, setIsRetrievingData] = useState(false);

  const handleRetrieveLatestData = async () => {
    if (isRetrievingData) return;
    setIsRetrievingData(true);
    try {
      logger.info('[Quest Page] Manual Retrieve Latest Data triggered by user');
      const res = await fetchWithAuth(`/api/quests?t=${Date.now()}&force=1`);
      if (!res.ok) {
        throw new Error(`Server status ${res.status}`);
      }

      const data: Quest[] = await res.json();
      const serverList = Array.isArray(data) ? data : ((data as any)?.quests || []);
      const completedCount = serverList.filter((q: any) => q.completed).length;

      const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
      const cacheDate = getUserScopedItem('quests-cache-date');
      const isSameDay = cacheDate === todayStr;

      const nextQuests = reconcileQuestList(serverList, quests, isSameDay);
      setQuests(nextQuests);

      try {
        setUserScopedItem('quests-cache', JSON.stringify(nextQuests));
        setUserScopedItem('quests-cache-date', todayStr);
      } catch { }

      window.dispatchEvent(new Event('character-stats-update'));
      window.dispatchEvent(new Event('milestone-update'));
      window.dispatchEvent(new Event('global-sync-tick'));

      toast({
        title: "Latest Data Retrieved! 🔄",
        description: `Retrieved ${serverList.length} total quests (${completedCount} conquered today) from Supabase server.`,
        duration: 5000,
      });
    } catch (err: any) {
      logger.error('[Quest Page] Failed to retrieve latest data:', err);
      toast({
        title: "Sync Error",
        description: `Could not fetch latest data: ${err.message || 'Network error'}. Showing cached local data.`,
        variant: "destructive",
        duration: 4500,
      });
    } finally {
      setIsRetrievingData(false);
    }
  };

  // --- Offline Support ---
  const {
    isOnline,
    queue,
    isProcessing: isQueueProcessing,
    processQueue,
    clearQueue,
    getQueueStats,
    addToQueue
  } = useOfflineSupport();

  const queueStats = getQueueStats();

  // --- Enhanced Toast System ---
  const questToasts = useQuestToasts();

  // --- Quest Streak Logic ---
  // Remove localStorage fallback for streak/history
  const [questStreak, setQuestStreak] = useState(0);
  const [questHistory, setQuestHistory] = useState<{ date: string, completed: boolean }[]>([]);
  const today = new Date().toISOString().slice(0, 10);
  // Calculate today's quest completion
  // eslint-disable-next-line
  const questsByCategory = quests.reduce((acc, quest) => {
    const safeQuestCategory = typeof quest.category === 'string' ? quest.category : '';
    (acc[safeQuestCategory] = acc[safeQuestCategory] || []).push(quest);
    return acc;
  }, {} as Record<string, Quest[]>);
  const questsByCategorySafe = typeof questsByCategory === 'object' && questsByCategory !== null ? questsByCategory : {};
  const safeQuestCategory = typeof questCategory === 'string' ? questCategory : '';
  const todaysQuests = questsByCategorySafe[safeQuestCategory] ?? [];
  const todaysCompleted = todaysQuests.filter(q => q.completed).length;
  const todaysTotal = todaysQuests.length;

  // Automatic cross-device event listeners for global sync ticks and quest additions
  useEffect(() => {
    const handleAutoSync = () => {
      if (typeof window !== 'undefined' && document.visibilityState === 'visible') {
        logger.debug('[AUTO-SYNC] Global sync event received...');
        window.dispatchEvent(new Event('character-stats-update'));
        window.dispatchEvent(new Event('milestone-update'));
      }
    };

    window.addEventListener('global-sync-tick', handleAutoSync);
    window.addEventListener('quest-added', handleAutoSync);
    return () => {
      window.removeEventListener('global-sync-tick', handleAutoSync);
      window.removeEventListener('quest-added', handleAutoSync);
    };
  }, []);

  // Periodic Midnight Auto-Reset Monitor (Guarantees un-checked quests at local midnight)
  useEffect(() => {
    const checkMidnight = () => {
      const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
      const cacheDate = getUserScopedItem('quests-cache-date');
      if (cacheDate && cacheDate !== todayStr) {
        logger.info('[MIDNIGHT RESET] New calendar date detected! Resetting yesterday quest completions', { cacheDate, todayStr });
        setQuests(prev => prev.map(q => ({ ...q, completed: false })));
        setUserScopedItem('quests-cache-date', todayStr);
        setRefreshTrigger(prev => prev + 1);
      }
    };
    checkMidnight();
    const interval = setInterval(checkMidnight, 25000);
    return () => clearInterval(interval);
  }, []);

  // Debug quest filtering
  logger.debug('[Quest Filter Debug]', {
    totalQuests: quests.length,
    currentCategory: safeQuestCategory,
    questsInCategory: todaysTotal,
    availableCategories: Object.keys(questsByCategorySafe),
    categoryCounts: Object.entries(questsByCategorySafe).map(([cat, quests]) => ({ category: cat, count: quests.length }))
  });
  // 7-day history (Mon-Sun, most recent last)
  const weekDays = TEXT_CONTENT.questBoard.weekDays;
  const paddedHistory = Array(7).fill(null).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().slice(0, 10);
    const entry = questHistory.find(h => h.date === dateStr);
    return { date: dateStr, completed: entry?.completed || false };
  });
  // On mount/load, load streak and history from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Only use Supabase for streak/history
  }, [userId]);
  // On quest completion change, update streak/history
  // Trigger confetti explosion and herald fanfare on 5/10 target hit
  useEffect(() => {
    if (todaysCompleted === 5 || todaysCompleted === 10) {
      setShowHeraldTrumpets(true);
      gainGold(50, 'target-sweet-spot');
      gainExperience(100, 'target-sweet-spot');
      toast({
        title: "🎯 5/10 Target Sweet Spot Hit!",
        description: "Awesome habit consistency! Earned +100 XP & +50 Gold bonus!",
      });
    }
  }, [todaysCompleted]);

  // Acquire token only when Clerk is loaded and user is loaded
  useEffect(() => {
    let cancelled = false;
    async function getClerkToken() {
      // Removed debugging log
      if (!isClerkLoaded || !isUserLoaded || !user) {
        // Removed debugging log
        return;
      }
      // Removed debugging log
      let t = await getToken();
      if (!t) {
        try { t = await getToken({ template: 'supabase' }); } catch { }
      }
      let attempts = 0;
      while (!t && attempts < 2) {
        await new Promise(res => setTimeout(res, 200));
        t = await getToken();
        attempts++;
      }
      if (!cancelled) setToken(t || null);
    }
    getClerkToken();
    return () => { cancelled = true; };
  }, [isClerkLoaded, isUserLoaded, getToken]);

  // Fetch character stats for progress card
  useEffect(() => {
    if (!userId) return;

    const fetchStats = async () => {
      try {
        const stats = await getCharacterStats(); // No userId needed, uses localStorage
        if (stats) {
          setCharacterStats({
            level: stats.level || 1,
            experience: stats.experience || 0,
            gold: stats.gold || 0,
            xpToNextLevel: ((stats.level || 1) * 100) // Simple formula: level * 100
          });
        }
      } catch (error) {
        logger.error('[Character Stats] Error fetching stats:', error);
      }
    };

    fetchStats();
  }, [userId]);

  // Fetch Active Modifiers for XP/Gold bonuses
  useEffect(() => {
    const fetchActiveModifiers = async () => {
      if (!token) return;
      try {
        const res = await fetch('/api/active-modifiers', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setActiveModifiers(data.modifiers || []);
        }
      } catch (err) {
        logger.error('Error fetching active modifiers:', err);
      }
    };
    fetchActiveModifiers();
  }, [token]);

  useEffect(() => {
    const handleModifiersUpdate = () => {
      if (token) {
        fetch('/api/active-modifiers', {
          headers: { Authorization: `Bearer ${token}` }
        })
          .then(res => res.json())
          .then(data => setActiveModifiers(data.modifiers || []))
          .catch(err => logger.error('Error refreshing active modifiers:', err));
      }
    };

    window.addEventListener('character-modifiers-update', handleModifiersUpdate);
    return () => window.removeEventListener('character-modifiers-update', handleModifiersUpdate);
  }, [token]);

  // Fetch gamification preferences
  useEffect(() => {
    const fetchPreferences = async () => {
      if (!token || !userId) return;
      try {
        const res = await fetch('/api/user-preferences', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data.preferences) {
            if (data.preferences['daily_goal']) {
              const g = Number(data.preferences['daily_goal']);
              const finalGoal = Math.max(g || 10, 10);
              setDailyGoal(finalGoal);
              setTempGoal(finalGoal);
            }
            if (data.preferences['pr_daily_quests']) {
              setPrDailyQuests(Number(data.preferences['pr_daily_quests']));
            }
          }
        }
      } catch (err) {
        logger.error('Error fetching preferences:', err);
      }
    };
    fetchPreferences();
  }, [token, userId]);

  // Fetch quests when token is present and user is authenticated
  useEffect(() => {
    const handleQuestAdded = (event: any) => {
      logger.debug('[QuestsPage] Global quest added event received, refreshing...', event.detail);

      // Auto-switch to the new quest's category if provided
      if (event.detail?.category) {
        setQuestCategory(event.detail.category);
        // Ensure we're viewing quests, not challenges
        if (forgeTab !== 'quests') {
          setForgeTab('quests');
        }
        // Ensure we are in the Forge view (where quests are listed)
        if (activeView !== 'forge') {
          setActiveView('forge');
        }
      }

      setRefreshTrigger(prev => prev + 1);
    };

    window.addEventListener('quest-added', handleQuestAdded);

    // Purge legacy IndexedDB offline sync queue to prevent background replay of un-checks
    if (typeof window !== 'undefined' && 'indexedDB' in window) {
      try {
        indexedDB.deleteDatabase('LevelUpOfflineDB');
      } catch (_) { }
    }

    return () => window.removeEventListener('quest-added', handleQuestAdded);
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }
    if (quests.length === 0) {
      setLoading(true);
    }
    async function fetchQuests(retryCount = 0) {
      try {
        logger.debug('[Quests Debug] Fetching /api/quests... (attempt', retryCount + 1, ')');
        const res = await fetchWithAuth(`/api/quests?t=${Date.now()}`);
        logger.debug('[Quests Debug] Response status:', res.status, 'ok:', res.ok);
        if (!res.ok) {
          const errorText = await res.text();
          logger.error('[Quests Debug] Error response:', errorText);
          throw new Error(`Failed to fetch quests: ${res.status} ${errorText}`);
        }
        // Check if response is HTML (error page) instead of JSON
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const htmlText = await res.text();
          logger.error('[Quests Debug] Received HTML instead of JSON:', htmlText.substring(0, 200));

          // Retry once if we get HTML (might be a temporary auth issue)
          if (retryCount < 1) {
            logger.debug('[Quests Debug] Retrying after HTML response...');
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
            return fetchQuests(retryCount + 1);
          }

          throw new Error(`API returned HTML instead of JSON. Status: ${res.status}`);
        }

        const data = await res.json();
        const completedQuests = (data || []).filter((q: any) => q.completed);
        const uncompletedQuests = (data || []).filter((q: any) => !q.completed);

        // ========== DIAGNOSTIC: Quest Persistence Debug ==========
        logger.debug('[QUEST DIAGNOSTIC] Server Response', {
          totalQuests: (data || []).length,
          completedCount: completedQuests.length,
          uncompletedCount: uncompletedQuests.length
        });

        // Check specifically for Walk
        const walkQuest = (data || []).find((q: any) =>
          String(q.name || '').toLowerCase().includes('walk') ||
          String(q.id || '').toLowerCase().includes('walk')
        );
        if (walkQuest) {
          logger.debug('[QUEST DIAGNOSTIC] WALK QUEST FOUND:', walkQuest);
        } else {
          logger.debug('[QUEST DIAGNOSTIC] WALK QUEST NOT IN SERVER RESPONSE!');
        }
        // ========== END DIAGNOSTIC ==========

        logger.info('[QUEST-SYNC-VERIFY] Verified today quest completions with database', {
          totalQuests: (data || []).length,
          completedCount: completedQuests.length,
          completedQuestIds: completedQuests.map((q: any) => q.id || q.name)
        });

        // SMART HYDRATION MERGE: Merge server response with local today's completions
        setQuests(prevQuests => {
          const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
          const cacheDate = getUserScopedItem('quests-cache-date');
          const isSameDay = cacheDate === todayStr;
          const merged = reconcileQuestList(data || [], prevQuests, isSameDay);

          try {
            setUserScopedItem('quests-cache', JSON.stringify(merged));
            setUserScopedItem('quests-cache-date', todayStr);
            logger.info('[QUEST-BOARD-DIAGNOSTIC][FETCH QUESTS SUCCESS] Updated user-scoped cache with smart-merged data', { todayStr, count: merged.length, completedCount: merged.filter((q: any) => q.completed).length });
          } catch { }

          return merged;
        });
      } catch (err: any) {
        logger.error('[QUEST-BOARD-DIAGNOSTIC][FETCH QUESTS ERROR] Failed to fetch:', err);
        setError('[Quests Debug] Error fetching quests: ' + (err.message || 'Failed to fetch quests'));
        // Retain local state & localStorage cache on network error so checked quests are never lost
        logger.warn('[Quests Debug] Network error during fetchQuests - retaining local quest state & cache.');
      } finally {
        setLoading(false);
      }
    }
    fetchQuests();
    fetchFavorites();
  }, [token, user, refreshTrigger]);

  // Listen for periodic cross-device global sync events to keep quest completions synced without redundant GET requests
  useEffect(() => {
    const handleGlobalSync = (e: Event) => {
      if (user && typeof window !== 'undefined' && document.visibilityState === 'visible') {
        const detailQuests = (e as CustomEvent)?.detail?.quests;
        if (Array.isArray(detailQuests) && detailQuests.length > 0) {
          setQuests(prevQuests => {
            const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
            const cacheDate = getUserScopedItem('quests-cache-date');
            const isSameDay = cacheDate === todayStr;
            const merged = reconcileQuestList(detailQuests, prevQuests, isSameDay);
            try {
              setUserScopedItem('quests-cache', JSON.stringify(merged));
              setUserScopedItem('quests-cache-date', todayStr);
            } catch { }
            return merged;
          });
        }
      }
    };
    window.addEventListener('global-sync-tick', handleGlobalSync);
    return () => window.removeEventListener('global-sync-tick', handleGlobalSync);
  }, [user]);

  // Fetch user's favorited quests
  const fetchFavorites = async () => {
    try {
      const token = await getToken({ template: 'supabase' });
      if (!token) {
        logger.debug('[Favorites] No token available');
        return;
      }

      logger.debug('[Favorites] Fetching favorites from API...');
      const response = await fetch('/api/quests/favorites', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        logger.debug('[Favorites] API response:', data);
        setFavoritedQuests(new Set(data.favorites || []));
        logger.debug('[Favorites] Set favorited quests:', data.favorites || []);
      } else {
        logger.error('[Favorites] API error:', response.status, response.statusText);
      }
    } catch (error) {
      logger.error('Error fetching favorites:', error);
    }
  };

  // Daily reset logic for non-milestone quests and challenges (persisted in DB)
  useEffect(() => {
    if (!loading && quests && quests.length > 0 && userId && token) {
      const now = new Date();
      const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const localDate = new Intl.DateTimeFormat('en-CA', {
        timeZone: localTimeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(now);
      const today = localDate; // Format: YYYY-MM-DD

      const lastReset = getUserScopedItem('last-quest-reset-date');
      // Debug timezone conversion
      logger.debug('[Daily Reset] Timezone debug:', {
        utcTime: now.toISOString(),
        localDate: localDate,
        today: today,
        lastReset: lastReset
      });

      logger.debug('[Daily Reset] Checking reset conditions:', {
        lastReset,
        today,
        shouldReset: lastReset !== today,
        dailyResetInitiated: dailyResetInitiated.current,
        token: !!token
      });

      // Debug: Show if we're skipping due to localStorage
      if (lastReset === today) {
        logger.debug('[Daily Reset] ⚠️ Skipping reset because localStorage shows reset already processed today');
        logger.debug('[Daily Reset] 💡 To force a reset, clear localStorage: localStorage.removeItem("last-quest-reset-date")');
      }

      // Only reset if we haven't processed today's reset AND we have a valid token
      // Remove the dailyResetInitiated check to allow manual resets
      const isHolidayActive = typeof window !== 'undefined' && localStorage.getItem('holiday-mode-active') === 'true';
      if (isHolidayActive) {
        logger.info('[Daily Reset] 🏖️ Holiday mode is active — pausing daily reset & protecting streaks.');
        return;
      }

      if (lastReset !== today && token) {
        logger.debug('[Daily Reset] Starting daily reset for date:', today);
        logger.debug('[Daily Reset] Last reset was:', lastReset, 'Today is:', today);

        // Mark that we've initiated a reset to prevent multiple calls
        dailyResetInitiated.current = true;

        // Call backend to reset quests and challenges
        fetchWithAuth('/api/quests/reset-daily-ui-only', {
          method: 'POST',
        })
          .then(async res => {
            if (!res.ok) {
              const err = await res.text();
              logger.error('[Daily Reset] API error:', res.status, err);
              toast({
                title: 'Daily Reset Error',
                description: `Failed to reset daily quests: ${err || res.statusText}`,
                variant: 'destructive',
              });
              return;
            }

            // Only parse JSON if response is OK
            const result = await res.json();
            logger.debug('[Daily Reset] Success:', result);

            // Mark that we've processed today's reset
            setUserScopedItem('last-quest-reset-date', today);

            // Reset the daily reset flag to allow future resets
            dailyResetInitiated.current = false;

            // 🔍 DEBUG: Log the quest state after reset
            logger.debug('[Daily Reset] Quest state after reset:', quests.map(q => ({ id: q.id, name: q.name, completed: q.completed })));

            // IMPORTANT: DO NOT manually reset quest state - this causes data loss!
            // The quest completion logic will naturally show quests as incomplete
            // if there's no completed=true record for today
            logger.debug('[Daily Reset] ✅ Preserving quest state - no manual reset to prevent data loss');

            toast({
              title: 'Daily Reset',
              description: 'Your daily quests and challenges have been reset! Time to build new habits.',
            });
          })
          .catch(err => {
            logger.error('[Daily Reset] Network error:', err);
            toast({
              title: 'Daily Reset Error',
              description: `Network or server error: ${err.message || err}`,
              variant: 'destructive',
            });
          });
      } else {
        logger.debug('[Daily Reset] Skipping reset - already processed today or conditions not met');
      }
    }
  }, [loading, userId, token]); // Remove quests.length to prevent reset from running after every quest completion

  // Reset the daily reset flag when the date changes (at midnight Netherlands time)
  useEffect(() => {
    // Use Netherlands timezone (Europe/Amsterdam) for date change detection
    const now = new Date();
    // Use Intl.DateTimeFormat for reliable timezone conversion
    const netherlandsDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Amsterdam',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now);
    const today = netherlandsDate; // Format: YYYY-MM-DD
    const lastReset = getUserScopedItem('last-quest-reset-date');

    // If the date has changed, reset the flag
    if (lastReset !== today) {
      dailyResetInitiated.current = false;
      logger.debug('[Daily Reset] Date changed, resetting daily reset flag');
    }
  }, []);

  // Persist streaks and last completed
  useEffect(() => {
    localStorage.setItem(CHALLENGE_STREAKS_KEY, JSON.stringify(challengeStreaks));
  }, [challengeStreaks]);
  useEffect(() => {
    localStorage.setItem(CHALLENGE_LAST_COMPLETED_KEY, JSON.stringify(challengeLastCompleted));
  }, [challengeLastCompleted]);

  useEffect(() => {
    if (bossQuestId) {
      setUserScopedItem('boss-quest-id-v1', bossQuestId);
    } else {
      removeUserScopedItem('boss-quest-id-v1');
    }
  }, [bossQuestId]);

  // Fetch streak from Supabase (now via API route)
  useEffect(() => {
    if (!token || !userId || !questCategory) return;
    let cancelled = false;
    const fetchStreak = async () => {
      try {
        const res = await fetch(`/api/streaks-direct?category=${encodeURIComponent(questCategory)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          logger.error('[Streaks] Failed to fetch streak:', res.status, res.statusText);
          throw new Error('Failed to fetch streak');
        }
        const data = await res.json();
        if (!cancelled) {
          setStreakData(data);

          // Check for missed days and apply Streak Freeze if available
          if (data.last_check_in && data.streak_days > 0) {
            const lastCheckIn = new Date(data.last_check_in);
            const today = new Date();
            // Reset hours to compare dates only
            lastCheckIn.setHours(0, 0, 0, 0);
            today.setHours(0, 0, 0, 0);

            const diffTime = Math.abs(today.getTime() - lastCheckIn.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            // If missed more than 1 day (meaning yesterday was missed)
            if (diffDays > 1) {
              const scrollCount = getStreakScrollCount();

              if (scrollCount > 0) {
                // RESCUE!
                await removeTileFromInventory(userId, 'streak-scroll', 1);

                // Update streak (don't reset, just update check-in time)
                // We call updateStreak with CURRENT streak to refresh the timestamp
                await updateStreak(data.streak_days, 0); // 0 added for quest count, keeps streak same

                toast({
                  title: TEXT_CONTENT.questBoard.toasts.streak.frozen.title,
                  description: TEXT_CONTENT.questBoard.toasts.streak.frozen.desc.replace('{category}', questCategory ? getCategoryLabel(questCategory) : 'activity'),
                  className: "bg-blue-900 border-blue-500 text-blue-100"
                });

                // Update local state to reflect consumption
                const currentInv = JSON.parse(localStorage.getItem('tileInventory') || '{}');
                if (currentInv['streak-scroll']) {
                  currentInv['streak-scroll'].quantity = Math.max(0, currentInv['streak-scroll'].quantity - 1);
                  localStorage.setItem('tileInventory', JSON.stringify(currentInv));
                }

              } else {
                // RESET :(
                await updateStreak(0, 0);
                toast({
                  title: TEXT_CONTENT.questBoard.toasts.streak.lost.title,
                  description: TEXT_CONTENT.questBoard.toasts.streak.lost.desc.replace('{category}', questCategory ? getCategoryLabel(questCategory) : 'activity'),
                  variant: "destructive"
                });
              }
            }
          }
        }
      } catch (error) {
        logger.error('[Streaks] Error fetching streak:', error);
        if (!cancelled) setStreakData({ streak_days: 0, week_streaks: 0 });
      }
    };
    fetchStreak();
    return () => { cancelled = true; };
  }, [token, userId, questCategory]);

  // Polling for streak changes instead of real-time sync - DISABLED TO PREVENT INFINITE LOOPS
  useEffect(() => {
    if (!userId || !questCategory) return;

    // Disable polling to prevent infinite loops
    logger.debug('[Streaks Poll] Polling disabled to prevent infinite loops');

    // Only fetch once on mount
    const fetchStreakOnce = async () => {
      if (token) {
        try {
          const res = await fetch(`/api/streaks-direct?category=${encodeURIComponent(questCategory)}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const contentType = res.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
              const data = await res.json();
              setStreakData(data);
            } else {
              logger.error('[Streaks Poll] Non-JSON response received');
            }
          } else {
            logger.error('[Streaks Poll] HTTP error:', res.status, res.statusText);
          }
        } catch (error) {
          logger.error('[Streaks Poll] Error fetching streak:', error);
        }
      }
    };

    fetchStreakOnce();
  }, [userId, questCategory, token]);

  // Update challenge streak via API route when all challenges completed for today
  const updateChallengeStreak = async (newStreak: number, newWeekStreaks: number) => {
    if (!token || !userId || !challengeCategory) return;
    try {
      // Removed debugging log
      await fetch('/api/streaks-direct', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          category: challengeCategory,
          streak_days: newStreak,
          week_streaks: newWeekStreaks,
        }),
      });

      // ⭐ IMMEDIATELY REFETCH the updated streak to refresh UI
      // Removed debugging log
      const res = await fetch(`/api/streaks-direct?category=${encodeURIComponent(challengeCategory)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const updatedData = await res.json();
        // Removed debugging log
        setChallengeStreakData(updatedData);
      }
    } catch (error) {
      logger.error('Failed to update challenge streak:', error);
    }
  };

  // --- Automatically trigger updateStreak in quest completion logic ---
  const [questStreakUpdatedToday, setQuestStreakUpdatedToday] = useState<Record<string, string>>({});

  useEffect(() => {
    // logger.debug('[Quest Streak Debug] Effect triggered:', {
    //   userId,
    //   todaysTotal,
    //   todaysCompleted,
    //   questCategory,
    //   questHistory: questHistory.length,
    //   questStreakUpdatedToday
    // });

    if (!userId || todaysTotal === 0) {
      // logger.debug('[Quest Streak Debug] Bailing early - no userId or no quests');
      return;
    }
    if (typeof window === 'undefined') return;

    const today = new Date().toISOString().slice(0, 10);
    const allQuestsCompleted = todaysCompleted === todaysTotal && todaysTotal > 0;
    // logger.debug('[Quest Streak Debug] All quests completed?', allQuestsCompleted);

    // 🎯 SIMPLIFIED: Just check if all quests are completed and we haven't updated today
    const alreadyUpdatedToday = questCategory ? questStreakUpdatedToday[questCategory] === today : false;
    // logger.debug('[Quest Streak Debug] Already updated today?', alreadyUpdatedToday);

    if (allQuestsCompleted && !alreadyUpdatedToday && questCategory) {
      // logger.debug('[Quest Streak Debug] 🎉 ALL QUESTS COMPLETED! Updating streak...');

      // Mark as updated today to prevent infinite loop
      setQuestStreakUpdatedToday(prev => ({ ...prev, [questCategory]: today }));

      // Get current streak from state and increment
      const currentStreak = streakData?.streak_days ?? 0;
      const newStreak = currentStreak + 1;
      // logger.debug('[Quest Streak Debug] Updating from', currentStreak, 'to', newStreak);

      updateStreak(newStreak, 0);

      // 🎯 AWARD BUILD TOKENS for completing all quests + streak achievements
      let buildTokensEarned = 1; // 1 token for completing all quests in category

      // Bonus tokens for streak milestones (every 5 streak days)
      if (newStreak % 5 === 0) {
        buildTokensEarned += 1; // Extra token for streak milestone
      }

      // Removed debugging log

      // Update build tokens using unified service
      addToCharacterStat('build_tokens', buildTokensEarned, 'quest-streak-completion');

      // Trigger kingdom update for build tokens
      window.dispatchEvent(new CustomEvent('kingdom:buildTokensGained', { detail: buildTokensEarned }));
      window.dispatchEvent(new Event('character-stats-update'));

      toast({
        title: TEXT_CONTENT.questBoard.toasts.streak.quest.title,
        description: TEXT_CONTENT.questBoard.toasts.streak.quest.desc
          .replace('{category}', questCategory)
          .replace('{streak}', String(newStreak))
          .replace('{tokens}', String(buildTokensEarned)),
      });
    }
  }, [todaysCompleted, todaysTotal, userId, questCategory, streakData]);

  // --- Automatically trigger updateStreak in challenge completion logic ---
  const [streakUpdatedToday, setStreakUpdatedToday] = useState<Record<string, string>>({});

  useEffect(() => {
    // logger.debug('[Streak Debug] Effect triggered:', {
    //   challengesLength: challenges.length,
    //   challengeCategory,
    //   challengeStreakData,
    //   challenges: challenges.map(c => ({ id: c.id, category: c.category, completed: c.completed }))
    // });

    if (!challenges.length) {
      // logger.debug('[Streak Debug] No challenges loaded yet');
      return;
    }

    const challengesForCategory = challenges.filter(c => c.category === challengeCategory);
    // logger.debug('[Streak Debug] Challenges for category:', {
    //   category: challengeCategory,
    //   total: challengesForCategory.length,
    //   completed: challengesForCategory.filter(c => c.completed).length,
    //   challengesForCategory: challengesForCategory.map(c => ({ id: c.id, name: c.name, completed: c.completed }))
    // });

    const allChallengesCompleted = challengesForCategory.length > 0 && challengesForCategory.every(c => c.completed);
    // logger.debug('[Streak Debug] All challenges completed?', allChallengesCompleted);

    // 🎯 PREVENT INFINITE LOOP: Check if we already updated streak today
    const today = new Date().toISOString().slice(0, 10);
    const alreadyUpdatedToday = challengeCategory ? streakUpdatedToday[challengeCategory] === today : false;
    // logger.debug('[Streak Debug] Already updated today?', alreadyUpdatedToday);

    if (allChallengesCompleted && !alreadyUpdatedToday && challengeCategory) {
      // Removed debugging log
      const newStreak = challengeStreakData?.streak_days ?? 0;
      const newWeekStreaks = challengeStreakData?.week_streaks ?? 0;
      updateChallengeStreak(newStreak + 1, newWeekStreaks + 1);

      // Mark as updated today to prevent infinite loop
      setStreakUpdatedToday(prev => ({ ...prev, [challengeCategory]: today }));

      // 🎯 AWARD BUILD TOKENS for completing all challenges + streak achievements
      let buildTokensEarned = 1; // 1 token for completing all challenges in category

      // Bonus tokens for streak milestones (every 5 streak days)
      if ((newStreak + 1) % 5 === 0) {
        buildTokensEarned += 1; // Extra token for streak milestone
      }

      // Removed debugging log

      // Update build tokens using unified service
      addToCharacterStat('build_tokens', buildTokensEarned, 'challenge-streak-completion');

      // Trigger kingdom update for build tokens
      window.dispatchEvent(new CustomEvent('kingdom:buildTokensGained', { detail: buildTokensEarned }));
      window.dispatchEvent(new Event('character-stats-update'));

      // Update state without causing infinite loop
      const newStreakData = { [challengeCategory]: [...(challengeStreaks[challengeCategory] || []), newStreak + 1] };
      const newLastCompletedData = { [challengeCategory]: [...(challengeLastCompleted[challengeCategory] || []), new Date().toISOString()] };

      setChallengeStreaks(prev => ({ ...prev, ...newStreakData }));
      setChallengeLastCompleted(prev => ({ ...prev, ...newLastCompletedData }));
      localStorage.setItem(CHALLENGE_STREAKS_KEY, JSON.stringify({ ...challengeStreaks, ...newStreakData }));
      localStorage.setItem(CHALLENGE_LAST_COMPLETED_KEY, JSON.stringify({ ...challengeLastCompleted, ...newLastCompletedData }));

      toast({
        title: TEXT_CONTENT.questBoard.toasts.streak.challenge.title,
        description: TEXT_CONTENT.questBoard.toasts.streak.challenge.desc
          .replace('{category}', challengeCategory)
          .replace('{streak}', String(newStreak + 1))
          .replace('{tokens}', String(buildTokensEarned)),
      });
    }
  }, [challenges.length, challengeCategory, challengeStreakData]);

  // Add missing functions
  const updateStreak = async (newStreak: number, newWeekStreaks: number) => {
    if (!token || !userId) return;

    try {
      // Update local state
      setStreakData(prev => ({
        ...prev,
        currentStreak: newStreak,
        weekStreaks: newWeekStreaks
      }));

      // Update in Supabase
      const response = await fetch('/api/streaks', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          currentStreak: newStreak,
          weekStreaks: newWeekStreaks
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update streak');
      }

      toast({
        title: "Streak Updated",
        description: `Your streak is now ${newStreak} days!`,
        duration: 2000,
      });
    } catch (error) {
      logger.error('Error updating streak:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.streak.error.title,
        description: TEXT_CONTENT.questBoard.toasts.streak.error.desc,
        duration: 3000,
      });
    }
  };

  const handleQuestToggle = async (
    questId: string,
    newCompleted: boolean,
    _milestoneCompleted?: boolean,
    mode: 'full' | 'kindling' = 'full'
  ) => {
    // Find the quest object
    const questObj = quests.find(q => q.id === questId);
    if (!questObj) {
      logger.error('[QUEST-TOGGLE] Quest not found:', questId);
      return;
    }

    logger.info('[QUEST-BOARD-DIAGNOSTIC][CHECK CLICKED] User toggled quest checkmark', {
      questId,
      questName: questObj.name,
      currentCompleted: questObj.completed,
      newCompleted,
      timestamp: new Date().toISOString()
    });

    // Update the quest in the local state (optimistic update)
    setQuests(prevQuests => {
      const nextQuests = prevQuests.map(q =>
        q.id === questId
          ? { ...q, completed: newCompleted }
          : q
      );
      try {
        const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
        setUserScopedItem('quests-cache', JSON.stringify(nextQuests));
        setUserScopedItem('quests-cache-date', todayStr);
        logger.info('[QUEST-BOARD-DIAGNOSTIC][CHECK CLICKED] Updated user-scoped cache', { questId, newCompleted, todayStr });
      } catch { }
      return nextQuests;
    });

    const isBossHabit = questId === bossQuestId;
    const isFocusActive = activeModifiers.some(m => m.name === 'Elixir of Focus');
    const isDreadActive = activeModifiers.some(m => m.name === 'Dread Tonic');
    const isMidasActive = activeModifiers.some(m => m.name === 'Midas Draught');
    const isSageActive = activeModifiers.some(m => m.name === 'Sage Brew');

    const goldMultiplier = isMidasActive ? 2.0 : (isDreadActive ? 1.50 : 1.0);
    const xpMultiplier = isSageActive ? 1.50 : (isFocusActive ? 1.25 : 1.0);

    const isKindling = newCompleted && mode === 'kindling';
    const baseGold = Math.floor((questObj.gold || 50) * (isBossHabit ? 3 : 1) * goldMultiplier);
    const baseXp = Math.floor((questObj.xp || 25) * (isBossHabit ? 3 : 1) * xpMultiplier);
    const goldReward = isKindling ? Math.max(5, Math.round(baseGold * 0.45)) : baseGold;
    const xpReward = isKindling ? Math.max(10, Math.round(baseXp * 0.45)) : baseXp;

    if (newCompleted) {
      logger.debug('[QUEST-TOGGLE] Applying rewards:', { gold: goldReward, xp: xpReward });

      // 5/10 Habit Target Sweet-Spot Confetti Celebration
      const currentCompletedCount = quests.filter(q => q.completed).length + 1;
      if (currentCompletedCount === 5 || currentCompletedCount === 10 || currentCompletedCount === 15) {
        setShowHeraldTrumpets(true);
        const bonusGold = currentCompletedCount === 5 ? 50 : currentCompletedCount === 10 ? 100 : 150;
        addToCharacterStat('gold', bonusGold, `sweet-spot-${currentCompletedCount}`);
        toast({
          title: `🌟 Sovereign Target Reached! (${currentCompletedCount} Habits)`,
          description: currentCompletedCount === 5
            ? "Great momentum! Target 5/5 completed (+50 Bonus Gold)!"
            : `Awesome persistence! Target ${currentCompletedCount}/10 completed (+${bonusGold} Bonus Gold)!`,
          duration: 4500,
        });
      }

      // Trigger partner animation
      if (activePartner) {
        setIsPartnerAnimating(true);
        setPartnerSpeech(Math.random() > 0.5 ? "Woohoo!" : "Yeah!");
        setTimeout(() => {
          setIsPartnerAnimating(false);
          setPartnerSpeech(null);
        }, 2000);

        // Category Affinity matching bonus (Point 3)
        const isMatched = isCategoryMatchedWithElement(questObj.category, activePartner.type);
        if (isMatched) {
          useCitizensStore.getState().increaseAffection(user?.id || 'guest', activePartner.id, 5);
          toast({
            title: "Elemental Affinity! 🌟",
            description: `${activePartner.name} matches this quest's essence! Affection +5`,
            duration: 3000,
          });
        }

        // Companion Bonus Loot
        if (Math.random() < 0.25) { // 25% chance for companion loot
          if (Math.random() > 0.5) {
            // Standard Item Drop
            const extraGold = Math.floor(Math.random() * 20) + 10;
            addToCharacterStat('gold', extraGold, 'companion-bonus');
            toast({
              title: `${activePartner.name} found something!`,
              description: `Your companion found an extra ${extraGold} Gold!`,
              duration: 3000,
            });
          } else {
            // Companion Gift (Affection boost)
            useCitizensStore.getState().increaseAffection(user?.id || 'guest', activePartner.id, 5);
            toast({
              title: "Companion Gift! 🎁",
              description: `${activePartner.name} gave you a gift! Affection +5`,
              duration: 3000,
            });
          }
        }
      }

      // Apply rewards using unified service
      addToCharacterStat('gold', goldReward, `quest-completion:${questId}`);
      addToCharacterStat('experience', xpReward, `quest-completion:${questId}`);

      if (isBossHabit) {
        toast({
          title: "👑 Boss Habit Defeated! 👑",
          description: "Massive rewards earned! +3x Gold, EXP, and Essence!",
          duration: 4000,
        });
      }

      // Award Specific Essence based on category
      const essenceType = getEssenceTypeForCategory(questObj.category);
      const essenceReward = Math.max(5, Math.floor(xpReward / 2)); // Give essence proportional to XP
      addToCharacterStat(essenceType, essenceReward, `quest-completion-essence:${questId}`);

      // Check Personal Records
      // We calculate new completion count optimistically
      const todaysOverallCompleted = quests.filter(q => q.completed).length + 1;
      if (todaysOverallCompleted > prDailyQuests) {
        setPrDailyQuests(todaysOverallCompleted);
        questToasts.showPersonalRecord("Most Quests in a Day", String(todaysOverallCompleted));
        fetch('/api/user-preferences', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ key: 'pr_daily_quests', value: todaysOverallCompleted })
        }).catch(err => logger.error('Failed to save PR', err));
      }
    }

    // Persist quest completion to backend using the smart-completion API
    try {
      const response = await fetchWithAuth('/api/quests/smart-completion', {
        method: 'POST',
        body: JSON.stringify({
          questId,
          completed: newCompleted,
          xpReward,
          goldReward,
          mode
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Failed to update quest: ${response.status} ${errorData.error || ''}`);
      }

      const responseData = await response.json();
      logger.debug('[QUEST-TOGGLE] Quest persisted to backend successfully', responseData);

      // 🎯 Display enhanced feedback if quest was completed
      if (newCompleted) {
        logger.info('[QUEST-CHECK] Quest checked off by user', {
          questId,
          name: questObj.name,
          category: questObj.category,
          xpReward,
          goldReward,
          timestamp: new Date().toISOString()
        });

        addToCharacterStat('focus_points', 1, 'quest-toggle');
        window.dispatchEvent(new CustomEvent('habit-completed', {
          detail: { questId, category: questObj.category, mode }
        }));
        recordCompletion({
          questId,
          category: questObj.category || 'General',
          xp: xpReward,
          gold: goldReward,
        });

        if (responseData.isFirstAction) {
          setPartnerSpeech("First action of the day! 1.5x Bonus!");
          setIsPartnerAnimating(true);
          setTimeout(() => {
            setPartnerSpeech(null);
            setIsPartnerAnimating(false);
          }, 5000);
        }
        showQuestCompletionToast(
          isKindling ? `${questObj.name} (2m kindling)` : questObj.name,
          responseData.rewards?.gold || goldReward,
          responseData.rewards?.xp || xpReward,
          responseData.scavengedMaterial ? `${responseData.scavengedMaterial.emoji} ${responseData.scavengedMaterial.name}` : undefined,
          responseData.droppedGems,
          1
        );
      } else {
        try {
          const undoRes = await fetchWithAuth('/api/quests/undo', {
            method: 'POST',
            body: JSON.stringify({ questId }),
          });
          if (undoRes.ok) {
            const undoData = await undoRes.json();
            logger.info('[QUEST-UNDO] Quest unchecked and deleted from Supabase', {
              questId,
              name: questObj.name,
              backendResponse: undoData,
              timestamp: new Date().toISOString()
            });
          }
        } catch (undoErr) {
          logger.error('[QUEST-TOGGLE] Undo API error:', undoErr);
        }
        toast({
          title: "Quest undone",
          description: `Unchecked "${questObj.name}". Rewards reverted.`,
          duration: 2000,
        });
      }

      // 🎯 Display character-based milestone message if received
      if (responseData.milestoneMessage) {
        toast({
          title: responseData.milestoneMessage.character,
          description: responseData.milestoneMessage.message,
          duration: 6000,
        });
      }
    } catch (error) {
      logger.warn('[QUEST-TOGGLE] Network or API error when persisting quest — retaining local completion and queueing offline sync:', error);

      // Enqueue to offline sync queue so it retries automatically when connection or server recovers
      try {
        addToQueue({
          type: 'quest-completion',
          data: {
            questId,
            completed: newCompleted,
            xp: xpReward,
            gold: goldReward,
            category: questObj.category
          }
        });
      } catch (queueErr) {
        logger.error('[QUEST-TOGGLE] Failed to enqueue offline sync item:', queueErr);
      }

      // Ensure local state and user-scoped cache retain completed status
      setQuests(prevQuests => {
        const nextQuests = prevQuests.map(q =>
          q.id === questId ? { ...q, completed: newCompleted } : q
        );
        try {
          const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
          setUserScopedItem('quests-cache', JSON.stringify(nextQuests));
          setUserScopedItem('quests-cache-date', todayStr);
        } catch { }
        return nextQuests;
      });

      toast({
        title: "Saved Offline 📡",
        description: `Progress for "${questObj.name}" saved locally. Will sync automatically when server recovers.`,
        duration: 4000,
      });
    }

    // Isolated optional history & Mastery sync: never interrupts or breaks daily quest completion
    try {
      const todayKey = toLocalDateKey(new Date());
      setQuestHistoryCompletions((prev) => {
        const qId = String(questId);
        if (newCompleted) {
          const already = prev.some(
            (c) => String(c.quest_id) === qId && toLocalDateKey(c.completed_at || c.completed_date || '') === todayKey
          );
          if (already) return prev;
          return [
            {
              quest_id: qId,
              completed_at: new Date().toISOString(),
              completed_date: todayKey,
              title: questObj.name,
              category: questObj.category,
            },
            ...prev,
          ];
        }
        return prev.filter(
          (c) => !(String(c.quest_id) === qId && toLocalDateKey(c.completed_at || c.completed_date || '') === todayKey)
        );
      });
    } catch {
      // Isolated
    }

    try {
      const masteryResult = await applyQuestToggleToMastery(questId, newCompleted);
      if (masteryResult.type === 'auto_updated' && masteryResult.delta !== 0) {
        const sign = masteryResult.delta > 0 ? '+' : '';
        toast({
          title: `${masteryResult.subStat.name} updated`,
          description: `${sign}${masteryResult.delta} ${masteryResult.subStat.unit} (${masteryResult.masteryLevel}/100 in tier ${masteryResult.subStat.currentTier})`,
          duration: 3000,
        });
      } else if (masteryResult.type === 'prompt_test') {
        setPromptedMastery({ subStat: masteryResult.subStat, questId });
      }
    } catch {
      // Intentionally isolated so Mastery never affects daily quests
    }
  };


  const handleQuestFavorite = async (questId: string) => {
    if (!user) return;

    const isCurrentlyFavorited = favoritedQuests.has(questId);

    // Optimistic local update first
    setFavoritedQuests(prev => {
      const newFavorites = new Set(prev);
      if (isCurrentlyFavorited) {
        newFavorites.delete(questId);
      } else {
        newFavorites.add(questId);
      }
      return newFavorites;
    });

    try {
      // Persist to API so favorites survive reload and work with bulk complete
      const response = await fetchWithAuth('/api/quests/favorites', {
        method: isCurrentlyFavorited ? 'DELETE' : 'POST',
        body: JSON.stringify({ questId }),
      });

      if (!response.ok) {
        // Revert on failure
        setFavoritedQuests(prev => {
          const revert = new Set(prev);
          if (isCurrentlyFavorited) {
            revert.add(questId);
          } else {
            revert.delete(questId);
          }
          return revert;
        });
        throw new Error(`API error: ${response.status}`);
      }

      toast({
        title: isCurrentlyFavorited ? "Removed from Favorites" : "Added to Favorites ⭐",
        description: isCurrentlyFavorited
          ? "Quest removed from your bulk-complete list."
          : "Quest starred — it will be included in bulk complete!",
        duration: 2000,
      });
    } catch (error) {
      logger.error('Error updating favorite:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.favorites.error.title,
        description: TEXT_CONTENT.questBoard.toasts.favorites.error.desc,
        duration: 3000,
      });
    }
  };

  const handleEditQuest = (quest: Quest) => {
    setEditingQuest({
      ...quest,
      mandate_period: quest.mandate_period || 'daily',
      mandate_count: quest.mandate_count || 1
    });
    setEditModalOpen(true);
  };

  const handleDeleteQuest = async (questId: string) => {
    if (!token || !userId) return;

    const questToRestore = quests.find(q => q.id === questId);
    if (!questToRestore) return;

    try {
      // Optimistically remove from local state
      setQuests(prevQuests => prevQuests.filter(q => q.id !== questId));

      // Delay deletion from Supabase to allow undo
      const timeoutId = setTimeout(async () => {
        try {
          const response = await fetch(`/api/quests/${questId}`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          });

          if (!response.ok) {
            throw new Error('Failed to delete quest');
          }
          delete deleteTimeouts.current[questId];
        } catch (error) {
          logger.error('Error permanently deleting quest:', error);
          // Only show error if the user is still on the page
          if (document.visibilityState === 'visible') {
            toast({
              title: TEXT_CONTENT.questBoard.toasts.deletion.questError.title,
              description: "Failed to sync deletion with server. Please refresh.",
              duration: 3000,
            });
          }
        }
      }, 5000);

      deleteTimeouts.current[questId] = timeoutId;

      toast({
        title: "Quest Deleted",
        description: `"${questToRestore.title}" has been removed.`,
        duration: 5000,
        action: (
          <ToastAction
            altText="Undo"
            onClick={() => {
              if (deleteTimeouts.current[questId]) {
                clearTimeout(deleteTimeouts.current[questId]);
                delete deleteTimeouts.current[questId];
              }
              // Restore to state
              setQuests(prev => {
                // Ensure we don't add duplicate
                if (prev.some(q => q.id === questId)) return prev;
                return [...prev, questToRestore];
              });
            }}
          >
            Undo
          </ToastAction>
        )
      });
    } catch (error) {
      logger.error('Error in optimistic delete:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.deletion.questError.title,
        description: TEXT_CONTENT.questBoard.toasts.deletion.questError.desc,
        duration: 3000,
      });
    }
  };

  const handleChallengeToggle = async (challengeId: string, newCompleted: boolean, milestoneCompleted?: boolean) => {
    if (!user) return;

    // Find the challenge object
    const challengeObj = challenges.find(c => c.id === challengeId);
    if (!challengeObj) {
      logger.error('[CHALLENGE-TOGGLE] Challenge not found:', challengeId);
      return;
    }

    const isMilestone = milestoneCompleted !== undefined ? milestoneCompleted : (challengeObj.milestoneCompleted || false);

    logger.debug('[CHALLENGE-TOGGLE] Updating challenge state:', { challengeId, newCompleted, isMilestone, challengeName: challengeObj.name });

    // Update local state (optimistic update)
    setChallenges(prevChallenges =>
      prevChallenges.map(challenge =>
        challenge.id === challengeId
          ? {
            ...challenge,
            completed: newCompleted,
            milestoneCompleted: newCompleted ? isMilestone : false
          }
          : challenge
      )
    );

    // 🎯 CRITICAL FIX: Apply rewards when completing challenge
    if (newCompleted) {
      const baseGold = challengeObj.gold || 50;
      const baseXP = challengeObj.xp || 25;
      const isFocusActive = activeModifiers.some(m => m.name === 'Elixir of Focus');
      const isDreadActive = activeModifiers.some(m => m.name === 'Dread Tonic');
      const isMidasActive = activeModifiers.some(m => m.name === 'Midas Draught');
      const isSageActive = activeModifiers.some(m => m.name === 'Sage Brew');

      const goldMultiplier = isMidasActive ? 2.0 : (isDreadActive ? 1.50 : 1.0);
      const xpMultiplier = isSageActive ? 1.50 : (isFocusActive ? 1.25 : 1.0);

      const goldReward = Math.floor((isMilestone ? Math.floor(baseGold * 1.5) : baseGold) * goldMultiplier);
      const xpReward = Math.floor((isMilestone ? Math.floor(baseXP * 1.5) : baseXP) * xpMultiplier);

      logger.debug('[CHALLENGE-TOGGLE] Applying rewards:', { gold: goldReward, xp: xpReward });

      // Apply rewards using unified service
      addToCharacterStat('gold', goldReward, `challenge-completion:${challengeId}`);
      addToCharacterStat('experience', xpReward, `challenge-completion:${challengeId}`);

      // Category Affinity matching bonus (Point 3)
      if (activePartner) {
        const isMatched = isCategoryMatchedWithElement(challengeObj.category, activePartner.type);
        if (isMatched) {
          useCitizensStore.getState().increaseAffection(user.id, activePartner.id, 5);
          toast({
            title: "Elemental Affinity! 🌟",
            description: `${activePartner.name} matches this challenge's essence! Affection +5`,
            duration: 3000,
          });
        }
      }

      // Show success toast with rewards
      toast({
        title: isMilestone ? "Milestone Achieved! 🏆⭐" : TEXT_CONTENT.questBoard.toasts.completion.challenge.title,
        description: (isMilestone
          ? `Incredible! You completed the milestone for "${challengeObj.name}" and earned ${goldReward} Gold & ${xpReward} XP!`
          : TEXT_CONTENT.questBoard.toasts.completion.challenge.desc.replace('{name}', challengeObj.name)
        )
          .replace('{gold}', String(goldReward))
          .replace('{xp}', String(xpReward)),
        duration: 4000,
      });
    } else {
      // Challenge uncompleted - just show toast
      toast({
        title: TEXT_CONTENT.questBoard.toasts.completion.challengeUncompleted.title,
        description: TEXT_CONTENT.questBoard.toasts.completion.challengeUncompleted.desc.replace('{name}', challengeObj.name),
        duration: 2000,
      });
    }

    // Persist challenge completion to backend using the standardized challenges API
    try {
      const response = await fetchWithAuth('/api/challenges', {
        method: 'PUT',
        body: JSON.stringify({
          challengeId: challengeId,
          completed: newCompleted,
          milestoneCompleted: newCompleted ? isMilestone : false
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Failed to update challenge: ${response.status} ${errorData.error || ''}`);
      }

      logger.debug('[CHALLENGE-TOGGLE] Challenge persisted to backend successfully');
    } catch (error) {
      logger.error('[CHALLENGE-TOGGLE] Error persisting challenge:', error);
      // Don't show error toast as rewards were already applied
      // Just log for debugging
    }
  };

  const handleEditChallenge = (challenge: any) => {
    setEditingChallenge({
      ...challenge,
      mandate_period: challenge.mandate_period || 'daily',
      mandate_count: challenge.mandate_count || 1
    });
    setEditChallengeModalOpen(true);
  };

  const handleDeleteChallenge = async (challengeId: string) => {
    if (!token || !userId) return;

    try {
      // Remove from local state
      setChallenges(prevChallenges => prevChallenges.filter(c => c.id !== challengeId));

      // Delete from Supabase
      const response = await fetch('/api/challenges', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          challengeId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to delete challenge');
      }

      toast({
        title: TEXT_CONTENT.questBoard.toasts.deletion.challenge.title,
        description: TEXT_CONTENT.questBoard.toasts.deletion.challenge.desc,
        duration: 2000,
      });
    } catch (error) {
      logger.error('Error deleting challenge:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.deletion.challengeError.title,
        description: TEXT_CONTENT.questBoard.toasts.deletion.challengeError.desc,
        duration: 3000,
      });
    }
  };

  const handleBulkCompleteFavorites = async () => {
    if (!token) return;

    try {
      if (forgeTab === 'quests') {
        const favoritedQuestsInCategory = quests.filter(q =>
          q.category === questCategory &&
          favoritedQuests.has(q.id) &&
          !q.completed
        );

        if (favoritedQuestsInCategory.length === 0) return;

        // Optimistic update all at once
        const questIdsToComplete = new Set(favoritedQuestsInCategory.map(q => q.id));
        setQuests(prevQuests => {
          const nextQuests = prevQuests.map(q =>
            questIdsToComplete.has(q.id)
              ? { ...q, completed: true }
              : q
          );
          try {
            const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
            setUserScopedItem('quests-cache', JSON.stringify(nextQuests));
            setUserScopedItem('quests-cache-date', todayStr);
          } catch { }
          return nextQuests;
        });

        const failedIds: string[] = [];

        // Complete each favorited quest in the current category
        for (const quest of favoritedQuestsInCategory) {
          try {
            // Apply tarot buffs to rewards
            const { applyTarotBuffs } = await import('@/lib/tarot-buffs');
            const baseXp = quest.xp || 50;
            const baseGold = quest.gold || 25;
            const buffedRewards = applyTarotBuffs(baseXp, baseGold, quest.category);

            if (buffedRewards.buffApplied) {
              logger.debug(`[Bulk Complete] Tarot buff applied to ${quest.name}:`, {
                baseXp,
                baseGold,
                buffedXp: buffedRewards.xp,
                buffedGold: buffedRewards.gold,
                message: buffedRewards.buffMessage
              });
            }

            const response = await fetchWithAuth('/api/quests/smart-completion', {
              method: 'POST',
              body: JSON.stringify({
                questId: quest.id,
                completed: true,
                xpReward: buffedRewards.xp,
                goldReward: buffedRewards.gold,
              }),
            });

            if (!response.ok) {
              logger.error(`[Bulk Complete] Server response status ${response.status} for quest ${quest.id}`);
              // Only treat 4xx (client validation) errors as hard failures that revert; 5xx gateway errors retain local completed state
              if (response.status < 500) {
                failedIds.push(quest.id);
              }
            } else {
              const responseData = await response.json();
              recordCompletion({
                questId: quest.id,
                category: quest.category || 'General',
                xp: buffedRewards.xp,
                gold: buffedRewards.gold,
              });
              addToCharacterStat('gold', buffedRewards.gold, `quest-completion:${quest.id}`);
              addToCharacterStat('experience', buffedRewards.xp, `quest-completion:${quest.id}`);
              addToCharacterStat('focus_points', 1, `quest-completion:${quest.id}`);

              if (responseData.isFirstAction) {
                setPartnerSpeech("First action of the day! 1.5x Bonus!");
                setIsPartnerAnimating(true);
                setTimeout(() => {
                  setPartnerSpeech(null);
                  setIsPartnerAnimating(false);
                }, 5000);
              }
              logger.debug(`[Bulk Complete] Successfully completed quest: ${quest.name}`);
            }
          } catch (apiError) {
            logger.error(`[Bulk Complete] API network error for quest ${quest.id}:`, apiError);
            // Retain local completed state during transient network errors
          }
        }

        // Revert failed ones if any
        if (failedIds.length > 0) {
          const failedSet = new Set(failedIds);
          setQuests(prevQuests => {
            const nextQuests = prevQuests.map(q =>
              failedSet.has(q.id)
                ? { ...q, completed: false }
                : q
            );
            try {
              const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
              setUserScopedItem('quests-cache', JSON.stringify(nextQuests));
              setUserScopedItem('quests-cache-date', todayStr);
            } catch { }
            return nextQuests;
          });
        }

        toast({
          title: TEXT_CONTENT.questBoard.toasts.completion.bulkFavorites.title,
          description: TEXT_CONTENT.questBoard.toasts.completion.bulkFavorites.desc
            .replace('{count}', String(favoritedQuestsInCategory.length - failedIds.length))
            .replace('{category}', getCategoryLabel(questCategory || '')),
          duration: 3000,
        });

      } else {
        // Complete favorited challenges/tasks in this category
        const favoritedChallengesInCategory = challenges.filter(c =>
          c.category === questCategory &&
          favoritedQuests.has(c.id) &&
          !c.completed
        );

        if (favoritedChallengesInCategory.length === 0) return;

        // Optimistic update all at once
        const challengeIdsToComplete = new Set(favoritedChallengesInCategory.map(c => c.id));
        setChallenges(prevChallenges =>
          prevChallenges.map(c =>
            challengeIdsToComplete.has(c.id)
              ? { ...c, completed: true }
              : c
          )
        );

        const failedIds: string[] = [];

        // Complete each favorited challenge
        for (const challenge of favoritedChallengesInCategory) {
          try {
            const goldReward = challenge.gold || 50;
            const xpReward = challenge.xp || 50;

            // Apply rewards locally
            addToCharacterStat('gold', goldReward, `challenge-completion:${challenge.id}`);
            addToCharacterStat('experience', xpReward, `challenge-completion:${challenge.id}`);
            addToCharacterStat('focus_points', 1, `challenge-completion:${challenge.id}`);

            const response = await fetch('/api/challenges', {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({
                challengeId: challenge.id,
                completed: true
              })
            });

            if (!response.ok) {
              logger.error(`[Bulk Complete Challenges] Failed to complete challenge ${challenge.id}`);
              failedIds.push(challenge.id);
            } else {
              logger.debug(`[Bulk Complete Challenges] Successfully completed challenge: ${challenge.name}`);
            }
          } catch (apiError) {
            logger.error(`[Bulk Complete Challenges] API error for challenge ${challenge.id}:`, apiError);
            failedIds.push(challenge.id);
          }
        }

        // Revert failed ones if any
        if (failedIds.length > 0) {
          const failedSet = new Set(failedIds);
          setChallenges(prevChallenges =>
            prevChallenges.map(c =>
              failedSet.has(c.id)
                ? { ...c, completed: false }
                : c
            )
          );
        }

        toast({
          title: "Tasks Completed",
          description: `Successfully completed ${favoritedChallengesInCategory.length - failedIds.length} favorited tasks in ${getCategoryLabel(questCategory || '')}!`,
          duration: 3000,
        });
      }

    } catch (error) {
      logger.error('Error bulk completing favorites:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.completion.bulkError.title,
        description: TEXT_CONTENT.questBoard.toasts.completion.bulkError.desc,
        duration: 3000,
      });
    }
  };

  const handleBulkCompleteAllFavorites = async () => {
    if (!user) return;

    try {
      if (forgeTab === 'quests') {
        const allFavoritedQuests = quests.filter(q =>
          favoritedQuests.has(q.id) &&
          !q.completed
        );

        if (allFavoritedQuests.length === 0) return;

        // Optimistic update all at once
        const questIdsToComplete = new Set(allFavoritedQuests.map(q => q.id));
        setQuests(prevQuests => {
          const nextQuests = prevQuests.map(q =>
            questIdsToComplete.has(q.id)
              ? { ...q, completed: true }
              : q
          );
          try {
            const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
            setUserScopedItem('quests-cache', JSON.stringify(nextQuests));
            setUserScopedItem('quests-cache-date', todayStr);
          } catch { }
          return nextQuests;
        });

        const failedIds: string[] = [];

        // Complete each favorited quest across all categories
        for (const quest of allFavoritedQuests) {
          try {
            const response = await fetchWithAuth('/api/quests/smart-completion', {
              method: 'POST',
              body: JSON.stringify({
                questId: quest.id,
                completed: true,
                xpReward: quest.xp || 50,
                goldReward: quest.gold || 25,
              }),
            });

            if (!response.ok) {
              const errorText = await response.text();
              logger.error(`[Bulk Complete All] Server response status ${response.status} for quest ${quest.id}:`, errorText);
              if (response.status < 500) {
                failedIds.push(quest.id);
              }
            } else {
              const responseData = await response.json();
              recordCompletion({
                questId: quest.id,
                category: quest.category || 'General',
                xp: quest.xp || 50,
                gold: quest.gold || 25,
              });
              addToCharacterStat('gold', quest.gold || 25, `quest-completion:${quest.id}`);
              addToCharacterStat('experience', quest.xp || 50, `quest-completion:${quest.id}`);

              if (responseData.isFirstAction) {
                setPartnerSpeech("First action of the day! 1.5x Bonus!");
                setIsPartnerAnimating(true);
                setTimeout(() => {
                  setPartnerSpeech(null);
                  setIsPartnerAnimating(false);
                }, 5000);
              }
              logger.debug(`[Bulk Complete All] Successfully completed quest: ${quest.name}`, responseData);
            }
          } catch (apiError) {
            logger.error(`[Bulk Complete All] API network error for quest ${quest.id}:`, apiError);
            // Retain local completed state during transient network errors
          }
        }

        // Revert failed ones if any
        if (failedIds.length > 0) {
          const failedSet = new Set(failedIds);
          setQuests(prevQuests => {
            const nextQuests = prevQuests.map(q =>
              failedSet.has(q.id)
                ? { ...q, completed: false }
                : q
            );
            try {
              const todayStr = new Intl.DateTimeFormat('en-CA').format(new Date());
              setUserScopedItem('quests-cache', JSON.stringify(nextQuests));
              setUserScopedItem('quests-cache-date', todayStr);
            } catch { }
            return nextQuests;
          });
        }

        // NOTE: Do NOT re-fetch quests from server here. The optimistic state above is the
        // source of truth. Re-fetching can return stale data (before DB write replicates)
        // which would overwrite the completed state and cause the "undo" bug.

        toast({
          title: TEXT_CONTENT.questBoard.toasts.completion.bulkAllFavorites.title,
          description: TEXT_CONTENT.questBoard.toasts.completion.bulkAllFavorites.desc.replace('{count}', String(allFavoritedQuests.length - failedIds.length)),
          duration: 3000,
        });

      } else {
        // Complete all favorited challenges/tasks across all categories
        const allFavoritedChallenges = challenges.filter(c =>
          favoritedQuests.has(c.id) &&
          !c.completed
        );

        if (allFavoritedChallenges.length === 0) return;

        // Optimistic update all at once
        const challengeIdsToComplete = new Set(allFavoritedChallenges.map(c => c.id));
        setChallenges(prevChallenges =>
          prevChallenges.map(c =>
            challengeIdsToComplete.has(c.id)
              ? { ...c, completed: true }
              : c
          )
        );

        const failedIds: string[] = [];

        // Complete each favorited challenge
        for (const challenge of allFavoritedChallenges) {
          try {
            const goldReward = challenge.gold || 50;
            const xpReward = challenge.xp || 50;

            // Apply rewards locally
            addToCharacterStat('gold', goldReward, `challenge-completion:${challenge.id}`);
            addToCharacterStat('experience', xpReward, `challenge-completion:${challenge.id}`);

            const response = await fetch('/api/challenges', {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({
                challengeId: challenge.id,
                completed: true
              })
            });

            if (!response.ok) {
              logger.error(`[Bulk Complete All Challenges] Failed to complete challenge ${challenge.id}`);
              failedIds.push(challenge.id);
            } else {
              logger.debug(`[Bulk Complete All Challenges] Successfully completed challenge: ${challenge.name}`);
            }
          } catch (apiError) {
            logger.error(`[Bulk Complete All Challenges] API error for challenge ${challenge.id}:`, apiError);
            failedIds.push(challenge.id);
          }
        }

        // Revert failed ones if any
        if (failedIds.length > 0) {
          const failedSet = new Set(failedIds);
          setChallenges(prevChallenges =>
            prevChallenges.map(c =>
              failedSet.has(c.id)
                ? { ...c, completed: false }
                : c
            )
          );
        }

        toast({
          title: "All Tasks Completed",
          description: `Successfully completed ${allFavoritedChallenges.length - failedIds.length} favorited tasks across all categories!`,
          duration: 3000,
        });
      }

    } catch (error) {
      logger.error('Error bulk completing all favorites:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.completion.bulkError.title,
        description: TEXT_CONTENT.questBoard.toasts.completion.bulkError.desc,
        duration: 3000,
      });
    }
  };

  // Manual reset function for immediate control
  const handleManualReset = async () => {
    if (!user) return;

    setManualResetLoading(true);
    logger.debug('[Manual Reset] Starting manual reset...');

    try {
      const res = await fetchWithAuth('/api/quests/reset-daily-ui-only', {
        method: 'POST',
      });

      if (!res.ok) {
        const err = await res.text();
        logger.error('[Manual Reset] API error:', res.status, err);
        toast({
          title: TEXT_CONTENT.questBoard.toasts.manualReset.error.title,
          description: TEXT_CONTENT.questBoard.toasts.manualReset.error.desc.replace('{error}', err || res.statusText),
          variant: 'destructive',
        });
        return;
      }

      const result = await res.json();
      logger.debug('[Manual Reset] Success:', result);

      // Force all quests to show as incomplete
      setQuests(prevQuests =>
        prevQuests.map(quest => ({
          ...quest,
          completed: false
        }))
      );

      // Add a small delay before refreshing to ensure the reset has completed
      setTimeout(() => {
        logger.debug('[Manual Reset] Refreshing quest data after reset...');
        setRefreshTrigger(prev => prev + 1);
      }, 1000);

      // Reset the daily reset flag (but don't update localStorage for manual resets)
      dailyResetInitiated.current = false; // Allow future resets

      toast({
        title: TEXT_CONTENT.questBoard.toasts.manualReset.complete.title,
        description: TEXT_CONTENT.questBoard.toasts.manualReset.complete.desc,
      });

    } catch (err) {
      logger.error('[Manual Reset] Error:', err);
      toast({
        title: 'Manual Reset Error',
        description: `Error: ${err instanceof Error ? err.message : String(err)}`,
        variant: 'destructive',
      });
    } finally {
      setManualResetLoading(false);
    }
  };


  // Fetch challenges and milestones from Supabase instead of using predefined data
  const fetchChallengesAndMilestones = React.useCallback(async () => {
    if (!user) {
      logger.debug('[Challenges Frontend] No user available, skipping fetch');
      return;
    }

    // Get token directly instead of depending on token state
    const token = await getToken({ template: 'supabase' });
    if (!token) {
      logger.debug('[Challenges Frontend] No token available, skipping fetch');
      return;
    }

    logger.debug('[Challenges Frontend] Starting to fetch challenges and milestones...');

    try {
      // Fetch challenges
      logger.debug('[Challenges Frontend] Fetching challenges from /api/challenges-ultra-simple...');
      const challengesRes = await fetch(`/api/challenges-ultra-simple?t=${Date.now()}&r=${Math.random()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        },
      });
      logger.debug('[Challenges Frontend] Challenges response:', { status: challengesRes.status, ok: challengesRes.ok });

      if (challengesRes.ok) {
        const challengesDataRaw = await challengesRes.json();
        const challengesData = Array.isArray(challengesDataRaw) ? challengesDataRaw : [];
        const completedChallenges = challengesData.filter((c: any) => c.completed === true);
        logger.debug('[Challenges Frontend] Challenges data received:', {
          count: challengesData.length,
          completedCount: completedChallenges.length,
          sample: challengesData.slice(0, 2)?.map((c: any) => ({ id: c.id, name: c.name, completed: c.completed, date: c.date }))
        });
        logger.debug('[Challenges Frontend] Detailed completion debug:', challengesData.map((c: any) => ({
          id: c.id,
          name: c.name,
          completed: c.completed,
          date: c.date,
          debug: c.completion_debug
        })));

        logger.debug('[Challenges Frontend] ✅ COMPLETED challenges:', completedChallenges.map((c: any) => ({ name: c.name, completed: c.completed, date: c.date, completionId: c.completionId })));
        logger.debug('[Challenges Frontend] All challenges completion status:', challengesData.map((c: any) => ({ name: c.name, completed: c.completed, date: c.date })));
        setChallenges(challengesData);
        try {
          setUserScopedItem('challenges-cache', JSON.stringify(challengesData));
        } catch { }
      } else {
        logger.error('[Challenges Frontend] Challenges fetch failed:', challengesRes.status, challengesRes.statusText);
        toast({
          title: 'Error loading challenges',
          description: `Failed to load challenges: ${challengesRes.status} ${challengesRes.statusText}`,
          variant: 'destructive'
        });

        try {
          const errorJson = await challengesRes.json();
          const errorDetails = errorJson.details || errorJson.error;
          if (errorDetails) {
            toast({
              title: 'Server Error Details',
              description: errorDetails,
              variant: 'destructive'
            });
          }
        } catch (e) { logger.error('Error parsing error response', e); }
      }

      // Fetch milestones
      logger.debug('[Challenges Frontend] Fetching milestones from /api/milestones...');
      const milestonesRes = await fetch(`/api/milestones?t=${Date.now()}&r=${Math.random()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        },
      });
      logger.debug('[Challenges Frontend] Milestones response:', { status: milestonesRes.status, ok: milestonesRes.ok });

      if (milestonesRes.ok) {
        const milestonesData = await milestonesRes.json();
        logger.debug('[Challenges Frontend] Milestones data received:', {
          count: milestonesData?.length || 0,
          sample: milestonesData?.slice(0, 2)?.map((m: any) => ({ id: m.id, name: m.name, completed: m.completed, date: m.date }))
        });
        logger.debug('[Challenges Frontend] All milestones completion status:', milestonesData?.map((m: any) => ({ name: m.name, completed: m.completed, date: m.date })));
        setMilestones(milestonesData || []);
        try {
          setUserScopedItem('milestones-cache', JSON.stringify(milestonesData || []));
        } catch { }
      } else {
        logger.error('[Challenges Frontend] Milestones fetch failed:', milestonesRes.status, milestonesRes.statusText);
      }
    } catch (error) {
      logger.error('[Challenges Frontend] Error fetching challenges and milestones:', error);
    }
  }, [user, getToken]);

  // Initialize challenges and milestones data - must be before early returns
  useEffect(() => {
    logger.debug('[Challenges Frontend] useEffect triggered, user:', !!user);
    fetchChallengesAndMilestones();
  }, [user, fetchChallengesAndMilestones]);

  const handleMilestoneToggle = async (milestoneId: string, newCompleted: boolean) => {
    if (!token || !userId) return;

    // Find the milestone object
    const milestoneObj = milestones.find(m => m.id === milestoneId);
    if (!milestoneObj) {
      logger.error('[MILESTONE-TOGGLE] Milestone not found:', milestoneId);
      return;
    }

    logger.debug('[MILESTONE-TOGGLE] Updating milestone state:', { milestoneId, newCompleted, milestoneName: milestoneObj.name });

    // Update local state (optimistic update)
    setMilestones(prevMilestones =>
      prevMilestones.map(milestone =>
        milestone.id === milestoneId
          ? { ...milestone, completed: newCompleted }
          : milestone
      )
    );

    // 🎯 CRITICAL FIX: Apply rewards when completing milestone
    if (newCompleted) {
      const goldReward = milestoneObj.gold || 100; // Milestones typically have higher rewards
      const xpReward = milestoneObj.xp || 100;

      logger.debug('[MILESTONE-TOGGLE] Applying rewards:', { gold: goldReward, xp: xpReward });

      // Apply rewards using unified service
      addToCharacterStat('gold', goldReward, `milestone-completion:${milestoneId}`);
      addToCharacterStat('experience', xpReward, `milestone-completion:${milestoneId}`);

      // Category Affinity matching bonus (Point 3)
      if (activePartner) {
        const isMatched = isCategoryMatchedWithElement(milestoneObj.category || 'might', activePartner.type);
        if (isMatched) {
          useCitizensStore.getState().increaseAffection(userId, activePartner.id, 5);
          toast({
            title: "Elemental Affinity! 🌟",
            description: `${activePartner.name} matches this milestone's essence! Affection +5`,
            duration: 3000,
          });
        }
      }

      // Apply essence reward based on category
      const category = (milestoneObj.category || '').toLowerCase();
      let essenceType: 'ember_essence' | 'frost_essence' | 'tide_essence' | 'verdant_essence';
      switch (category) {
        case 'might':
        case 'vitality':
          essenceType = 'ember_essence';
          break;
        case 'knowledge':
        case 'exploration':
          essenceType = 'frost_essence';
          break;
        case 'wellness':
        case 'honor':
          essenceType = 'tide_essence';
          break;
        case 'craft':
        case 'castle':
        default:
          essenceType = 'verdant_essence';
          break;
      }
      const essenceAmount = Math.max(5, Math.floor(xpReward / 2));
      addToCharacterStat(essenceType, essenceAmount, `milestone-completion:${milestoneId}`);

      // Show success toast with rewards
      toast({
        title: TEXT_CONTENT.questBoard.toasts.completion.milestone.title,
        description: TEXT_CONTENT.questBoard.toasts.completion.milestone.desc
          .replace('{name}', milestoneObj.name)
          .replace('{gold}', String(goldReward))
          .replace('{xp}', String(xpReward)),
        duration: 4000,
      });
    } else {
      // Milestone uncompleted - just show toast
      toast({
        title: TEXT_CONTENT.questBoard.toasts.completion.milestoneUncompleted.title,
        description: TEXT_CONTENT.questBoard.toasts.completion.milestoneUncompleted.desc.replace('{name}', milestoneObj.name),
        duration: 2000,
      });
    }

    // Persist milestone completion to backend
    try {
      // First ensure the completion row exists
      await fetch('/api/milestones/completion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ milestoneId }),
      });

      // Then update the completion status (this grants rewards on the server)
      const response = await fetch('/api/milestones/completion', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          milestoneId,
          completed: newCompleted
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update milestone completion');
      }

      logger.debug('[MILESTONE-TOGGLE] Milestone persisted to backend successfully');
    } catch (error) {
      logger.error('[MILESTONE-TOGGLE] Error persisting milestone:', error);
      // Don't show error toast as rewards were already applied
      // Just log for debugging
    }
  };

  const handleMilestoneEdit = (milestone: any) => {
    setEditingMilestone(milestone);
    setEditMilestoneModalOpen(true);
  };

  const handleMilestoneDelete = (milestoneId: string) => {
    const milestone = milestones.find(m => m.id === milestoneId);
    if (milestone) {
      setMilestoneToDelete(milestone);
      setDeleteMilestoneConfirmOpen(true);
    }
  };

  const confirmDeleteMilestone = async () => {
    if (!token || !userId || !milestoneToDelete) return;

    try {
      // Remove from local state
      setMilestones(prevMilestones => prevMilestones.filter(m => m.id !== milestoneToDelete.id));

      // Delete from Supabase
      const response = await fetch(`/api/milestones?id=${milestoneToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete milestone');
      }

      toast({
        title: TEXT_CONTENT.questBoard.toasts.deletion.milestone.title,
        description: TEXT_CONTENT.questBoard.toasts.deletion.milestone.desc.replace('{name}', milestoneToDelete.name),
      });

      setDeleteMilestoneConfirmOpen(false);
      setMilestoneToDelete(null);
    } catch (error) {
      logger.error('Error deleting milestone:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.deletion.milestoneError.title,
        description: TEXT_CONTENT.questBoard.toasts.deletion.milestoneError.desc,
        variant: "destructive"
      });
    }
  };

  const handleAddMilestone = () => {
    setAddMilestoneModalOpen(true);
  };




  const handleChallengeCategoryChange = (value: string) => {
    setChallengeCategory(value);
  };

  const handleEditQuestSubmit = async (updatedQuest: Quest) => {
    if (!token || !userId) return;

    try {
      // Update local state first (optimistic update)
      setQuests(prevQuests =>
        prevQuests.map(q =>
          q.id === updatedQuest.id
            ? updatedQuest
            : q
        )
      );

      // Update in Supabase using the correct API endpoint
      const response = await fetch(`/api/quests/${updatedQuest.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: updatedQuest.name,
          description: updatedQuest.description,
          category: updatedQuest.category,
          difficulty: updatedQuest.difficulty,
          xp_reward: updatedQuest.xp || 50,
          gold_reward: updatedQuest.gold || 25,
          mandate_period: updatedQuest.mandate_period || 'daily',
          mandate_count: updatedQuest.mandate_count || 1,
          is_private: Boolean(updatedQuest.is_private || updatedQuest.isPrivate),
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update quest');
      }

      const result = await response.json();
      logger.debug('[Quest Edit] Update successful:', result);

      toast({
        title: TEXT_CONTENT.questBoard.toasts.updates.quest.title,
        description: TEXT_CONTENT.questBoard.toasts.updates.quest.desc,
        duration: 2000,
      });

      setEditModalOpen(false);
      setEditingQuest(null);
    } catch (error) {
      logger.error('Error updating quest:', error);

      // Revert optimistic update on error
      setQuests(prevQuests =>
        prevQuests.map(q =>
          q.id === updatedQuest.id
            ? editingQuest || q
            : q
        )
      );

      toast({
        title: TEXT_CONTENT.questBoard.toasts.updates.questError.title,
        description: TEXT_CONTENT.questBoard.toasts.updates.questError.desc.replace('{error}', error instanceof Error ? error.message : 'Unknown error'),
        duration: 3000,
      });
    }
  };

  const handleEditChallengeSubmit = async (updatedChallenge: any) => {
    if (!token || !userId) return;

    try {
      // Call API to update challenge
      const response = await fetch('/api/challenges', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: updatedChallenge.id,
          name: updatedChallenge.name,
          description: updatedChallenge.description,
          category: updatedChallenge.category,
          difficulty: updatedChallenge.difficulty,
          xp: updatedChallenge.xp,
          gold: updatedChallenge.gold,
          mandate_period: updatedChallenge.mandate_period || 'daily',
          mandate_count: updatedChallenge.mandate_count || 1
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update challenge');
      }

      // Update local state
      setChallenges(prevChallenges =>
        prevChallenges.map(c =>
          c.id === updatedChallenge.id
            ? { ...c, ...updatedChallenge }
            : c
        )
      );

      toast({
        title: TEXT_CONTENT.questBoard.toasts.updates.challenge.title,
        description: TEXT_CONTENT.questBoard.toasts.updates.challenge.desc.replace('{name}', updatedChallenge.name),
        duration: 3000,
      });

      setEditChallengeModalOpen(false);
      setEditingChallenge(null);
    } catch (error) {
      logger.error('Error updating challenge:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.updates.challengeError.title,
        description: TEXT_CONTENT.questBoard.toasts.updates.challengeError.desc,
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleEditMilestoneSubmit = async (updatedMilestone: any) => {
    if (!token || !userId) return;

    try {
      // Call API to update milestone
      const response = await fetch('/api/milestones', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: updatedMilestone.id,
          name: updatedMilestone.name,
          description: updatedMilestone.description,
          category: updatedMilestone.category,
          difficulty: updatedMilestone.difficulty,
          xp: updatedMilestone.xp,
          gold: updatedMilestone.gold,
          target: updatedMilestone.target,
          unit: updatedMilestone.unit
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update milestone');
      }

      // Update local state
      setMilestones(prevMilestones =>
        prevMilestones.map(m =>
          m.id === updatedMilestone.id
            ? { ...m, ...updatedMilestone }
            : m
        )
      );

      toast({
        title: TEXT_CONTENT.questBoard.toasts.updates.milestone.title,
        description: TEXT_CONTENT.questBoard.toasts.updates.milestone.desc.replace('{name}', updatedMilestone.name),
        duration: 3000,
      });

      setEditMilestoneModalOpen(false);
      setEditingMilestone(null);
    } catch (error) {
      logger.error('Error updating milestone:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.updateFailed.title,
        description: TEXT_CONTENT.questBoard.toasts.updateFailed.desc,
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleAddQuestSubmit = async (quest: Quest) => {
    if (!token || !userId) return;

    try {
      // Add to local state
      const newQuest = { ...quest, id: Date.now().toString(), isNew: false };
      setQuests(prevQuests => [...prevQuests, newQuest]);

      // Add to Supabase
      const response = await fetch('/api/quests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(quest)
      });

      if (!response.ok) {
        throw new Error('Failed to add quest');
      }

      toast({
        title: TEXT_CONTENT.questBoard.toasts.questAdded.title,
        description: TEXT_CONTENT.questBoard.toasts.questAdded.desc,
        duration: 2000,
      });

      setAddQuestModalOpen(false);
    } catch (error) {
      logger.error('Error adding quest:', error);
      toast({
        title: TEXT_CONTENT.questBoard.toasts.error.title,
        description: TEXT_CONTENT.questBoard.toasts.error.desc,
        duration: 3000,
      });
    }
  };

  const confirmDeleteQuest = () => {
    if (questToDelete) {
      handleDeleteQuest(questToDelete.id);
      setQuestToDelete(null);
    }
  };

  const cancelDeleteQuest = () => {
    setQuestToDelete(null);
  };

  const handleAddChallengeType = () => {
    setAddChallengeModalOpen(true);
  };


  if (!isClerkLoaded || !isUserLoaded) {
    logger.debug('[Challenges Frontend] Early return - Waiting for auth and Clerk client...', { isClerkLoaded, isUserLoaded, user: !!user });
    return <TasksLoading />;
  }

  if (!userId) {
    logger.debug('[Challenges Frontend] Early return - No userId found', { userId, user: !!user });
    return (
      <main className="p-8">
        <h1 className="text-2xl font-bold mb-4">{TEXT_CONTENT.questBoard.header.guide.title}</h1>
        <div className="text-red-500 bg-red-900 p-4 rounded-md mb-4">{TEXT_CONTENT.questBoard.noUser}</div>
      </main>
    );
  }

  const getCategoryIcon = (category: string) => {
    return categoryIcons[category as keyof typeof categoryIcons] || Trophy;
  }
  const getCategoryLabel = (category: string) => {
    return categoryLabels[category as keyof typeof categoryLabels] || category.charAt(0).toUpperCase() + category.slice(1);
  }



  if (loading && quests.length === 0) {
    return (
      <LoadingScreen
        title="Seeking your quests"
        icon={<Sword className="w-12 h-12" />}
        content={
          <div className="space-y-4">
            <p className="border-t border-blue-500/20 pt-4 px-12 italic">
              &quot;The path to greatness is paved with daily devotion. Your legend begins with a single task.&quot;
            </p>
          </div>
        }
      />
    );
  }

  return (
    <EnhancedErrorBoundary>
      <div className="min-h-screen quests-page-container pb-28 pb-safe md:pb-12">


        <MobileLayoutWrapper className="quests-page-container" enableScroll={true}>
          <MedievalErrorBoundary componentName="QuestsSubView">
            <MobileContentWrapper>
              {/* Compact Quests Header + PageGuide */}
              <div className="flex items-center justify-between gap-3 pt-1 mb-4">
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-300 tracking-tight">
                  {TEXT_CONTENT.questBoard.header.title}
                </h1>
                <div className="shrink-0">
                  <PageGuide
                    title={TEXT_CONTENT.questBoard.header.guide.title}
                    subtitle={TEXT_CONTENT.questBoard.header.subtitle || TEXT_CONTENT.questBoard.header.guide.subtitle}
                    sections={[
                      {
                        title: TEXT_CONTENT.questBoard.header.guide.sections.daily.title,
                        icon: CheckCircle2,
                        content: TEXT_CONTENT.questBoard.header.guide.sections.daily.content
                      },
                      {
                        title: TEXT_CONTENT.questBoard.header.guide.sections.epic.title,
                        icon: Zap,
                        content: TEXT_CONTENT.questBoard.header.guide.sections.epic.content
                      },
                      {
                        title: TEXT_CONTENT.questBoard.header.guide.sections.milestones.title,
                        icon: Trophy,
                        content: TEXT_CONTENT.questBoard.header.guide.sections.milestones.content
                      },
                      {
                        title: TEXT_CONTENT.questBoard.header.guide.sections.habits.title,
                        icon: CheckCircle2,
                        content: TEXT_CONTENT.questBoard.header.guide.sections.habits.content
                      },
                      {
                        title: (TEXT_CONTENT.questBoard.header.guide.sections as any).categories.title,
                        icon: Sword,
                        content: (TEXT_CONTENT.questBoard.header.guide.sections as any).categories.content
                      }
                    ]}
                  />
                </div>
              </div>

              {/* Interactive Notice Board with 5 clickable pinned pamphlets */}
              <QuestsNoticeBoardScene
                activeTab={forgeTab}
                onSelectTab={setForgeTab}
                streakDays={streakData?.streak_days || 0}
                className="mb-6"
              />

              {/* 2-Column Row ABOVE TAB FILTERS: Activity Rings (Daily Momentum) on Left, Daily Fate (Tarot Card) on Right */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch mb-6">
                <div className="w-full h-full">
                  <ActivityRingsCard
                    completedCount={quests.filter(q => q.completed).length}
                    dailyGoal={Math.max(dailyGoal || 10, 10)}
                    xpEarnedToday={quests.filter(q => q.completed).reduce((sum, q) => sum + (q.xp || 25), 0)}
                    xpDailyTarget={Math.max(dailyGoal || 10, 10) * 25}
                    categoriesTouched={new Set(quests.filter(q => q.completed).map(q => q.category)).size}
                    totalCategories={8}
                  />
                </div>
                <div className="w-full h-full">
                  <TarotCardDisplay />
                </div>
              </div>

              {/* UNIFIED HORIZONTAL CAROUSEL TAB BAR */}
              <Tabs value={forgeTab} onValueChange={(val: any) => setForgeTab(val)} className="w-full mb-6">
                <TabsList className="flex w-full items-center justify-start gap-2 bg-black/90 border border-amber-800/30 rounded-2xl p-1.5 shadow-inner overflow-x-auto overflow-y-hidden no-scrollbar flex-nowrap scroll-smooth">
                  <TabsTrigger
                    value="quests"
                    className="flex-shrink-0 whitespace-nowrap rounded-xl text-xs sm:text-sm font-bold font-serif py-2.5 px-4 sm:px-6 flex items-center justify-center gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600/40 data-[state=active]:to-amber-800/50 data-[state=active]:text-amber-300 data-[state=active]:border data-[state=active]:border-amber-500/40 data-[state=active]:shadow-md transition-all tracking-wide"
                  >
                    <Sword className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Daily quests</span>
                    <CollectibleRune
                      id="dagaz_quests"
                      runeId="dagaz"
                      symbol="ᛞ"
                      name="Dagaz"
                      meaning="The dawn and renewal of everyday habits"
                      className="ml-0.5"
                    />
                  </TabsTrigger>
                  <TabsTrigger
                    value="challenges"
                    className="flex-shrink-0 whitespace-nowrap rounded-xl text-xs sm:text-sm font-bold font-serif py-2.5 px-4 sm:px-6 flex items-center justify-center gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600/40 data-[state=active]:to-amber-800/50 data-[state=active]:text-amber-300 data-[state=active]:border data-[state=active]:border-amber-500/40 data-[state=active]:shadow-md transition-all tracking-wide"
                  >
                    <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Challenges</span>
                    <CollectibleRune
                      id="uruz_challenges"
                      runeId="uruz"
                      symbol="ᚢ"
                      name="Uruz"
                      meaning="Physical endurance, vitality, and overcoming difficulty"
                      className="ml-0.5"
                    />
                  </TabsTrigger>
                  <TabsTrigger
                    value="milestones"
                    className="flex-shrink-0 whitespace-nowrap rounded-xl text-xs sm:text-sm font-bold font-serif py-2.5 px-4 sm:px-6 flex items-center justify-center gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600/40 data-[state=active]:to-amber-800/50 data-[state=active]:text-amber-300 data-[state=active]:border data-[state=active]:border-amber-500/40 data-[state=active]:shadow-md transition-all tracking-wide"
                  >
                    <Trophy className="w-4 h-4 text-green-400 shrink-0" />
                    <span>Milestones</span>
                    <CollectibleRune
                      id="tiwaz_milestones"
                      runeId="tiwaz"
                      symbol="ᛏ"
                      name="Tiwaz"
                      meaning="Steadfast discipline and victory earned through long-term persistency"
                      className="ml-0.5"
                    />
                  </TabsTrigger>
                  <TabsTrigger
                    value="petitions"
                    className="flex-shrink-0 whitespace-nowrap rounded-xl text-xs sm:text-sm font-bold font-serif py-2.5 px-4 sm:px-6 flex items-center justify-center gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600/40 data-[state=active]:to-amber-800/50 data-[state=active]:text-amber-300 data-[state=active]:border data-[state=active]:border-amber-500/40 data-[state=active]:shadow-md transition-all tracking-wide"
                  >
                    <Scroll className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>Petitions</span>
                    <CollectibleRune
                      id="ansuz_petitions"
                      runeId="ansuz"
                      symbol="ᚨ"
                      name="Ansuz"
                      meaning="Wisdom, sovereign counsel, and ancestral voice"
                      className="ml-0.5"
                    />
                  </TabsTrigger>
                  <TabsTrigger
                    value="recovery"
                    className="flex-shrink-0 whitespace-nowrap rounded-xl text-xs sm:text-sm font-bold font-serif py-2.5 px-4 sm:px-6 flex items-center justify-center gap-1.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-900/40 data-[state=active]:to-blue-900/50 data-[state=active]:text-cyan-300 data-[state=active]:border data-[state=active]:border-cyan-500/40 data-[state=active]:shadow-md transition-all tracking-wide"
                  >
                    <Flame className="w-4 h-4 text-orange-400 shrink-0 animate-pulse" />
                    <Flame className="w-4 h-4 text-orange-400 shrink-0" />
                    <span>Streaks ({streakData?.streak_days || 0}d)</span>
                    <CollectibleRune
                      id="isa_freeze"
                      runeId="isa"
                      symbol="ᛁ"
                      name="Isa"
                      meaning="Ice, stillness, and patience that freezes time to guard streaks"
                      className="ml-0.5 text-cyan-300"
                    />
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              {/* TAB CONTENTS */}
              {forgeTab === 'petitions' ? (
                <PetitionsTab />
              ) : forgeTab === 'milestones' ? (
                <div className="space-y-6">
                  <Milestones token={token} />
                  <QuestOrganization
                    quests={milestones}
                    onQuestToggle={handleMilestoneToggle}
                    onQuestFavorite={() => { }}
                    onQuestEdit={handleMilestoneEdit}
                    onQuestDelete={handleMilestoneDelete}
                    onAddQuest={handleAddMilestone}
                    showCategoryFilter={true}
                    context="milestones"
                    hideOverview={true}
                    hideCategoryOverview={true}
                    isLoading={loading}
                  />
                </div>
              ) : forgeTab === 'challenges' ? (
                <QuestOrganization
                  quests={challenges}
                  onQuestToggle={handleChallengeToggle}
                  onQuestFavorite={handleQuestFavorite}
                  onQuestEdit={handleEditChallenge}
                  onQuestDelete={handleDeleteChallenge}
                  onAddQuest={handleAddChallengeType}
                  showCategoryFilter={true}
                  context="challenges"
                  hideOverview={true}
                  hideCategoryOverview={true}
                  isLoading={loading}
                />
              ) : forgeTab === 'recovery' ? (
                <div className="space-y-6">
                  <StreaksHubTab
                    currentStreak={streakData?.streak_days || 0}
                    longestStreak={streakData?.longest_streak || 0}
                    userId={userId || undefined}
                    token={token}
                  />
                </div>
              ) : (
                /* DAILY QUESTS TAB CONTENT */
                <div className="space-y-8">
                  {/* Bulk Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 sm:justify-between sm:items-center">
                    <Button
                      onClick={handleBulkCompleteFavorites}
                      disabled={loading || quests.filter(q => q.category === questCategory && favoritedQuests.has(q.id) && !q.completed).length === 0}
                      className="btn-rpg-emerald px-4 py-3 font-serif font-bold rounded-xl shadow-lg text-xs"
                      aria-label="Complete all favorited quests in this category"
                    >
                      <Star className="w-4 h-4 text-amber-300" />
                      <span className="hidden sm:inline">
                        {TEXT_CONTENT.questBoard.buttons.completeFavorites.replace('{count}', String(quests.filter(q => q.category === questCategory && favoritedQuests.has(q.id) && !q.completed).length))}
                      </span>
                      <span className="sm:hidden">
                        Complete Starred ({quests.filter(q => q.category === questCategory && favoritedQuests.has(q.id) && !q.completed).length})
                      </span>
                    </Button>
                    <Button
                      onClick={handleBulkCompleteAllFavorites}
                      disabled={loading || quests.filter(q => favoritedQuests.has(q.id) && !q.completed).length === 0}
                      className="btn-rpg-emerald px-4 py-3 font-serif font-bold rounded-xl shadow-lg text-xs"
                      aria-label="Complete all favorited quests across all categories"
                    >
                      <Star className="w-4 h-4 text-amber-300" />
                      <span className="hidden sm:inline">
                        {TEXT_CONTENT.questBoard.buttons.completeAllFavorites.replace('{count}', String(quests.filter(q => favoritedQuests.has(q.id) && !q.completed).length))}
                      </span>
                      <span className="sm:hidden">
                        Complete All ({quests.filter(q => favoritedQuests.has(q.id) && !q.completed).length})
                      </span>
                    </Button>
                    <Button
                      onClick={handleManualReset}
                      disabled={manualResetLoading || !token}
                      isLoading={manualResetLoading}
                      variant="outline"
                      className="border border-red-500/60 bg-red-950/20 text-red-300 hover:bg-red-900/40 hover:text-red-100 hover:border-red-400 px-4 py-3 font-serif font-bold rounded-xl shadow-md text-xs disabled:opacity-50"
                      aria-label="Manually reset today's quests"
                    >
                      🔄 {TEXT_CONTENT.questBoard.buttons.reset}
                    </Button>
                  </div>

                  {/* Routine Evolution Guidance Banner */}
                  <div className="p-3.5 bg-gradient-to-r from-amber-950/30 via-zinc-950 to-amber-950/30 border border-amber-500/20 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-inner">
                    <div className="flex items-center gap-2.5 text-xs text-zinc-300">
                      <span className="text-base select-none">⚡</span>
                      <span className="font-serif">
                        <strong className="text-amber-300 font-bold">Routine evolution:</strong> Click edit on any habit to pivot routines while preserving 100% of your historical completions and streak stats.
                      </span>
                    </div>
                    <div className="shrink-0 flex items-center gap-2 self-end sm:self-center">
                      <CollectibleRune
                        id="nauthiz_evolve"
                        runeId="nauthiz"
                        symbol="ᚾ"
                        name="Nauthiz"
                        meaning="Need, necessity, and habit evolution without breaking streaks"
                        className="text-amber-400"
                      />
                    </div>
                  </div>

                  {/* Compact Today | Year | Insights Switcher inside Daily Quests */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="inline-flex items-center p-1 rounded-xl bg-[#111728] border border-amber-900/40 self-start">
                      {(
                        [
                          { id: 'today', label: 'Today', icon: CheckCircle2 },
                          { id: 'year', label: 'Year', icon: Calendar },
                          { id: 'insights', label: 'Insights', icon: BarChart3 },
                        ] as const
                      ).map((viewOpt) => {
                        const IconComp = viewOpt.icon;
                        const active = questSubView === viewOpt.id;
                        return (
                          <button
                            key={viewOpt.id}
                            type="button"
                            onClick={() => setQuestSubView(viewOpt.id)}
                            className={cn(
                              'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors',
                              active
                                ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                                : 'text-slate-300 hover:text-amber-200'
                            )}
                          >
                            <IconComp className="w-3.5 h-3.5" />
                            <span>{viewOpt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {questSubView === 'year' ? (
                    <QuestYearView
                      year={yearViewYear}
                      onYearChange={setYearViewYear}
                      quests={quests}
                      completions={questHistoryCompletions}
                      milestones={milestones}
                      selectedQuestId={yearSelectedQuestId}
                      onSelectQuestId={setYearSelectedQuestId}
                      loading={questHistoryLoading}
                    />
                  ) : questSubView === 'insights' ? (
                    <QuestInsightsView
                      quests={quests}
                      completions={questHistoryCompletions}
                      timeSlots={questTimeSlots}
                      loading={questHistoryLoading}
                      onOpenQuestYear={(qId) => {
                        setYearSelectedQuestId(qId);
                        setYearViewYear(new Date().getFullYear());
                        setQuestSubView('year');
                      }}
                    />
                  ) : (
                    <>
                      <QuestOrganization
                        quests={quests}
                        onQuestToggle={handleQuestToggle}
                        onQuestFavorite={handleQuestFavorite}
                        onQuestEdit={handleEditQuest}
                        onQuestDelete={handleDeleteQuest}
                        onAddQuest={() => openQuickAdd()}
                        showCategoryFilter={true}
                        context="quests"
                        hideOverview={true}
                        hideCategoryOverview={true}
                        isLoading={loading}
                        bossQuestId={bossQuestId}
                        onToggleBossQuest={(id) => setBossQuestId(prev => prev === id ? undefined : id)}
                        weeklyCompletionMap={weeklyCompletionMap}
                        onInspectQuestYear={(qId) => {
                          setYearSelectedQuestId(qId);
                          setYearViewYear(new Date().getFullYear());
                          setQuestSubView('year');
                        }}
                      />

                      {/* Collapsible Mastery Ledger Accordion (Bottom of Daily Quests) */}
                      <details className="group border border-amber-900/30 rounded-2xl bg-zinc-950/80 overflow-hidden shadow-xl mt-8">
                        <summary className="p-4 flex items-center justify-between font-serif font-bold text-amber-300 text-sm cursor-pointer hover:bg-amber-950/20 transition-colors select-none">
                          <span className="flex items-center gap-2">
                            📜 Mastery Ledger & Skill Progression
                          </span>
                          <span className="text-xs text-amber-400 font-mono font-normal group-open:hidden">
                            Expand Ledger ▾
                          </span>
                        </summary>
                        <div className="p-4 border-t border-amber-900/20">
                          <MasteryLedger />
                        </div>
                      </details>
                    </>
                  )}

                  {/* Journey Progress Section */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 border-b border-amber-900/20 pb-3">
                      <div className="p-2 bg-amber-500/10 rounded-lg">
                        <Zap className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-amber-400 font-serif">Journey Progress</h2>
                        <p className="text-xs text-zinc-500">Track your path and achievements</p>
                      </div>
                    </div>

                    {/* Sync Status Indicators */}
                    <div className="flex flex-wrap justify-between items-center gap-3">
                      <OfflineQueueIndicator
                        isOnline={isOnline}
                        queueStats={queueStats}
                        isProcessing={isQueueProcessing}
                        onProcessQueue={processQueue}
                        onClearQueue={clearQueue}
                      />
                      <div className="flex items-center gap-2">
                        <SyncStatusIndicator
                          isSyncing={isSyncing || isRetrievingData}
                          lastSync={lastSync}
                          error={syncError}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleRetrieveLatestData}
                          disabled={isRetrievingData || isSyncing}
                          className="h-8 px-3 text-xs font-bold bg-amber-950/40 border border-amber-800/40 text-amber-300 hover:bg-amber-900/60 hover:text-amber-200 transition-all flex items-center gap-1.5 shadow-sm"
                        >
                          <RefreshCw className={cn("w-3.5 h-3.5 text-amber-400", (isRetrievingData || isSyncing) && "animate-spin")} />
                          <span>{isRetrievingData ? 'Retrieving...' : 'Retrieve latest data'}</span>
                        </Button>
                      </div>
                    </div>

                    {/* Gameplay Loop Indicator */}
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-amber-500 font-medieval">{TEXT_CONTENT.questBoard.journey.title}</h3>
                        <div className="flex items-center gap-4">
                          {isEditingGoal ? (
                            <div className="flex items-center gap-2 bg-zinc-950 p-1.5 rounded-lg border border-amber-900/30">
                              <span className="text-xs text-amber-200/70">Goal:</span>
                              <input
                                type="number"
                                min="1" max="50"
                                value={tempGoal}
                                onChange={e => setTempGoal(Number(e.target.value) || 1)}
                                className="w-12 bg-zinc-900 text-white text-center text-sm border-none rounded"
                              />
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-green-400 hover:text-green-300 hover:bg-green-900/20"
                                onClick={async () => {
                                  setDailyGoal(tempGoal);
                                  setIsEditingGoal(false);
                                  if (token) {
                                    fetch('/api/user-preferences', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                      body: JSON.stringify({ key: 'daily_goal', value: tempGoal })
                                    });
                                  }
                                }}
                              >
                                Save
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-xs font-bold bg-zinc-950 px-3 py-1.5 rounded-lg border border-amber-900/30">
                              <span className="text-amber-500">Goal: {dailyGoal}/day</span>
                              <button onClick={() => setIsEditingGoal(true)} className="text-amber-200/50 hover:text-amber-300 transition-colors">
                                <Pencil className="w-3 h-3" />
                              </button>
                            </div>
                          )}

                          <StreakIndicator
                            currentStreak={streakData?.streak_days || 0}
                            isCompletedToday={quests.filter(q => q.completed).length >= dailyGoal}
                          />
                        </div>
                      </div>
                      <GameplayLoopIndicator />
                    </div>

                    {/* Chronicles Section (Full Width Below) */}
                    <ChroniclesCard currentLevel={stats.level} />
                  </div>
                </div>
              )}

            </MobileContentWrapper>
          </MedievalErrorBoundary>
        </MobileLayoutWrapper>



        {/* Bottom spacing to clear mobile navigation bar */}
        <div className="h-28 md:h-16" aria-hidden="true"></div>
        {/* Edit Quest Modal */}
        <ResponsiveModal
          isOpen={editModalOpen && !!editingQuest}
          onClose={() => { setEditModalOpen(false); setEditingQuest(null); }}
          title={TEXT_CONTENT.questBoard.modals.editQuest.title}
        >
          {editingQuest && (
            <div className="space-y-6 py-4">
              {/* Habit Evolution Guidance Banner */}
              <div className="p-3.5 bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-zinc-950 border border-amber-500/30 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                  <span>⚡</span>
                  <span>Evolve routine without breaking streak</span>
                  <CollectibleRune
                    id="nauthiz_evolve"
                    runeId="nauthiz"
                    symbol="ᚾ"
                    name="Nauthiz"
                    meaning="Need, necessity, and the friction that builds enduring strength"
                    className="ml-1"
                  />
                </div>
                <p className="text-[11px] text-zinc-300 leading-relaxed">
                  Real life shifts—switch from running to swimming, change reading focus, or update your schedule. Evolving this routine updates its title and category while keeping 100% of your historical completions and streak stats intact!
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold  tracking-wider text-amber-500/80 ml-1">Name</label>
                <input
                  className="w-full p-4 bg-zinc-950 border-2 border-amber-900/10 rounded-xl focus:border-amber-500/30 focus:bg-zinc-900 outline-none transition-all duration-300 text-white placeholder:text-zinc-700"
                  value={editingQuest.name}
                  onChange={e => setEditingQuest({ ...editingQuest, name: e.target.value })}
                  placeholder="Quest name"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold  tracking-wider text-amber-500/80 ml-1">Description</label>
                <textarea
                  className="w-full p-4 bg-zinc-950 border-2 border-amber-900/10 rounded-xl focus:border-amber-500/30 focus:bg-zinc-900 outline-none transition-all duration-300 min-h-[100px] resize-none text-zinc-200 placeholder:text-zinc-700"
                  value={editingQuest.description}
                  onChange={e => setEditingQuest({ ...editingQuest, description: e.target.value })}
                  placeholder="Quest description"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold  tracking-wider text-amber-500/80 ml-1">{TEXT_CONTENT.quests.form.categoryLabel}</label>
                  <Select
                    value={editingQuest.category}
                    onValueChange={(val) => setEditingQuest({ ...editingQuest, category: val })}
                  >
                    <SelectTrigger className="h-14 bg-zinc-950 border-2 border-amber-900/20 rounded-xl transition-all hover:border-amber-500/30 w-full text-white">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent side="top" className="bg-zinc-900 border-amber-900/50">
                      {questCategories.map((cat) => (
                        <SelectItem key={cat} value={cat} className="focus:bg-amber-500/10 focus:text-amber-200">
                          <div className="flex items-center gap-3 py-1">
                            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                              {React.createElement(categoryIcons[cat as keyof typeof categoryIcons] || Sword, { className: "w-4 h-4" })}
                            </div>
                            <span className="font-medium">{categoryLabels[cat as keyof typeof categoryLabels] || cat}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold  tracking-wider text-amber-500/80 ml-1">{TEXT_CONTENT.quests.form.difficultyLabel}</label>
                  <Select
                    value={editingQuest.difficulty}
                    onValueChange={(val) => setEditingQuest({ ...editingQuest, difficulty: val })}
                  >
                    <SelectTrigger className="h-14 bg-zinc-950 border-2 border-amber-900/20 rounded-xl transition-all hover:border-amber-500/30 w-full text-white">
                      <SelectValue placeholder="Select Difficulty" />
                    </SelectTrigger>
                    <SelectContent side="top" className="bg-zinc-900 border-amber-900/50">
                      {Object.entries(difficultySettings).map(([key, value]) => (
                        <SelectItem key={key} value={key} className="focus:bg-amber-500/10 focus:text-amber-200">
                          <div className="flex items-center gap-3 py-1">
                            <div className={`p-2 bg-zinc-800 rounded-lg ${value.color}`}>
                              {renderSafeNode(value.icon)}
                            </div>
                            <div>
                              <div className="font-bold text-zinc-200">{value.label}</div>
                              <div className="text-[10px] text-zinc-500  flex gap-2">
                                <span>+{value.gold} Gold</span>
                                <span>+{value.xp} XP</span>
                              </div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Strategic Mandate Section */}
              <div className="space-y-4 p-5 bg-zinc-950 border-2 border-amber-900/20 rounded-2xl">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold  tracking-wider text-amber-500/80">{TEXT_CONTENT.quests.mastery.form.sectionTitle}</label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold  tracking-widest text-zinc-500 ml-1">{TEXT_CONTENT.quests.mastery.form.periodLabel}</label>
                    <Select
                      value={editingQuest.mandate_period || 'daily'}
                      onValueChange={(val) => setEditingQuest({ ...editingQuest, mandate_period: val as any })}
                    >
                      <SelectTrigger className="h-12 bg-zinc-900 border border-amber-900/30 rounded-xl transition-all hover:border-amber-500/30 text-white text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent side="top" className="bg-zinc-900 border-amber-900/50">
                        <SelectItem value="daily">{TEXT_CONTENT.quests.mastery.form.periods.daily}</SelectItem>
                        <SelectItem value="weekly">{TEXT_CONTENT.quests.mastery.form.periods.weekly}</SelectItem>
                        <SelectItem value="monthly">{TEXT_CONTENT.quests.mastery.form.periods.monthly}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold  tracking-widest text-zinc-500 ml-1">{TEXT_CONTENT.quests.mastery.form.countLabel}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max={editingQuest.mandate_period === 'weekly' ? 7 : 31}
                        className="h-12 w-full bg-zinc-900 border border-amber-900/30 rounded-xl px-4 focus:border-amber-500/50 outline-none transition-all text-white text-sm"
                        value={editingQuest.mandate_count || 1}
                        onChange={(e) => setEditingQuest({ ...editingQuest, mandate_count: parseInt(e.target.value) || 1 })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Private Sanctuary Habit Toggle */}
              <div className="p-4 bg-zinc-950 border border-purple-900/30 rounded-2xl flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-purple-400" />
                    <span className="text-sm font-semibold text-purple-200">Private sanctuary quest</span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Mask habit title in social activity feeds as &quot;Secret discipline completed (+10 Honor)&quot;.
                  </p>
                </div>
                <Switch
                  checked={Boolean(editingQuest.is_private || editingQuest.isPrivate)}
                  onCheckedChange={(checked) => setEditingQuest({ ...editingQuest, is_private: checked, isPrivate: checked })}
                  className="data-[state=checked]:bg-purple-600"
                />
              </div>

              <div className="p-4 rounded-xl bg-zinc-950/90 border border-amber-500/20 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span className="text-sm font-semibold text-amber-200">
                    Preferred time of day (for insights)
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'anytime', label: 'Anytime' },
                      { id: 'morning', label: 'Morning' },
                      { id: 'afternoon', label: 'Afternoon' },
                      { id: 'evening', label: 'Evening' },
                    ] as const
                  ).map((slotOpt) => {
                    const currentSlot = questTimeSlots[editingQuest.id] || 'anytime';
                    const active = currentSlot === slotOpt.id;
                    return (
                      <button
                        key={slotOpt.id}
                        type="button"
                        onClick={() => handleQuestTimeSlotChange(editingQuest.id, slotOpt.id)}
                        className={cn(
                          'px-3 py-2 rounded-lg text-xs font-medium border transition-colors',
                          active
                            ? 'bg-amber-500/20 border-amber-400/70 text-amber-100'
                            : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                        )}
                      >
                        {slotOpt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <QuestMasteryLinkPicker
                questId={editingQuest.id}
                subStats={masterySystem.subStats}
                currentLink={masterySystem.questLinks[editingQuest.id]}
                onChangeLink={masterySystem.setQuestLink}
              />

              <div className="flex justify-end gap-3 mt-8">
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 px-6 rounded-xl border-amber-900/30 text-amber-500 hover:bg-amber-500/10 transition-all font-bold  tracking-widest text-[10px]"
                  onClick={() => { setEditModalOpen(false); setEditingQuest(null); }}
                >
                  {TEXT_CONTENT.questBoard.modals.editQuest.cancel}
                </Button>
                <Button
                  type="button"
                  className="h-12 px-8 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/20 transition-all font-bold  tracking-widest text-[10px]"
                  onClick={() => handleEditQuestSubmit(editingQuest)}
                >
                  {TEXT_CONTENT.questBoard.modals.editQuest.save}
                </Button>
              </div>
            </div>
          )}
        </ResponsiveModal>

        {/* Optional dismissible Benchmark Test prompt for linked quests */}
        <SubStatLogModal
          open={Boolean(promptedMastery)}
          onOpenChange={(open) => {
            if (!open) setPromptedMastery(null);
          }}
          subStat={promptedMastery?.subStat ?? null}
          source="quest_prompt"
          questId={promptedMastery?.questId}
          onRecord={async (subStatId, input) => {
            const res = await masterySystem.recordProgress(subStatId, input);
            if (res) {
              toast({
                title: `${res.updated.name} recorded`,
                description: `Mastery is now ${res.masteryLevel}/100 in tier ${res.updated.currentTier}.`,
                duration: 3000,
              });
            }
          }}
        />

        {/* Edit Challenge Modal */}
        <ResponsiveModal
          isOpen={editChallengeModalOpen && !!editingChallenge}
          onClose={() => { setEditChallengeModalOpen(false); setEditingChallenge(null); }}
          title={TEXT_CONTENT.questBoard.modals.editChallenge.title}
        >
          {editingChallenge && (
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <label className="text-sm font-bold  tracking-wider text-red-500/80 ml-1">Name</label>
                <input
                  className="w-full p-4 bg-zinc-950 border-2 border-red-900/10 rounded-xl focus:border-red-500/30 focus:bg-zinc-900 outline-none transition-all duration-300 text-white placeholder:text-zinc-800"
                  value={editingChallenge.name}
                  onChange={e => setEditingChallenge({ ...editingChallenge, name: e.target.value })}
                  placeholder="Challenge name"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold  tracking-wider text-red-500/80 ml-1">Description</label>
                <textarea
                  className="w-full p-4 bg-zinc-950 border-2 border-red-900/10 rounded-xl focus:border-red-500/30 focus:bg-zinc-900 outline-none transition-all duration-300 min-h-[100px] resize-none text-zinc-200 placeholder:text-zinc-800"
                  value={editingChallenge.description}
                  onChange={e => setEditingChallenge({ ...editingChallenge, description: e.target.value })}
                  placeholder="Challenge description"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold  tracking-wider text-red-500/80 ml-1">Category</label>
                  <Select
                    value={editingChallenge.category}
                    onValueChange={(val) => setEditingChallenge({ ...editingChallenge, category: val })}
                  >
                    <SelectTrigger className="h-14 bg-zinc-950 border-2 border-red-900/20 rounded-xl transition-all hover:border-red-500/30 w-full text-white">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent side="top" className="bg-zinc-900 border-red-900/50">
                      <SelectItem value="Might">Might</SelectItem>
                      <SelectItem value="Knowledge">Knowledge</SelectItem>
                      <SelectItem value="Spirit">Spirit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold  tracking-wider text-red-500/80 ml-1">Difficulty</label>
                  <Select
                    value={editingChallenge.difficulty}
                    onValueChange={(val) => setEditingChallenge({ ...editingChallenge, difficulty: val })}
                  >
                    <SelectTrigger className="h-14 bg-zinc-950 border-2 border-red-900/20 rounded-xl transition-all hover:border-red-500/30 w-full text-white">
                      <SelectValue placeholder="Select Difficulty" />
                    </SelectTrigger>
                    <SelectContent side="top" className="bg-zinc-900 border-red-900/50">
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                      <SelectItem value="epic">Epic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Strategic Mandate Section */}
              <div className="space-y-4 p-5 bg-red-950/10 border-2 border-red-900/20 rounded-2xl">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold  tracking-wider text-red-500/80">{TEXT_CONTENT.quests.mastery.form.sectionTitle}</label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold  tracking-widest text-zinc-500 ml-1">{TEXT_CONTENT.quests.mastery.form.periodLabel}</label>
                    <Select
                      value={editingChallenge.mandate_period || 'daily'}
                      onValueChange={(val) => setEditingChallenge({ ...editingChallenge, mandate_period: val as any })}
                    >
                      <SelectTrigger className="h-12 bg-zinc-900 border border-red-900/30 rounded-xl transition-all hover:border-red-500/30 text-white text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent side="top" className="bg-zinc-900 border-red-900/50">
                        <SelectItem value="daily">{TEXT_CONTENT.quests.mastery.form.periods.daily}</SelectItem>
                        <SelectItem value="weekly">{TEXT_CONTENT.quests.mastery.form.periods.weekly}</SelectItem>
                        <SelectItem value="monthly">{TEXT_CONTENT.quests.mastery.form.periods.monthly}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold  tracking-widest text-zinc-500 ml-1">{TEXT_CONTENT.quests.mastery.form.countLabel}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max={editingChallenge.mandate_period === 'weekly' ? 7 : 31}
                        className="h-12 w-full bg-zinc-900 border border-red-900/30 rounded-xl px-4 focus:border-red-500/50 outline-none transition-all text-white text-sm"
                        value={editingChallenge.mandate_count || 1}
                        onChange={(e) => setEditingChallenge({ ...editingChallenge, mandate_count: parseInt(e.target.value) || 1 })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 px-6 rounded-xl border-red-900/30 text-red-500 hover:bg-red-500/10 transition-all font-bold  tracking-widest text-[10px]"
                  onClick={() => { setEditChallengeModalOpen(false); setEditingChallenge(null); }}
                >
                  {TEXT_CONTENT.questBoard.modals.editChallenge.cancel}
                </Button>
                <Button
                  type="button"
                  className="h-12 px-8 rounded-xl bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20 transition-all font-bold  tracking-widest text-[10px]"
                  onClick={() => handleEditChallengeSubmit(editingChallenge)}
                >
                  {TEXT_CONTENT.questBoard.modals.editChallenge.save}
                </Button>
              </div>
            </div>
          )}
        </ResponsiveModal>

        {/* Edit Milestone Modal */}
        <ResponsiveModal
          isOpen={editMilestoneModalOpen && !!editingMilestone}
          onClose={() => { setEditMilestoneModalOpen(false); setEditingMilestone(null); }}
          title={TEXT_CONTENT.questBoard.modals.editMilestone.title}
        >
          {editingMilestone && (
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <label className="text-sm font-bold  tracking-wider text-blue-500/80 ml-1">Name</label>
                <input
                  className="w-full p-4 bg-blue-950/10 border-2 border-blue-900/10 rounded-xl focus:border-blue-500/30 focus:bg-blue-900/20 outline-none transition-all duration-300 text-white placeholder:text-blue-900/30"
                  value={editingMilestone.name}
                  onChange={e => setEditingMilestone({ ...editingMilestone, name: e.target.value })}
                  placeholder="Milestone name"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold  tracking-wider text-blue-500/80 ml-1">Description</label>
                <textarea
                  className="w-full p-4 bg-blue-950/10 border-2 border-blue-900/10 rounded-xl focus:border-blue-500/30 focus:bg-blue-900/20 outline-none transition-all duration-300 min-h-[100px] resize-none text-zinc-200 placeholder:text-blue-900/30"
                  value={editingMilestone.description}
                  onChange={e => setEditingMilestone({ ...editingMilestone, description: e.target.value })}
                  placeholder="Milestone description"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold  tracking-wider text-blue-500/80 ml-1">{TEXT_CONTENT.quests.form.categoryLabel}</label>
                  <Select
                    value={editingMilestone.category}
                    onValueChange={(val) => setEditingMilestone({ ...editingMilestone, category: val })}
                  >
                    <SelectTrigger className="h-14 bg-blue-950/10 border-2 border-blue-900/20 rounded-xl transition-all hover:border-blue-500/30 w-full text-white">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent side="top" className="bg-zinc-900 border-blue-900/50">
                      {questCategories.map((cat) => (
                        <SelectItem key={cat} value={cat} className="focus:bg-blue-500/10 focus:text-blue-200">
                          <div className="flex items-center gap-3 py-1">
                            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
                              {React.createElement(categoryIcons[cat as keyof typeof categoryIcons] || Sword, { className: "w-4 h-4" })}
                            </div>
                            <span className="font-medium">{categoryLabels[cat as keyof typeof categoryLabels] || cat}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold  tracking-wider text-blue-500/80 ml-1">{TEXT_CONTENT.quests.form.difficultyLabel}</label>
                  <Select
                    value={editingMilestone.difficulty}
                    onValueChange={(val) => setEditingMilestone({ ...editingMilestone, difficulty: val })}
                  >
                    <SelectTrigger className="h-14 bg-blue-950/10 border-2 border-blue-900/20 rounded-xl transition-all hover:border-blue-500/30 w-full text-white">
                      <SelectValue placeholder="Select Difficulty" />
                    </SelectTrigger>
                    <SelectContent side="top" className="bg-zinc-900 border-blue-900/50">
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold  tracking-wider text-blue-500/80 ml-1">Target</label>
                  <input
                    type="number"
                    className="w-full p-4 bg-blue-950/10 border-2 border-blue-900/10 rounded-xl focus:border-blue-500/30 focus:bg-blue-900/20 outline-none transition-all duration-300 text-white"
                    value={editingMilestone.target}
                    onChange={e => setEditingMilestone({ ...editingMilestone, target: Number(e.target.value) })}
                    placeholder="Target value"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold  tracking-wider text-blue-500/80 ml-1">Unit</label>
                  <input
                    className="w-full p-4 bg-blue-950/10 border-2 border-blue-900/10 rounded-xl focus:border-blue-500/30 focus:bg-blue-900/20 outline-none transition-all duration-300 text-white placeholder:text-blue-900/30"
                    value={editingMilestone.unit}
                    onChange={e => setEditingMilestone({ ...editingMilestone, unit: e.target.value })}
                    placeholder="e.g. times"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 px-6 rounded-xl border-blue-900/30 text-blue-500 hover:bg-blue-500/10 transition-all font-bold  tracking-widest text-[10px]"
                  onClick={() => { setEditMilestoneModalOpen(false); setEditingMilestone(null); }}
                >
                  {TEXT_CONTENT.questBoard.modals.editMilestone.cancel}
                </Button>
                <Button
                  type="button"
                  className="h-12 px-8 rounded-xl bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20 transition-all font-bold  tracking-widest text-[10px]"
                  onClick={() => handleEditMilestoneSubmit(editingMilestone)}
                >
                  {TEXT_CONTENT.questBoard.modals.editMilestone.save}
                </Button>
              </div>
            </div>
          )}
        </ResponsiveModal>
        {/* Delete Milestone Confirmation Modal */}
        <ResponsiveModal
          isOpen={deleteMilestoneConfirmOpen && !!milestoneToDelete}
          onClose={() => { setDeleteMilestoneConfirmOpen(false); setMilestoneToDelete(null); }}
          title="Delete Milestone"
          footer={
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={() => { setDeleteMilestoneConfirmOpen(false); setMilestoneToDelete(null); }}
              >
                {TEXT_CONTENT.questBoard.buttons.cancel}
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="px-8 py-2 text-md"
                onClick={confirmDeleteMilestone}
              >
                {TEXT_CONTENT.questBoard.buttons.delete}
              </Button>
            </>
          }
        >
          <p>{TEXT_CONTENT.questBoard.modals.delete.confirmMilestone.replace('{name}', milestoneToDelete?.name)}</p>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {TEXT_CONTENT.questBoard.modals.delete.warning}
          </p>
        </ResponsiveModal>
        {/* Add Milestone Modal */}
        <ResponsiveModal
          isOpen={addMilestoneModalOpen}
          onClose={() => setAddMilestoneModalOpen(false)}
          title={TEXT_CONTENT.questBoard.modals.addMilestone.title}
        >
          <AddMilestoneForm
            userId={userId}
            onSuccess={() => {
              setAddMilestoneModalOpen(false);
              fetchChallengesAndMilestones();
            }}
            onCancel={() => setAddMilestoneModalOpen(false)}
          />
        </ResponsiveModal>
        {/* Add Custom Challenge Modal */}
        <ResponsiveModal
          isOpen={addChallengeModalOpen}
          onClose={() => setAddChallengeModalOpen(false)}
          title="Add Custom Challenge"
        >
          <AddChallengeForm
            onSuccess={() => {
              setAddChallengeModalOpen(false);
              fetchChallengesAndMilestones();
            }}
            onCancel={() => setAddChallengeModalOpen(false)}
          />
        </ResponsiveModal>
        {/* Edit Custom Challenge Modal */}
        <ResponsiveModal
          isOpen={editCustomChallengeIdx !== null && !!editCustomChallengeData}
          onClose={() => { setEditCustomChallengeIdx(null); setEditCustomChallengeData(null); }}
          title="Edit Custom Challenge"
          footer={
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={() => { setEditCustomChallengeIdx(null); setEditCustomChallengeData(null); }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="default"
                className="px-8 py-2 text-md font-bold bg-amber-600 hover:bg-amber-500 text-white"
                onClick={() => {
                  if (editCustomChallengeData) {
                    const targetId = editCustomChallengeData.id;
                    setChallenges(prev => prev.map(c => c.id === targetId ? { ...c, ...editCustomChallengeData } : c));
                    setQuests(prev => prev.map(q => q.id === targetId ? { ...q, ...editCustomChallengeData } : q));
                    toast({
                      title: "Challenge Updated! ✏️",
                      description: `Saved changes for "${editCustomChallengeData.name}".`,
                    });
                  }
                  setEditCustomChallengeIdx(null);
                  setEditCustomChallengeData(null);
                }}
              >
                Save Changes
              </Button>
            </>
          }
        >
          {editCustomChallengeData && (
            <>
              <label className="block mb-2 text-sm font-medium">Name</label>
              <input
                className="w-full mb-4 p-2 border rounded"
                value={editCustomChallengeData.name}
                onChange={e => setEditCustomChallengeData({ ...editCustomChallengeData, name: e.target.value })}
                placeholder="Challenge name"
                title="Challenge name"
                aria-label="Challenge name"
                required
              />
              <label className="block mb-2 text-sm font-medium">Instructions</label>
              <textarea
                className="w-full mb-4 p-2 border rounded resize-none"
                rows={3}
                value={editCustomChallengeData.description || editCustomChallengeData.instructions || ''}
                onChange={e => setEditCustomChallengeData({
                  ...editCustomChallengeData,
                  description: e.target.value,
                  instructions: e.target.value
                })}
                placeholder="Instructions"
                title="Instructions"
                aria-label="Instructions"
              />
              <label className="block mb-2 text-sm font-medium">Sets/Reps</label>
              <input
                className="w-full mb-4 p-2 border rounded"
                value={editCustomChallengeData.setsReps}
                onChange={e => setEditCustomChallengeData({ ...editCustomChallengeData, setsReps: e.target.value })}
                placeholder="e.g. 3x12"
                title="Sets/Reps"
                aria-label="Sets/Reps"
              />
              <label className="block mb-2 text-sm font-medium">Tips</label>
              <input
                className="w-full mb-4 p-2 border rounded"
                value={editCustomChallengeData.tips}
                onChange={e => setEditCustomChallengeData({ ...editCustomChallengeData, tips: e.target.value })}
                placeholder="Tips"
                title="Tips"
                aria-label="Tips"
              />
              <label className="block mb-2 text-sm font-medium">Weight</label>
              <input
                className="w-full mb-4 p-2 border rounded"
                value={editCustomChallengeData.weight}
                onChange={e => setEditCustomChallengeData({ ...editCustomChallengeData, weight: e.target.value })}
                placeholder="e.g. 8kg"
                title="Weight"
                aria-label="Difficulty"
              />
            </>
          )}
        </ResponsiveModal>
        {/* Delete Confirmation Modal */}
        <ResponsiveModal
          isOpen={deleteConfirmOpen && !!questToDelete}
          onClose={cancelDeleteQuest}
          title={TEXT_CONTENT.questBoard.modals.delete.questTitle}
          footer={
            <>
              <Button type="button" variant="secondary" onClick={cancelDeleteQuest}>
                {TEXT_CONTENT.questBoard.buttons.cancel}
              </Button>
              <Button type="button" variant="destructive" onClick={confirmDeleteQuest}>
                {TEXT_CONTENT.questBoard.buttons.delete}
              </Button>
            </>
          }
        >
          <p>{TEXT_CONTENT.questBoard.modals.delete.confirm.replace('{name}', questToDelete?.name || '')}</p>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {TEXT_CONTENT.questBoard.modals.delete.warning}
          </p>
        </ResponsiveModal>
        {/* Add Challenge Type Modal */}
        <ResponsiveModal
          isOpen={showAddChallengeTypeModal}
          onClose={() => setShowAddChallengeTypeModal(false)}
          title={TEXT_CONTENT.questBoard.modals.addType.title}
          footer={
            <>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowAddChallengeTypeModal(false)}
              >
                {TEXT_CONTENT.questBoard.buttons.cancel}
              </Button>
              <Button
                type="button"
                variant="default"
                onClick={() => {
                  handleAddChallengeType();
                  setShowAddChallengeTypeModal(false);
                }}
              >
                {TEXT_CONTENT.questBoard.buttons.add}
              </Button>
            </>
          }
        >
          <label className="block mb-2 text-sm font-medium">Name</label>
          <input
            className="w-full mb-4 p-2 border rounded"
            value={newChallengeTypeName}
            onChange={e => setNewChallengeTypeName(e.target.value)}
            placeholder="Challenge type name"
            title="Challenge type name"
            aria-label="Challenge type name"
            required
          />
        </ResponsiveModal>

        {/* Enhanced Toast Container */}
        <ToastContainer
          toasts={questToasts.toasts}
          onDismiss={questToasts.dismissToast}
        />

        {/* Herald Trumpets Celebration Overlay */}
        <HeraldTrumpetsOverlay
          isOpen={showHeraldTrumpets}
          onClose={() => setShowHeraldTrumpets(false)}
          title="Royal Habit Milestone!"
          subtitle="5/10 Target Sweet Spot Conquered with Honor!"
        />
      </div>
    </EnhancedErrorBoundary >
  );
}