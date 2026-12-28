"use client"

import React, { useState } from 'react'
import Image from 'next/image'
import { Trophy, Plus, Search, Target, Castle, Coins, Sparkles, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { STARTER_HABIT_PACKS, createStarterHabits } from '@/lib/starter-habit-packs'
import { triggerFestivalBurst } from '@/lib/festival-celebration'

interface EmptyStateProps {
  title: string
  description: string
  icon?: React.ReactNode
  creatureImage?: string
  creatureName?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({ 
  title, 
  description, 
  icon = <Trophy className="w-8 h-8 text-amber-400" />,
  creatureImage,
  creatureName,
  action,
  className = ""
}: EmptyStateProps) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border-2 border-amber-600/40 bg-gradient-to-b from-[#18110b] via-[#0f0b07] to-[#0a0705] p-6 sm:p-8 text-center space-y-4 shadow-2xl ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-600/10 via-transparent to-transparent pointer-events-none" />

      {/* Living Creature or Icon */}
      <div className="flex items-center justify-center relative z-10">
        {creatureImage ? (
          <div className="relative w-16 h-16 rounded-2xl border-2 border-amber-500/40 bg-zinc-950/90 shadow-xl overflow-hidden shrink-0">
            <Image
              src={creatureImage}
              alt={creatureName || "Companion"}
              fill
              className="object-contain p-1"
              unoptimized
            />
          </div>
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-amber-950/50 border-2 border-amber-600/40 flex items-center justify-center text-amber-300 shadow-xl">
            {icon}
          </div>
        )}
      </div>

      <div className="space-y-1.5 max-w-md mx-auto relative z-10">
        <h3 className="text-base sm:text-lg font-serif font-bold text-amber-200">{title}</h3>
        <p className="text-xs text-amber-300/80 leading-relaxed font-sans">{description}</p>
      </div>

      {action && (
        <div className="pt-1 relative z-10 flex justify-center">
          <Button
            onClick={action.onClick}
            className="btn-primary-cta text-xs px-6 py-2.5 h-auto shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 font-serif font-bold"
          >
            <Plus className="w-4 h-4" />
            {action.label}
          </Button>
        </div>
      )}
    </div>
  )
}

export function EmptyQuests({ onAddQuest }: { onAddQuest: () => void }) {
  const [installingPackId, setInstallingPackId] = useState<string | null>(null)

  const handleInstallPack = async (packId: string) => {
    const pack = STARTER_HABIT_PACKS.find((p) => p.id === packId)
    if (!pack || installingPackId) return
    setInstallingPackId(packId)
    try {
      const res = await createStarterHabits(pack.habits)
      if (res.created > 0) {
        triggerFestivalBurst('small')
      }
    } finally {
      setInstallingPackId(null)
    }
  }

  return (
    <div className="space-y-4">
      <EmptyState
        title="Plant your first daily habits"
        description="Leaf tends to the habit garden: pick a 1-tap starter bundle below or create your own custom quest."
        creatureImage="/images/creatures/Leaf.webp"
        creatureName="Leaf"
        action={{
          label: "Create custom quest",
          onClick: onAddQuest
        }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {STARTER_HABIT_PACKS.map((pack) => {
          const isBusy = installingPackId === pack.id
          return (
            <button
              key={pack.id}
              type="button"
              disabled={Boolean(installingPackId)}
              onClick={() => handleInstallPack(pack.id)}
              className="p-4 rounded-2xl border border-amber-500/30 bg-zinc-950/90 hover:border-amber-400/70 hover:bg-amber-950/20 text-left transition-all flex flex-col justify-between gap-2.5 disabled:opacity-60"
            >
              <div>
                <div className="flex items-center gap-2 text-sm font-serif font-bold text-amber-200">
                  <span>{pack.emoji}</span>
                  <span>{pack.title}</span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">{pack.subtitle}</p>
                <ul className="mt-2 space-y-1 text-xs text-zinc-300">
                  {pack.habits.map((h) => (
                    <li key={h.id} className="truncate">
                      {h.icon} {h.name}
                    </li>
                  ))}
                </ul>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-emerald-400">
                {isBusy ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Adding pack...
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Add 3 habits
                  </>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function EmptyChallenges({ onAddChallenge }: { onAddChallenge: () => void }) {
  return (
    <EmptyState
      title="No challenges yet"
      description="Flamio stokes the forge: 'Take on weekly challenges to test your stamina and earn rare honor!'"
      creatureImage="/images/creatures/Flamio.webp"
      creatureName="Flamio"
      action={{
        label: "Add a challenge",
        onClick: onAddChallenge
      }}
    />
  )
}

export function EmptyMilestones({ onAddMilestone }: { onAddMilestone: () => void }) {
  return (
    <EmptyState
      title="No milestones set"
      description="Turtoisy inspects the foundation stone: 'Set lifelong cumulative milestones to track your enduring progress over time!'"
      creatureImage="/images/creatures/Turtoisy.webp"
      creatureName="Turtoisy"
      action={{
        label: "Create a milestone",
        onClick: onAddMilestone
      }}
    />
  )
}

export function EmptyKingdom({ onBuyTile }: { onBuyTile: () => void }) {
  return (
    <EmptyState
      title="Your kingdom awaits"
      description="Rockie stacks the masonry: 'Purchase and place your first realm tile to start earning passive taxes!'"
      creatureImage="/images/creatures/Rockie.webp"
      creatureName="Rockie"
      action={{
        label: "Buy first tile",
        onClick: onBuyTile
      }}
    />
  )
}

export function EmptyInventory({ onEarnGold }: { onEarnGold: () => void }) {
  return (
    <EmptyState
      title="No items discovered yet"
      description="Rockie peers into your pouch: 'Complete quests and explore the market to gather powerful equipment and gear!'"
      creatureImage="/images/creatures/Rockie.webp"
      creatureName="Rockie"
      action={{
        label: "Embark on quests to earn gold",
        onClick: onEarnGold
      }}
    />
  )
}

export function EmptySearch({ searchTerm }: { searchTerm: string }) {
  return (
    <EmptyState
      title="No scrolls match your search"
      description={`Sage Owl checks the library archives: "No records found matching '${searchTerm}'. Adjust your query or view all items."`}
      creatureImage="/images/creatures/SageOwl.webp"
      creatureName="Sage Owl"
      icon={<Search className="w-8 h-8 text-amber-400" />}
    />
  )
}

export function EmptyAchievements() {
  return (
    <EmptyState
      title="No achievements unlocked yet"
      description="Sage Owl unrolls the royal hall of records: 'Complete quests, challenges, and build your kingdom to carve your name among legends!'"
      creatureImage="/images/creatures/SageOwl.webp"
      creatureName="Sage Owl"
    />
  )
} 