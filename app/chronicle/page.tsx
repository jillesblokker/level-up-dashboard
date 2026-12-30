"use client"

import { logger } from "@/lib/logger";
import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowLeft, Frown, Meh, Smile, Laugh, PartyPopper, BookOpen, PenTool, Crown, Sparkles, Filter, Library, ScrollText } from 'lucide-react'
import Link from 'next/link'
import { JournalModal } from '@/components/chronicle/JournalModal'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { SeasonArchivalModal } from '@/components/chronicle/SeasonArchivalModal'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageGuide } from '@/components/page-guide'
import { TalesInteractiveScene, type TalesTabId } from '@/components/chronicle/TalesInteractiveScene'
import { WeeklyGrowthInsightsCard } from '@/components/chronicle/WeeklyGrowthInsightsCard'
import { TalesShelfCard } from '@/components/storybook/tales-shelf-card'
import { ChronicleMoodRingsCard } from '@/components/chronicle/ChronicleMoodRingsCard'
import { EmptyState } from '@/components/ui/empty-state'
import { ReflectionsBookcase } from '@/components/chronicle/ReflectionsBookcase'
import { cn } from '@/lib/utils'
import { MonthlyReflectionDigestModal } from '@/components/chronicle/MonthlyReflectionDigestModal'
import { CollectibleRune } from '@/components/runes/collectible-rune'
import { ChroniclesCard } from '@/components/chronicles-card'
import { getCharacterStats } from '@/lib/character-stats-service'
import { unwrapApiResponse } from '@/lib/api-response-unwrapper'

export default function ChroniclePage() {
    const [entries, setEntries] = useState<any[]>([])
    const [playerLevel, setPlayerLevel] = useState<number>(1)
    const [monthlyCategoryCounts, setMonthlyCategoryCounts] = useState<Record<string, number>>({})
    const [isLoading, setIsLoading] = useState(true)
    const [isJournalOpen, setIsJournalOpen] = useState(false)
    const [isArchivalOpen, setIsArchivalOpen] = useState(false)
    const [isDigestOpen, setIsDigestOpen] = useState(false)
    const [journalEntry, setJournalEntry] = useState<any | null>(null)
    const [filterDate, setFilterDate] = useState<string>('')
    const [selectedMoodFilter, setSelectedMoodFilter] = useState<'energized' | 'focused' | 'calm' | null>(null)
    const [activeTab, setActiveTab] = useState<TalesTabId>('story')
    const [viewMode, setViewMode] = useState<'bookcase' | 'list'>('bookcase')

    const { getToken } = useAuth()

    const loadEntries = async () => {
        setIsLoading(true)
        try {
            const token = await getToken({ template: 'supabase' })
            if (!token) {
                setIsLoading(false)
                return
            }

            const response = await fetch('/api/chronicle/entries', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                const data = await response.json()
                const sorted = data.sort((a: any, b: any) => new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime())
                setEntries(sorted)
            }
        } catch (error) {
            logger.error('Failed to load entries', error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const tabParam = new URLSearchParams(window.location.search).get('tab');
            if (tabParam === 'story' || tabParam === 'tales' || tabParam === 'archive' || tabParam === 'reflection') {
                setActiveTab(tabParam);
            }
        }
        loadEntries()
        const stats = getCharacterStats();
        if (stats?.level) {
            setPlayerLevel(stats.level);
        }

        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        fetch('/api/chronicle/insights', tz ? { headers: { 'X-Timezone': tz } } : {})
            .then((res) => (res.ok ? res.json() : null))
            .then((raw) => {
                if (!raw) return;
                const data = unwrapApiResponse<{ monthlyCategoryCounts?: Record<string, number> }>(raw);
                if (data?.monthlyCategoryCounts) {
                    setMonthlyCategoryCounts(data.monthlyCategoryCounts);
                }
            })
            .catch(() => {});
    }, [])

    const handleEdit = (entry: any) => {
        setJournalEntry(entry)
        setIsJournalOpen(true)
    }

    const handleCreate = () => {
        setJournalEntry(null)
        setIsJournalOpen(true)
    }

    const getMoodIcon = (score: number) => {
        switch (score) {
            case 1: return <Frown className="w-4 h-4 text-zinc-500" />
            case 2: return <Meh className="w-4 h-4 text-zinc-400" />
            case 3: return <Smile className="w-4 h-4 text-amber-200" />
            case 4: return <Laugh className="w-4 h-4 text-amber-400" />
            case 5: return <PartyPopper className="w-4 h-4 text-amber-500" />
            default: return null
        }
    }

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
        const date = match
            ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
            : new Date(dateStr);
        return new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(date);
    }

    const isEntryMatchingMood = (entry: any, mood: 'energized' | 'focused' | 'calm') => {
        const tag = (entry.mood_tag || '').toLowerCase();
        if (tag.includes(mood)) return true;
        if (mood === 'energized' && (entry.mood_score >= 4 || tag.includes('radiant') || tag.includes('great'))) return true;
        if (mood === 'focused' && (entry.mood_score === 3 || tag.includes('good') || tag.includes('focus'))) return true;
        if (mood === 'calm' && (entry.mood_score <= 2 || tag.includes('quiet') || tag.includes('calm') || tag.includes('gloomy'))) return true;
        return false;
    };

    const energizedCount = entries.filter(e => isEntryMatchingMood(e, 'energized')).length;
    const focusedCount = entries.filter(e => isEntryMatchingMood(e, 'focused')).length;
    const calmCount = entries.filter(e => isEntryMatchingMood(e, 'calm')).length;
    const totalWithMood = energizedCount + focusedCount + calmCount;

    const energizedPct = totalWithMood > 0 ? Math.round((energizedCount / totalWithMood) * 100) : 0;
    const focusedPct = totalWithMood > 0 ? Math.round((focusedCount / totalWithMood) * 100) : 0;
    const calmPct = totalWithMood > 0 ? Math.max(0, 100 - energizedPct - focusedPct) : 0;

    const filteredEntries = entries.filter(e => {
        if (filterDate && !e.entry_date.startsWith(filterDate)) return false;
        if (selectedMoodFilter && !isEntryMatchingMood(e, selectedMoodFilter)) return false;
        return true;
    });

    return (
        <div className="min-h-screen thrivehaven-page-bg text-amber-50 relative overflow-hidden font-sans pb-28 md:pb-12">
            <div className="container mx-auto p-4 max-w-7xl relative z-10 space-y-6">
                
                {/* Compact Header Row with Title, Rune, Reflect CTA & PageGuide */}
                <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link href="/kingdom">
                            <Button variant="ghost" size="icon" className="text-amber-500/60 hover:text-amber-400 hover:bg-amber-900/20 rounded-xl h-9 w-9 border border-white/10 shrink-0">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                        </Link>
                        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-300 tracking-tight flex items-center gap-2 truncate">
                            <span className="sm:hidden">Tales</span>
                            <span className="hidden sm:inline">Tales of the realm</span>
                            <CollectibleRune
                                id="ansuz_chronicle"
                                runeId="ansuz"
                                symbol="ᚨ"
                                name="Ansuz"
                                meaning="Wisdom, contemplation, and ancestral voice"
                            />
                        </h1>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <Button
                            onClick={handleCreate}
                            className="btn-primary-cta text-xs px-3.5 h-9 flex items-center gap-1.5 shadow-md font-serif font-bold rounded-xl"
                        >
                            <PenTool className="w-3.5 h-3.5" />
                            <span>Reflect</span>
                        </Button>
                        <PageGuide
                            title="Tales of the realm"
                            subtitle="Interactive creature stories, your unfolding Thrivehaven story arc, and your private reflection library."
                            sections={[
                                {
                                    title: 'The story',
                                    icon: ScrollText,
                                    content: 'Follow the Rebuilding Thrivehaven story arc as your hero level unlocks new chapters across the frontier.',
                                },
                                {
                                    title: 'Book of tales',
                                    icon: BookOpen,
                                    content: 'Read the creature tales you have discovered while exploring your Realm.',
                                },
                                {
                                    title: 'Archive',
                                    icon: Library,
                                    content: 'Browse your saved reflection entries on the royal shelves and revisit past House Cup champions.',
                                },
                                {
                                    title: 'Reflection',
                                    icon: Sparkles,
                                    content: 'Review your monthly mood balance, weekly growth insights, and monthly reflection digest.',
                                },
                            ]}
                        />
                    </div>
                </div>

                {/* Full-width interactive Royal Library scene with 4 yellow orb hotspots */}
                <TalesInteractiveScene
                    activeTab={activeTab}
                    onSelectTab={setActiveTab}
                />

                <SeasonArchivalModal isOpen={isArchivalOpen} onClose={() => setIsArchivalOpen(false)} />
                <MonthlyReflectionDigestModal
                    isOpen={isDigestOpen}
                    onClose={() => setIsDigestOpen(false)}
                    entries={entries}
                    monthlyCategoryCounts={monthlyCategoryCounts}
                />

                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TalesTabId)} className="w-full">
                    <TabsList
                        className="flex md:hidden h-12 bg-zinc-950/90 border border-amber-900/30 p-1.5 rounded-2xl mb-6 w-full md:w-auto overflow-x-auto overflow-y-hidden justify-start no-scrollbar gap-2"
                        style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', msOverflowStyle: 'none', touchAction: 'pan-x' }}
                    >
                        <TabsTrigger value="story" className="flex items-center gap-2 py-2.5 h-full px-5 rounded-xl text-xs font-bold font-serif transition-all whitespace-nowrap min-h-[40px]">
                            <ScrollText className="w-4 h-4 text-amber-400" />
                            <span>The story</span>
                        </TabsTrigger>
                        <TabsTrigger value="tales" className="flex items-center gap-2 py-2.5 h-full px-5 rounded-xl text-xs font-bold font-serif transition-all whitespace-nowrap min-h-[40px]">
                            <BookOpen className="w-4 h-4 text-amber-400" />
                            <span>Book of tales</span>
                        </TabsTrigger>
                        <TabsTrigger value="archive" className="flex items-center gap-2 py-2.5 h-full px-5 rounded-xl text-xs font-bold font-serif transition-all whitespace-nowrap min-h-[40px]">
                            <Library className="w-4 h-4 text-amber-400" />
                            <span>Archive</span>
                        </TabsTrigger>
                        <TabsTrigger value="reflection" className="flex items-center gap-2 py-2.5 h-full px-5 rounded-xl text-xs font-bold font-serif transition-all whitespace-nowrap min-h-[40px]">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                            <span>Reflection</span>
                        </TabsTrigger>
                    </TabsList>

                    {/* TAB 1: THE STORY (Rebuilding Thrivehaven story arc) */}
                    <TabsContent value="story" className="space-y-6 mt-0">
                        <ChroniclesCard currentLevel={playerLevel} hideChronicleLink />
                    </TabsContent>

                    {/* TAB 2: BOOK OF TALES */}
                    <TabsContent value="tales" className="space-y-6 mt-0">
                        <TalesShelfCard className="w-full flex flex-col" />
                    </TabsContent>

                    {/* TAB 3: ARCHIVE (Royal library archives) */}
                    <TabsContent value="archive" className="space-y-6 mt-0">
                        <div className="bg-[#0e1217]/85 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
                    
                            {/* Header Bar with View Switcher, Past Champions & Month Filter */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                                <div className="flex items-center gap-2 text-amber-400">
                                    <BookOpen className="w-5 h-5 text-amber-400" />
                                    <div>
                                        <h2 className="text-base font-bold font-serif text-amber-200">Royal library archives</h2>
                                        <p className="text-xs text-zinc-400">Private journal entries chronicling your real-world habit journey</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <Button
                                        onClick={() => setIsArchivalOpen(true)}
                                        variant="outline"
                                        size="sm"
                                        className="border-amber-500/30 text-amber-300 hover:bg-amber-950/40 text-xs font-bold rounded-xl px-3 h-8 flex items-center gap-1.5"
                                    >
                                        <Crown className="w-3.5 h-3.5 text-amber-400" />
                                        Past champions
                                    </Button>
                                    {/* View Switcher buttons */}
                                    <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-zinc-800">
                                        <button
                                            type="button"
                                            onClick={() => setViewMode('bookcase')}
                                            className={cn(
                                                "flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                                                viewMode === 'bookcase'
                                                    ? "bg-amber-950/80 text-amber-300 border border-amber-500/40 shadow-sm"
                                                    : "text-zinc-400 hover:text-zinc-200"
                                            )}
                                        >
                                            <BookOpen className="w-3.5 h-3.5" />
                                            <span>Bookcase</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setViewMode('list')}
                                            className={cn(
                                                "flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                                                viewMode === 'list'
                                                    ? "bg-amber-950/80 text-amber-300 border border-amber-500/40 shadow-sm"
                                                    : "text-zinc-400 hover:text-zinc-200"
                                            )}
                                        >
                                            <Filter className="w-3.5 h-3.5" />
                                            <span>List</span>
                                        </button>
                                    </div>

                                    {viewMode === 'list' && (
                                        <div className="flex items-center gap-1.5 bg-black/60 px-2.5 py-1 rounded-xl border border-zinc-800 text-xs">
                                            <span className="text-zinc-400">Month:</span>
                                            <input
                                                type="month"
                                                value={filterDate}
                                                onChange={(e) => setFilterDate(e.target.value)}
                                                className="bg-transparent border-0 text-xs text-amber-100 focus:outline-none font-mono"
                                            />
                                            {filterDate && (
                                                <button onClick={() => setFilterDate('')} className="text-zinc-400 hover:text-white text-xs ml-1">
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Active Mood Filter Banner */}
                            {selectedMoodFilter && (
                                <div className="flex items-center justify-between p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs text-amber-200 shadow-sm animate-in fade-in duration-200">
                                    <div className="flex items-center gap-2">
                                        <span className="text-base">
                                            {selectedMoodFilter === 'energized' ? '⚡' : selectedMoodFilter === 'focused' ? '🎯' : '🌿'}
                                        </span>
                                        <div>
                                            <span className="font-serif">Filtering archives by</span>{' '}
                                            <strong className="capitalize text-amber-300 font-mono font-bold">{selectedMoodFilter}</strong>{' '}
                                            <span className="text-zinc-400">({filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'} found)</span>
                                        </div>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => setSelectedMoodFilter(null)}
                                        className="h-7 px-2.5 text-xs text-amber-400 hover:text-amber-200 hover:bg-amber-900/40 rounded-lg font-mono font-bold"
                                    >
                                        Clear filter ✕
                                    </Button>
                                </div>
                            )}

                            {/* Reflections Content */}
                            {viewMode === 'bookcase' ? (
                                isLoading ? (
                                    <div className="p-12 rounded-2xl border-4 border-[#3a2012] bg-[#0c0805] flex flex-col gap-4 items-center justify-center min-h-[320px]">
                                        <div className="w-8 h-8 rounded-full border-2 border-amber-500/30 border-t-amber-400 animate-spin" />
                                        <p className="text-xs font-serif text-amber-400/60">Opening the royal library shelves...</p>
                                    </div>
                                ) : (
                                    <ReflectionsBookcase
                                        entries={filteredEntries}
                                        onSelectEntry={handleEdit}
                                        onCreateEntry={handleCreate}
                                    />
                                )
                            ) : (
                                <div className="space-y-4">
                                    {isLoading ? (
                                        <div className="space-y-3">
                                            {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full bg-zinc-900 rounded-xl" />)}
                                        </div>
                                    ) : filteredEntries.length > 0 ? (
                                        <div className="space-y-3">
                                            {filteredEntries.map(entry => (
                                                <Card
                                                    key={entry.id}
                                                    onClick={() => handleEdit(entry)}
                                                    className="bg-zinc-900/40 border-zinc-800 hover:border-amber-500/40 hover:bg-zinc-900/80 transition-all duration-200 cursor-pointer group rounded-xl"
                                                >
                                                    <CardContent className="p-4 flex items-center justify-between gap-4">
                                                        <div className="space-y-1 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm font-serif font-bold text-amber-300">
                                                                    {formatDate(entry.entry_date)}
                                                                </span>
                                                                {getMoodIcon(entry.mood_score)}
                                                                {entry.mood_tag && (
                                                                    <Badge className="bg-amber-950/80 border-amber-500/30 text-amber-300 text-[9px] font-mono">
                                                                        {entry.mood_tag}
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-zinc-300 line-clamp-1 italic font-serif">
                                                                {entry.content}
                                                            </p>
                                                        </div>
                                                        <span className="text-xs text-amber-500/60 font-bold group-hover:text-amber-400 transition-colors">
                                                            Edit ✎
                                                        </span>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="py-6">
                                            <EmptyState
                                                title="No journal entries yet"
                                                description="Sage Owl dips a quill in golden ink: 'Scribe your first private reflection to begin chronicling your thoughts and nurturing your inner wisdom.'"
                                                creatureImage="/images/creatures/SageOwl.webp"
                                                creatureName="Sage Owl"
                                                actionLabel="Scribe first reflection"
                                                onAction={handleCreate}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    {/* TAB 4: REFLECTION (Monthly reflection balance + Weekly growth intelligence) */}
                    <TabsContent value="reflection" className="space-y-6 mt-0">
                        <ChronicleMoodRingsCard
                            energizedCount={energizedCount}
                            focusedCount={focusedCount}
                            calmCount={calmCount}
                            totalEntries={entries.length}
                            selectedMoodFilter={selectedMoodFilter}
                            onSelectMoodFilter={(mood) => {
                                setSelectedMoodFilter(mood);
                                if (mood) setActiveTab('archive');
                            }}
                            recentEntries={entries}
                        />

                        <div className="bg-[#0e1217]/85 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between gap-4">
                            <div className="space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                                    <div className="flex items-center gap-2 text-amber-400">
                                        <Sparkles className="w-5 h-5 text-amber-400" />
                                        <h2 className="text-base font-bold font-serif text-amber-200">
                                            Weekly growth intelligence
                                        </h2>
                                    </div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-300 bg-amber-950/40 font-mono">
                                            7-day cadence
                                        </Badge>
                                        <Button
                                            onClick={() => setIsDigestOpen(true)}
                                            variant="outline"
                                            size="sm"
                                            className="border-amber-500/40 bg-amber-950/30 text-amber-300 hover:bg-amber-900/40 text-xs font-bold rounded-xl px-3 h-8 flex items-center gap-1.5"
                                        >
                                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                            Monthly digest
                                        </Button>
                                    </div>
                                </div>
                                <WeeklyGrowthInsightsCard />
                            </div>

                            <div className="pt-1">
                                <Button
                                    onClick={handleCreate}
                                    className="w-full h-11 text-xs font-serif font-bold bg-amber-950/40 hover:bg-amber-900/50 text-amber-200 border border-amber-500/30 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                                >
                                    <PenTool className="w-3.5 h-3.5 text-amber-400" />
                                    <span>Reflect</span>
                                </Button>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>

            </div>

            <JournalModal
                isOpen={isJournalOpen}
                onClose={() => {
                    setIsJournalOpen(false);
                    loadEntries();
                }}
                initialData={journalEntry}
            />
        </div>
    )
}
