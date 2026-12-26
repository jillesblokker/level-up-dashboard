"use client"

import { logger } from "@/lib/logger";

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { DebouncedInput } from '@/components/debounced-input'
import { Search, Filter, Star, Trophy, Target, TrendingUp, CheckCircle, Check, Pencil, Trash2, Plus, Minus, Copy, Scroll, Dumbbell, Flag, Crown, Lock, Flame } from 'lucide-react'
import { QuestToggleButton } from '@/components/quest-toggle-button'
import { QuestWeeklyStrip } from '@/components/quests/QuestWeeklyStrip'
import Link from 'next/link'
import { QuestCardSkeleton } from '@/components/skeletons/quest-card-skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { HeraldicShield } from '@/components/ui/heraldic-shield'
import { MedievalWaxStamp } from '@/components/ui/medieval-wax-stamp'
import { RewardSocket } from '@/components/ui/reward-socket'
import { cn } from '@/lib/utils'
import { TEXT_CONTENT } from '@/lib/text-content'
import { getQuestKindling, loadQuestKindlingMap, QuestKindlingMap } from '@/lib/quest-kindling'

interface Quest {
  id: string
  name: string
  title?: string
  description: string
  category: string
  difficulty: string
  xp?: number
  gold?: number
  completed: boolean
  isPrivate?: boolean
  is_private?: boolean
  favorited?: boolean
  date?: Date | string | null | undefined
  isNew: boolean
  completionId?: string
  isFriendQuest?: boolean
  senderName?: string
  is_friend_challenge?: boolean
  base_goal?: string
  milestone_goal?: string
  milestoneCompleted?: boolean
  sender_id?: string
  recipient_id?: string
}

const isUuidStr = (str?: string) => {
  if (!str) return false;
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(str) || str.startsWith('00000000-');
};

const getCleanQuestTitle = (quest: any) => {
  const rawTitle = quest.name || quest.title;
  if (!rawTitle || isUuidStr(rawTitle)) {
    if (quest.description?.toLowerCase().includes('walk') || quest.id?.includes('ef5d3ab7')) return 'Walk';
    if (quest.category === 'might') return 'Daily Exercise';
    return 'Completed Habit';
  }
  return rawTitle;
};

interface QuestOrganizationProps {
  quests: Quest[]
  onQuestToggle: (questId: string, completed: boolean, milestoneCompleted?: boolean, mode?: 'full' | 'kindling') => void
  onQuestFavorite: (questId: string) => void
  onQuestEdit: (quest: Quest) => void
  onQuestDelete: (questId: string) => void
  onQuestDuplicate?: (quest: Quest) => void
  onAddQuest: () => void
  showCategoryFilter?: boolean
  context?: 'quests' | 'challenges' | 'milestones'
  hideOverview?: boolean
  hideCategoryOverview?: boolean
  onlyShowOverviews?: boolean
  isLoading?: boolean
  bossQuestId?: string | undefined
  onToggleBossQuest?: ((questId: string) => void) | undefined
  weeklyCompletionMap?: Record<string, Set<string>> | undefined
  onInspectQuestYear?: ((questId: string) => void) | undefined
  linkedMasteryMap?: Record<string, { name: string; tier: number; percent: number }> | undefined
}

const categoryConfig = {
  might: {
    name: 'Might',
    icon: '⚔️',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-800/30',
    description: 'Physical strength and combat'
  },
  knowledge: {
    name: 'Knowledge',
    icon: '📚',
    color: 'text-zinc-400',
    bgColor: 'bg-zinc-500/10',
    borderColor: 'border-zinc-800/30',
    description: 'Learning and wisdom'
  },
  honor: {
    name: 'Honor',
    icon: '👑',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-800/30',
    description: 'Nobility and leadership'
  },
  castle: {
    name: 'Castle',
    icon: '🏰',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-800/30',
    description: 'Kingdom management'
  },
  craft: {
    name: 'Craft',
    icon: '⚒️',
    color: 'text-zinc-400',
    bgColor: 'bg-zinc-500/10',
    borderColor: 'border-zinc-800/30',
    description: 'Skill and craftsmanship'
  },
  vitality: {
    name: 'Vitality',
    icon: '❤️',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-800/30',
    description: 'Health and wellness'
  },
  wellness: {
    name: 'Wellness',
    icon: '☀️',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-800/30',
    description: 'Mental and spiritual health'
  },
  exploration: {
    name: 'Exploration',
    icon: '🗺️',
    color: 'text-zinc-400',
    bgColor: 'bg-zinc-500/10',
    borderColor: 'border-zinc-800/30',
    description: 'Discovery and adventure'
  },
  // Workout categories for challenges (New)
  'Push/Legs/Core': {
    name: 'Push/Legs/Core',
    icon: '💪',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-800/30',
    description: 'Push movements, leg training, and core stability'
  },
  'Pull/Shoulder/Core': {
    name: 'Pull/Shoulder/Core',
    icon: '🏋️',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-800/30',
    description: 'Pull movements, shoulder work, and core strength'
  },
  'Legs/Arms/Core': {
    name: 'Legs/Arms/Core',
    icon: '🦵',
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-800/30',
    description: 'Leg intensity, arm isolation, and core focus'
  },
  // Legacy categories (for backward compatibility)
  'Push Day (Chest, Shoulders, Triceps)': {
    name: 'Push Day',
    icon: '💪',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-800/30',
    description: 'Push movements (Legacy)'
  },
  'Pull Day (Back, Biceps)': {
    name: 'Pull Day',
    icon: '🏋️',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-800/30',
    description: 'Pull movements (Legacy)'
  },
  'Leg Day': {
    name: 'Leg Day',
    icon: '🦵',
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-800/30',
    description: 'Leg training (Legacy)'
  },
  'Core & Flexibility': {
    name: 'Core & Flexibility',
    icon: '🧘',
    color: 'text-teal-400',
    bgColor: 'bg-teal-500/10',
    borderColor: 'border-teal-800/30',
    description: 'Active recovery, core strength, and mobility'
  },
  'HIIT & Full Body': {
    name: 'HIIT & Full Body',
    icon: '⚡',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-800/30',
    description: 'High-intensity interval training and full body workouts'
  }
}

const difficultyConfig = {
  easy: { name: TEXT_CONTENT.quests.difficulties.easy, color: 'text-emerald-400', bgColor: 'bg-emerald-500/10' },
  medium: { name: TEXT_CONTENT.quests.difficulties.medium, color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
  hard: { name: TEXT_CONTENT.quests.difficulties.hard, color: 'text-amber-500', bgColor: 'bg-amber-500/10' },
  epic: { name: TEXT_CONTENT.quests.difficulties.epic, color: 'text-purple-400', bgColor: 'bg-purple-500/10' }
}

const getDifficultyInfo = (diff?: string) => {
  const normalized = (diff || 'medium').toLowerCase()
  if (normalized === 'novice' || normalized === 'easy') return difficultyConfig.easy
  if (normalized === 'adventurer' || normalized === 'medium') return difficultyConfig.medium
  if (normalized === 'heroic' || normalized === 'hard') return difficultyConfig.hard
  if (normalized === 'legendary' || normalized === 'epic') return difficultyConfig.epic
  return difficultyConfig.medium
}

export function QuestOrganization({
  quests,
  onQuestToggle,
  onQuestFavorite,
  onQuestEdit,
  onQuestDelete,
  onQuestDuplicate,
  onAddQuest,
  showCategoryFilter = true,
  context = 'quests',
  hideOverview = false,
  hideCategoryOverview = false,
  onlyShowOverviews = false,
  isLoading = false,
  bossQuestId,
  onToggleBossQuest,
  weeklyCompletionMap,
  onInspectQuestYear,
  linkedMasteryMap,
}: QuestOrganizationProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'reward' | 'difficulty'>('name')

  // Collapse state for sections
  const [isOverviewCollapsed, setIsOverviewCollapsed] = useState(false)
  const [isCategoriesCollapsed, setIsCategoriesCollapsed] = useState(false)
  const [isFiltersCollapsed, setIsFiltersCollapsed] = useState(false)
  const [isConqueredExpanded, setIsConqueredExpanded] = useState(false)
  const [kindlingMap, setKindlingMap] = useState<QuestKindlingMap>({})

  useEffect(() => {
    let active = true;
    loadQuestKindlingMap().then((map) => {
      if (active) setKindlingMap(map);
    });
    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<QuestKindlingMap>).detail;
      if (detail) setKindlingMap(detail);
      else loadQuestKindlingMap().then((map) => { if (active) setKindlingMap(map); });
    };
    window.addEventListener('quest-kindling-updated', onUpdated);
    return () => {
      active = false;
      window.removeEventListener('quest-kindling-updated', onUpdated);
    };
  }, []);



  const labels = {
    quests: {
      title: 'Quests',
      subtitle: 'Track your quest progress and rewards',
      categories: 'Quest Categories',
      categoriesSubtitle: 'Progress by quest type',
      filters: 'Quest Filters',
      searchPlaceholder: 'Search quests...',
      addButton: 'Add quest',
      noItems: 'No quests found',
      noItemsSubtitle: 'Start your journey by adding a new quest',
      showing: 'quests'
    },
    challenges: {
      title: 'Challenge overview',
      subtitle: 'Track your challenge progress and rewards',
      categories: 'Challenge categories',
      categoriesSubtitle: 'Progress by challenge type',
      filters: 'Challenge filters',
      searchPlaceholder: 'Search challenges...',
      addButton: 'Add challenge',
      noItems: 'No challenges found',
      noItemsSubtitle: 'Try adjusting your filters or add a new challenge',
      showing: 'challenges'
    },
    milestones: {
      title: 'Milestone overview',
      subtitle: 'Track your milestone progress and rewards',
      categories: 'Milestone categories',
      categoriesSubtitle: 'Progress by milestone type',
      filters: 'Milestone filters',
      searchPlaceholder: 'Search milestones...',
      addButton: 'Add milestone',
      noItems: 'No milestones found',
      noItemsSubtitle: 'Try adjusting your filters or add a new milestone',
      showing: 'milestones'
    }
  }

  const currentLabels = labels[context]

  // Get appropriate categories based on context
  const getAvailableCategories = () => {
    if (context === 'challenges') {
      return [
        'Push/Legs/Core',
        'Pull/Shoulder/Core',
        'Legs/Arms/Core',
        'Core & Flexibility',
        'HIIT & Full Body',
        // Include legacy categories if they exist in the quests data
        ...(quests.some(q => q.category === 'Push Day (Chest, Shoulders, Triceps)') ? ['Push Day (Chest, Shoulders, Triceps)'] : []),
        ...(quests.some(q => q.category === 'Pull Day (Back, Biceps)') ? ['Pull Day (Back, Biceps)'] : []),
        ...(quests.some(q => q.category === 'Leg Day') ? ['Leg Day'] : [])
      ];
    }
    if (context === 'quests') {
      return [
        'might',
        'knowledge',
        'honor',
        'castle',
        'craft',
        'vitality',
        'wellness',
        'exploration'
      ];
    }
    return Object.keys(categoryConfig);
  };

  // Set default selected category based on context
  useEffect(() => {
    if (context === 'challenges') {
      setSelectedCategory('all'); // Default to all categories
    } else if (context === 'quests') {
      setSelectedCategory('might');
    } else {
      setSelectedCategory('all');
    }
  }, [context]);

  // Filter and sort quests
  const normalizedQuery = (searchQuery || '').toLowerCase()
  const filteredQuests = (Array.isArray(quests) ? quests : []).filter(quest => {
    if (!quest) return false
    const questName = String(quest.name || quest.title || '').toLowerCase()
    const questDescription = String(quest.description || '').toLowerCase()
    const matchesCategory = selectedCategory === 'all' || quest.category === selectedCategory
    const matchesDifficulty = selectedDifficulty === 'all' || quest.difficulty === selectedDifficulty
    const matchesStatus = selectedStatus === 'all' ||
      (selectedStatus === 'completed' && quest.completed) ||
      (selectedStatus === 'active' && !quest.completed)
    const matchesSearch = !normalizedQuery ||
      questName.includes(normalizedQuery) ||
      questDescription.includes(normalizedQuery)

    return matchesCategory && matchesDifficulty && matchesStatus && matchesSearch
  })

  // Sort quests
  const sortedQuests = [...filteredQuests].sort((a, b) => {
    switch (sortBy) {
      case 'reward':
        return ((b.gold || 0) + (b.xp || 0)) - ((a.gold || 0) + (a.xp || 0))
      case 'difficulty':
        const difficultyOrder: Record<string, number> = {
          easy: 1, novice: 1,
          medium: 2, adventurer: 2,
          hard: 3, heroic: 3,
          epic: 4, legendary: 4
        }
        return (difficultyOrder[a.difficulty?.toLowerCase()] || 0) -
          (difficultyOrder[b.difficulty?.toLowerCase()] || 0)
      default:
        return String(a.name || a.title || '').localeCompare(String(b.name || b.title || ''))
    }
  })

  // Calculate statistics
  const stats = {
    total: quests.length,
    completed: quests.filter(q => q.completed).length,
    active: quests.filter(q => !q.completed).length,
    favorited: quests.filter(q => q.favorited).length,
    totalReward: quests.reduce((sum, q) => sum + (q.gold || 0) + (q.xp || 0), 0)
  }

  const getCategoryStats = (category: string) => {
    const categoryQuests = quests.filter(q => q.category === category)
    return {
      total: categoryQuests.length,
      completed: categoryQuests.filter(q => q.completed).length,
      totalReward: categoryQuests.reduce((sum, q) => sum + (q.gold || 0) + (q.xp || 0), 0)
    }
  }

  const [recentlyCompletedIds, setRecentlyCompletedIds] = useState<Set<string>>(new Set());

  const handleToggleWrapper = (questId: string, completed: boolean, mode?: 'full' | 'kindling') => {
    if (completed) {
      setRecentlyCompletedIds(prev => new Set(prev).add(questId));
      setTimeout(() => {
        setRecentlyCompletedIds(prev => {
          const next = new Set(prev);
          next.delete(questId);
          return next;
        });
      }, 800);
    }
    onQuestToggle(questId, completed, undefined, mode);
  };

  const activeQuests = sortedQuests.filter(q => !q.completed || recentlyCompletedIds.has(q.id));
  const conqueredQuests = quests.filter(q => q.completed && !recentlyCompletedIds.has(q.id));

  return (
    <div className="space-y-6">
      {/* Quest Statistics */}
      {!hideOverview && (
        <Card className="border-amber-800/20 bg-gradient-to-br from-zinc-900 to-zinc-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-amber-400">
                  <TrendingUp className="h-5 w-5" />
                  {currentLabels.title}
                </CardTitle>
                <CardDescription className="text-zinc-300">
                  {currentLabels.subtitle}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOverviewCollapsed(!isOverviewCollapsed)}
                className="h-8 w-8 p-0 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
              >
                {isOverviewCollapsed ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
              </Button>
            </div>
          </CardHeader>
          {!isOverviewCollapsed && (
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                <div className="text-center p-4 bg-zinc-950/80 border border-amber-900/30 rounded-xl shadow-md space-y-1">
                  <div className="text-2xl font-bold font-mono text-white">{stats.total}</div>
                  <div className="text-xs text-zinc-400 font-serif">Total quests</div>
                </div>
                <div className="text-center p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl shadow-md space-y-1">
                  <div className="text-2xl font-bold font-mono text-emerald-400">{stats.completed}</div>
                  <div className="text-xs text-zinc-400 font-serif">Completed</div>
                </div>
                <div className="text-center p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl shadow-md space-y-1">
                  <div className="text-2xl font-bold font-mono text-amber-400">{stats.active}</div>
                  <div className="text-xs text-zinc-400 font-serif">Active</div>
                </div>
                <div className="text-center p-4 bg-purple-950/20 border border-purple-500/30 rounded-xl shadow-md space-y-1">
                  <div className="text-2xl font-bold font-mono text-purple-400">{stats.totalReward}</div>
                  <div className="text-xs text-zinc-400 font-serif">Total reward</div>
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* Category Overview */}
      {!hideCategoryOverview && (
        <Card className="border-amber-800/20 bg-gradient-to-br from-zinc-900 to-zinc-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-amber-400">
                  <Target className="h-5 w-5" />
                  {currentLabels.categories}
                </CardTitle>
                <CardDescription className="text-zinc-300">
                  {currentLabels.categoriesSubtitle}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsCategoriesCollapsed(!isCategoriesCollapsed)}
                className="h-8 w-8 p-0 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
              >
                {isCategoriesCollapsed ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
              </Button>
            </div>
          </CardHeader>
          {!isCategoriesCollapsed && (
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {getAvailableCategories().map(key => {
                  const config = categoryConfig[key as keyof typeof categoryConfig];
                  const stats = getCategoryStats(key)
                  const progress = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0

                  return (
                    <Card key={key} className={`border ${config.borderColor} ${config.bgColor} hover:shadow-lg transition-all duration-300`}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-2xl">{config.icon}</span>
                          <div>
                            <h3 className={`font-semibold ${config.color}`}>{config.name}</h3>
                            <p className="text-xs text-zinc-400">{config.description}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-zinc-300">Progress</span>
                            <span className={`font-semibold ${config.color}`}>
                              {stats.completed}/{stats.total}
                            </span>
                          </div>
                          <div className="w-full bg-zinc-700 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${config.color.replace('text-', 'bg-')}`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="text-xs text-zinc-400">
                            {stats.totalReward} total reward
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* Only show filters and quest cards if not in overview-only mode */}
      {!onlyShowOverviews && (
        <>
          {/* Filters and Search */}
          <Card className="border-amber-800/20 bg-gradient-to-br from-zinc-900 to-zinc-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-amber-400">
                  <Filter className="h-5 w-5" />
                  {currentLabels.filters}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsFiltersCollapsed(!isFiltersCollapsed)}
                  className="h-8 w-8 p-0 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
                >
                  {isFiltersCollapsed ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                </Button>
              </div>
            </CardHeader>
            {!isFiltersCollapsed && (
              <CardContent className="space-y-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <DebouncedInput
                    placeholder={currentLabels.searchPlaceholder}
                    value={searchQuery}
                    onChange={setSearchQuery}
                    debounceMs={200}
                    className="pl-10 bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>

                {/* 3-Tier Horizontal Icon-Pill Category Ribbon */}
                {showCategoryFilter && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-xs font-bold font-mono transition-all shrink-0 flex items-center gap-1 border",
                        selectedCategory === 'all'
                          ? "bg-amber-500 text-zinc-950 border-amber-400 shadow-md"
                          : "bg-zinc-900 text-zinc-300 border-zinc-700/60 hover:bg-zinc-800"
                      )}
                    >
                      🌟 All categories
                    </button>
                    {getAvailableCategories().map(key => {
                      const cfg = categoryConfig[key as keyof typeof categoryConfig];
                      const isSel = selectedCategory === key;
                      return (
                        <button
                          key={key}
                          onClick={() => setSelectedCategory(key)}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-xs font-bold font-mono transition-all shrink-0 flex items-center gap-1.5 border",
                            isSel
                              ? "bg-amber-500 text-zinc-950 border-amber-400 shadow-md"
                              : "bg-zinc-900 text-zinc-300 border-zinc-700/60 hover:bg-zinc-800"
                          )}
                        >
                          <HeraldicShield category={key} size="sm" />
                          <span>{cfg?.name || key}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="text-sm text-zinc-300 mb-2 block font-serif">Difficulty</label>
                    <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                      <SelectTrigger className="bg-zinc-800 border-zinc-700">
                        <SelectValue placeholder="All difficulties" />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-700">
                        <SelectItem value="all">All difficulties</SelectItem>
                        {Object.entries(difficultyConfig).map(([key, config]) => (
                          <SelectItem key={key} value={key}>
                            {config.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm text-zinc-300 mb-2 block font-serif">Status</label>
                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                      <SelectTrigger className="bg-zinc-800 border-zinc-700">
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-700">
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm text-zinc-300 mb-2 block font-serif">Sort by</label>
                    <Select value={sortBy} onValueChange={(value) => setSortBy(value as 'name' | 'reward' | 'difficulty')}>
                      <SelectTrigger className="bg-zinc-800 border-zinc-700">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-700">
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="reward">Reward</SelectItem>
                        <SelectItem value="difficulty">Difficulty</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Results Summary */}
                <div className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg">
                  <span className="text-sm text-zinc-300">
                    Showing {sortedQuests.length} of {quests.length} {currentLabels.showing}
                  </span>
                  <Button
                    onClick={onAddQuest}
                    className="bg-amber-500 hover:bg-amber-600 text-black"
                    size="sm"
                  >
                    {currentLabels.addButton}
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Quest List */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <QuestCardSkeleton key={i} />
                ))}
              </div>
            ) : activeQuests.length === 0 && conqueredQuests.length === 0 ? (
              <EmptyState
                title={selectedCategory !== 'all' ? `No ${categoryConfig[selectedCategory as keyof typeof categoryConfig]?.name || selectedCategory} Quests Active` : currentLabels.noItems}
                description={selectedCategory !== 'all' ? `You have no active habits under ${categoryConfig[selectedCategory as keyof typeof categoryConfig]?.name || selectedCategory}. Tap below to forge one now!` : currentLabels.noItemsSubtitle}
                icon={context === 'challenges' ? Dumbbell : context === 'milestones' ? Flag : Scroll}
                action={
                  <Button
                    onClick={onAddQuest}
                    className="bg-amber-500 hover:bg-amber-600 text-black mt-4 font-bold font-serif shadow-lg"
                  >
                    {currentLabels.addButton}
                  </Button>
                }
                className="border-amber-800/20 bg-gradient-to-br from-zinc-900 to-zinc-800"
              />
            ) : (
              <>
              <motion.div 
                className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: { staggerChildren: 0.05 }
                  }
                }}
                initial="hidden"
                animate="show"
              >
                <AnimatePresence mode="popLayout">
                  {activeQuests.map((quest) => (
                    <motion.div 
                      key={quest.id} 
                      layout
                      className="h-full flex flex-col"
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
                      }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    >
                      <Card
                        className={`relative overflow-hidden border transition-all duration-500 ease-in-out hover:shadow-lg h-full flex flex-col justify-between min-h-[220px] ${quest.completed
                          ? 'border-emerald-500/60 bg-gradient-to-br from-emerald-950/90 via-green-950/90 to-emerald-950/90 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                          : 'border-amber-800/20 bg-zinc-900 hover:border-amber-500/40'
                          }`}
                        aria-label={`Quest card: ${quest.name}`}
                      >
                        {/* Completed Notary Wax Stamp Watermark */}
                        {quest.completed && (
                          <div className="absolute right-2.5 bottom-2 z-0 pointer-events-none opacity-80">
                            <MedievalWaxStamp
                              size="sm"
                              variant="crimson"
                              text="Complete"
                              subtext="Royal guild"
                            />
                          </div>
                        )}

                        {/* Mobile swipe/tap affordance indicator strip */}
                        {!quest.completed && (
                          <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-amber-600/10 via-amber-500/40 to-amber-600/10 rounded-r-xl pointer-events-none md:hidden" />
                        )}
                    <CardContent className="p-4 h-full flex flex-col justify-between">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-amber-900/40 bg-zinc-950/80 shadow-inner">
                            <HeraldicShield category={quest.category} size="sm" />
                            <span className="text-xs font-serif font-bold text-amber-200">{categoryConfig[quest.category as keyof typeof categoryConfig]?.name || quest.category}</span>
                          </div>
                          {quest.isFriendQuest && (
                            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 flex items-center gap-1 text-xs">
                              <Star className="w-3 h-3" />
                              Friend
                            </Badge>
                          )}
                          {Boolean(quest.isPrivate || quest.is_private) && (
                            <Badge variant="outline" className="bg-purple-950/40 text-purple-300 border-purple-800/40 flex items-center gap-1 text-xs">
                              <Lock className="w-3 h-3 text-purple-400" />
                              Private
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          {context === 'quests' && onToggleBossQuest && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleBossQuest(quest.id);
                              }}
                              title={bossQuestId === quest.id ? "Remove Boss Habit" : "Set as Boss Habit"}
                            >
                              <Crown className={`h-4 w-4 ${bossQuestId === quest.id ? 'text-amber-500 fill-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]' : 'text-zinc-500 hover:text-amber-400'}`} />
                            </Button>
                          )}
                          {quest.favorited && <Star className="h-4 w-4 text-amber-400 fill-current" />}
                          {!quest.is_friend_challenge && (
                            <QuestToggleButton
                              questId={quest.id}
                              questName={quest.name}
                              completed={quest.completed}
                              xp={quest.xp || 50}
                              gold={quest.gold || 25}
                              useCustomToggle={context === 'challenges' || context === 'milestones'}
                              category={quest.category}
                              onToggle={(questId, completed) => {
                                logger.debug('[QuestOrganization] Toggle called:', { questId, completed, context });
                                handleToggleWrapper(questId, completed);
                              }}
                              variant="checkbox"
                            />
                          )}
                          {/* Edit, Copy, and Delete buttons */}
                          <div className="flex items-center gap-1 ml-2">
                            {onQuestDuplicate && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-zinc-400 hover:text-blue-400"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onQuestDuplicate(quest);
                                }}
                                title="Duplicate"
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 text-zinc-400 hover:text-amber-400"
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuestEdit(quest);
                              }}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 text-zinc-400 hover:text-red-400"
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuestDelete(quest.id);
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {context === 'quests' && (
                        <QuestWeeklyStrip
                          completedDates={weeklyCompletionMap?.[String(quest.id)]}
                          completedToday={quest.completed}
                          category={quest.category}
                          onInspectYear={
                            onInspectQuestYear
                              ? () => onInspectQuestYear(String(quest.id))
                              : undefined
                          }
                        />
                      )}

                      <h3 className="font-semibold text-white mb-2 line-clamp-2">
                        {quest.name}
                      </h3>
                      {context === 'quests' && linkedMasteryMap?.[String(quest.id)] && (() => {
                        const m = linkedMasteryMap[String(quest.id)];
                        if (!m) return null;
                        return (
                          <Link
                            href="/character?tab=strengths"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 mb-2 px-2 py-0.5 rounded-md bg-emerald-950/45 border border-emerald-500/35 text-[10px] text-emerald-200 hover:border-amber-400/60 hover:text-amber-200 transition-colors max-w-full"
                          >
                            <Target className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span className="truncate">
                              {m.name} · T{m.tier} ({m.percent}/100)
                            </span>
                          </Link>
                        );
                      })()}
                      <p className="text-sm text-zinc-400 mb-3 line-clamp-2">
                        {quest.description}
                      </p>
                      {!quest.completed && getQuestKindling(kindlingMap, quest.id, quest.name) && (
                        <p className="text-xs text-amber-300/80 mb-3 line-clamp-2 flex items-center gap-1">
                          <Flame className="h-3 w-3 text-amber-400 shrink-0" />
                          <span>2-min: {getQuestKindling(kindlingMap, quest.id, quest.name)}</span>
                        </p>
                      )}

                      {quest.is_friend_challenge && (
                        <div className="space-y-2.5 my-3 p-3 bg-zinc-950/60 rounded-xl border border-amber-900/10">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id={`base-${quest.id}`}
                              checked={quest.completed || false}
                              onChange={(e) => {
                                onQuestToggle(quest.id, e.target.checked, quest.milestoneCompleted);
                              }}
                              className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-amber-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                            />
                            <label htmlFor={`base-${quest.id}`} className={`text-xs cursor-pointer select-none ${quest.completed ? "text-zinc-500 line-through" : "text-zinc-200"}`}>
                              🎯 <strong>Base Goal:</strong> {quest.base_goal}
                            </label>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id={`milestone-${quest.id}`}
                              disabled={!quest.completed}
                              checked={quest.milestoneCompleted || false}
                              onChange={(e) => {
                                onQuestToggle(quest.id, quest.completed, e.target.checked);
                              }}
                              className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-amber-500 focus:ring-0 focus:ring-offset-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            />
                            <label htmlFor={`milestone-${quest.id}`} className={`text-xs cursor-pointer select-none ${!quest.completed ? "text-zinc-500/60 cursor-not-allowed" : (quest.milestoneCompleted ? "text-zinc-500 line-through" : "text-zinc-200")}`}>
                              ⭐ <strong>Milestone (Stretch):</strong> {quest.milestone_goal}
                            </label>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-xs font-serif font-bold text-zinc-400">Rewards</span>
                          <div className="flex items-center gap-1.5">
                            {quest.gold && quest.gold > 0 && (
                              <RewardSocket type="gold" amount={quest.gold} />
                            )}
                            {quest.xp && quest.xp > 0 && (
                              <RewardSocket type="xp" amount={quest.xp} />
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <Badge
                            variant="outline"
                            className={`text-xs ${getDifficultyInfo(quest.difficulty).color}`}
                          >
                            {getDifficultyInfo(quest.difficulty).name}
                          </Badge>
                          <div className="flex items-center gap-1">
                            {context === 'quests' && !quest.completed && !quest.is_friend_challenge && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleWrapper(quest.id, true, 'kindling');
                                }}
                                title={getQuestKindling(kindlingMap, quest.id, quest.name) ? `Two-minute kindling: ${getQuestKindling(kindlingMap, quest.id, quest.name)}` : 'Two-minute kindling (keeps streak ember lit)'}
                                className="h-6 px-2 text-[11px] border-amber-500/40 bg-amber-950/30 hover:bg-amber-900/50 text-amber-200 mr-1 inline-flex items-center gap-1"
                              >
                                <Flame className="h-3 w-3 text-amber-400" />
                                <span>2m</span>
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onQuestFavorite(quest.id)}
                              className="h-6 w-6 p-0"
                            >
                              <Star className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onQuestEdit(quest)}
                              className="h-6 w-6 p-0"
                            >
                              <Target className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
                ))}

                {/* Add Quest Card */}
                <motion.div 
                  layout
                  className="h-full flex flex-col"
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
                  }}
                >
                  <Card
                    className="border-2 border-dashed border-amber-800/40 bg-gradient-to-br from-amber-900/5 to-zinc-900/50 hover:border-amber-600/60 hover:bg-amber-900/10 transition-all duration-300 cursor-pointer group h-full min-h-[220px] flex flex-col justify-center"
                    onClick={onAddQuest}
                    aria-label="Add new quest"
                  >
                    <CardContent className="p-4 h-full flex flex-col items-center justify-center text-center min-h-[220px]">
                      <div className="w-16 h-16 rounded-full bg-amber-500/10 border-2 border-amber-800/30 flex items-center justify-center mb-4 group-hover:bg-amber-500/20 group-hover:border-amber-600/50 group-hover:scale-110 transition-all">
                        <Plus className="h-8 w-8 text-amber-500 group-hover:text-amber-400" />
                      </div>
                      <h3 className="font-semibold text-amber-400 mb-2 group-hover:text-amber-300">
                        {currentLabels.addButton}
                      </h3>
                      <p className="text-sm text-zinc-400 group-hover:text-zinc-300">
                        Create a new {context === 'quests' ? 'quest' : context === 'challenges' ? 'challenge' : 'milestone'} to track
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
                </AnimatePresence>
              </motion.div>
              
              {conqueredQuests.length > 0 && (
                <div className="mt-8 border-t border-zinc-800/40 pt-6 w-full">
                  <button
                    onClick={() => setIsConqueredExpanded(!isConqueredExpanded)}
                    className="flex items-center justify-between w-full p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800/40 hover:bg-zinc-900/50 hover:border-amber-900/40 transition-all duration-200 group text-left shadow-md"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="font-serif font-bold text-sm text-zinc-100 group-hover:text-amber-400 transition-colors flex items-center gap-2">
                        <span>Conquered Today ({conqueredQuests.length})</span>
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-bold gap-1 shrink-0 shadow-sm" title="Data uploaded and synced with server">
                          <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                          <span className="text-[10px] uppercase tracking-wider font-semibold">Uploaded</span>
                        </span>
                      </span>
                    </div>
                    <span className="text-zinc-500 group-hover:text-amber-500 transition-colors text-xs font-semibold">
                      {isConqueredExpanded ? 'Collapse ▴' : 'Expand ▾'}
                    </span>
                  </button>
                  
                  <AnimatePresence>
                    {isConqueredExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden mt-4"
                      >
                        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3 pt-1">
                          {conqueredQuests.map((quest) => (
                            <motion.div 
                              key={quest.id} 
                              layout
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                            >
                              <Card
                                className="border border-emerald-500/50 bg-gradient-to-br from-emerald-950/80 via-green-950/80 to-emerald-950/80 text-emerald-100 shadow-[0_0_15px_rgba(16,185,129,0.15)] transition-all duration-500 ease-in-out opacity-80 hover:opacity-100 hover:shadow-lg"
                                aria-label={`Quest card: ${quest.name}`}
                              >
                                <CardContent className="p-4">
                                  <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <Badge
                                        variant="outline"
                                        className="text-xs text-zinc-400 flex items-center gap-1.5 px-2 py-0.5"
                                      >
                                        <span className="text-sm select-none">{categoryConfig[quest.category as keyof typeof categoryConfig]?.icon || '📋'}</span>
                                        <span>{categoryConfig[quest.category as keyof typeof categoryConfig]?.name || quest.category}</span>
                                      </Badge>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <QuestToggleButton
                                        questId={quest.id}
                                        questName={quest.name}
                                        completed={quest.completed}
                                        xp={quest.xp || 50}
                                        gold={quest.gold || 25}
                                        useCustomToggle={context === 'challenges' || context === 'milestones'}
                                        category={quest.category}
                                        onToggle={(questId, completed) => {
                                          onQuestToggle(questId, completed);
                                        }}
                                        variant="checkbox"
                                      />
                                    </div>
                                  </div>
                                  {context === 'quests' && (
                                    <QuestWeeklyStrip
                                      completedDates={weeklyCompletionMap?.[String(quest.id)]}
                                      completedToday={quest.completed}
                                      category={quest.category}
                                      onInspectYear={
                                        onInspectQuestYear
                                          ? () => onInspectQuestYear(String(quest.id))
                                          : undefined
                                      }
                                    />
                                  )}
                                  <h3 className="font-semibold text-zinc-300 mb-1 line-clamp-1 line-through">
                                    {getCleanQuestTitle(quest)}
                                  </h3>
                                  <p className="text-xs text-zinc-500 mb-2 line-clamp-1">
                                    {quest.description}
                                  </p>
                                  <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-800/30">
                                    <span className="text-zinc-500">Reward Claimed</span>
                                    <div className="flex items-center gap-1 font-mono text-[10px] text-green-500/80 font-bold">
                                      {quest.gold && quest.gold > 0 && <span>🪙 {quest.gold}</span>}
                                      {quest.xp && quest.xp > 0 && <span>⭐ {quest.xp}</span>}
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}