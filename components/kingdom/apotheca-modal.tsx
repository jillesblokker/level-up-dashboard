"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { FlaskConical, Sparkles, RefreshCw, Loader2, Trophy } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { fetchFreshCharacterStats, getCharacterStats } from "@/lib/character-stats-service"
import { CollectibleRune } from "@/components/runes/collectible-rune"
import { unwrapApiResponse } from "@/lib/api-response-unwrapper"
import { fetchWithAuth } from "@/lib/fetchWithAuth"
import { resolveCanonicalItem } from "@/lib/item-id-canonicalizer"

interface ApothecaModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onComplete?: () => void
}

export function ApothecaModal({ open, onOpenChange, onComplete }: ApothecaModalProps) {
  const [loading, setLoading] = useState(false)
  const [brew, setBrew] = useState<{ id: string; name: string; effect: string } | null>(null)
  const [resultMessage, setResultMessage] = useState<string | null>(null)
  const [reagentCounts, setReagentCounts] = useState<{
    deeproot: number;
    astral: number;
    abyssal: number;
    dragon: number;
  }>({ deeproot: 0, astral: 0, abyssal: 0, dragon: 0 });

  const [isStirring, setIsStirring] = useState(false)
  const [cauldronGlow, setCauldronGlow] = useState<'emerald' | 'amber' | 'purple' | 'cyan'>('emerald')

  useEffect(() => {
    if (open) {
      setResultMessage(null)
      fetchStatus()
      loadReagents()
    }
  }, [open])

  const loadReagents = async () => {
    try {
      const res = await fetchWithAuth('/api/inventory');
      if (res && res.ok) {
        const raw = await res.json();
        const unwrapped = unwrapApiResponse<any>(raw);
        const items: any[] = Array.isArray(unwrapped)
          ? unwrapped
          : Array.isArray(unwrapped?.items)
            ? unwrapped.items
            : [];
        const sumByCanonical = (targetId: string) =>
          items.reduce((sum, i) => {
            const { canonicalId } = resolveCanonicalItem(i?.id, i?.name);
            return canonicalId === targetId ? sum + (i?.quantity || 0) : sum;
          }, 0);
        setReagentCounts({
          deeproot: sumByCanonical('material-deeproot'),
          astral: sumByCanonical('material-astral-shard'),
          abyssal: sumByCanonical('material-abyssal-pearl'),
          dragon: sumByCanonical('material-dragon-scale'),
        });
      }
    } catch {}
  };

  const fetchStatus = async () => {
    try {
      const res = await fetchWithAuth('/api/kingdom/apotheca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get_status' })
      })
      if (res.ok) {
        const data = await res.json()
        setBrew(data.brew)
      }
    } catch {
      // Fallback
    }
  }

  const handleDrink = async () => {
    setLoading(true)
    try {
      const res = await fetchWithAuth('/api/kingdom/apotheca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'drink_brew' })
      })
      if (!res.ok) throw new Error('Failed to drink brew')
      const data = await res.json()
      setResultMessage(data.message)
      toast({
        title: "Brew consumed",
        description: data.message,
      })
      await fetchFreshCharacterStats()
      if (onComplete) onComplete()
    } catch (err: any) {
      toast({
        title: "Brew failed",
        description: err.message || "Failed to drink daily decoction.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCraftBossElixir = async (elixirId: string, name: string) => {
    const reagentKey = elixirId.includes('deeproot') ? 'deeproot' :
      elixirId.includes('astral') ? 'astral' :
      elixirId.includes('abyssal') ? 'abyssal' : 'dragon';

    // Immediate visual reaction (0ms)
    setIsStirring(true);
    setCauldronGlow(
      elixirId.includes('deeproot') ? 'emerald' :
      elixirId.includes('astral') ? 'purple' :
      elixirId.includes('abyssal') ? 'cyan' : 'amber'
    );
    setReagentCounts(prev => ({ ...prev, [reagentKey]: Math.max(0, prev[reagentKey] - 1) }));

    if (typeof window !== 'undefined') {
      import('canvas-confetti').then(confetti => {
        confetti.default({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      }).catch(() => {});
    }

    setLoading(true)
    try {
      const res = await fetchWithAuth('/api/kingdom/apotheca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'craft_boss_elixir', elixirId })
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to craft master elixir');
      }
      const data = await res.json()
      setResultMessage(data.message)
      toast({
        title: "Brew complete",
        description: data.message,
      })
      await fetchFreshCharacterStats()
      await loadReagents()
      if (onComplete) onComplete()
    } catch (err: any) {
      await loadReagents();
      toast({
        title: "Brew failed",
        description: err.message || "Failed to distill master elixir.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
      setTimeout(() => setIsStirring(false), 800)
    }
  }

  const handleTrade = async (item: string) => {
    setLoading(true)
    try {
      const res = await fetchWithAuth('/api/kingdom/apotheca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'botanical_trade', tradeItem: item })
      })
      if (!res.ok) throw new Error('Insufficient materials')
      const data = await res.json()
      setResultMessage(data.message)
      toast({
        title: "Water distilled",
        description: data.message,
      })
      await fetchFreshCharacterStats()
      if (onComplete) onComplete()
    } catch (err: any) {
      toast({
        title: "Trade failed",
        description: err.message || "Failed to trade botanical material.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFocusDoubleBrew = async () => {
    const stats = getCharacterStats()
    if ((stats.focus_points || 0) < 5) {
      toast({
        title: "Low focus",
        description: "You need 5 focus points to double brew.",
        variant: "destructive"
      })
      return
    }
    setLoading(true)
    try {
      const { addToCharacterStat } = await import('@/lib/character-stats-service')
      await addToCharacterStat('focus_points', -5, 'focus-double-brew')
      await addToCharacterStat('gold', 300, 'focus-double-brew-gold')
      toast({
        title: "Focus transmuted",
        description: "Spent 5 focus points and transmuted +300 gold.",
      })
      await fetchFreshCharacterStats()
      if (onComplete) onComplete()
      onOpenChange(false)
    } catch (err: any) {
      toast({ title: "Brew failed", description: err.message, variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[94vw] max-w-md bg-zinc-950 border border-emerald-900/40 text-white rounded-2xl p-5 shadow-2xl font-serif max-h-[88dvh] flex flex-col overflow-y-auto custom-scrollbar">
        <DialogHeader className="text-left pb-2 pr-8">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
              <FlaskConical className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-lg font-medieval text-emerald-200 tracking-tight font-bold flex items-center gap-2 flex-wrap">
                <span>Grand apotheca</span>
                <CollectibleRune
                  id="berkano_apotheca"
                  runeId="berkano"
                  symbol="ᛒ"
                  name="Berkano"
                  meaning="The birch goddess, botanical vitality, and healing growth"
                  className="text-emerald-400"
                />
              </DialogTitle>
              <DialogDescription className="text-xs text-zinc-400">
                Daily elixirs & potion brewing
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {brew ? (
          <div className="space-y-3 my-1">
            {/* Animated Bubbling Cauldron Brew Display */}
            <div className={`p-3.5 bg-gradient-to-br from-emerald-950/50 via-zinc-900 to-zinc-950 border ${
              cauldronGlow === 'amber' ? 'border-amber-500/60 shadow-[0_0_20px_rgba(245,158,11,0.2)]' :
              cauldronGlow === 'purple' ? 'border-purple-500/60 shadow-[0_0_20px_rgba(168,85,247,0.2)]' :
              cauldronGlow === 'cyan' ? 'border-cyan-500/60 shadow-[0_0_20px_rgba(6,182,212,0.2)]' :
              'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
            } rounded-2xl flex items-center gap-3 transition-all duration-500`}>
              <div className="relative">
                <div className={`w-12 h-12 rounded-xl bg-zinc-950 border-2 ${
                  cauldronGlow === 'amber' ? 'border-amber-400' :
                  cauldronGlow === 'purple' ? 'border-purple-400' :
                  cauldronGlow === 'cyan' ? 'border-cyan-400' :
                  'border-emerald-400'
                } flex items-center justify-center text-2xl shrink-0 shadow-inner relative overflow-hidden`}>
                  {/* Bubbling liquid steam */}
                  <span className={`inline-block select-none ${isStirring ? 'animate-spin' : 'animate-bounce'}`}>
                    🧪
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/20 to-transparent pointer-events-none" />
                </div>
                {/* Floating bubbling motes */}
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono font-semibold text-emerald-400">
                    Today&apos;s brew
                  </span>
                  <span className="text-[10px] bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded font-mono">
                    Ready
                  </span>
                </div>
                <h4 className="text-sm font-bold text-emerald-100 font-serif truncate mt-0.5">{brew.name}</h4>
                <p className="text-[11px] text-zinc-400 truncate">{brew.effect}</p>
              </div>
            </div>

            {resultMessage ? (
              <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-center space-y-3">
                <p className="text-xs font-semibold text-emerald-200 leading-relaxed">{resultMessage}</p>
                <Button
                  onClick={() => onOpenChange(false)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold w-full py-4 text-xs font-serif rounded-xl"
                >
                  Close apotheca
                </Button>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                {/* Primary CTA: Drink Daily Brew */}
                <button
                  onClick={handleDrink}
                  disabled={loading}
                  className="w-full p-3 rounded-xl bg-gradient-to-r from-emerald-950/70 via-teal-950/50 to-zinc-900 hover:from-emerald-900/80 border border-emerald-500/40 text-left flex items-center justify-between transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-emerald-400/10 border border-emerald-400/20 text-emerald-300">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-100 group-hover:text-emerald-200">Drink decoction</div>
                      <div className="text-xs text-zinc-400">Claim free daily elixir</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded">
                    1 / day
                  </span>
                </button>

                {/* Dungeon Boss Reagents & Master Alchemy Section */}
                <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                  <div className="flex items-center justify-between">
                    <h5 className="text-[11px] font-mono font-bold text-amber-400 tracking-wider flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-amber-400" /> Boss elixirs
                    </h5>
                    <span className="text-[10px] text-zinc-500">From dungeon keep floors</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Deeproot vitality brew */}
                    <button
                      onClick={() => handleCraftBossElixir('deeproot_vitality', 'Deeproot vitality brew')}
                      disabled={loading || reagentCounts.deeproot < 1}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between gap-1 transition-all ${
                        reagentCounts.deeproot > 0
                          ? 'bg-emerald-950/30 hover:bg-emerald-900/40 border-emerald-500/40'
                          : 'bg-zinc-900/40 border-zinc-800 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="w-7 h-7 rounded-md bg-zinc-950/90 border border-emerald-500/30 flex items-center justify-center p-0.5 shrink-0">
                          <Image src="/images/items/materials/material-deeproot.webp" alt="Deeproot moss" width={24} height={24} className="w-6 h-6 object-contain" />
                        </div>
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          reagentCounts.deeproot > 0 ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30' : 'text-zinc-500'
                        }`}>
                          {reagentCounts.deeproot} in bag
                        </span>
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-zinc-200 truncate">Deeproot brew</div>
                        <div className="text-[9px] text-zinc-400">+150 XP & +250g</div>
                      </div>
                    </button>

                    {/* Astral exp elixir */}
                    <button
                      onClick={() => handleCraftBossElixir('astral_exp', 'Astral exp elixir')}
                      disabled={loading || reagentCounts.astral < 1}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between gap-1 transition-all ${
                        reagentCounts.astral > 0
                          ? 'bg-blue-950/30 hover:bg-blue-900/40 border-blue-500/40'
                          : 'bg-zinc-900/40 border-zinc-800 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="w-7 h-7 rounded-md bg-zinc-950/90 border border-blue-500/30 flex items-center justify-center p-0.5 shrink-0">
                          <Image src="/images/items/materials/material-crystal.webp" alt="Astral shard" width={24} height={24} className="w-6 h-6 object-contain" />
                        </div>
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          reagentCounts.astral > 0 ? 'bg-blue-950 text-blue-300 border border-blue-500/30' : 'text-zinc-500'
                        }`}>
                          {reagentCounts.astral} in bag
                        </span>
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-zinc-200 truncate">Astral elixir</div>
                        <div className="text-[9px] text-zinc-400">+500 XP & +300g</div>
                      </div>
                    </button>

                    {/* Abyssal fortune draught */}
                    <button
                      onClick={() => handleCraftBossElixir('abyssal_fortune', 'Abyssal fortune draught')}
                      disabled={loading || reagentCounts.abyssal < 1}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between gap-1 transition-all ${
                        reagentCounts.abyssal > 0
                          ? 'bg-cyan-950/30 hover:bg-cyan-900/40 border-cyan-500/40'
                          : 'bg-zinc-900/40 border-zinc-800 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="w-7 h-7 rounded-md bg-zinc-950/90 border border-cyan-500/30 flex items-center justify-center p-0.5 shrink-0">
                          <Image src="/images/items/materials/material-abyssal-pearl.webp" alt="Abyssal pearl" width={24} height={24} className="w-6 h-6 object-contain" />
                        </div>
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          reagentCounts.abyssal > 0 ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/30' : 'text-zinc-500'
                        }`}>
                          {reagentCounts.abyssal} in bag
                        </span>
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-zinc-200 truncate">Abyssal draught</div>
                        <div className="text-[9px] text-zinc-400">+500g & +15 gems</div>
                      </div>
                    </button>

                    {/* Dragon vigor draught */}
                    <button
                      onClick={() => handleCraftBossElixir('dragon_vigor', 'Dragon vigor draught')}
                      disabled={loading || reagentCounts.dragon < 1}
                      className={`p-2.5 rounded-xl border text-left flex flex-col justify-between gap-1 transition-all ${
                        reagentCounts.dragon > 0
                          ? 'bg-amber-950/30 hover:bg-amber-900/40 border-amber-500/40'
                          : 'bg-zinc-900/40 border-zinc-800 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="w-7 h-7 rounded-md bg-zinc-950/90 border border-amber-500/30 flex items-center justify-center p-0.5 shrink-0">
                          <Image src="/images/items/materials/material-dragon-scale.webp" alt="Dragon scale" width={24} height={24} className="w-6 h-6 object-contain" />
                        </div>
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          reagentCounts.dragon > 0 ? 'bg-amber-950 text-amber-300 border border-amber-500/30' : 'text-zinc-500'
                        }`}>
                          {reagentCounts.dragon} in bag
                        </span>
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-zinc-200 truncate">Dragon vigor</div>
                        <div className="text-[9px] text-zinc-400">+1,000g & +25 gems</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Secondary Actions: Focus Brew & Distill Water */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {/* Focus Double Brew */}
                  <button
                    onClick={handleFocusDoubleBrew}
                    disabled={loading}
                    className="p-3 rounded-xl bg-purple-950/30 hover:bg-purple-900/40 border border-purple-500/20 hover:border-purple-400/50 text-left flex flex-col justify-between gap-2 transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-sm">🧠</span>
                      <span className="text-[10px] font-mono font-bold text-purple-300 bg-purple-950 border border-purple-400/30 px-1.5 py-0.2 rounded">
                        5 FP
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-purple-200">Double brew</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">+300g & 2x elixir</div>
                    </div>
                  </button>

                  {/* Trade Water */}
                  <button
                    onClick={() => handleTrade('material-water')}
                    disabled={loading}
                    className="p-3 rounded-xl bg-zinc-900/90 hover:bg-emerald-950/20 border border-emerald-900/30 hover:border-emerald-500/40 text-left flex flex-col justify-between gap-2 transition-all shadow-xs group active:scale-[0.98] disabled:opacity-100 disabled:bg-zinc-900/90 disabled:text-zinc-300 disabled:border-zinc-700/80"
                  >
                    <div className="flex items-center justify-between w-full">
                      <RefreshCw className="w-4 h-4 text-emerald-400" />
                      <span className="text-[10px] font-mono font-bold text-teal-400 bg-teal-950/50 border border-teal-500/20 px-1.5 py-0.2 rounded">
                        Trade 1💧
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-100">Distill water</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">Yields crystal essence</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 flex justify-center items-center">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
