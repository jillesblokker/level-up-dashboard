'use client'

import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Navigation, Zap, Package, Compass, Anchor, Users, Sparkles, ShieldCheck, Wind } from 'lucide-react'
import { useCitizensStore } from '@/stores/citizensStore'
import { useToast } from '@/components/ui/use-toast'
import { playSFX, SOUNDS } from '@/lib/sound-manager'
import { hapticSuccess } from '@/lib/haptics'
import { useUser } from '@clerk/nextjs'
import { addToCharacterStat } from '@/lib/character-stats-service'
import { addTileToInventory } from '@/lib/tile-inventory-manager'

interface AirshipHarborModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AirshipHarborModal({ isOpen, onClose }: AirshipHarborModalProps) {
  const [etherFuel, setEtherFuel] = useState(35)
  const [voyageProgress, setVoyageProgress] = useState(65)
  const [activeDestination, setActiveDestination] = useState('Port of Celestial Spire')
  const [selectedCrew, setSelectedCrew] = useState<string[]>([])

  const { user } = useUser()
  const { citizens, addCitizenExp } = useCitizensStore()
  const { toast } = useToast()

  useEffect(() => {
    try {
      const savedFuel = localStorage.getItem('thrivehaven_ether_fuel')
      if (savedFuel) setEtherFuel(parseInt(savedFuel, 10))
    } catch (err) {
      console.error('Error loading ether fuel:', err)
    }
  }, [isOpen])

  const toggleCrewMember = (id: string) => {
    if (selectedCrew.includes(id)) {
      setSelectedCrew(selectedCrew.filter(cId => cId !== id))
    } else {
      if (selectedCrew.length >= 3) {
        toast({ title: 'Crew full', description: 'Max 3 citizens per expedition crew.' })
        return
      }
      setSelectedCrew([...selectedCrew, id])
    }
  }

  const handleLaunchCourse = async (portName: string) => {
    const port = PORTS.find(p => p.name === portName) || PORTS[0]!
    if (etherFuel < port.reqFuel) {
      playSFX(SOUNDS.ERROR)
      toast({
        title: "Insufficient ether fuel",
        description: `Voyage to ${port.name} requires ${port.reqFuel} ether fuel. You have ${etherFuel}. Complete habits to generate more!`,
        variant: "destructive"
      })
      return
    }

    // Deduct fuel
    const nextFuel = Math.max(0, etherFuel - port.reqFuel)
    setEtherFuel(nextFuel)
    try {
      localStorage.setItem('thrivehaven_ether_fuel', nextFuel.toString())
    } catch {}

    playSFX(SOUNDS.ETHER_LAUNCH)
    hapticSuccess()
    setActiveDestination(portName)
    setVoyageProgress(100)

    const currentUserId = user?.id || 'guest'

    // Deliver promised guaranteed loot
    await addToCharacterStat('ember_essence', 15, 'airship-voyage-loot')
    if (user?.id) {
      await addTileToInventory(user.id, {
        id: 'blueprint_serene_lake',
        name: 'Serene lake blueprint',
        type: 'lake' as any,
      })
    }

    // Award Expedition EXP to assigned crew
    if (selectedCrew.length > 0) {
      for (const citizenId of selectedCrew) {
        const citizen = citizens.find(c => c.id === citizenId)
        const isSynergyClass = citizen?.type === 'special' || citizen?.type === 'nature'
        const expAwarded = isSynergyClass ? 150 : 100

        await addCitizenExp(currentUserId, citizenId, expAwarded)
      }

      toast({
        title: "🛸 Voyage complete!",
        description: `Awarded expedition exp to ${selectedCrew.length} crew member(s), +15 essences & 1x Serene lake blueprint!`,
      })
    } else {
      toast({
        title: "🛸 Course complete!",
        description: `Course completed for ${portName}! Loot secured: +15 essences & 1x Serene lake blueprint.`,
      })
    }
  }

  const PORTS = [
    { name: 'Port of Celestial Spire', distance: '100 Ether Fuel', cargo: 'Rare Tile Blueprint & Crystal Reagents', reqFuel: 100 },
    { name: 'Archipelago of Wisdom', distance: '50 Ether Fuel', cargo: 'Citizen Training Gear & Scroll Pack', reqFuel: 50 },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[94vw] max-w-lg bg-zinc-950 border border-cyan-900/50 text-white rounded-2xl p-0 shadow-2xl overflow-hidden flex flex-col max-h-[88dvh] font-serif">
        {/* Compact Header */}
        <div className="px-5 py-4 border-b border-cyan-900/40 bg-zinc-950/80 shrink-0 pr-12">
          <DialogHeader className="text-left space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <DialogTitle className="text-lg font-bold text-cyan-100 font-serif flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-cyan-400 shrink-0">
                  <Navigation className="w-4 h-4" />
                </span>
                <span>Airship harbor</span>
              </DialogTitle>
              <Badge variant="outline" className="border-cyan-500/40 text-cyan-300 bg-cyan-950/40 text-[11px] font-mono">
                {voyageProgress}% en route
              </Badge>
            </div>
            <DialogDescription className="text-zinc-400 text-xs">
              Daily habits fuel the ether engines toward {activeDestination}.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
          {/* Clean Vessel Banner + 3-Stat Strip */}
          <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-r from-sky-950/70 via-cyan-950/60 to-zinc-950 p-3.5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="relative w-14 h-14 rounded-xl bg-zinc-950 border border-cyan-400/50 overflow-hidden shrink-0">
                <img
                  src="/images/kingdom-tiles/Airship_harbor.webp"
                  alt="Airship harbor"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-cyan-100 text-sm font-serif truncate">Aetheria Sovereign</h4>
                <p className="text-xs text-cyan-300/80 truncate">Destination: {activeDestination}</p>
                <Progress value={voyageProgress} className="h-1.5 bg-zinc-900 mt-1.5" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono text-center">
              <div className="p-2 rounded-xl bg-zinc-950/70 border border-cyan-900/40">
                <span className="text-[10px] text-zinc-400 block">Ether fuel</span>
                <span className="text-xs font-bold text-cyan-300">{etherFuel}</span>
              </div>
              <div className="p-2 rounded-xl bg-zinc-950/70 border border-cyan-900/40">
                <span className="text-[10px] text-zinc-400 block">Streak speed</span>
                <span className="text-xs font-bold text-emerald-400">2.0x</span>
              </div>
              <div className="p-2 rounded-xl bg-zinc-950/70 border border-cyan-900/40">
                <span className="text-[10px] text-zinc-400 block">Per habit</span>
                <span className="text-xs font-bold text-amber-300">+10%</span>
              </div>
            </div>
          </div>

          {/* Cargo Crates */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-zinc-300 block">Voyage cargo crates</span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => toast({ title: "Blueprint crate opened", description: "Unlocked Floating island & Crystal cascades blueprints." })}
                className="bg-zinc-900/90 border border-amber-500/40 p-2.5 rounded-xl text-center space-y-0.5 hover:border-amber-400 transition-all"
              >
                <div className="text-amber-400 text-sm">📜</div>
                <span className="text-[10px] font-bold text-amber-200 block truncate">Blueprints</span>
                <span className="text-[9px] text-emerald-400 font-mono block">Open</span>
              </button>
              <button
                type="button"
                onClick={() => toast({ title: "Reagents crate opened", description: "Retrieved +5 botanical crystal essences." })}
                className="bg-zinc-900/90 border border-cyan-500/40 p-2.5 rounded-xl text-center space-y-0.5 hover:border-cyan-400 transition-all"
              >
                <div className="text-cyan-400 text-sm">🧪</div>
                <span className="text-[10px] font-bold text-cyan-200 block truncate">Reagents</span>
                <span className="text-[9px] text-emerald-400 font-mono block">Open</span>
              </button>
              <button
                type="button"
                onClick={() => toast({ title: "Citizen gear crate opened", description: "Retrieved Vanguard shield & Arcane tome." })}
                className="bg-zinc-900/90 border border-purple-500/40 p-2.5 rounded-xl text-center space-y-0.5 hover:border-purple-400 transition-all"
              >
                <div className="text-purple-400 text-sm">⚔️</div>
                <span className="text-[10px] font-bold text-purple-200 block truncate">Citizen gear</span>
                <span className="text-[9px] text-emerald-400 font-mono block">Open</span>
              </button>
            </div>
          </div>

          {/* Expedition Crew */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-xs text-zinc-200 flex items-center gap-1.5 font-serif">
                <Users className="w-3.5 h-3.5 text-cyan-400" /> Expedition crew ({selectedCrew.length}/3)
              </span>
              <span className="text-[10px] text-zinc-400 font-mono">Crew earns voyage EXP</span>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-2 pt-0.5 pb-1 custom-scrollbar w-full">
              {citizens.slice(0, 8).map(c => {
                const isSelected = selectedCrew.includes(c.id)
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCrewMember(c.id)}
                    className={`snap-start shrink-0 min-w-[100px] p-2 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-950/70 text-cyan-200'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <span className="font-bold text-[11px] block truncate text-zinc-100">{c.name}</span>
                    <span className="text-[10px] text-cyan-400 font-mono block">Lv.{c.level || 1}</span>
                    <span className={`text-[9px] block mt-0.5 ${isSelected ? 'text-emerald-400 font-bold' : 'text-zinc-500'}`}>
                      {isSelected ? 'Assigned ✓' : 'Tap to add'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Trading Ports */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-zinc-300">Trading ports</h4>
            <div className="space-y-2">
              {PORTS.map((port, idx) => (
                <div key={idx} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 flex items-center justify-between text-xs gap-3">
                  <div className="min-w-0">
                    <span className="font-bold text-zinc-100 block truncate">{port.name}</span>
                    <span className="text-[11px] text-amber-300/90 font-mono block">
                      Exotic gear tokens + 15 essences
                    </span>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleLaunchCourse(port.name)}
                    className="h-8 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white gap-1 shrink-0 px-3 rounded-lg"
                  >
                    <Sparkles className="w-3 h-3" /> Set course ({port.distance})
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-3 border-t border-zinc-800/80 bg-zinc-950/90 flex justify-end shrink-0">
          <Button variant="ghost" onClick={onClose} className="text-xs text-zinc-400 hover:text-white">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
