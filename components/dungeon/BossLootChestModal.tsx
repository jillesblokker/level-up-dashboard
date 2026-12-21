'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Sparkles, Scroll, FlaskConical, ArrowRight } from 'lucide-react'
import { playSFX } from '@/lib/sound-manager'
import { hapticMedium } from '@/lib/haptics'

interface BossLootChestModalProps {
  isOpen: boolean
  onClose: () => void
  roomLevel: number
  hasBlueprintDrop?: boolean
  blueprintName?: string
}

export function BossLootChestModal({
  isOpen,
  onClose,
  roomLevel,
  hasBlueprintDrop = false,
  blueprintName = 'Serene lake'
}: BossLootChestModalProps) {
  const [chestOpened, setChestOpened] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setChestOpened(false)
    }
  }, [isOpen])

  const mythicImage =
    roomLevel % 20 === 0
      ? '/images/Mythics/Mythic4black.webp'
      : roomLevel % 15 === 0
        ? '/images/Mythics/Mythic3green.webp'
        : roomLevel % 10 === 0
          ? '/images/Mythics/Mythic2blue.webp'
          : '/images/Mythics/Mythic1red.webp'

  const handleOpenChest = () => {
    if (chestOpened) return
    setChestOpened(true)
    hapticMedium()
    playSFX('success')
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-w-md w-full bg-gradient-to-b from-amber-950/95 via-zinc-950 to-zinc-950 border border-amber-500/50 text-amber-100 p-6 rounded-2xl shadow-2xl font-serif text-center relative max-h-[88dvh] overflow-y-auto custom-scrollbar">
        <DialogHeader className="sr-only">
          <DialogTitle>Boss victory chest unlocked</DialogTitle>
        </DialogHeader>
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-amber-500/15 blur-3xl rounded-full pointer-events-none" />

        {/* Defeated Mythic Guardian & Painted Treasure Chest Stage */}
        <div className="relative py-2 my-1 flex items-center justify-center gap-4">
          <div className="relative w-20 h-24 rounded-2xl border border-amber-500/35 bg-zinc-950 overflow-hidden shadow-lg">
            <Image
              src={mythicImage}
              alt="Defeated keep guardian"
              fill
              className="object-contain p-1.5"
              unoptimized
            />
          </div>
          <ArrowRight className="w-5 h-5 text-amber-400/80 shrink-0" />
          <motion.button
            type="button"
            onClick={handleOpenChest}
            whileHover={chestOpened ? {} : { scale: 1.05 }}
            whileTap={chestOpened ? {} : { scale: 0.96 }}
            animate={
              chestOpened
                ? { scale: [1, 1.12, 1], y: [0, -6, 0] }
                : { y: [0, -3, 0] }
            }
            transition={
              chestOpened
                ? { duration: 0.35, ease: 'easeOut' }
                : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
            }
            aria-label={chestOpened ? 'Chest opened' : 'Tap to open boss chest'}
            className="relative w-24 h-24 rounded-2xl bg-gradient-to-b from-amber-950/60 to-zinc-950 border border-amber-500/50 flex items-center justify-center shadow-[0_0_24px_rgba(245,158,11,0.22)] cursor-pointer overflow-hidden"
          >
            <Image
              src="/images/items/artifacts/royal-pot-chest.webp"
              alt="Boss victory chest"
              fill
              sizes="96px"
              className="object-contain p-2 drop-shadow-[0_8px_14px_rgba(0,0,0,0.75)]"
            />
          </motion.button>
        </div>

        <div className="text-xs font-mono font-bold text-amber-400 tracking-wide my-1">
          Boss victory spoils
        </div>

        <DialogHeader>
          <DialogTitle className="text-xl font-serif font-bold text-amber-200">
            Dungeon boss cleared (floor {roomLevel})
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400 italic">
            {chestOpened
              ? 'Victory spoils recovered from the keep guardian.'
              : 'Tap the chest above to pop the latch and inspect your spoils.'}
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {!chestOpened ? (
            <motion.div
              key="sealed"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="my-4"
            >
              <Button
                onClick={handleOpenChest}
                className="btn-primary-cta w-full py-3 font-serif font-bold text-xs shadow-lg rounded-xl"
              >
                Open boss chest
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="opened"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 mt-4"
            >
              <div className="space-y-3 bg-zinc-950/90 p-3.5 rounded-xl border border-amber-900/40 text-left shadow-inner">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.05 }}
                >
                  {hasBlueprintDrop ? (
                    <div className="relative overflow-hidden flex items-center gap-3 p-3 rounded-xl bg-amber-950/45 border border-amber-400/60 shadow-[0_0_16px_rgba(245,158,11,0.2)]">
                      {/* Single-pass golden rarity light sweep */}
                      <motion.div
                        initial={{ x: '-120%' }}
                        animate={{ x: '220%' }}
                        transition={{ duration: 0.9, delay: 0.15, ease: 'easeInOut' }}
                        className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-amber-200/25 to-transparent -skew-x-12 pointer-events-none"
                      />
                      <Scroll className="w-6 h-6 text-amber-300 shrink-0" />
                      <div>
                        <span className="text-[10px] text-amber-300 font-bold tracking-wide block">
                          Rare kingdom blueprint discovered (10% drop)
                        </span>
                        <p className="text-xs font-bold text-white mt-0.5">{blueprintName}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                      <Scroll className="w-6 h-6 text-zinc-400 shrink-0" />
                      <div>
                        <span className="text-[10px] text-zinc-400 font-bold tracking-wide block">
                          Citizen training scroll
                        </span>
                        <p className="text-xs font-bold text-zinc-200 mt-0.5">+150 citizen combat EXP</p>
                      </div>
                    </div>
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.18 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-purple-950/35 border border-purple-500/40"
                >
                  <FlaskConical className="w-6 h-6 text-purple-300 shrink-0" />
                  <div>
                    <span className="text-[10px] text-purple-300 font-bold tracking-wide block">
                      Apotheca brewing reagents
                    </span>
                    <p className="text-xs font-bold text-white mt-0.5">
                      +3 botanical reagents (dragon scale &amp; astral shard)
                    </p>
                  </div>
                </motion.div>
              </div>

              <Button
                onClick={onClose}
                className="btn-primary-cta w-full py-3 font-serif font-bold text-xs shadow-lg flex items-center justify-center gap-2 rounded-xl"
              >
                <span>Claim spoils</span>
                <Sparkles className="w-4 h-4" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  )
}
