"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Church, Sun, Coins, CheckCircle, Loader2, Flame, Sparkles } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { fetchFreshCharacterStats, getCharacterStats } from "@/lib/character-stats-service"
import { getSettlementLore } from "@/lib/settlement-lore"
import { getResolvedLocationName } from "@/lib/location-names"
import { fetchWithAuth } from "@/lib/fetchWithAuth"

interface AbbeyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onComplete?: () => void
  abbeyName?: string
  coordinates?: { x: number; y: number }
}

export function AbbeyModal({ open, onOpenChange, onComplete, abbeyName, coordinates }: AbbeyModalProps) {
  const [loading, setLoading] = useState(false)
  const [vowState, setVowState] = useState<{ vowFulfilled: boolean; todayCompletedCount: number } | null>(null)
  const [resultMessage, setResultMessage] = useState<string | null>(null)
  const [playerLevel, setPlayerLevel] = useState(1)
  const [litCandles, setLitCandles] = useState<boolean[]>([false, false, false])

  useEffect(() => {
    if (open) {
      setResultMessage(null)
      fetchVow()
      try {
        const stats = getCharacterStats()
        if (stats?.level) setPlayerLevel(stats.level)
      } catch { }
    }
  }, [open])

  const fetchVow = async () => {
    try {
      const res = await fetchWithAuth('/api/kingdom/abbey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get_vow' })
      })
      if (res.ok) {
        const data = await res.json()
        setVowState(data)
      }
    } catch {
      // Fallback
    }
  }

  const handleClaimBenediction = async () => {
    setLoading(true)
    try {
      const res = await fetchWithAuth('/api/kingdom/abbey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'claim_benediction' })
      })
      if (!res.ok) throw new Error('Vow of focus not yet completed today')
      const data = await res.json()
      setResultMessage(data.message)
      toast({
        title: "Benediction granted",
        description: data.message,
      })
      await fetchFreshCharacterStats()
      if (onComplete) onComplete()
    } catch (err: any) {
      toast({
        title: "Benediction error",
        description: err.message || "Fulfill your daily vow of focus first.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleGiveAlms = async () => {
    setLoading(true)
    try {
      const res = await fetchWithAuth('/api/kingdom/abbey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'give_alms' })
      })
      if (!res.ok) throw new Error('Failed to give alms')
      const data = await res.json()
      setResultMessage(data.message)
      toast({
        title: "Alms bestowed",
        description: data.message,
      })
      await fetchFreshCharacterStats()
      if (onComplete) onComplete()
    } catch (err: any) {
      toast({
        title: "Alms error",
        description: err.message || "Could not bestow alms.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFocusDivineBlessing = async () => {
    try {
      const { getCharacterStats, addToCharacterStat } = await import('@/lib/character-stats-service')
      const stats = getCharacterStats()
      if ((stats.focus_points || 0) < 5) {
        toast({
          title: "Insufficient focus points",
          description: "You need 5 focus points for a divine blessing.",
          variant: "destructive"
        })
        return
      }
      setLoading(true)
      await addToCharacterStat('focus_points', -5, 'focus-divine-blessing')
      await addToCharacterStat('experience', 200, 'focus-blessing-xp')
      await addToCharacterStat('gems', 10, 'focus-blessing-gems')
      setResultMessage("Divine blessing bestowed upon your kingdom (+200 exp, +10 gems).")
      toast({
        title: "Divine blessing bestowed",
        description: "Spent 5 focus points. Granted +200 exp & +10 gems.",
      })
      await fetchFreshCharacterStats()
      if (onComplete) onComplete()
    } catch (err: any) {
      toast({ title: "Blessing error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const resolvedAbbeyName = getResolvedLocationName('abbey', abbeyName, coordinates)
  const abbeyLore = getSettlementLore('abbey', resolvedAbbeyName, playerLevel)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[94vw] max-w-md bg-zinc-950 border border-purple-900/40 text-white rounded-2xl p-5 shadow-2xl font-serif max-h-[88dvh] flex flex-col overflow-y-auto">
        <DialogHeader className="text-left pb-2 pr-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 shrink-0">
              <Church className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-lg font-medieval text-purple-200 tracking-tight font-bold truncate">
                {resolvedAbbeyName}
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400 truncate">
                {abbeyLore.specialtyLabel}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {vowState ? (
          <div className="space-y-3 my-1">
            {/* Calm 3-Candle Sanctuary Vow Ritual */}
            <div className="p-3.5 bg-zinc-900/80 border border-amber-500/25 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-200 font-medium flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  Daily vow: {vowState.todayCompletedCount} / 1 habit
                </span>
                <span className={`text-xs px-2 py-0.5 rounded font-mono font-bold border shrink-0 ${vowState.vowFulfilled ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40' : 'bg-amber-950 text-amber-300 border-amber-500/40'}`}>
                  {vowState.vowFulfilled ? 'Fulfilled' : 'In progress'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {['Gratitude', 'Patience', 'Focus'].map((vowName, idx) => {
                  const isLit = litCandles[idx];
                  return (
                    <button
                      key={vowName}
                      type="button"
                      onClick={() =>
                        setLitCandles((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                      }
                      className={`min-h-[44px] rounded-xl border px-2 py-1.5 flex items-center justify-center gap-1.5 text-xs font-serif transition-all ${
                        isLit
                          ? 'bg-amber-950/50 border-amber-400/70 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.22)]'
                          : 'bg-zinc-950/80 border-zinc-800 text-zinc-400 hover:border-amber-500/40'
                      }`}
                    >
                      <Flame className={`w-3.5 h-3.5 ${isLit ? 'text-amber-400 animate-pulse' : 'text-zinc-600'}`} />
                      <span>{vowName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {resultMessage ? (
              <div className="p-4 bg-zinc-900/90 border border-amber-500/35 rounded-xl text-center space-y-3">
                <p className="text-xs font-semibold text-amber-200 leading-relaxed">{resultMessage}</p>
                <Button
                  variant="default"
                  onClick={() => onOpenChange(false)}
                  className="w-full min-h-[44px] text-xs font-serif rounded-xl"
                >
                  Close
                </Button>
              </div>
            ) : (
              /* Tactile Action Cards */
              <div className="space-y-2 pt-1">
                {/* Primary: Claim Abbot's Benediction */}
                <button
                  onClick={handleClaimBenediction}
                  disabled={loading || !vowState.vowFulfilled}
                  className="w-full p-3 rounded-xl bg-zinc-900 hover:bg-amber-950/30 border border-amber-500/40 text-left flex items-center justify-between transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-300">
                      <Sun className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-100 group-hover:text-amber-200">Abbot&apos;s benediction</div>
                      <div className="text-xs text-zinc-400">Claim daily vow reward</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded">
                    +200 exp · +10 gems
                  </span>
                </button>

                {/* Secondary Actions Row: 2-col */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Focus Blessing */}
                  <button
                    onClick={handleFocusDivineBlessing}
                    disabled={loading}
                    className="p-3 rounded-xl bg-zinc-900/90 hover:bg-amber-950/25 border border-zinc-800 hover:border-amber-500/45 text-left flex flex-col justify-between gap-2 transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                  >
                    <div className="flex items-center justify-between w-full">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-mono font-bold text-amber-300">
                        5 FP
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-100">Divine blessing</div>
                      <div className="text-xs text-zinc-400 mt-0.5">+200 exp · +10 gems</div>
                    </div>
                  </button>

                  {/* Give Alms */}
                  <button
                    onClick={handleGiveAlms}
                    disabled={loading}
                    className="p-3 rounded-xl bg-zinc-900/90 hover:bg-amber-950/25 border border-zinc-800 hover:border-amber-500/45 text-left flex flex-col justify-between gap-2 transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                  >
                    <div className="flex items-center justify-between w-full">
                      <Coins className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-mono font-bold text-amber-400">
                        +75 exp
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-100">Offer alms</div>
                      <div className="text-xs text-zinc-400 mt-0.5">Pilgrim grace</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 flex justify-center items-center">
            <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
