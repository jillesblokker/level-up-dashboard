"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ShieldAlert, Key, Pickaxe, UserCheck, Search, Loader2, Sparkles } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { fetchFreshCharacterStats } from "@/lib/character-stats-service"
import { fetchWithAuth } from "@/lib/fetchWithAuth"

interface PrisonModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onComplete?: () => void
}

export function PrisonModal({ open, onOpenChange, onComplete }: PrisonModalProps) {
  const [loading, setLoading] = useState(false)
  const [inmate, setInmate] = useState<{ id: string; name: string; crime: string; hint: string } | null>(null)
  const [capturedBosses, setCapturedBosses] = useState<Array<{ floor: number; name: string; reagentId: string; reagentName: string }>>([])
  const [bountyClaimedToday, setBountyClaimedToday] = useState(false)
  const [resultMessage, setResultMessage] = useState<string | null>(null)

  const getLocalDate = () => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  }

  useEffect(() => {
    if (open) {
      setResultMessage(null)
      fetchInmate()
    }
  }, [open])

  const fetchInmate = async () => {
    try {
      const res = await fetchWithAuth('/api/kingdom/prison', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get_inmate', localDate: getLocalDate() })
      })
      if (res.ok) {
        const data = await res.json()
        setInmate(data.inmate)
        if (Array.isArray(data.capturedBosses)) setCapturedBosses(data.capturedBosses)
        setBountyClaimedToday(Boolean(data.bountyClaimedToday))
      }
    } catch {
      // Fallback
    }
  }

  const handleAction = async (action: 'recruit' | 'interrogate' | 'labor' | 'claim_boss_bounty') => {
    setLoading(true)
    try {
      const res = await fetchWithAuth('/api/kingdom/prison', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, localDate: getLocalDate() })
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Failed to complete action')
      }
      const data = await res.json()
      if (action === 'claim_boss_bounty') {
        setBountyClaimedToday(true)
      }

      setResultMessage(data.message)
      toast({
        title: "Citadel trial complete",
        description: data.message,
      })

      await fetchFreshCharacterStats()
      if (onComplete) onComplete()
    } catch (err: any) {
      toast({
        title: "Trial error",
        description: err.message || "Failed to execute prison action.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFocusPardon = async () => {
    try {
      const { getCharacterStats, addToCharacterStat } = await import('@/lib/character-stats-service')
      const stats = getCharacterStats()
      if ((stats.focus_points || 0) < 5) {
        toast({
          title: "Insufficient focus points",
          description: "You need 5 focus points for a royal pardon.",
          variant: "destructive"
        })
        return
      }
      setLoading(true)
      await addToCharacterStat('focus_points', -5, 'focus-royal-pardon')
      await addToCharacterStat('experience', 250, 'focus-pardon-xp')
      await addToCharacterStat('gold', 200, 'focus-pardon-gold')
      setResultMessage("Royal pardon granted! Inmate recruited as elite mercenary guard (+250 exp, +200 gold).")
      toast({
        title: "Royal pardon granted",
        description: "Spent 5 focus points. Recruited elite mercenary guard.",
      })
      await fetchFreshCharacterStats()
      if (onComplete) onComplete()
    } catch (err: any) {
      toast({ title: "Pardon error", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[94vw] max-w-md bg-zinc-950 border border-amber-900/40 text-white rounded-2xl p-5 shadow-2xl font-serif max-h-[88dvh] flex flex-col overflow-y-auto">
        <DialogHeader className="text-left pb-2 pr-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-lg font-medieval text-amber-200 tracking-tight font-bold">
                Royal dungeon &amp; barracks
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400">
                Captive trials &amp; boss reagent bounties
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {inmate ? (
          <div className="space-y-2.5 my-1">
            {/* Captive Dossier Card */}
            <div className="px-3 py-2.5 bg-zinc-900/80 border border-amber-900/40 rounded-xl flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-zinc-100 truncate">{inmate.name}</span>
                  <span className="text-[10px] bg-amber-950/80 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                    In custody
                  </span>
                </div>
                <p className="text-xs text-zinc-300 italic mt-1 leading-relaxed">
                  &ldquo;{inmate.crime}&rdquo; — {inmate.hint || 'Choose how the crown rules on this prisoner today.'}
                </p>
              </div>
              <Key className="w-4 h-4 text-amber-400/60 shrink-0" />
            </div>

            {/* Captured Dungeon Boss Bounties */}
            <div className="px-3 py-2.5 bg-gradient-to-br from-amber-950/30 via-zinc-900/90 to-zinc-950 border border-amber-500/30 rounded-xl space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-200 font-serif">
                  Captured bosses ({capturedBosses.length}/4)
                </span>
                {capturedBosses.length > 0 && (
                  <Button
                    size="sm"
                    onClick={() => handleAction('claim_boss_bounty')}
                    disabled={loading || bountyClaimedToday}
                    className={bountyClaimedToday ? "h-7 px-2.5 text-[11px] bg-zinc-800 text-zinc-400" : "btn-primary-cta h-7 px-2.5 text-[11px]"}
                  >
                    {bountyClaimedToday ? "Collected today" : "Collect reagents"}
                  </Button>
                )}
              </div>
              {capturedBosses.length === 0 ? (
                <p className="text-[11px] text-zinc-400 font-sans">
                  Defeat dungeon bosses (F5/10/15/20) for daily reagents.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {capturedBosses.map(b => (
                    <span key={b.floor} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-950/70 border border-amber-500/30 text-amber-200">
                      F{b.floor} {b.name} → {b.reagentName}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {resultMessage ? (
              <div className="p-4 bg-amber-950/40 border border-amber-500/30 rounded-xl text-center space-y-3">
                <p className="text-xs font-semibold text-amber-200 leading-relaxed">{resultMessage}</p>
                <Button
                  onClick={() => onOpenChange(false)}
                  className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold w-full py-4 text-xs font-serif rounded-xl"
                >
                  Return to citadel
                </Button>
              </div>
            ) : (
              /* 2x2 Tactile Action Tray */
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {/* Action 1: Bail & Recruit */}
                <button
                  onClick={() => handleAction('recruit')}
                  disabled={loading}
                  className="p-3 rounded-xl bg-zinc-900/90 hover:bg-amber-950/30 border border-amber-900/40 hover:border-amber-500/60 text-left flex flex-col justify-between gap-2 transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                >
                  <div className="flex items-center justify-between w-full">
                    <UserCheck className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-1.5 py-0.2 rounded">
                      +100 exp
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-100 group-hover:text-amber-200">Bail & recruit</div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">Kingdom guard recruit</div>
                  </div>
                </button>

                {/* Action 2: Royal Pardon (Focus Points) */}
                <button
                  onClick={handleFocusPardon}
                  disabled={loading}
                  className="p-3 rounded-xl bg-purple-950/40 hover:bg-purple-900/50 border border-purple-500/30 hover:border-purple-400/60 text-left flex flex-col justify-between gap-2 transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                >
                  <div className="flex items-center justify-between w-full">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-mono font-bold text-amber-300">
                      5 FP
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-100">Royal pardon</div>
                    <div className="text-xs text-zinc-400 mt-0.5">+250 exp · +200g</div>
                  </div>
                </button>

                {/* Action 3: Interrogate Secrets */}
                <button
                  onClick={() => handleAction('interrogate')}
                  disabled={loading}
                  className="p-3 rounded-xl bg-zinc-900/90 hover:bg-amber-950/30 border border-amber-900/40 hover:border-amber-500/60 text-left flex flex-col justify-between gap-2 transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                >
                  <div className="flex items-center justify-between w-full">
                    <Search className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/60 border border-amber-500/30 px-1.5 py-0.2 rounded">
                      Clue
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-100 group-hover:text-amber-200">Interrogate</div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">Extract recipe clue</div>
                  </div>
                </button>

                {/* Action 4: Hard Labor */}
                <button
                  onClick={() => handleAction('labor')}
                  disabled={loading}
                  className="p-3 rounded-xl bg-zinc-900/90 hover:bg-amber-950/30 border border-amber-900/40 hover:border-amber-500/60 text-left flex flex-col justify-between gap-2 transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                >
                  <div className="flex items-center justify-between w-full">
                    <Pickaxe className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-1.5 py-0.2 rounded">
                      +10 stone
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-100 group-hover:text-amber-200">Hard labor</div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">Quarry building stone</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 flex justify-center items-center">
            <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
