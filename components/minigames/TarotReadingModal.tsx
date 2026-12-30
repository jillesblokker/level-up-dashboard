'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Wand2,
  Sun,
  Flame,
  BookOpen,
  Shield,
  Sparkles,
  FlaskConical,
  Compass,
  Crown,
  type LucideIcon,
} from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { addToCharacterStat } from '@/lib/character-stats-service'
import { getUserPreference, setUserPreference } from '@/lib/user-preferences-manager'
import { getLocalDateKey } from '@/lib/castle-service'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface TarotReadingModalProps {
  isOpen: boolean
  onClose: () => void
}

interface TarotCardDef {
  id: string
  name: string
  buff: string
  goldBonus: number
  icon: LucideIcon
}

const TOWN_TAROT_CARDS: TarotCardDef[] = [
  { id: 'sun', name: "The king's sun", buff: '+20% gold from habits today', icon: Sun, goldBonus: 150 },
  { id: 'dragon', name: 'The dragon of might', buff: '+15% dungeon attack today', icon: Flame, goldBonus: 200 },
  { id: 'sage', name: 'The sage of wisdom', buff: '2x exp from knowledge habits', icon: BookOpen, goldBonus: 180 },
  { id: 'aegis', name: 'The aegis shield', buff: '+3 combat protection charges', icon: Shield, goldBonus: 140 },
  { id: 'star', name: 'The star of abundance', buff: '+2 Essence crystals & gold', icon: Sparkles, goldBonus: 250 },
  { id: 'cauldron', name: 'The alchemist cauldron', buff: '+1 Health potion & focus', icon: FlaskConical, goldBonus: 175 },
  { id: 'propeller', name: 'The airship compass', buff: '+100 bonus exp & swiftness', icon: Compass, goldBonus: 220 },
  { id: 'crown', name: 'The house cup crown', buff: '+15 house virtue points', icon: Crown, goldBonus: 280 },
]

function dealThreeCards(): TarotCardDef[] {
  const pool = [...TOWN_TAROT_CARDS]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j]!, pool[i]!]
  }
  return pool.slice(0, 3)
}

export function TarotReadingModal({ isOpen, onClose }: TarotReadingModalProps) {
  const { toast } = useToast()
  const [spread, setSpread] = useState<TarotCardDef[]>(() => dealThreeCards())
  const [pickedIndex, setPickedIndex] = useState<number | null>(null)
  const [selectedCard, setSelectedCard] = useState<TarotCardDef | null>(null)
  const [hasDrawnToday, setHasDrawnToday] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const today = getLocalDateKey()
    const lastDraw = localStorage.getItem('town_tarot_draw_date')
    if (lastDraw === today) {
      setHasDrawnToday(true)
      const savedId = localStorage.getItem('town_tarot_drawn_card_id')
      const matched = TOWN_TAROT_CARDS.find((c) => c.id === savedId) || TOWN_TAROT_CARDS[0]!
      setSelectedCard(matched)
      setPickedIndex(1)
    } else {
      setHasDrawnToday(false)
      setSelectedCard(null)
      setPickedIndex(null)
      setSpread(dealThreeCards())
    }
  }, [isOpen])

  const handlePickCard = async (index: number) => {
    if (hasDrawnToday || selectedCard) return
    const chosen = spread[index] || TOWN_TAROT_CARDS[0]!
    setPickedIndex(index)
    setSelectedCard(chosen)
    setHasDrawnToday(true)

    const today = getLocalDateKey()
    localStorage.setItem('town_tarot_draw_date', today)
    localStorage.setItem('town_tarot_drawn_card_id', chosen.id)

    await addToCharacterStat('gold', chosen.goldBonus, 'town-tarot-reading')

    try {
      await fetchWithAuth('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item: {
            id: chosen.id === 'cauldron' ? 'potion-health' : 'material-crystal',
            quantity: chosen.id === 'star' ? 2 : 1,
          },
        }),
      })
      window.dispatchEvent(new Event('character-inventory-update'))
    } catch {}

    try {
      const currentBuffs = ((await getUserPreference('active_alchemy_buffs')) as any) || {}
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      const updatedBuffs: any = {
        ...currentBuffs,
        tarotCardName: chosen.name,
        tarotExpiresAt: expiresAt,
      }

      if (chosen.id === 'sun') {
        updatedBuffs.activeSpell = 'greed'
        updatedBuffs.spellExpiresAt = expiresAt
      } else if (chosen.id === 'dragon') {
        updatedBuffs.bonusAtkPercent = 15
        updatedBuffs.combatProtectionCharges = Math.max(currentBuffs.combatProtectionCharges || 0, 2)
      } else if (chosen.id === 'sage' || chosen.id === 'propeller') {
        updatedBuffs.activeSpell = 'swiftness'
        updatedBuffs.spellExpiresAt = expiresAt
        if (chosen.id === 'propeller') {
          await addToCharacterStat('experience', 100, 'town-tarot-propeller')
        }
      } else if (chosen.id === 'aegis') {
        updatedBuffs.streakProtection = true
        updatedBuffs.combatProtectionCharges = (currentBuffs.combatProtectionCharges || 0) + 3
      } else if (chosen.id === 'crown') {
        const virtues = ((await getUserPreference('house_cup_virtues')) as Record<string, number> | null) || {}
        virtues['honor'] = (virtues['honor'] || 0) + 15
        await setUserPreference('house_cup_virtues', virtues)
      }

      await setUserPreference('active_alchemy_buffs', updatedBuffs)
      window.dispatchEvent(new CustomEvent('tarot-buff-activated', { detail: updatedBuffs }))

      fetchWithAuth('/api/house-cup/minigame-virtue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ minigameType: 'tarot', points: 5 }),
      }).catch(() => {})
    } catch (e) {
      console.error('Failed to set tarot blessing buff:', e)
    }

    toast({
      title: chosen.name,
      description: `${chosen.buff} (+${chosen.goldBonus}g)`,
    })
  }

  const SelectedIcon = selectedCard?.icon || Sparkles

  return (
    <Dialog open={isOpen} onOpenChange={(op) => { if (!op) onClose() }}>
      <DialogContent className="max-w-md w-[94vw] surface-card border border-amber-500/35 text-stone-100 p-6 rounded-2xl shadow-2xl font-serif text-center overflow-hidden">
        <DialogHeader className="px-6">
          <div className="mx-auto w-11 h-11 rounded-full bg-amber-950/50 border border-amber-500/40 flex items-center justify-center mb-2">
            <Wand2 className="w-5 h-5 text-amber-300" />
          </div>
          <DialogTitle className="text-2xl font-medieval text-amber-200 break-words">
            Tarot reading
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400 italic leading-relaxed pt-1">
            {selectedCard ? 'Today’s card has been revealed.' : 'Choose 1 of 3 face-down cards.'}
          </DialogDescription>
        </DialogHeader>

        {/* Spirit Sprite Companion Strip */}
        <div className="hidden sm:flex items-center gap-3 bg-zinc-950/80 border border-zinc-800 p-2.5 rounded-2xl my-1">
          <div className="relative w-11 h-11 rounded-full overflow-hidden border border-amber-500/40 shrink-0 bg-zinc-900">
            <Image
              src="/images/creatures/SpiritSprite.webp"
              alt="Spirit Sprite"
              fill
              className="object-cover"
            />
          </div>
          <div className="text-left flex-1 min-w-0">
            <div className="text-xs font-bold font-serif text-amber-200">Spirit Sprite</div>
            <p className="text-xs text-zinc-300 font-serif italic leading-snug">
              {selectedCard
                ? '“A worthy draw — carry this blessing into today’s habits.”'
                : '“Three cards lie before you. Trust the one that calls.”'}
            </p>
          </div>
        </div>

        {/* 3-Card Face-Down Spread / Reveal */}
        <div className="my-4 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {spread.map((card, idx) => {
              const isPicked = pickedIndex === idx && Boolean(selectedCard)
              const isRevealedUnpicked = Boolean(selectedCard) && pickedIndex !== idx
              const CardIcon = card.icon
              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={Boolean(selectedCard)}
                  onClick={() => handlePickCard(idx)}
                  className={`min-h-[112px] rounded-xl border-2 p-2.5 flex flex-col items-center justify-center gap-1.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isPicked
                      ? 'bg-amber-950/45 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.28)] -translate-y-1'
                      : isRevealedUnpicked
                        ? 'bg-zinc-900/70 border-zinc-800 text-zinc-500'
                        : 'bg-zinc-900 border-amber-700/40 hover:-translate-y-1 hover:border-amber-400 cursor-pointer'
                  }`}
                >
                  {selectedCard ? (
                    <>
                      <CardIcon className={`w-6 h-6 ${isPicked ? 'text-amber-300' : 'text-zinc-500'}`} />
                      <span className={`text-xs font-serif leading-tight ${isPicked ? 'text-amber-100 font-bold' : 'text-zinc-500'}`}>
                        {card.name}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 text-amber-400/80" />
                      <span className="text-xs font-mono text-amber-300/80">Card {idx + 1}</span>
                    </>
                  )}
                </button>
              )
            })}
          </div>

          {selectedCard && (
            <div className="p-4 bg-zinc-950/90 rounded-2xl border border-amber-500/35 space-y-2 animate-in fade-in duration-300">
              <div className="flex items-center justify-center gap-2 text-amber-200 font-bold text-base">
                <SelectedIcon className="w-5 h-5 text-amber-400" />
                <span>{selectedCard.name}</span>
              </div>
              <p className="text-xs text-stone-200 font-medium">{selectedCard.buff}</p>
              <span className="text-xs text-emerald-400 font-mono font-bold block">
                +{selectedCard.goldBonus} gold claimed
              </span>
            </div>
          )}
        </div>

        <Button
          variant="default"
          onClick={selectedCard ? onClose : () => handlePickCard(1)}
          className="w-full min-h-[44px] text-xs font-bold rounded-xl"
        >
          {selectedCard ? 'Close' : 'Reveal card'}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
