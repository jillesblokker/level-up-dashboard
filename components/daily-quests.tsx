"use client"

import { useState, useEffect, useCallback } from "react"
import { Sword, Brain, Shield, Castle, Brush, Leaf } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { showQuestCompletionToast } from '@/components/enhanced-reward-toast'
import { toast } from "@/components/ui/use-toast"
import { useSupabaseSync } from '@/hooks/use-supabase-sync'
import { questCache } from '@/lib/cache-manager'
import { CategoryQuestSection, type QuestItem } from "./category-quest-section"
import { type QuestCategory } from "./quest-form-dialog"
import { getUserScopedItem, setUserScopedItem } from "@/lib/user-scoped-storage"
import { getLocalDateKey } from '@/lib/castle-service';

// Default quest data - organized by category
const defaultQuestItems: QuestItem[] = [
  // Might category
  { id: "pushups", name: "300x Pushups", icon: "🏋️", category: "might", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "plank", name: "Plank 3:00", icon: "🧎", category: "might", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "walk", name: "Walk", icon: "🚶", category: "might", completed: false, rewards: { experience: 50, gold: 25 } },

  // Knowledge category
  { id: "spanish", name: "Spanish", icon: "🇪🇸", category: "knowledge", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "piano", name: "Duo Piano", icon: "🎹", category: "knowledge", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "mindpal", name: "Mindpal", icon: "🧠", category: "knowledge", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "typing", name: "Quick Typing", icon: "⌨️", category: "knowledge", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "read", name: "Read 5 Minutes", icon: "📚", category: "knowledge", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "vitamind", name: "Vitamin D", icon: "☀️", category: "knowledge", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "draw", name: "24 Draw Lesson", icon: "🖼️", category: "knowledge", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "academy", name: "Daily Hype 4 Academy", icon: "🎓", category: "knowledge", completed: false, rewards: { experience: 50, gold: 25 } },

  // Honor category
  { id: "wake", name: "Wake Up Before 10", icon: "⏰", category: "honor", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "toothbrushing", name: "Toothbrushing", icon: "🪥", category: "honor", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "handwriting", name: "Handwriting", icon: "✍️", category: "honor", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "shave", name: "Shave", icon: "🪒", category: "honor", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "barber", name: "Barber", icon: "💇", category: "honor", completed: false, rewards: { experience: 50, gold: 25 } },

  // Castle category
  { id: "dishwasher", name: "Dishwasher", icon: "🍽️", category: "castle", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "diaper", name: "Diaper Bin", icon: "🗑️", category: "castle", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "vacuum", name: "Vacuuming", icon: "🧹", category: "castle", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "plants", name: "Water Plants", icon: "🪴", category: "castle", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "laundry", name: "Bed Laundry", icon: "🧺", category: "castle", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "trash", name: "Trash Bin at the Road", icon: "🗑️", category: "castle", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "paper", name: "Paper on the Road", icon: "📄", category: "castle", completed: false, rewards: { experience: 50, gold: 25 } },

  // Craft category
  { id: "doodle", name: "Doodle", icon: "🖌️", category: "craft", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "animate", name: "Animate", icon: "🎬", category: "craft", completed: false, rewards: { experience: 50, gold: 25 } },

  // Vitality category
  { id: "battubby", name: "Battubby", icon: "🛁", category: "vitality", completed: false, rewards: { experience: 50, gold: 25 } },
  { id: "mango", name: "Mango Food Fill", icon: "🥭", category: "vitality", completed: false, rewards: { experience: 50, gold: 25 } },
]

// Category configuration for rendering
const categories: Array<{
  key: QuestCategory
  icon: typeof Sword
}> = [
    { key: 'might', icon: Sword },
    { key: 'knowledge', icon: Brain },
    { key: 'honor', icon: Shield },
    { key: 'castle', icon: Castle },
    { key: 'craft', icon: Brush },
    { key: 'vitality', icon: Leaf },
  ]

export function DailyQuests() {
  const { isSignedIn } = useSupabaseSync()

  // Quest state
  const [questItems, setQuestItems] = useState<QuestItem[]>([])

  // New quest form state
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [dialogCategory, setDialogCategory] = useState<QuestCategory>('might')
  const [newQuestName, setNewQuestName] = useState("")
  const [newQuestIcon, setNewQuestIcon] = useState("")
  const [newQuestExperience, setNewQuestExperience] = useState(50)
  const [newQuestGold, setNewQuestGold] = useState(25)
  const [newQuestFrequency, setNewQuestFrequency] = useState("")

  // Check for daily reset
  const checkForReset = useCallback(() => {
    const currentDate = new Date().toISOString().slice(0, 10)
    const lastReset = getUserScopedItem('last-quest-reset-date') || localStorage.getItem('daily-quests-reset-date')

    if (lastReset !== currentDate) {
      questCache.clear()
      setQuestItems(prevQuests =>
        prevQuests.map(quest => ({ ...quest, completed: false }))
      )
      setUserScopedItem('last-quest-reset-date', currentDate)
      localStorage.setItem('daily-quests-reset-date', currentDate)
    }
  }, [])

  // Check for daily reset on mount and interval when tab is visible
  useEffect(() => {
    checkForReset()
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && !document.hidden) {
        checkForReset()
      }
    }, 60000)
    return () => clearInterval(interval)
  }, [checkForReset])

  // Load quests on mount and sync completion status with backend & localStorage
  useEffect(() => {
    const todayStr = getLocalDateKey();
    const storageKey = `daily-quests-state-${todayStr}`;

    // 1. Initial hydration from defaultQuestItems + localStorage
    let currentItems = defaultQuestItems;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsedSaved: Record<string, boolean> = JSON.parse(saved);
        currentItems = defaultQuestItems.map(q => ({
          ...q,
          completed: parsedSaved[q.id] ?? parsedSaved[q.name.toLowerCase()] ?? q.completed
        }));
      }
    } catch {}
    setQuestItems(currentItems);

    // 2. Fetch ground-truth completions from server API
    async function syncWithServer() {
      try {
        const res = await fetch('/api/quests?t=' + Date.now());
        if (res.ok) {
          const serverQuests = await res.json();
          if (Array.isArray(serverQuests)) {
            const completedMap = new Map<string, boolean>();
            serverQuests.forEach((sq: any) => {
              if (sq.completed) {
                if (sq.id) completedMap.set(String(sq.id).toLowerCase(), true);
                if (sq.name) completedMap.set(String(sq.name).toLowerCase(), true);
                if (sq.title) completedMap.set(String(sq.title).toLowerCase(), true);
              }
            });

            setQuestItems(prev => {
              const updated = prev.map(q => {
                const isServerCompleted = completedMap.has(q.id.toLowerCase()) || completedMap.has(q.name.toLowerCase());
                return isServerCompleted ? { ...q, completed: true } : q;
              });
              // Cache updated state
              try {
                const saveMap: Record<string, boolean> = {};
                updated.forEach(item => { if (item.completed) saveMap[item.id] = true; });
                localStorage.setItem(storageKey, JSON.stringify(saveMap));
              } catch {}
              return updated;
            });
          }
        }
      } catch (err) {
        console.error('[DailyQuests] Server completion sync error:', err);
      }
    }

    syncWithServer();
  }, [isSignedIn])

  // Toggle quest completion
  const toggleQuest = useCallback(async (questId: string) => {
    const todayStr = getLocalDateKey();
    const storageKey = `daily-quests-state-${todayStr}`;

    setQuestItems(prev => {
      const updated = prev.map(quest =>
        quest.id === questId ? { ...quest, completed: !quest.completed } : quest
      );
      try {
        const saveMap: Record<string, boolean> = {};
        updated.forEach(item => { if (item.completed) saveMap[item.id] = true; });
        localStorage.setItem(storageKey, JSON.stringify(saveMap));
      } catch {}
      return updated;
    });

    const toggledQuest = questItems.find(q => q.id === questId)
    if (!toggledQuest) return

    const newCompletedState = !toggledQuest.completed

    if (isSignedIn) {
      try {
        const response = await fetch('/api/quests/smart-completion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questId,
            completed: newCompletedState,
            xpReward: toggledQuest.rewards.experience,
            goldReward: toggledQuest.rewards.gold
          }),
        })

        if (!response.ok) {
          toast({
            title: "Sync Warning",
            description: "Quest updated locally. Will retry sync later.",
            variant: "destructive"
          })
        } else if (newCompletedState) {
          const responseData = await response.json()
          
          showQuestCompletionToast(
            toggledQuest.name,
            responseData.rewards?.gold || toggledQuest.rewards.gold,
            responseData.rewards?.xp || toggledQuest.rewards.experience,
            responseData.scavengedMaterial ? `${responseData.scavengedMaterial.emoji} ${responseData.scavengedMaterial.name}` : undefined,
            responseData.droppedGems
          )
        }
      } catch {
        toast({
          title: "Sync Warning",
          description: "Quest updated locally. Will retry sync later.",
          variant: "destructive"
        })
      }
    }
  }, [questItems, isSignedIn])

  // Add new quest
  const addNewQuest = useCallback(() => {
    if (newQuestName.trim() === "") return

    const newQuest: QuestItem = {
      id: Date.now().toString(),
      name: newQuestName,
      icon: newQuestIcon || "❓",
      category: dialogCategory,
      completed: false,
      rewards: {
        experience: newQuestExperience,
        gold: newQuestGold
      },
      ...(newQuestFrequency.trim() ? { frequency: newQuestFrequency.trim() } : {})
    }

    setQuestItems(prev => [...prev, newQuest])

    // Reset form
    setNewQuestName("")
    setNewQuestIcon("")
    setNewQuestExperience(50)
    setNewQuestGold(25)
    setNewQuestFrequency("")
    setIsDialogOpen(false)
  }, [newQuestName, newQuestIcon, dialogCategory, newQuestExperience, newQuestGold, newQuestFrequency])

  // Dialog open handler
  const handleDialogOpenChange = useCallback((open: boolean, category: QuestCategory) => {
    setIsDialogOpen(open)
    if (open) setDialogCategory(category)
  }, [])

  // Filter quests by category
  const getQuestsByCategory = (category: QuestCategory) =>
    questItems.filter(item => item.category === category)

  // Calculate stats
  const completedCount = questItems.filter(item => item.completed).length
  const totalCount = questItems.length
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Stats Header */}
      <Card className="bg-zinc-950 border-amber-800/50 ">
        <CardHeader>
          <CardTitle className="text-amber-500 flex items-center justify-between">
            <span className="flex items-center gap-2">
              Daily Quests
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-800/60 text-cyan-300 flex items-center gap-1 font-sans font-medium">
                🛡️ Streak Protected
              </span>
            </span>
            <span className="text-sm font-normal">{completedCount}/{totalCount} ({completionPercentage}%)</span>
          </CardTitle>
          <CardDescription>Track your daily tasks by category</CardDescription>
        </CardHeader>
      </Card>

      {/* Category Sections */}
      {categories.map(({ key, icon }) => (
        <CategoryQuestSection
          key={key}
          category={key}
          icon={icon}
          quests={getQuestsByCategory(key)}
          onToggleQuest={toggleQuest}
          isDialogOpen={isDialogOpen}
          currentDialogCategory={dialogCategory}
          onDialogOpenChange={handleDialogOpenChange}
          questName={newQuestName}
          onQuestNameChange={setNewQuestName}
          questIcon={newQuestIcon}
          onQuestIconChange={setNewQuestIcon}
          questFrequency={newQuestFrequency}
          onQuestFrequencyChange={setNewQuestFrequency}
          questExperience={newQuestExperience}
          onQuestExperienceChange={setNewQuestExperience}
          questGold={newQuestGold}
          onQuestGoldChange={setNewQuestGold}
          onAddQuest={addNewQuest}
        />
      ))}
    </div>
  )
}