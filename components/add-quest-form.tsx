"use client"

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sword, Brain, Crown, Castle, Hammer, Heart, Sun, PersonStanding, Star, Zap, Flame, Trophy, Sparkles, Lock } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { useAuth } from '@clerk/nextjs'
import { toast } from '@/components/ui/use-toast'
import { TEXT_CONTENT } from '@/lib/text-content'
import { getKindlingPlaceholder, getQuestKindling, loadQuestKindlingMap, saveQuestKindling } from '@/lib/quest-kindling'
import { unwrapApiResponse } from '@/lib/api-response-unwrapper'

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

const categoryLabels = {
    might: TEXT_CONTENT.quests.categories.might,
    knowledge: TEXT_CONTENT.quests.categories.knowledge,
    honor: TEXT_CONTENT.quests.categories.honor,
    castle: TEXT_CONTENT.quests.categories.castle,
    craft: TEXT_CONTENT.quests.categories.craft,
    vitality: TEXT_CONTENT.quests.categories.vitality,
    wellness: TEXT_CONTENT.quests.categories.wellness,
    exploration: TEXT_CONTENT.quests.categories.exploration,
};

const questCategories = ['might', 'knowledge', 'honor', 'castle', 'craft', 'vitality', 'wellness', 'exploration'];

const INSPIRATION_PRESETS = [
    { name: "Visit a local market", desc: "Explore local merchants and fresh ingredients", category: "exploration", difficulty: "easy" },
    { name: "Take a new route home", desc: "Discover unfamiliar streets or scenic paths", category: "exploration", difficulty: "easy" },
    { name: "Drink 2 glasses of fresh water", desc: "Hydrate early before noon", category: "vitality", difficulty: "easy" },
    { name: "Read 10 pages of a book", desc: "Focus mind and gain wisdom", category: "knowledge", difficulty: "easy" },
    { name: "15 morning push-ups", desc: "Build physical might and discipline", category: "might", difficulty: "medium" },
    { name: "Write 3 things grateful for", desc: "Reflect on sovereign blessings", category: "wellness", difficulty: "easy" },
    { name: "Clean & organize main desk", desc: "Tidy working space for high productivity", category: "castle", difficulty: "easy" },
    { name: "Call or text an old friend", desc: "Nurture honorable bonds and fellowship", category: "honor", difficulty: "easy" },
];

interface AddQuestFormProps {
    onSuccess: () => void;
    onCancel: () => void;
    initialData?: any;
}

export function AddQuestForm({ onSuccess, onCancel, initialData }: AddQuestFormProps) {
    const { getToken } = useAuth()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [newQuest, setNewQuest] = useState({
        name: '',
        description: '',
        category: 'might',
        difficulty: 'medium',
        mandatePeriod: 'daily',
        mandateCount: 1,
        isPrivate: false
    })
    const [kindlingText, setKindlingText] = useState('')

    // Init with data if provided
    React.useEffect(() => {
        if (initialData) {
            setNewQuest({
                name: initialData.name || '',
                description: initialData.description || '',
                category: initialData.category || 'might',
                difficulty: initialData.difficulty || 'medium',
                mandatePeriod: initialData.mandate_period || 'daily',
                mandateCount: initialData.mandate_count || 1,
                isPrivate: Boolean(initialData.isPrivate || initialData.is_private)
            })
            loadQuestKindlingMap().then((map) => {
                const existing = getQuestKindling(map, initialData.id, initialData.name)
                if (existing) setKindlingText(existing)
            })
        }
    }, [initialData])

    const difficultySettings = {
        easy: { label: TEXT_CONTENT.quests.difficulties.easy, color: 'text-green-400', gold: 10, xp: 20, icon: <Star className="w-4 h-4" /> },
        medium: { label: TEXT_CONTENT.quests.difficulties.medium, color: 'text-blue-400', gold: 25, xp: 50, icon: <Zap className="w-4 h-4" /> },
        hard: { label: TEXT_CONTENT.quests.difficulties.hard, color: 'text-orange-400', gold: 60, xp: 120, icon: <Flame className="w-4 h-4" /> },
        epic: { label: TEXT_CONTENT.quests.difficulties.epic, color: 'text-purple-400', gold: 150, xp: 300, icon: <Trophy className="w-4 h-4" /> },
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newQuest.name.trim()) return

        setLoading(true)
        setError(null)

        try {
            const token = await getToken({ template: 'supabase' })
            const response = await fetch('/api/quests/new', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...newQuest,
                    is_private: newQuest.isPrivate,
                    mandate_period: newQuest.mandatePeriod,
                    mandate_count: newQuest.mandateCount,
                    is_active: true
                })
            })

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || TEXT_CONTENT.quests.toast.errorAdd)
            }

            const rawResult = await response.json().catch(() => null)
            const unwrapped = rawResult ? unwrapApiResponse<any>(rawResult) : null
            const createdQuestId = unwrapped?.quest?.id || unwrapped?.id || initialData?.id
            if (kindlingText.trim() || initialData) {
                await saveQuestKindling(createdQuestId || newQuest.name, kindlingText)
            }

            toast({
                title: TEXT_CONTENT.quests.toast.successTitle,
                description: TEXT_CONTENT.quests.toast.successDesc.replace('{name}', newQuest.name),
                duration: 3000,
            })

            // Dispatch event for other components to refresh
            window.dispatchEvent(new CustomEvent('quest-added', { detail: { category: newQuest.category } }))

            onSuccess()
        } catch (err) {
            setError(err instanceof Error ? err.message : TEXT_CONTENT.quests.toast.errorGeneric)
        } finally {
            setLoading(false)
        }
    }

    const handleQuestNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const name = e.target.value;
        const lowerName = name.toLowerCase();
        let updates: Partial<typeof newQuest> = { name };

        // Smart Category Detection
        if (lowerName.match(/\b(run|gym|lift|workout|pushups|squats|train|exercise|sprint|jog)\b/)) updates.category = 'might';
        else if (lowerName.match(/\b(read|study|learn|research|book|course|listen)\b/)) updates.category = 'knowledge';
        else if (lowerName.match(/\b(meditate|sleep|drink|water|relax|breathe|stretch|yoga)\b/)) updates.category = 'vitality';
        else if (lowerName.match(/\b(code|debug|fix|build|create|design|draw|paint|write|craft)\b/)) updates.category = 'craft';
        else if (lowerName.match(/\b(call|email|meet|date|family|friend|talk|social)\b/)) updates.category = 'honor'; // Honor often relates to social bonds/reputation
        else if (lowerName.match(/\b(clean|tidy|chore|organize|house|ledger|money|budget)\b/)) updates.category = 'castle';
        else if (lowerName.match(/\b(walk|hike|explore|visit|travel|drive)\b/)) updates.category = 'exploration';
        else if (lowerName.match(/\b(morning|night|routine|habit|sun)\b/)) updates.category = 'wellness';

        // Smart Difficulty Detection
        if (lowerName.match(/\b(hard|epic|huge|boss|marathon|project)\b/)) updates.difficulty = 'epic';
        else if (lowerName.match(/\b(easy|quick|small|tiny|fast)\b/)) updates.difficulty = 'easy';

        setNewQuest(prev => ({ ...prev, ...updates }));
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 py-2">
            {error && (
                <div className="p-4 bg-red-950/40 border border-red-500/50 rounded-lg text-red-200 text-sm animate-in fade-in slide-in-from-top-1">
                    <div className="flex items-center gap-2">
                        <span className="font-bold">⚠️ Error:</span>
                        {error}
                    </div>
                </div>
            )}

            {/* Quest Inspiration Bar */}
            <div className="space-y-2 bg-amber-950/20 p-3 rounded-xl border border-amber-900/30">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    Looking for quest inspiration? Tap a preset to fill:
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {INSPIRATION_PRESETS.map((preset, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => setNewQuest(prev => ({
                                ...prev,
                                name: preset.name,
                                description: preset.desc,
                                category: preset.category,
                                difficulty: preset.difficulty
                            }))}
                            className="px-2.5 py-1 bg-zinc-900/80 hover:bg-amber-950/60 border border-amber-800/40 hover:border-amber-500/60 text-amber-200 text-xs rounded-lg transition-all text-left flex items-center gap-1"
                        >
                            <Sparkles className="w-2.5 h-2.5 text-amber-400/80" />
                            {preset.name}
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-bold tracking-wider text-amber-500/80 ml-1">{TEXT_CONTENT.quests.form.titleLabel}</label>
                <div className="group relative">
                    <input
                        className="w-full p-4 bg-zinc-950 border-2 border-amber-900/30 rounded-xl focus:border-amber-500/50 focus:bg-zinc-900 outline-none transition-all duration-300 text-lg placeholder:text-zinc-600 shadow-inner"
                        value={newQuest.name}
                        onChange={handleQuestNameChange}
                        placeholder={TEXT_CONTENT.quests.form.titlePlaceholder}
                        required
                        autoFocus
                    />
                    <div className="absolute inset-0 rounded-xl bg-amber-500/5 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity duration-300" />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-bold tracking-wider text-amber-500/80 ml-1">{TEXT_CONTENT.quests.form.descriptionLabel}</label>
                <textarea
                    className="w-full p-4 bg-zinc-950 border-2 border-amber-900/10 rounded-xl focus:border-amber-500/30 focus:bg-zinc-900 outline-none transition-all duration-300 min-h-[120px] resize-none text-zinc-200 placeholder:text-zinc-700"
                    value={newQuest.description}
                    onChange={e => setNewQuest({ ...newQuest, description: e.target.value })}
                    placeholder={TEXT_CONTENT.quests.form.descriptionPlaceholder}
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-bold tracking-wider text-amber-500/80 ml-1 flex items-center gap-1.5">
                    <span>🕯️ Two-minute kindling (optional)</span>
                </label>
                <input
                    type="text"
                    maxLength={120}
                    className="w-full px-4 py-3 bg-zinc-950 border-2 border-amber-900/10 rounded-xl focus:border-amber-500/30 focus:bg-zinc-900 outline-none transition-all duration-300 text-sm text-zinc-200 placeholder:text-zinc-600"
                    value={kindlingText}
                    onChange={e => setKindlingText(e.target.value)}
                    placeholder={getKindlingPlaceholder(newQuest.category)}
                />
                <p className="text-xs text-zinc-500 ml-1">
                    Smallest version that still keeps your streak ember lit on tough days.
                </p>
            </div>

            <div className="space-y-6">
                <div className="space-y-2">
                    <label className="text-sm font-bold tracking-wider text-amber-500/80 ml-1">{TEXT_CONTENT.quests.form.categoryLabel}</label>
                    <Select
                        value={newQuest.category}
                        onValueChange={(val) => setNewQuest({ ...newQuest, category: val })}
                    >
                        <SelectTrigger className="h-14 bg-zinc-950 border-2 border-amber-900/20 rounded-xl transition-all hover:border-amber-500/30 w-full">
                            <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent side="top" className="bg-zinc-900 border-amber-900/50">
                            {questCategories.map((cat) => (
                                <SelectItem key={cat} value={cat} className="focus:bg-amber-500/10 focus:text-amber-200">
                                    <div className="flex items-center gap-3 py-1">
                                        <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                                            {React.createElement(categoryIcons[cat as keyof typeof categoryIcons], { className: "w-4 h-4" })}
                                        </div>
                                        <span className="font-medium">{categoryLabels[cat as keyof typeof categoryLabels]}</span>
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold tracking-wider text-amber-500/80 ml-1">{TEXT_CONTENT.quests.form.difficultyLabel}</label>
                    <Select
                        value={newQuest.difficulty}
                        onValueChange={(val) => setNewQuest({ ...newQuest, difficulty: val })}
                    >
                        <SelectTrigger className="h-14 bg-zinc-950 border-2 border-amber-900/20 rounded-xl transition-all hover:border-amber-500/30 w-full">
                            <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                        <SelectContent side="top" className="bg-zinc-900 border-amber-900/50">
                            {Object.entries(difficultySettings).map(([key, value]) => (
                                <SelectItem key={key} value={key} className="focus:bg-amber-500/10 focus:text-amber-200">
                                    <div className="flex items-center gap-3 py-1">
                                        <div className={`p-2 bg-zinc-800 rounded-lg ${value.color}`}>
                                            {value.icon}
                                        </div>
                                        <div>
                                            <div className="font-bold text-zinc-200">{value.label}</div>
                                            <div className="text-[10px] text-zinc-500 flex gap-2">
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
                    <label className="text-sm font-bold tracking-wider text-amber-500/80">{TEXT_CONTENT.quests.mastery.form.sectionTitle}</label>
                    <div className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">New system</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold tracking-widest text-zinc-500 ml-1">{TEXT_CONTENT.quests.mastery.form.periodLabel}</label>
                        <Select
                            value={newQuest.mandatePeriod}
                            onValueChange={(val) => setNewQuest({ ...newQuest, mandatePeriod: val as any })}
                        >
                            <SelectTrigger className="h-12 bg-zinc-900 border border-amber-900/30 rounded-xl transition-all hover:border-amber-500/30">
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
                        <label className="text-xs font-bold tracking-widest text-zinc-500 ml-1">{TEXT_CONTENT.quests.mastery.form.countLabel}</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="number"
                                min="1"
                                max={newQuest.mandatePeriod === 'weekly' ? 7 : 31}
                                className="h-12 w-full bg-zinc-900 border border-amber-900/30 rounded-xl px-4 focus:border-amber-500/50 outline-none transition-all text-base md:text-sm"
                                value={newQuest.mandateCount}
                                onChange={(e) => setNewQuest({ ...newQuest, mandateCount: parseInt(e.target.value) || 1 })}
                            />
                            <div className="text-xs font-bold text-zinc-600">times</div>
                        </div>
                    </div>
                </div>

                <p className="text-[10px] text-zinc-600 italic px-1">
                    {newQuest.mandatePeriod === 'daily'
                        ? "This duty must be fulfilled every single day to maintain its legend."
                        : `A ritual to be performed ${newQuest.mandateCount} times throughout the ${newQuest.mandatePeriod === 'weekly' ? 'week' : 'month'}.`}
                </p>
            </div>

            {/* Private Sanctuary Toggle */}
            <div className="p-4 bg-zinc-950 border border-purple-900/30 rounded-2xl flex items-center justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-purple-400" />
                        <span className="text-sm font-semibold text-purple-200">Private sanctuary quest</span>
                    </div>
                    <p className="text-xs text-zinc-500">
                        Mask habit name in social activity feeds. Displays as &quot;Secret discipline completed (+10 Honor)&quot;.
                    </p>
                </div>
                <Switch
                    checked={newQuest.isPrivate}
                    onCheckedChange={(checked) => setNewQuest({ ...newQuest, isPrivate: checked })}
                    className="data-[state=checked]:bg-purple-600"
                />
            </div>

            {/* Reward Preview Card */}
            <div className="bg-gradient-to-br from-amber-900/20 to-zinc-900/50 border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-4">
                    <div className={`p-4 rounded-2xl bg-zinc-950 border border-amber-500/30 shadow-inner ${difficultySettings[newQuest.difficulty as keyof typeof difficultySettings].color}`}>
                        {difficultySettings[newQuest.difficulty as keyof typeof difficultySettings].icon}
                    </div>
                    <div>
                        <div className="text-xs font-bold text-amber-500/60 tracking-widest">{TEXT_CONTENT.quests.form.expectedReward}</div>
                        <div className="flex items-center gap-3 mt-1">
                            <div className="flex items-center gap-1">
                                <Sword className="w-4 h-4 text-amber-400" />
                                <span className="text-lg font-bold text-white">{difficultySettings[newQuest.difficulty as keyof typeof difficultySettings].xp} XP</span>
                            </div>
                            <div className="h-4 w-px bg-amber-500/20" />
                            <div className="flex items-center gap-1">
                                <Crown className="w-4 h-4 text-yellow-500" />
                                <span className="text-lg font-bold text-white">{difficultySettings[newQuest.difficulty as keyof typeof difficultySettings].gold} Gold</span>
                            </div>
                        </div>
                    </div>
                </div>
                {newQuest.name && (
                    <div className="hidden sm:block text-right opacity-40 italic text-sm pr-2">
                        {TEXT_CONTENT.quests.form.quote}
                    </div>
                )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-6 border-t border-amber-900/30">
                <Button
                    type="button"
                    variant="ghost"
                    onClick={onCancel}
                    disabled={loading}
                    className="h-12 px-8 text-zinc-400 hover:text-white hover:bg-white/5"
                >
                    {TEXT_CONTENT.quests.form.abandon}
                </Button>
                <Button
                    type="submit"
                    disabled={loading || !newQuest.name.trim()}
                    className="h-12 px-10 font-serif font-bold text-base shadow-xl"
                >
                    {loading ? (
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            {TEXT_CONTENT.quests.form.submitting}
                        </div>
                    ) : (
                        TEXT_CONTENT.quests.form.submit
                    )}
                </Button>
            </div>
        </form>
    )
}
