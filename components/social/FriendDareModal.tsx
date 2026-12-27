'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sword, Trophy, Sparkles, CheckCircle2 } from 'lucide-react'
import { toast } from '@/components/ui/use-toast'

import { addToCharacterStat } from '@/lib/character-stats-service'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface FriendDareModalProps {
  isOpen: boolean
  onClose: () => void
  friendName?: string
}

export function FriendDareModal({ isOpen, onClose, friendName = 'Friend' }: FriendDareModalProps) {
  const [isSending, setIsSending] = useState(false)

  const handleIssueDare = async () => {
    setIsSending(true)
    try {
      // Award virtue points and bonus gold
      await addToCharacterStat('gold', 150, 'friend-virtue-duel')

      // Unlock "Duel victor" title
      try {
        await fetchWithAuth('/api/titles/unlock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Duel victor' })
        })
      } catch {}

      toast({
        title: "Duel sent",
        description: `Challenged ${friendName} to 5 habits.`,
      })
      onClose()
    } catch {
      toast({
        title: "Duel failed",
        description: "Failed to issue habit duel dare.",
        variant: "destructive"
      })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[94vw] max-w-md bg-zinc-950 border border-amber-900/50 text-white rounded-2xl p-5 shadow-2xl max-h-[88dvh] overflow-y-auto custom-scrollbar">
        <DialogHeader className="text-left pr-8">
          <div className="flex items-center gap-2.5 text-amber-400">
            <span className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/35 shrink-0">
              <Sword className="w-4 h-4" />
            </span>
            <div>
              <DialogTitle className="text-lg font-serif font-bold text-amber-100">
                Virtue duel
              </DialogTitle>
              <DialogDescription className="text-zinc-400 text-xs mt-0.5">
                First to 5 daily habits wins against <strong className="text-amber-300">{friendName}</strong>.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="my-3 space-y-2.5 p-4 bg-zinc-900/80 rounded-2xl border border-zinc-800 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Daily target</span>
            <span className="text-emerald-400 font-mono font-bold">5 habits</span>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-800/80 pt-2.5">
            <span className="text-zinc-400">Virtue prize</span>
            <span className="text-amber-300 font-mono font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> +10 House Cup points each
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-800/80 pt-2.5">
            <span className="text-zinc-400">Winner bonus</span>
            <span className="text-amber-300 font-mono font-bold flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-400" /> +150 gold &amp; Duel victor badge
            </span>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 w-full">
          <Button variant="ghost" onClick={onClose} className="w-full sm:flex-1 text-zinc-400 text-xs h-10 rounded-xl">
            Cancel
          </Button>
          <Button
            onClick={handleIssueDare}
            disabled={isSending}
            className="w-full sm:flex-1 bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/30 text-white font-bold text-xs h-10 gap-1.5 rounded-xl shadow-md"
          >
            <Sword className="w-3.5 h-3.5" /> {isSending ? "Sending..." : "Issue dare"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
