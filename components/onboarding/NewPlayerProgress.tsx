"use client"

import { logger } from "@/lib/logger";

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, Circle, Trophy, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react'
import { motion } from 'framer-motion'
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import Link from 'next/link'

interface ProgressItem {
    id: string
    label: string
    completed: boolean
    href?: string
    core?: boolean
}

export function NewPlayerProgress() {
    const [items, setItems] = useState<ProgressItem[]>([])
    const [isVisible, setIsVisible] = useState(false)
    const [isLoaded, setIsLoaded] = useState(false)
    const [showExtraSteps, setShowExtraSteps] = useState(false)

    useEffect(() => {
        let active = true;

        const loadProgress = async () => {
            try {
                // Skip all onboarding network queries if already completed
                const completedFlag = await getUserPreference('onboarding_completed')
                if (completedFlag === true) {
                    if (active) {
                        setIsVisible(false)
                        setIsLoaded(true)
                    }
                    return
                }

                // Run all checks in parallel instead of a sequential 6-request waterfall
                const [
                    realmPref,
                    townPref,
                    questsRes,
                    kingdomRes,
                    friendsRes,
                    challengesRes,
                    milestonesRes,
                ] = await Promise.all([
                    getUserPreference('onboarding_realm_visited').catch(() => false),
                    getUserPreference('onboarding_town_visited').catch(() => false),
                    fetchWithAuth('/api/quests?all_time=1').catch(() => null),
                    fetchWithAuth('/api/kingdom-grid').catch(() => null),
                    fetchWithAuth('/api/friends').catch(() => null),
                    fetchWithAuth('/api/challenges?all_time=1').catch(() => null),
                    fetchWithAuth('/api/milestones').catch(() => null),
                ])

                let questCreated = false
                let questCompleted = false
                if (questsRes && questsRes.ok) {
                    const quests = await questsRes.json().catch(() => [])
                    const list = Array.isArray(quests) ? quests : (quests?.quests || [])
                    questCreated = list.length > 0
                    questCompleted = list.some((q: any) => q.completed)
                }

                let propertyBuilt = false
                if (kingdomRes && kingdomRes.ok) {
                    const data = await kingdomRes.json().catch(() => ({}))
                    const grid = Array.isArray(data) ? data : (data.grid || [])
                    if (Array.isArray(grid)) {
                        propertyBuilt = grid.some((row: any[]) =>
                            Array.isArray(row) && row.some(cell => cell && cell.type && cell.type !== 'empty' && cell.type !== 'vacant')
                        )
                    }
                }

                let allyAdded = false
                if (friendsRes && friendsRes.ok) {
                    const data = await friendsRes.json().catch(() => ({}))
                    allyAdded = (data.friends && data.friends.length > 0) || (data.requests && data.requests.length > 0)
                }

                let challengeCreated = false
                let challengeFinished = false
                if (challengesRes && challengesRes.ok) {
                    const data = await challengesRes.json().catch(() => ({}))
                    const list = Array.isArray(data) ? data : (data.data || data.challenges || [])
                    challengeCreated = list.length > 0
                    challengeFinished = list.some((c: any) => c.completed)
                }

                let milestoneCreated = false
                let milestoneFinished = false
                if (milestonesRes && milestonesRes.ok) {
                    const data = await milestonesRes.json().catch(() => [])
                    const list = Array.isArray(data) ? data : (data.data || [])
                    milestoneCreated = list.length > 0
                    milestoneFinished = list.some((m: any) => m.completed)
                }

                const updatedItems: ProgressItem[] = [
                    { id: 'create_quest', label: 'Create your first daily habit', completed: questCreated, href: '/quests', core: true },
                    { id: 'complete_quest', label: 'Complete 1 habit today', completed: questCompleted, href: '/quests', core: true },
                    { id: 'build_property', label: 'Place a building on your kingdom map', completed: propertyBuilt, href: '/kingdom', core: true },
                    { id: 'visit_realm', label: 'Explore your realm map', completed: !!realmPref, href: '/realm', core: true },
                    { id: 'visit_town', label: 'Visit your first town', completed: !!townPref, href: '/town/greenhaven' },
                    { id: 'add_ally', label: 'Add a friend', completed: allyAdded, href: '/social' },
                    { id: 'create_challenge', label: 'Create a weekly challenge', completed: challengeCreated, href: '/quests?tab=challenges' },
                    { id: 'finish_challenge', label: 'Finish a weekly challenge', completed: challengeFinished, href: '/quests?tab=challenges' },
                    { id: 'create_milestone', label: 'Create a lifetime milestone', completed: milestoneCreated, href: '/quests?tab=milestones' },
                    { id: 'finish_milestone', label: 'Finish a lifetime milestone', completed: milestoneFinished, href: '/quests?tab=milestones' },
                ]

                const allDone = updatedItems.every(item => item.completed)
                if (allDone) {
                    setUserPreference('onboarding_completed', true).catch(() => {})
                }

                if (active) {
                    setItems(updatedItems)
                    setIsVisible(!allDone)
                    setIsLoaded(true)
                }
            } catch (error) {
                logger.error('Failed to load player progress:', error)
                if (active) setIsLoaded(true)
            }
        }

        loadProgress()
        return () => { active = false }
    }, [])

    if (!isLoaded || !isVisible) return null

    const coreItems = items.filter(i => i.core)
    const extraItems = items.filter(i => !i.core)
    const visibleItems = showExtraSteps ? items : coreItems
    const completedCount = items.filter(i => i.completed).length
    const progressPercent = items.length > 0 ? (completedCount / items.length) * 100 : 0

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full"
        >
            <Card className="bg-zinc-950 border-amber-500/30 shadow-xl overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent pointer-events-none" />

                <CardHeader className="pb-2">
                    <div className="flex justify-between items-center gap-2">
                        <CardTitle className="text-base font-bold font-serif text-amber-400 flex items-center gap-2">
                            <Trophy className="w-4 h-4" />
                            First steps
                        </CardTitle>
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-mono text-amber-200/60">
                                {completedCount} / {items.length} done
                            </span>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsVisible(false)
                                    setUserPreference('onboarding_completed', true).catch(() => {})
                                }}
                                className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
                            >
                                Hide
                            </button>
                        </div>
                    </div>
                    <div className="mt-2 h-1.5 bg-amber-950/50 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-amber-600 to-amber-400"
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 0.7, ease: "easeOut" }}
                        />
                    </div>
                </CardHeader>

                <CardContent className="space-y-2.5 pt-2">
                    {visibleItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                {item.completed ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                ) : (
                                    <Circle className="w-4 h-4 text-amber-500/40 shrink-0" />
                                )}
                                <span className={`text-sm ${item.completed ? 'text-zinc-500 line-through' : 'text-amber-100'}`}>
                                    {item.label}
                                </span>
                            </div>

                            {!item.completed && item.href && (
                                <Link href={item.href}>
                                    <span className="p-1 rounded-full hover:bg-amber-500/10 text-amber-500/60 hover:text-amber-400 transition-colors inline-flex">
                                        <ArrowRight className="w-4 h-4" />
                                    </span>
                                </Link>
                            )}
                        </div>
                    ))}

                    {extraItems.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setShowExtraSteps(prev => !prev)}
                            className="pt-1 text-xs text-amber-400/80 hover:text-amber-300 inline-flex items-center gap-1 transition-colors"
                        >
                            {showExtraSteps ? (
                                <>
                                    <ChevronUp className="w-3.5 h-3.5" />
                                    <span>Show fewer steps</span>
                                </>
                            ) : (
                                <>
                                    <ChevronDown className="w-3.5 h-3.5" />
                                    <span>More realm milestones ({extraItems.filter(i => !i.completed).length} left)</span>
                                </>
                            )}
                        </button>
                    )}
                </CardContent>
            </Card>
        </motion.div>
    )
}
