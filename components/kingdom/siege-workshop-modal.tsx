"use client"

import { useState, useEffect } from "react"
import { useUser } from "@clerk/nextjs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ShieldAlert, Sword, Zap, Trophy, CheckCircle2, Hammer, Flame, Lock, Sparkles, Scroll } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import Image from "next/image"
import { addTileToInventory } from "@/lib/tile-inventory-manager"
import { fetchWithAuth } from "@/lib/fetchWithAuth"

interface SiegeWorkshopModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onComplete?: () => void
}

export interface SiegeWeaponDef {
  id: string
  name: string
  category: string
  icon: any
  emoji: string
  threshold: number
  perk: string
  image: string
  tileId: string
}

export const SIEGE_WEAPONS: SiegeWeaponDef[] = [
  {
    id: 'siege_catapult',
    name: 'Catapult',
    category: 'Might',
    icon: Sword,
    emoji: '🗡️',
    threshold: 100,
    perk: '+20% Might & Fire Siege damage in Titan Raids',
    image: '/images/kingdom-tiles/siege_catapult.webp',
    tileId: 'siege_catapult'
  },
  {
    id: 'siege_scorpion',
    name: 'Scorpion',
    category: 'Knowledge',
    icon: Zap,
    emoji: '🧠',
    threshold: 100,
    perk: '+20% Precision Siege damage in Titan Raids',
    image: '/images/kingdom-tiles/siege_scorpion.webp',
    tileId: 'siege_scorpion'
  },
  {
    id: 'siege_battering_ram',
    name: 'Battering ram',
    category: 'Honor',
    icon: ShieldAlert,
    emoji: '🛡️',
    threshold: 100,
    perk: '+20% Armor Break & Defense penetration on Titan Wyrm',
    image: '/images/kingdom-tiles/siege_battering_ram.webp',
    tileId: 'siege_battering_ram'
  },
  {
    id: 'siege_tower',
    name: 'Siegetower',
    category: 'Castle',
    icon: Hammer,
    emoji: '🏰',
    threshold: 100,
    perk: '+20% Fortification Breach & Shield penetration in Titan Raids',
    image: '/images/kingdom-tiles/siege_tower.webp',
    tileId: 'siege_tower'
  },
  {
    id: 'siege_flame_ballista',
    name: 'Balista',
    category: 'Craft',
    icon: Flame,
    emoji: '🔧',
    threshold: 100,
    perk: '+20% Craft & Burning Siege Bolt damage in Titan Raids',
    image: '/images/kingdom-tiles/siege_flame_ballista.webp',
    tileId: 'siege_flame_ballista'
  },
  {
    id: 'siege_trebuchet',
    name: 'Trebuchet',
    category: 'Vitality',
    icon: Trophy,
    emoji: '❤️',
    threshold: 100,
    perk: '+25% Heavy Siege Splash damage in Titan Raids',
    image: '/images/kingdom-tiles/siege_trebuchet.webp',
    tileId: 'siege_trebuchet'
  },
  {
    id: 'siege_spring_cannon',
    name: 'Canon',
    category: 'Wellness',
    icon: Sparkles,
    emoji: '🌿',
    threshold: 100,
    perk: '+20% Wellness Healing & Squad Regeneration in Titan Raids',
    image: '/images/kingdom-tiles/siege_spring_cannon.webp',
    tileId: 'siege_spring_cannon'
  },
  {
    id: 'siege_ether_mortar',
    name: 'Flaming catapult',
    category: 'Exploration',
    icon: Scroll,
    emoji: '🧭',
    threshold: 100,
    perk: '+20% Long-Range Ether Bombardment damage in Titan Raids',
    image: '/images/kingdom-tiles/siege_ether_mortar.webp',
    tileId: 'siege_ether_mortar'
  },
  {
    id: 'siege_dragon_mortar',
    name: 'Flaming scorpion',
    category: 'Conquest',
    icon: Flame,
    emoji: '⚔️',
    threshold: 100,
    perk: '+25% Conquest Mythic Fire Blast damage in Titan Raids',
    image: '/images/kingdom-tiles/siege_dragon_mortar.webp',
    tileId: 'siege_dragon_mortar'
  },
  {
    id: 'siege_astral_projector',
    name: 'Flaming trebuchet',
    category: 'Spirit',
    icon: Sparkles,
    emoji: '✨',
    threshold: 100,
    perk: '+25% Holy Energy Surge & Critical Multiplier in Titan Raids',
    image: '/images/kingdom-tiles/siege_astral_projector.webp',
    tileId: 'siege_astral_projector'
  }
]

export function SiegeWorkshopModal({ open, onOpenChange, onComplete }: SiegeWorkshopModalProps) {
  const { user } = useUser()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState<Record<string, number>>({
    Might: 0,
    Knowledge: 0,
    Honor: 0,
    Vitality: 0
  })
  const [claimedWeapons, setClaimedWeapons] = useState<string[]>([])

  useEffect(() => {
    if (open) {
      fetchWorkshopData()
    }
  }, [open])

  const fetchWorkshopData = async () => {
    setLoading(true)
    const localClaimed = (() => {
      try { return JSON.parse(localStorage.getItem('claimed-siege-weapons') || '[]'); }
      catch { return []; }
    })();

    try {
      const res = await fetchWithAuth('/api/kingdom/siege-workshop')
      if (res.ok) {
        const data = await res.json()
        setProgress(data.progress || { Might: 0, Knowledge: 0, Honor: 0, Vitality: 0 })
        const mergedClaimed = Array.from(new Set([...(data.claimedWeapons || []), ...localClaimed]))
        setClaimedWeapons(mergedClaimed)
      } else {
        setClaimedWeapons(localClaimed)
      }
    } catch {
      setClaimedWeapons(localClaimed)
      // Local fallback calculation from stored quests
      try {
        const cached = localStorage.getItem('quests-cache')
        if (cached) {
          const quests = JSON.parse(cached)
          const completed = quests.filter((q: any) => q.completed)
          const counts: Record<string, number> = {
            Might: 100,
            Knowledge: 100,
            Honor: 100,
            Castle: 100,
            Craft: 100,
            Vitality: 100,
            Wellness: 100,
            Exploration: 100,
            Conquest: 100,
            Spirit: 100
          }
          const categoryMap: Record<string, string> = {
            might: 'Might',
            knowledge: 'Knowledge',
            honor: 'Honor',
            castle: 'Castle',
            craft: 'Craft',
            vitality: 'Vitality',
            wellness: 'Wellness',
            exploration: 'Exploration',
            conquest: 'Conquest',
            spirit: 'Spirit',
            spiritual: 'Spirit'
          }
          completed.forEach((q: any) => {
            const rawCat = (q.category || 'might').toLowerCase()
            const normalizedCat = categoryMap[rawCat] || 'Might'
            counts[normalizedCat] = (counts[normalizedCat] || 0) + 1
          })
          setProgress(counts)
        }
      } catch {
        // Fallback
      }
    } finally {
      setLoading(false)
    }
  }

  const handleClaimWeapon = async (weapon: SiegeWeaponDef) => {
    const currentProgress = progress[weapon.category] || 0
    if (currentProgress < weapon.threshold) {
      toast({
        title: "Milestone Threshold Not Met",
        description: `Requires ${weapon.threshold} ${weapon.category} habit completions (Current: ${currentProgress}/${weapon.threshold}).`,
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    try {
      const res = await fetchWithAuth('/api/kingdom/siege-workshop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'claim_weapon', weaponId: weapon.id })
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.message || 'Failed to claim weapon')
      }

      const updatedClaimed = Array.from(new Set([...claimedWeapons, weapon.id]))
      setClaimedWeapons(updatedClaimed)
      try {
        localStorage.setItem('claimed-siege-weapons', JSON.stringify(updatedClaimed))
      } catch {
        // Ignore localStorage quota errors
      }

      // Store in local sandbox tile inventory
      const existingInventory = JSON.parse(localStorage.getItem('sandbox-inventory') || '{}')
      existingInventory[weapon.tileId] = (existingInventory[weapon.tileId] || 0) + 1
      localStorage.setItem('sandbox-inventory', JSON.stringify(existingInventory))

      // Persist to user tile inventory if logged in
      if (user?.id) {
        addTileToInventory(user.id, {
          id: weapon.tileId,
          type: weapon.tileId as any,
          name: weapon.name,
          quantity: 1,
          image: weapon.image,
          cost: 500
        });
      }
      
      // Dispatch inventory sync events for Realm Sandbox
      window.dispatchEvent(new Event('inventory-updated'))
      window.dispatchEvent(new Event('tile-inventory-update'))
      window.dispatchEvent(new CustomEvent('add-realm-tile-inventory', { detail: { tileType: weapon.tileId, quantity: 1 } }))

      toast({
        title: `🏆 ${weapon.name} Unlocked!`,
        description: `Added to your Realm Inventory under "Siege engines". Open Realm map to place it on top of a tile!`,
      })

      if (onComplete) onComplete()
    } catch (err: any) {
      toast({
        title: "Claim Error",
        description: err.message || "Failed to claim siege weapon.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[94vw] sm:max-w-[640px] bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 border-2 border-amber-800/60 text-white rounded-2xl p-0 shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]">
        {/* Compact Left-Aligned Header */}
        <div className="px-5 py-4 border-b border-amber-900/30 bg-zinc-950/70 shrink-0 pr-12">
          <DialogHeader className="text-left space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <DialogTitle className="text-lg sm:text-xl font-serif font-bold text-amber-300 flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-950/80 border border-amber-500/40 text-amber-400 shrink-0">
                  <Hammer className="w-4 h-4" />
                </span>
                <span>Siege engine workshop</span>
              </DialogTitle>
              <span className="inline-flex items-center gap-1.5 bg-amber-950/90 border border-amber-500/40 text-amber-300 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                100 quests per engine
              </span>
            </div>
            <DialogDescription className="text-xs text-zinc-400">
              Complete daily habits with allies to craft siege engines for Titan Wyrm raids.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-4 sm:p-5 space-y-3 overflow-y-auto flex-1 custom-scrollbar">
          {SIEGE_WEAPONS.map(weapon => {
            const currentProgress = progress[weapon.category] || 0
            const isUnlocked = currentProgress >= weapon.threshold
            const isClaimed = claimedWeapons.includes(weapon.id)
            const pct = Math.min(100, Math.round((currentProgress / weapon.threshold) * 100))

            return (
              <div
                key={weapon.id}
                className="relative p-3.5 bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border border-amber-900/40 rounded-2xl overflow-hidden shadow-lg hover:border-amber-500/40 transition-all"
              >
                <div className="flex items-start gap-3.5">
                  {/* Weapon Image / Icon Box */}
                  <div className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden border border-amber-800/40 bg-black/60 flex items-center justify-center">
                    <Image
                      src={weapon.image}
                      alt={weapon.name}
                      fill
                      className="object-cover"
                    />
                    {isUnlocked && (
                      <div className="absolute top-1 right-1 bg-amber-500 text-zinc-950 rounded-full p-0.5 shadow-md">
                        <CheckCircle2 className="w-3 h-3" />
                      </div>
                    )}
                  </div>

                  {/* Info & Progress */}
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <span className="text-sm font-bold font-serif text-amber-300 truncate">{weapon.name}</span>
                        <span className="text-[10px] bg-zinc-900 border border-amber-800/30 text-amber-400 px-2 py-0.5 rounded-full font-bold shrink-0">
                          {weapon.emoji} {weapon.category}
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold text-zinc-400 shrink-0">
                        {currentProgress} / {weapon.threshold}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-300 leading-snug">
                      {weapon.perk}
                    </p>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <Progress value={pct} className="h-1.5 bg-zinc-950 border border-amber-900/30" />
                      <div className="flex justify-between text-[10px] font-mono text-zinc-400">
                        <span>{pct}% complete</span>
                        <span>{isUnlocked ? 'Ready to deploy' : `${weapon.threshold - currentProgress} quests left`}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-2.5 pt-2.5 border-t border-amber-900/20 flex justify-end">
                  {isClaimed ? (
                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 w-full justify-between">
                      <span className="text-[11px] text-zinc-400">
                        Limited to 1 per monthly raid season.
                      </span>
                      <div className="inline-flex items-center gap-1.5 text-xs text-amber-300 font-bold bg-amber-950/60 border border-amber-500/40 px-3 py-1 rounded-xl shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Claimed this month</span>
                      </div>
                    </div>
                  ) : isUnlocked ? (
                    <Button
                      onClick={() => handleClaimWeapon(weapon)}
                      disabled={loading}
                      className="font-bold px-4 py-1.5 text-xs rounded-xl shadow-lg"
                    >
                      <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                      Claim
                    </Button>
                  ) : (
                    <div className="inline-flex items-center gap-1 text-xs text-zinc-500 font-bold bg-zinc-900 px-3 py-1 rounded-xl border border-zinc-800">
                      <Lock className="w-3 h-3" />
                      <span>Locked ({pct}%)</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  )
}
