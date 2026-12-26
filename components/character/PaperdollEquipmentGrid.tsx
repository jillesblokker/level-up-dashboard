'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Shield, Sword, Shirt, Gem, Sparkles, Award, Flame, ArrowRightLeft, Footprints } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  getHeroEquipment,
  saveHeroEquipment,
  unequipItemFromHero,
  HERO_EQUIPMENT_EVENT,
  DEFAULT_HERO_EQUIPMENT,
  type HeroEquipmentSlot
} from '@/lib/hero-equipment'
import { getWeaponArchetype } from '@/lib/weapon-archetype'
import { EquipmentTemperCard } from '@/components/character/EquipmentTemperCard'

export interface EquippedItem {
  id: string
  name: string
  slot: HeroEquipmentSlot
  stats: { atk?: number; def?: number; spd?: number }
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  image: string
  description: string
}

export const DEFAULT_EQUIPMENT = DEFAULT_HERO_EQUIPMENT;

export const getItemRarityStyles = (rarity: string) => {
  switch (rarity) {
    case 'legendary':
      return {
        border: 'border-amber-400/90 shadow-[0_0_16px_rgba(245,158,11,0.4)] ring-2 ring-amber-500/20',
        modalBorder: '!border-amber-500/70 shadow-[0_0_30px_rgba(245,158,11,0.35)]',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
        text: 'text-amber-400',
        thumbnailBg: 'from-amber-950/40 via-zinc-900 to-zinc-950',
      }
    case 'epic':
      return {
        border: 'border-purple-400/90 shadow-[0_0_16px_rgba(168,85,247,0.4)] ring-2 ring-purple-500/20',
        modalBorder: '!border-purple-500/70 shadow-[0_0_30px_rgba(168,85,247,0.35)]',
        badge: 'bg-purple-500/20 text-purple-300 border-purple-500/50',
        text: 'text-purple-400',
        thumbnailBg: 'from-purple-950/40 via-zinc-900 to-zinc-950',
      }
    case 'rare':
      return {
        border: 'border-blue-400/90 shadow-[0_0_16px_rgba(59,130,246,0.4)] ring-2 ring-blue-500/20',
        modalBorder: '!border-blue-500/70 shadow-[0_0_30px_rgba(59,130,246,0.35)]',
        badge: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
        text: 'text-blue-400',
        thumbnailBg: 'from-blue-950/40 via-zinc-900 to-zinc-950',
      }
    case 'uncommon':
      return {
        border: 'border-emerald-400/90 shadow-[0_0_16px_rgba(16,185,129,0.4)] ring-2 ring-emerald-500/20',
        modalBorder: '!border-emerald-500/70 shadow-[0_0_30px_rgba(16,185,129,0.35)]',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
        text: 'text-emerald-400',
        thumbnailBg: 'from-emerald-950/40 via-zinc-900 to-zinc-950',
      }
    default:
      return {
        border: 'border-zinc-400/80 shadow-[0_0_12px_rgba(161,161,170,0.25)] ring-2 ring-zinc-500/20',
        modalBorder: '!border-zinc-700 shadow-xl',
        badge: 'bg-zinc-800 text-zinc-300 border-zinc-700',
        text: 'text-zinc-300',
        thumbnailBg: 'from-zinc-900 via-zinc-900 to-zinc-950',
      }
  }
}

export interface AnatomyAnchorHighlight {
  x: number // percentage inside portrait (0-100)
  y: number // percentage inside portrait (0-100)
  label: string
  bodyPart: string
  side: 'left' | 'right'
}

export interface PaperdollEquipmentGridProps {
  avatarImage?: string
  heroName?: string
  onOpenInventory?: () => void
  onStatsCalculated?: (stats: { atk: number; def: number; spd: number; gearScore: number }) => void
  anatomyAnchor?: AnatomyAnchorHighlight | null | undefined
  highestMasteryTier?: number | undefined
}

export function getEquippedGear(): Record<HeroEquipmentSlot, EquippedItem | null> {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem('pref:equipped_gear')
      if (saved) return JSON.parse(saved)
    } catch {}
  }
  return DEFAULT_EQUIPMENT
}

export function getEquippedGearStats(): { atk: number; def: number; spd: number; gearScore: number } {
  const gear = getEquippedGear()
  const atk = Object.values(gear).reduce((acc, item) => acc + (item?.stats.atk || 0), 0)
  const def = Object.values(gear).reduce((acc, item) => acc + (item?.stats.def || 0), 0)
  const spd = Object.values(gear).reduce((acc, item) => acc + (item?.stats.spd || 0), 0)
  const gearScore = Math.round(atk * 2 + def * 1.5 + spd * 3)
  return { atk, def, spd, gearScore }
}

export function PaperdollEquipmentGrid({
  avatarImage = '/images/character/count.webp',
  heroName = 'Count',
  onOpenInventory,
  onStatsCalculated,
  anatomyAnchor,
  highestMasteryTier = 1,
}: PaperdollEquipmentGridProps) {
  const [equipment, setEquipment] = useState<Record<HeroEquipmentSlot, EquippedItem | null>>(getHeroEquipment)
  const [selectedItem, setSelectedItem] = useState<EquippedItem | null>(null)
  const [temperModalOpen, setTemperModalOpen] = useState(false)

  React.useEffect(() => {
    setEquipment(getHeroEquipment())

    const handleSync = (e?: any) => {
      if (e?.detail) {
        setEquipment(e.detail)
      } else {
        setEquipment(getHeroEquipment())
      }
    }

    window.addEventListener(HERO_EQUIPMENT_EVENT, handleSync)
    window.addEventListener('storage', handleSync)
    return () => {
      window.removeEventListener(HERO_EQUIPMENT_EVENT, handleSync)
      window.removeEventListener('storage', handleSync)
    }
  }, [])

  // Calculate total stats
  const totalAtk = Object.values(equipment).reduce((acc, item) => acc + (item?.stats.atk || 0), 0)
  const totalDef = Object.values(equipment).reduce((acc, item) => acc + (item?.stats.def || 0), 0)
  const totalSpd = Object.values(equipment).reduce((acc, item) => acc + (item?.stats.spd || 0), 0)
  const gearScore = totalAtk * 2 + totalDef * 1.5 + totalSpd * 3

  React.useEffect(() => {
    if (onStatsCalculated) {
      onStatsCalculated({ atk: totalAtk, def: totalDef, spd: totalSpd, gearScore: Math.round(gearScore) })
    }
  }, [totalAtk, totalDef, totalSpd, gearScore, onStatsCalculated])

  const SLOT_CONFIGS: { slot: HeroEquipmentSlot; label: string; icon: React.ReactNode }[] = [
    { slot: 'weapon', label: 'Weapon', icon: <Sword className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" /> },
    { slot: 'offhand', label: 'Shield', icon: <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" /> },
    { slot: 'armor', label: 'Armor', icon: <Shirt className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400" /> },
    { slot: 'robe', label: 'Robe', icon: <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-400" /> },
    { slot: 'footwear', label: 'Footwear', icon: <Footprints className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" /> },
    { slot: 'mount', label: 'Mount', icon: <span className="text-lg sm:text-xl">🐎</span> },
    { slot: 'relic', label: 'Artifact', icon: <Gem className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" /> }
  ]

  const getRarityBadge = (rarity: string) => getItemRarityStyles(rarity).badge

  const handleEquipmentChange = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('open-inventory-bag', { detail: { tab: 'stored', filter: 'equipment' } }))
    }
    if (onOpenInventory) {
      onOpenInventory()
    }
    setSelectedItem(null)
  }

  return (
    <div className="flex flex-col justify-between h-full space-y-6">
      {/* Stage Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-amber-900/30">
        <div>
          <h3 className="text-lg font-serif font-bold text-amber-300 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" /> Equipped gear & relics
          </h3>
          <p className="text-xs text-zinc-400 font-serif">
            Interactive paperdoll • Tap any slot to inspect or change gear
          </p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <Badge variant="outline" className="border-amber-500/40 text-amber-300 bg-amber-950/40 text-xs font-mono font-bold px-3 py-1">
            ⚡ Gear score: {Math.round(gearScore)}
          </Badge>
          <Button
            type="button"
            onClick={handleEquipmentChange}
            size="sm"
            className="btn-primary-cta text-xs h-8 px-3.5 font-serif"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 mr-1" /> Open bag
          </Button>
        </div>
      </div>

      {/* Spacious 2D Paperdoll Stage */}
      <div className="relative w-full bg-gradient-to-b from-zinc-900/90 via-zinc-950 to-zinc-900/90 border border-zinc-800/90 rounded-2xl p-2 sm:p-6 md:p-8 flex flex-col items-center justify-center shadow-inner flex-1 min-h-[340px] sm:min-h-[380px] overflow-hidden">
        {/* Ambient Radial Aura Glow */}
        <div className="absolute inset-0 rounded-2xl bg-radial from-amber-500/10 via-transparent to-transparent blur-3xl pointer-events-none overflow-hidden" />

        <div className="relative w-full max-w-sm flex items-center justify-center py-6 sm:py-8 px-1 sm:px-4 min-h-[290px] sm:min-h-[360px]">
          {/* Central Hero Character Avatar Showcase (visually evolves with Mastery Tier) */}
          <div
            className={cn(
              'relative w-32 h-32 sm:w-44 sm:h-44 md:w-52 md:h-52 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-amber-500/10 via-zinc-900/90 to-zinc-950 p-1.5 sm:p-2 flex items-center justify-center overflow-hidden group transition-all duration-500',
              highestMasteryTier >= 3
                ? 'border-2 border-amber-300 ring-2 ring-emerald-400/50 shadow-[0_0_45px_rgba(251,191,36,0.45)]'
                : highestMasteryTier >= 2
                  ? 'border-2 border-amber-400 ring-2 ring-amber-500/35 shadow-[0_0_40px_rgba(245,158,11,0.35)]'
                  : 'border-2 border-amber-500/50 shadow-[0_0_35px_rgba(245,158,11,0.2)]'
            )}
          >
            {highestMasteryTier >= 2 && (
              <span className="pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-amber-400/70 text-[9px] font-serif font-bold text-amber-200 shadow">
                Mastery tier {highestMasteryTier}
              </span>
            )}
            <Image
              src={avatarImage}
              alt={heroName}
              fill
              className="object-contain p-1.5 sm:p-2 filter drop-shadow-[0_0_20px_rgba(245,158,11,0.3)] group-hover:scale-105 transition-transform duration-300"
              unoptimized
            />
            {anatomyAnchor && (
              <>
                <svg
                  className="pointer-events-none absolute inset-0 w-full h-full z-20"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <line
                    x1={anatomyAnchor.side === 'left' ? 0 : 100}
                    y1={anatomyAnchor.y}
                    x2={anatomyAnchor.x}
                    y2={anatomyAnchor.y}
                    stroke="rgba(251, 191, 36, 0.85)"
                    strokeWidth="1.4"
                    strokeDasharray="3 2"
                  />
                </svg>
                <span
                  style={{ left: `${anatomyAnchor.x}%`, top: `${anatomyAnchor.y}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center"
                >
                  <span className="absolute w-6 h-6 rounded-full bg-amber-400/35 animate-ping" />
                  <span className="relative w-3 h-3 rounded-full bg-amber-300 border-2 border-white shadow-[0_0_14px_rgba(251,191,36,0.95)]" />
                </span>
                <div className="pointer-events-none absolute bottom-1.5 inset-x-1.5 z-30 flex justify-center">
                  <span className="px-2 py-0.5 rounded-full bg-zinc-950/90 border border-amber-400/70 text-[10px] font-medium text-amber-200 shadow-lg truncate max-w-full">
                    {anatomyAnchor.bodyPart} · {anatomyAnchor.label}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Left Column (3 Slots): Weapon, Armor, Footwear */}
          {/* Top-Left: Weapon */}
          <div className="absolute top-0 left-0 sm:-left-2 md:-left-4 z-20">
            <EquipmentSlotButton
              item={equipment.weapon}
              slotConfig={SLOT_CONFIGS[0]}
              tooltipAlign="left"
              onClick={() => equipment.weapon && setSelectedItem(equipment.weapon)}
            />
          </div>

          {/* Mid-Left: Armor */}
          <div className="absolute top-1/2 -translate-y-1/2 left-0 sm:-left-2 md:-left-4 z-20">
            <EquipmentSlotButton
              item={equipment.armor}
              slotConfig={SLOT_CONFIGS[2]}
              tooltipAlign="left"
              onClick={() => equipment.armor && setSelectedItem(equipment.armor)}
            />
          </div>

          {/* Bottom-Left: Footwear */}
          <div className="absolute bottom-0 left-0 sm:-left-2 md:-left-4 z-20">
            <EquipmentSlotButton
              item={equipment.footwear}
              slotConfig={SLOT_CONFIGS[4]}
              tooltipAlign="left"
              onClick={() => equipment.footwear && setSelectedItem(equipment.footwear)}
            />
          </div>

          {/* Right Column (3 Slots): Shield/Offhand, Robe, Mount */}
          {/* Top-Right: Shield */}
          <div className="absolute top-0 right-0 sm:-right-2 md:-right-4 z-20">
            <EquipmentSlotButton
              item={equipment.offhand}
              slotConfig={SLOT_CONFIGS[1]}
              tooltipAlign="right"
              onClick={() => equipment.offhand && setSelectedItem(equipment.offhand)}
            />
          </div>

          {/* Mid-Right: Robe */}
          <div className="absolute top-1/2 -translate-y-1/2 right-0 sm:-right-2 md:-right-4 z-20">
            <EquipmentSlotButton
              item={equipment.robe}
              slotConfig={SLOT_CONFIGS[3]}
              tooltipAlign="right"
              onClick={() => equipment.robe && setSelectedItem(equipment.robe)}
            />
          </div>

          {/* Bottom-Right: Mount */}
          <div className="absolute bottom-0 right-0 sm:-right-2 md:-right-4 z-20">
            <EquipmentSlotButton
              item={equipment.mount}
              slotConfig={SLOT_CONFIGS[5]}
              tooltipAlign="right"
              onClick={() => equipment.mount && setSelectedItem(equipment.mount)}
            />
          </div>
        </div>

        {/* Centered Relic Slot Directly Under Avatar */}
        <div className="mt-3 sm:mt-6 z-20">
          <EquipmentSlotButton
            item={equipment.relic}
            slotConfig={SLOT_CONFIGS[6]}
            tooltipAlign="center"
            onClick={() => equipment.relic && setSelectedItem(equipment.relic)}
          />
        </div>
      </div>

      {/* Item Inspect Dialog with RPG Stat Deltas */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        {selectedItem && (() => {
          const rarityStyle = getItemRarityStyles(selectedItem.rarity);
          return (
            <DialogContent className={cn("max-w-sm bg-zinc-950 border-2 text-white rounded-2xl p-6 shadow-2xl font-serif max-h-[88dvh] overflow-y-auto custom-scrollbar", rarityStyle.modalBorder)}>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <div className={cn("relative w-16 h-16 rounded-2xl bg-gradient-to-b border-2 p-2 shrink-0 shadow-lg flex items-center justify-center", rarityStyle.thumbnailBg, rarityStyle.border)}>
                    <Image
                      src={selectedItem.image}
                      alt={selectedItem.name}
                      fill
                      className="object-contain p-1 filter drop-shadow-md"
                      unoptimized
                    />
                  </div>
                  <div>
                    <DialogTitle className="text-base font-bold text-zinc-100">{selectedItem.name}</DialogTitle>
                    <Badge variant="outline" className={`text-[10px] mt-1 font-semibold capitalize ${rarityStyle.badge}`}>
                      {selectedItem.rarity} • {selectedItem.slot}
                    </Badge>
                  </div>
                </div>
                <DialogDescription className="text-zinc-300 text-xs mt-3 leading-relaxed font-sans">
                  {selectedItem.description}
                </DialogDescription>
              </DialogHeader>

              <div className="my-4 p-3.5 bg-zinc-900/90 rounded-xl border border-zinc-800 space-y-2 text-xs font-sans">
                <span className="text-[10px] font-bold text-amber-400 block font-serif tracking-wide">
                  Equipped combat stat deltas
                </span>
                <div className="flex flex-col gap-1.5">
                  {selectedItem.stats.atk !== undefined && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/80 border border-zinc-800">
                      <span className="text-zinc-300 flex items-center gap-1.5">⚔️ Attack</span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-red-300 font-bold">+{selectedItem.stats.atk}</span>
                        <Badge className="bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-[9px] px-1.5 py-0 font-normal">
                          +{selectedItem.stats.atk} atk ▲
                        </Badge>
                      </div>
                    </div>
                  )}
                  {selectedItem.stats.def !== undefined && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/80 border border-zinc-800">
                      <span className="text-zinc-300 flex items-center gap-1.5">🛡️ Defense</span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-blue-300 font-bold">+{selectedItem.stats.def}</span>
                        <Badge className="bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-[9px] px-1.5 py-0 font-normal">
                          +{selectedItem.stats.def} def ▲
                        </Badge>
                      </div>
                    </div>
                  )}
                  {selectedItem.stats.spd !== undefined && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950/80 border border-zinc-800">
                      <span className="text-zinc-300 flex items-center gap-1.5">💨 Speed</span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-emerald-300 font-bold">+{selectedItem.stats.spd}</span>
                        <Badge className="bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-[9px] px-1.5 py-0 font-normal">
                          +{selectedItem.stats.spd} spd ▲
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter className="pt-2 border-t border-zinc-900 flex flex-col gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    setSelectedItem(null);
                    setTemperModalOpen(true);
                  }}
                  className="w-full text-xs h-9 bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-500/40 font-serif"
                >
                  <Flame className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                  Temper at blacksmith
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    if (selectedItem?.slot) {
                      unequipItemFromHero(selectedItem.slot);
                      setSelectedItem(null);
                    }
                  }}
                  className="w-full text-xs h-9 bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-500/40 font-serif"
                >
                  Unequip gear
                </Button>
                <Button
                  type="button"
                  onClick={handleEquipmentChange}
                  className="btn-primary-cta w-full text-xs h-9"
                >
                  <ArrowRightLeft className="w-4 h-4" /> Open bag
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedItem(null)}
                  className="w-full text-xs text-zinc-400 hover:text-white h-8"
                >
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          ); })()}
      </Dialog>

      {/* Blacksmith Astral Tempering Modal (opened from any gear socket) */}
      <Dialog open={temperModalOpen} onOpenChange={setTemperModalOpen}>
        <DialogContent className="max-w-2xl bg-zinc-950 border border-amber-500/40 text-white rounded-2xl p-4 sm:p-6 max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-amber-300 text-lg">
              Blacksmith astral tempering
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-400">
              Enhance your equipped gear sockets with gold and essences.
            </DialogDescription>
          </DialogHeader>
          <EquipmentTemperCard />
        </DialogContent>
      </Dialog>
    </div>
  )
}

function EquipmentSlotButton({
  item,
  slotConfig,
  tooltipAlign = 'center',
  onClick
}: {
  item: EquippedItem | null
  slotConfig?: { slot: string; label: string; icon: React.ReactNode } | undefined
  tooltipAlign?: 'left' | 'right' | 'center'
  onClick: () => void
}) {
  const label = slotConfig?.label || 'Slot'
  const icon = slotConfig?.icon || null
  const [isHovered, setIsHovered] = React.useState(false)

  const handleSlotClick = () => {
    if (item) {
      onClick();
    } else {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('open-inventory-bag', { detail: { tab: 'stored', filter: 'equipment' } }));
      }
    }
  };

  const getTooltipPositionClass = () => {
    switch (tooltipAlign) {
      case 'left':
        return 'left-0 translate-x-0'
      case 'right':
        return 'right-0 translate-x-0'
      default:
        return 'left-1/2 -translate-x-1/2'
    }
  }

  return (
    <div className="relative group">
      <button
        type="button"
        onClick={handleSlotClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-xl sm:rounded-2xl transition-all duration-200 flex flex-col items-center justify-center bg-zinc-950/95 shadow-xl backdrop-blur-md relative overflow-hidden group/btn hover:scale-105 active:scale-95 border border-zinc-800"
        aria-label={item ? `Inspect ${item.name}` : `Empty ${label} slot. Tap to open inventory.`}
      >
        {item ? (
          <div className="absolute inset-0 w-full h-full p-0 overflow-hidden bg-zinc-950 flex items-center justify-center rounded-[10px] sm:rounded-[14px] transform-gpu translate-z-0">
            <Image
              src={item.image}
              alt={item.name}
              fill
              className="object-cover w-full h-full filter drop-shadow-md rounded-[10px] sm:rounded-[14px]"
              unoptimized
            />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-0.5 p-1">
            <div className="scale-75 sm:scale-100">{icon}</div>
            <span className="text-[7.5px] sm:text-[9px] font-bold text-zinc-400 tracking-wide capitalize leading-none">{label}</span>
            <span className="text-[6.5px] sm:text-[7.5px] font-mono text-amber-400/60 leading-none hidden sm:inline">
              {slotConfig?.slot === 'mount' ? 'Market' : 'Dungeon loot'}
            </span>
          </div>
        )}

        {/* Actionable Empty-State Hover Tooltip (desktop only to prevent mobile overflow) */}
        {isHovered && !item && (
          <div className={cn("hidden sm:block absolute -bottom-8 z-30 whitespace-nowrap bg-zinc-900 border border-amber-500/40 text-[10px] text-amber-300 font-mono px-2 py-0.5 rounded-md shadow-lg pointer-events-none animate-in fade-in duration-200", getTooltipPositionClass())}>
            ⚔️ Empty {label.toLowerCase()} — {slotConfig?.slot === 'mount' ? 'bought in market' : 'found in dungeons'}
          </div>
        )}

        {/* Overlay Border Frame — Sits ON TOP of the image with smooth static glow */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 rounded-xl sm:rounded-2xl border-2 z-10 transition-all duration-200",
            item
              ? getItemRarityStyles(item.rarity).border
              : 'border-zinc-800/80 text-zinc-600 opacity-60'
          )}
        />
      </button>

      {/* Interactive Micro-Tooltip Card (desktop only to prevent mobile horizontal bleed) */}
      {isHovered && item && (() => {
        const rarityStyle = getItemRarityStyles(item.rarity);
        return (
          <div className={cn("hidden sm:block absolute bottom-full mb-2 w-48 p-3 rounded-xl bg-zinc-950/95 border shadow-2xl z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150", getTooltipPositionClass(), rarityStyle.modalBorder)}>
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className={cn("text-xs font-bold truncate", rarityStyle.text)}>{item.name}</span>
              <span className={cn("text-[9px] font-bold capitalize px-1.5 py-0.5 rounded font-mono", rarityStyle.badge)}>
                {item.rarity}
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 leading-tight mb-2">{item.description}</p>
            <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-emerald-400 pt-1 border-t border-zinc-800">
              {item.stats.atk && <span>⚔️ +{item.stats.atk} atk</span>}
              {item.stats.def && <span>🛡️ +{item.stats.def} def</span>}
              {item.stats.spd && <span>💨 +{item.stats.spd} spd</span>}
            </div>
          </div>
        );
      })()}
    </div>
  )
}
