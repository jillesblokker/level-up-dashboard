"use client"

import { logger } from "@/lib/logger"
import { useState, useEffect } from "react"
import { useAuth } from "@clerk/nextjs"
import { motion, AnimatePresence } from "framer-motion"
import { Flame, Sparkles, RefreshCw, Shield, Zap } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/components/ui/use-toast"
import { comprehensiveItems } from "@/app/lib/comprehensive-items"
import { resolveCanonicalItem } from "@/lib/item-id-canonicalizer"
import { fetchWithAuth } from "@/lib/fetchWithAuth"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"

interface InventoryItem {
  id: string
  name: string
  emoji: string
  quantity: number
  description: string
  rarity: string
}

interface Recipe {
  id: string
  name: string
  description: string
  emoji: string
  color: string
  ingredients: { id: string; name: string; emoji: string; qty: number }[]
  hint: string
  durationHours: number
  buffName: string
  buffEffect: string
  successSpeech: string
}

const RECIPES: Recipe[] = [
  {
    id: "potion-focus",
    name: "Elixir of Focus",
    description: "Channels mental energy to increase all experience earned.",
    emoji: "🧪",
    color: "from-cyan-500 to-blue-600",
    ingredients: [
      { id: "crystal-sapphire", name: "Sapphire crystal", emoji: "💎", qty: 1 },
      { id: "reagent-feverfew", name: "Feverfew sprig", emoji: "🌿", qty: 1 },
      { id: "material-water", name: "Water", emoji: "💧", qty: 1 }
    ],
    hint: "A sapphire crystal steeped with feverfew in pure spring water",
    durationHours: 24,
    buffName: "Elixir of Focus",
    buffEffect: "+25% Experience from all daily habits and challenges",
    successSpeech: "Fascinating choice! This elixir will sharpen your focus."
  },
  {
    id: "potion-dread",
    name: "Dread Tonic",
    description: "An unstable mixture that amplifies gold returns at a cost.",
    emoji: "🍷",
    color: "from-purple-600 to-red-700",
    ingredients: [
      { id: "crystal-ruby", name: "Ruby crystal", emoji: "💎", qty: 1 },
      { id: "reagent-toadstool", name: "Spotted toadstool", emoji: "🍄", qty: 1 },
      { id: "material-water", name: "Water", emoji: "💧", qty: 1 }
    ],
    hint: "A crimson ruby crystal and spotted toadstool steeped in water",
    durationHours: 12,
    buffName: "Dread Tonic",
    buffEffect: "+50% Gold from all quests and completed duels",
    successSpeech: "Be careful! The Dread Tonic holds heavy rewards."
  },
  {
    id: "potion-aegis",
    name: "Aegis Draught",
    description: "Protects your active habits from failing their streaks.",
    emoji: "🛡️",
    color: "from-amber-500 to-yellow-600",
    ingredients: [
      { id: "crystal-emerald", name: "Emerald crystal", emoji: "💎", qty: 1 },
      { id: "material-cobblestone", name: "Cobblestone", emoji: "🪨", qty: 2 },
      { id: "material-water", name: "Water", emoji: "💧", qty: 1 }
    ],
    hint: "An emerald crystal bound with solid stone and pure water",
    durationHours: 24,
    buffName: "Aegis Shield",
    buffEffect: "Streak protector active for all daily checkmarks",
    successSpeech: "Sturdy! The Aegis Draught will shield your progress."
  },
  {
    id: "potion-midas",
    name: "Midas Draught",
    description: "Shimmering gold dust solution that doubles all gold rewards.",
    emoji: "🍯",
    color: "from-yellow-400 to-amber-500",
    ingredients: [
      { id: "material-gold", name: "Gold Bars", emoji: "🪙", qty: 2 },
      { id: "reagent-starflower", name: "Silver starflower", emoji: "🌸", qty: 1 },
      { id: "material-water", name: "Water", emoji: "💧", qty: 1 }
    ],
    hint: "Pure gold bars infused with silver starflower in clear spring water",
    durationHours: 12,
    buffName: "Midas Draught",
    buffEffect: "+100% Gold from all habits, quests, and challenges",
    successSpeech: "Astonishing! Everything you touch turns to wealth."
  },
  {
    id: "potion-sage",
    name: "Sage Brew",
    description: "Sharpens wisdom to grant an immense experience boost.",
    emoji: "🍵",
    color: "from-teal-500 to-emerald-600",
    ingredients: [
      { id: "crystal-amethyst", name: "Amethyst crystal", emoji: "💎", qty: 1 },
      { id: "material-logs", name: "Wooden Logs", emoji: "🪵", qty: 2 },
      { id: "material-water", name: "Water", emoji: "💧", qty: 1 }
    ],
    hint: "An amethyst crystal steeped with ancient logs in boiling water",
    durationHours: 12,
    buffName: "Sage Brew",
    buffEffect: "+50% Experience from all habits and challenges",
    successSpeech: "Inspiring! The Sage Brew expands your mind's horizon."
  },
  {
    id: "potion-ironheart",
    name: "Ironheart Tonic",
    description: "Infuses blood with iron to boost maximum health.",
    emoji: "🧪",
    color: "from-blue-600 to-slate-700",
    ingredients: [
      { id: "material-iron", name: "Iron ore", emoji: "🔩", qty: 2 },
      { id: "reagent-feverfew", name: "Feverfew sprig", emoji: "🌿", qty: 1 },
      { id: "material-water", name: "Water", emoji: "💧", qty: 1 }
    ],
    hint: "Raw iron ore and medicinal feverfew steeped in clear water",
    durationHours: 24,
    buffName: "Ironheart Buff",
    buffEffect: "+50 Max HP boost applied for 24 hours",
    successSpeech: "Indestructible! Your body now resists maximum pain."
  },
  {
    id: "potion-mercury",
    name: "Mercury Elixir",
    description: "Liquid silver mixture to speed up focus and coordination.",
    emoji: "🔮",
    color: "from-slate-400 to-zinc-600",
    ingredients: [
      { id: "material-silver", name: "Silver Bars", emoji: "✨", qty: 2 },
      { id: "material-crystal", name: "Essence Crystal", emoji: "💎", qty: 1 },
      { id: "material-water", name: "Water", emoji: "💧", qty: 1 }
    ],
    hint: "Shimmering silver and an essence crystal dissolved in pure water",
    durationHours: 24,
    buffName: "Mercury Agility",
    buffEffect: "+20% Quest speed reduction (12 hour cooldowns reduced)",
    successSpeech: "Speedy! Liquid silver coordinates your reactions."
  }
]

const GUARDIAN_DATA = {
  "ember-drake": { name: "Ember Drake", emoji: "🐉", focus: "Might & Craft", color: "text-orange-500" },
  "sage-owl": { name: "Sage Owl", emoji: "🦉", focus: "Knowledge & Honor", color: "text-cyan-400" },
  "spirit-sprite": { name: "Spirit Sprite", emoji: "🧚", focus: "Vitality & Castle", color: "text-emerald-400" }
}

export function AlchemyLab() {
  const { getToken, userId } = useAuth()
  const { toast } = useToast()

  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [activeModifiers, setActiveModifiers] = useState<any[]>([])
  const [guardian, setGuardian] = useState<any | null>(null)
  const [petSpeech, setPetSpeech] = useState<string>("Welcome to the Lab! Let's brew something magical.")
  
  // Cauldron state
  const [cauldron, setCauldron] = useState<Record<string, number>>({}) // id -> quantity
  const [brewState, setBrewState] = useState<"idle" | "brewing" | "success" | "error">("idle")
  const [brewedPotion, setBrewedPotion] = useState<(Recipe & { newlyDiscovered?: boolean }) | null>(null)
  const [brewMultiplier, setBrewMultiplier] = useState<number>(1)
  const [unlockedRecipes, setUnlockedRecipes] = useState<string[]>(["potion-focus", "potion-dread"])
  const [isLoading, setIsLoading] = useState(true)

  const fetchLabData = async () => {
    try {
      const token = await getToken({ template: 'supabase' }).catch(() => null)
      const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}

      // Fetch Inventory (canonicalized & stacked via /api/inventory + client safeguard)
      const invRes = await fetchWithAuth("/api/inventory", {
        headers: authHeaders
      })
      if (invRes.ok) {
        const invData = await invRes.json()
        const rawItems = (invData && invData.success && Array.isArray(invData.data)) ? invData.data : (Array.isArray(invData) ? invData : []);
        const merged = new Map<string, InventoryItem>();
        for (const it of rawItems) {
          const { canonicalId, catalogItem } = resolveCanonicalItem(it?.id, it?.name);
          if (!canonicalId) continue;
          const qty = typeof it?.quantity === 'number' ? it.quantity : 1;
          const prev = merged.get(canonicalId);
          if (prev) {
            prev.quantity += qty;
          } else {
            merged.set(canonicalId, {
              id: canonicalId,
              name: catalogItem?.name || it?.name || canonicalId,
              emoji: catalogItem?.emoji || it?.emoji || '📦',
              quantity: qty,
              description: catalogItem?.description || it?.description || '',
              rarity: catalogItem?.rarity || it?.rarity || 'common',
            });
          }
        }
        setInventory(Array.from(merged.values()))
      }

      // Fetch Active Modifiers
      const modRes = await fetchWithAuth("/api/active-modifiers", {
        headers: authHeaders
      })
      if (modRes.ok) {
        const modData = await modRes.json()
        const mods = (modData && Array.isArray(modData.modifiers)) ? modData.modifiers : (Array.isArray(modData) ? modData : []);
        setActiveModifiers(mods)
      }

      // Fetch Guardian and Unlocked Recipes state
      const prefRes = await fetchWithAuth("/api/user-preferences", {
        headers: authHeaders
      })
      if (prefRes.ok) {
        const prefData = await prefRes.json()
        
        // 1. Unlocked recipes list
        const prefUnlocked = prefData.preferences?.unlocked_recipes
        if (Array.isArray(prefUnlocked)) {
          setUnlockedRecipes(Array.from(new Set(["potion-focus", "potion-dread", ...prefUnlocked])))
        } else {
          setUnlockedRecipes(["potion-focus", "potion-dread"])
        }

        // 2. Companion state
        const petState = prefData.preferences?.habit_guardian_state
        if (petState && petState.companionId) {
          const matched = GUARDIAN_DATA[petState.companionId as keyof typeof GUARDIAN_DATA]
          if (matched) {
            setGuardian({ ...petState, ...matched })
          }
        }
      }
    } catch (err) {
      logger.error("Error loading lab data:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (userId) {
      fetchLabData()
    }
    const onInventoryChange = () => {
      if (userId) fetchLabData()
    }
    window.addEventListener('inventory-updated', onInventoryChange)
    return () => window.removeEventListener('inventory-updated', onInventoryChange)
  }, [userId])

  const addIngredient = (id: string) => {
    if (brewState === "brewing") return
    
    const invItem = inventory.find(i => i.id === id)
    if (!invItem) return

    const currentInCauldron = cauldron[id] || 0
    if (currentInCauldron >= invItem.quantity) {
      toast({
        title: "Insufficient Reagents",
        description: `You only have ${invItem.quantity}x ${invItem.name}.`,
        variant: "destructive"
      })
      return
    }

    setCauldron(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }))

    // Dynamic dialogue
    if (guardian) {
      if (id === "material-crystal") {
        setPetSpeech(guardian.companionId === "ember-drake" ? "Ooh, shiny energy rocks! Drop it in!" : "Excellent. Energy crystals align the elixir parameters.")
      } else if (id === "material-water") {
        setPetSpeech("Fresh water forms the base of every draught.")
      } else {
        setPetSpeech("Let's see what happens when we mix these together...")
      }
    }
  }

  const removeIngredient = (id: string) => {
    if (brewState === "brewing") return
    if (!cauldron[id]) return

    setCauldron(prev => {
      const copy = { ...prev }
      const currentVal = copy[id] || 0
      if (currentVal <= 1) {
        delete copy[id]
      } else {
        copy[id] = currentVal - 1
      }
      return copy
    })
  }

  const clearCauldron = () => {
    if (brewState === "brewing") return
    setCauldron({})
    setPetSpeech("Clear pot, fresh start!")
  }

  const selectRecipe = (recipe: Recipe) => {
    if (brewState === "brewing") return

    // Verify ingredients are in inventory for another batch addition
    const missing: string[] = []
    recipe.ingredients.forEach(req => {
      const invItem = inventory.find(i => i.id === req.id)
      const currentQty = cauldron[req.id] || 0
      if (!invItem || invItem.quantity < (currentQty + req.qty)) {
        missing.push(`${req.qty}x ${req.name} (have ${invItem ? invItem.quantity - currentQty : 0} available)`)
      }
    })

    if (missing.length > 0) {
      toast({
        title: "Reagents Limit Reached",
        description: `Cannot add another batch of ${recipe.name}. Missing: ${missing.join(", ")}`,
        variant: "destructive"
      })
      if (guardian) {
        setPetSpeech(`Hoot! We don't have enough ingredients to add another batch of ${recipe.name}.`)
      }
      return
    }

    // Add another batch to cauldron
    setCauldron(prev => {
      const copy = { ...prev }
      recipe.ingredients.forEach(req => {
        copy[req.id] = (copy[req.id] || 0) + req.qty
      })
      return copy
    })

    if (guardian) {
      setPetSpeech(`Added ingredients for ${recipe.name} to the cauldron. You can click again to add more!`)
    }
  }

  const brewCauldron = async () => {
    if (brewState === "brewing") return

    // Find matched recipe and multiplier
    let matched: Recipe | null = null
    let multiplier = 1

    for (const recipe of RECIPES) {
      // Must have exact same set of ingredients
      if (recipe.ingredients.length !== Object.keys(cauldron).length) continue
      
      // Calculate possible multiplier from the first ingredient
      const firstReq = recipe.ingredients[0]
      if (!firstReq) continue
      const cauldronQty = cauldron[firstReq.id] || 0
      if (cauldronQty % firstReq.qty !== 0) continue
      const candidateMultiplier = cauldronQty / firstReq.qty
      if (candidateMultiplier < 1) continue

      // Verify all other ingredients match this candidate multiplier
      const isMatch = recipe.ingredients.every(req => {
        return (cauldron[req.id] || 0) === req.qty * candidateMultiplier
      })

      if (isMatch) {
        matched = recipe
        multiplier = candidateMultiplier
        break
      }
    }

    if (!matched) {
      setBrewState("brewing")
      setPetSpeech("Stirring... wait, something smells burning!")
      setTimeout(() => {
        setBrewState("error")
        setPetSpeech("KABOOM! 💥 That was a volatile mixture. Be careful!")
        setCauldron({})
        // Auto-recover from error state after 8 seconds
        setTimeout(() => {
          setBrewState(prev => prev === "error" ? "idle" : prev)
        }, 8000)
      }, 2500)
      return
    }

    try {
      setBrewState("brewing")
      setBrewMultiplier(multiplier)
      setPetSpeech("Chanting the magical formulas... Cauldron is bubbling!")
      const token = await getToken({ template: 'supabase' })
      if (!token) return

      // 1. Deduct ingredients from inventory
      for (const ingredient of matched.ingredients) {
        const delRes = await fetch("/api/inventory", {
          method: "DELETE",
          headers: { 
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}` 
          },
          body: JSON.stringify({ itemId: ingredient.id, quantity: ingredient.qty * multiplier })
        })
        if (!delRes.ok) {
          throw new Error(`Failed to deduct ${ingredient.name} from inventory`)
        }
      }

      // 2. Grant Active Modifier buff
      const modRes = await fetch("/api/active-modifiers", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          name: multiplier > 1 ? `${matched.buffName} x${multiplier}` : matched.buffName,
          effect: multiplier > 1 ? `${matched.buffEffect} (Brewed x${multiplier})` : matched.buffEffect,
          durationHours: matched.durationHours * multiplier,
          source: "potion"
        })
      })
      if (!modRes.ok) {
        throw new Error("Failed to grant modifier buff")
      }

      // Success animation timing
      const isNewDiscovery = matched ? !unlockedRecipes.includes(matched.id) : false
      setTimeout(async () => {
        setBrewState("success")
        setBrewedPotion({ ...matched, newlyDiscovered: isNewDiscovery } as any)
        setCauldron({})
        setPetSpeech(matched.successSpeech)
        
        // If this recipe was locked, unlock it and save to DB
        if (matched && !unlockedRecipes.includes(matched.id)) {
          const nextUnlocked = [...unlockedRecipes, matched.id]
          setUnlockedRecipes(nextUnlocked)
          try {
            await fetch("/api/user-preferences", {
              method: "POST",
              headers: { 
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}` 
              },
              body: JSON.stringify({ key: "unlocked_recipes", value: nextUnlocked })
            })
          } catch (e) {
            logger.error("Error saving unlocked recipes preference:", e)
          }
        }

        fetchLabData() // Reload inventory/modifiers
        
        // Dispatch event to update quests page and profile page cache immediately
        window.dispatchEvent(new Event('character-modifiers-update'));
        window.dispatchEvent(new Event('character-inventory-update'));
        
        toast({
          title: `${matched.name} Brewed! 🧪✨`,
          description: `Active buff: ${matched.buffEffect}${multiplier > 1 ? ` (Duration stacked x${multiplier})` : ""}`
        })
      }, 3000)

    } catch (err) {
      logger.error("Error brewing potion:", err)
      setBrewState("idle")
    }
  }

  const renderCauldronBubbles = () => {
    const bubbleColors = {
      idle: "bg-purple-500/40 border-purple-400/50",
      brewing: "bg-yellow-500/80 border-yellow-400 animate-pulse",
      success: "bg-emerald-500/70 border-emerald-400",
      error: "bg-zinc-800/80 border-zinc-700"
    }

    return Array.from({ length: 12 }).map((_, i) => (
      <motion.div
        key={i}
        className={`absolute rounded-full border ${bubbleColors[brewState]}`}
        style={{
          width: Math.random() * 14 + 6,
          height: Math.random() * 14 + 6,
          left: `${Math.random() * 80 + 10}%`,
          bottom: `${Math.random() * 30 + 10}%`
        }}
        animate={{
          y: [-10, -80],
          opacity: [0, 0.9, 0],
          scale: [0.8, 1.2, 0.4]
        }}
        transition={{
          duration: Math.random() * 1.5 + 1.2,
          repeat: Infinity,
          delay: Math.random() * 1.5
        }}
      />
    ))
  }

  return (
    <TooltipProvider>
      <div className="w-full text-white bg-transparent">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <RefreshCw className="w-10 h-10 text-purple-500 animate-spin" />
          <p className="text-zinc-500 font-serif text-sm">Entering the Laboratory...</p>
        </div>
      ) : (
        <div className="flex flex-col space-y-6 w-full pb-8">
          
          {/* 1. CAULDRON CARD */}
          <Card className="bg-zinc-950/70 border-amber-900/30 shadow-2xl relative overflow-hidden rounded-3xl w-full">
            <CardHeader className="border-b border-white/5 pb-4">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="font-serif text-lg text-white">Alchemist&apos;s Cauldron</CardTitle>
                  <CardDescription className="text-zinc-400 text-xs">Drop reagents inside to brew booster elixirs</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearCauldron}
                  disabled={brewState === "brewing" || Object.keys(cauldron).length === 0}
                  className="text-zinc-500 hover:text-red-400 text-xs font-bold flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reset Pot
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-8 flex flex-col items-center relative min-h-[380px]">
              
              {/* Cauldron Liquid area */}
              <div className="relative w-64 h-64 flex items-center justify-center select-none">
                
                {/* Glowing cauldron backdrop */}
                <div className={`absolute inset-0 rounded-full blur-2xl opacity-20 transition-colors duration-1000 ${
                  brewState === "idle" ? "bg-purple-600" :
                  brewState === "brewing" ? "bg-amber-500 animate-pulse" :
                  brewState === "success" ? "bg-emerald-500" : "bg-red-800"
                }`} />

                {/* Animated Steam particles */}
                <AnimatePresence>
                  {brewState !== "error" && renderCauldronBubbles()}
                </AnimatePresence>

                {/* Cauldron Pot Graphic (HTML styled) */}
                <motion.div
                  animate={brewState === "brewing" ? {
                    x: [0, -4, 4, -4, 4, 0],
                    y: [0, 2, -2, 2, -2, 0]
                  } : {}}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="absolute bottom-2 w-52 h-44 bg-zinc-950 border-4 border-zinc-800 rounded-b-[80px] rounded-t-[20px] shadow-2xl flex flex-col items-center justify-start overflow-hidden pt-4"
                >
                  {/* Boiling Liquid surface */}
                  <div className={`w-full h-8 absolute top-0 left-0 transition-colors duration-1000 ${
                    brewState === "idle" ? "bg-purple-950/80 border-b border-purple-500/30" :
                    brewState === "brewing" ? "bg-yellow-950/90 border-b border-yellow-500/40" :
                    brewState === "success" ? "bg-emerald-950/90 border-b border-emerald-500/40" :
                    "bg-red-950/90 border-b border-red-500/40"
                  }`} />

                  {/* Display floating ingredients loaded in cauldron */}
                  <div className="flex gap-2 flex-wrap max-w-[80%] justify-center z-10 mt-6 select-none">
                    {Object.entries(cauldron).map(([id, qty]) => {
                      const item = inventory.find(i => i.id === id)
                      return (
                        <motion.button
                          key={id}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          onClick={() => removeIngredient(id)}
                          className="px-2 py-1 bg-zinc-900 border border-white/5 rounded-lg flex items-center gap-1 hover:border-red-500/30 group"
                        >
                          <span className="text-sm">{item?.emoji || "📦"}</span>
                          <span className="text-[10px] font-bold text-zinc-400 group-hover:text-red-400">x{qty}</span>
                        </motion.button>
                      )
                    })}
                    {Object.keys(cauldron).length === 0 && brewState === "idle" && (
                      <span className="text-zinc-600 text-xs italic font-serif mt-4">Cauldron is empty...</span>
                    )}
                  </div>
                </motion.div>

                {/* Cauldron base flame */}
                <div className="absolute -bottom-4 flex justify-center w-full">
                  <Flame className="w-10 h-10 text-orange-600 animate-pulse" />
                  <Flame className="w-8 h-8 text-yellow-500 -ml-2" />
                </div>
              </div>

              {/* Brew Trigger Action */}
              {(() => {
                // Compute current batch multiplier from cauldron contents
                let currentMultiplier = 0
                for (const recipe of RECIPES) {
                  if (recipe.ingredients.length !== Object.keys(cauldron).length) continue
                  const firstReq = recipe.ingredients[0]
                  if (!firstReq) continue
                  const cauldronQty = cauldron[firstReq.id] || 0
                  if (cauldronQty % firstReq.qty !== 0) continue
                  const candidate = cauldronQty / firstReq.qty
                  if (candidate < 1) continue
                  const isMatch = recipe.ingredients.every(req => (cauldron[req.id] || 0) === req.qty * candidate)
                  if (isMatch) { currentMultiplier = candidate; break }
                }
                return (
                  <div className="mt-8 z-10 flex flex-col items-center gap-2">
                    {currentMultiplier > 1 && (
                      <span className="text-[11px] font-bold text-purple-400">
                        Batch x{currentMultiplier} loaded
                      </span>
                    )}
                    <Button
                      onClick={brewCauldron}
                      disabled={brewState === "brewing" || Object.keys(cauldron).length === 0}
                      className={`px-8 py-3.5 rounded-2xl font-extrabold shadow-lg transition-all ${
                        Object.keys(cauldron).length === 0
                          ? "bg-zinc-800 border-zinc-700 text-zinc-500 cursor-not-allowed"
                          : "bg-purple-600 hover:bg-purple-700 text-white shadow-purple-500/20 hover:scale-105"
                      }`}
                    >
                      {brewState === "brewing" ? "Brewing..." : currentMultiplier > 1 ? `Brew Cauldron (x${currentMultiplier})` : "Brew Cauldron"}
                    </Button>
                  </div>
                )
              })()}

              {/* Brewing Overlay Popups */}
              <AnimatePresence>
                {brewState === "success" && brewedPotion && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-6 z-20"
                  >
                    <div className="p-6 rounded-full bg-emerald-500/10 border-2 border-emerald-500 text-emerald-400 text-5xl mb-4">
                      {brewedPotion.emoji}
                    </div>
                    <h3 className="font-serif text-xl font-bold text-white mb-1">
                      {brewMultiplier > 1 ? `${brewMultiplier}x ` : ""}{brewedPotion.name} Successfully Brewed!
                    </h3>
                    {brewedPotion.newlyDiscovered && (
                      <p className="text-xs font-bold text-amber-400 mb-2 animate-pulse">🎉 New Recipe Discovered!</p>
                    )}
                    <p className="text-xs text-zinc-400 mb-4">
                      {brewedPotion.buffEffect} {brewMultiplier > 1 ? `(stacked ${brewedPotion.durationHours * brewMultiplier} hours)` : `(${brewedPotion.durationHours} hours)`}
                    </p>
                    <Button
                      onClick={() => {
                        setBrewState("idle")
                        setBrewedPotion(null)
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg"
                    >
                      Collect Potion
                    </Button>
                  </motion.div>
                )}

                {brewState === "error" && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-6 z-20 text-center"
                  >
                    <div className="p-6 rounded-full bg-red-500/10 border-2 border-red-500 text-red-400 text-5xl mb-4">
                      💥
                    </div>
                    <h3 className="font-serif text-xl font-bold text-white mb-1">Brewing Failed!</h3>
                    <p className="text-xs text-zinc-400 mb-6 max-w-xs leading-normal">
                      The combination of reagents was unstable. The reaction collapsed into ash. Please check the Known Recipes ledger for correct element counts!
                    </p>
                    <Button
                      onClick={() => setBrewState("idle")}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/5 shadow-lg"
                    >
                      Clear Cauldron Ash
                    </Button>
                    <p className="text-[10px] text-zinc-600 mt-3">Auto-clears in 8 seconds</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* COMPANION PET PANEL */}
          {guardian && (
            <div className="p-4 bg-zinc-950/70 border border-amber-900/30 rounded-3xl flex items-center gap-4 relative w-full">
              <div className="text-5xl select-none flex-shrink-0" style={{ animationDuration: '3s' }}>
                {guardian.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[9px] tracking-wider font-extrabold text-zinc-500">{guardian.name} (Lvl {guardian.level})</span>
                <div className="relative mt-1 bg-zinc-900/50 border border-white/5 p-3 rounded-2xl text-xs font-serif italic text-zinc-300">
                  <div className="absolute left-4 -top-1.5 w-3 h-3 bg-zinc-900/50 border-l border-t border-white/5 transform rotate-45" />
                  &ldquo;{petSpeech}&rdquo;
                </div>
              </div>
            </div>
          )}

          {/* 2. REAGENTS INVENTORY CARD */}
          <Card className="bg-zinc-950/70 border-amber-900/30 shadow-2xl rounded-3xl w-full">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="font-serif text-base text-white">Your Reagent Bag</CardTitle>
              <CardDescription className="text-zinc-400 text-xs">Ingredients collected from daily checkmarks (Click to add to cauldron)</CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {inventory.filter(i => i.id.startsWith('material-')).map(item => {
                  const qtyInCauldron = cauldron[item.id] || 0
                  const availableQty = item.quantity - qtyInCauldron

                  // Map raw database IDs to friendly items from compendium
                  const compItem = comprehensiveItems.find(i => i.id === item.id)
                  const prettyName = compItem ? compItem.name : item.name
                  const prettyEmoji = compItem ? compItem.emoji : item.emoji
                  const prettyDesc = compItem ? compItem.description : item.description

                  return (
                    <Tooltip key={item.id}>
                      <TooltipTrigger asChild>
                        <div
                           onClick={() => availableQty > 0 && addIngredient(item.id)}
                          className={`p-4 bg-zinc-900/50 border rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 ${
                            availableQty > 0
                              ? "border-white/5 hover:border-purple-500/40 hover:bg-zinc-900/80 hover:scale-[1.01]"
                              : "border-zinc-900 opacity-40 cursor-not-allowed"
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="text-3xl shrink-0 select-none">{prettyEmoji}</span>
                            <div className="min-w-0">
                              <h5 className="font-bold text-sm text-zinc-100 truncate">{prettyName}</h5>
                              <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1 leading-normal">{prettyDesc}</p>
                            </div>
                          </div>
                          <div className="shrink-0 pl-3">
                            <Badge className="bg-zinc-950 text-purple-300 font-extrabold text-xs px-3 py-1.5 shadow-inner border border-purple-900/20">
                              {availableQty}
                            </Badge>
                          </div>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="bg-zinc-900 border-zinc-800 text-white p-3 rounded-xl max-w-xs shadow-xl z-[9999]">
                        <div className="space-y-1">
                          <p className="font-bold text-sm text-amber-400">{prettyName}</p>
                          <p className="text-xs text-zinc-300 leading-normal">{prettyDesc}</p>
                          <p className="text-[10px] text-zinc-500 font-bold tracking-wider">{compItem?.rarity || item.rarity} Reagent</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  )
                })}
                {inventory.filter(i => i.id.startsWith('material-')).length === 0 && (
                  <div className="col-span-full py-8 text-center text-zinc-600 text-xs italic font-serif">
                    Your bag is currently empty. Complete daily habits to gather reagents!
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 3. RECIPES CARD */}
          <Card className="bg-zinc-950/70 border-amber-900/30 shadow-2xl rounded-3xl w-full">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="font-serif text-base text-white">Known Recipes</CardTitle>
              <CardDescription className="text-zinc-400 text-xs">Formulas to brew active temporary buffs (Click recipe to auto-load slots)</CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {RECIPES.map(recipe => {
                  const isUnlocked = unlockedRecipes.includes(recipe.id)

                  if (!isUnlocked) {
                    return (
                      <div
                        key={recipe.id}
                        className="p-4 bg-zinc-900/30 border border-white/5 rounded-2xl relative overflow-hidden group flex flex-col justify-between select-none min-h-[140px]"
                      >
                        {/* Blurred content */}
                        <div className="filter blur-[5px] opacity-40 pointer-events-none flex flex-col justify-between h-full w-full">
                          <div className="flex items-start gap-4">
                            <div className="p-3 rounded-2xl bg-zinc-800 text-white text-2xl shadow-md shrink-0">
                              ❓
                            </div>
                            <div className="min-w-0">
                              <h5 className="font-bold text-sm text-zinc-400">Locked Elixir</h5>
                              <p className="text-xs text-zinc-500 leading-normal mt-1">Discover this recipe by experimenting with cauldron ingredients!</p>
                            </div>
                          </div>
                          <div className="flex gap-2 flex-wrap mt-4 border-t border-white/5 pt-3">
                            <Badge variant="outline" className="text-[10px] border-zinc-800 bg-zinc-950/20 text-zinc-600">??/??</Badge>
                            <Badge variant="outline" className="text-[10px] border-zinc-800 bg-zinc-950/20 text-zinc-600">??/??</Badge>
                          </div>
                        </div>

                        {/* Lock Overlay with Recipe Hint */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[3px] p-3 text-center">
                          <span className="text-xl">🔒</span>
                          <p className="text-xs font-serif italic text-amber-200/90 mt-1.5 leading-snug max-w-[92%] drop-shadow">
                            &ldquo;{recipe.hint}&rdquo;
                          </p>
                        </div>
                      </div>
                    )
                  }

                  return (
                    <div
                      key={recipe.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select recipe ${recipe.name} to load cauldron ingredients`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectRecipe(recipe);
                        }
                      }}
                      onClick={() => selectRecipe(recipe)}
                      className="p-4 bg-gradient-to-br from-zinc-900 via-zinc-950 to-amber-950/30 border border-amber-800/30 hover:border-purple-400/60 rounded-2xl transition-all cursor-pointer group flex flex-col justify-between hover:scale-[1.01] active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-2xl bg-gradient-to-br ${recipe.color} text-white text-2xl shadow-md shrink-0`}>
                          {recipe.emoji}
                        </div>
                        <div className="min-w-0">
                          <h5 className="font-bold text-sm text-zinc-100 group-hover:text-purple-300 transition-colors font-serif">{recipe.name}</h5>
                          <p className="text-xs text-zinc-300 leading-normal mt-1">{recipe.description}</p>
                        </div>
                      </div>

                      {/* Ingredients Requirements list */}
                      <div className="flex gap-2 flex-wrap mt-4 border-t border-amber-900/30 pt-3">
                        {recipe.ingredients.map(req => {
                          const invItem = inventory.find(i => i.id === req.id)
                          const currentQty = invItem ? invItem.quantity : 0
                          const isMet = currentQty >= req.qty

                          return (
                            <Badge
                              key={req.id}
                              variant="outline"
                              className={`text-[10px] font-bold py-1 px-3 rounded-full flex items-center gap-1.5 border transition-all ${
                                isMet ? "border-emerald-500/40 bg-emerald-950/80 text-emerald-300 shadow-sm" : "border-red-500/40 bg-red-950/80 text-red-300 opacity-90"
                              }`}
                            >
                              <span>{req.emoji}</span>
                              <span>{req.name} ({currentQty}/{req.qty})</span>
                            </Badge>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* 4. ACTIVE POTIONS CARD */}
          <Card className="bg-zinc-950/70 border-amber-900/30 shadow-2xl rounded-3xl w-full">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="font-serif text-base text-white">Active Modifiers</CardTitle>
              <CardDescription className="text-zinc-400 text-xs">Potions currently granting multipliers</CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeModifiers.map((mod, idx) => (
                  <div key={idx} className="p-4 bg-zinc-900/50 border border-white/5 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                      {mod.name.includes("Focus") ? <Zap className="w-5 h-5 text-cyan-400 shrink-0" /> :
                       mod.name.includes("Shield") || mod.name.includes("Aegis") ? <Shield className="w-5 h-5 text-amber-500 shrink-0" /> :
                       <Sparkles className="w-5 h-5 text-purple-400 shrink-0" />}
                      <div>
                        <h5 className="font-bold text-sm text-white">{mod.name}</h5>
                        <p className="text-xs text-zinc-400 mt-0.5 leading-normal">{mod.effect}</p>
                      </div>
                    </div>
                    <Badge className="bg-zinc-950 text-zinc-500 text-[10px] border border-white/5 shrink-0 px-2 py-1 ml-2">
                      Expires: {new Date(mod.expires_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Badge>
                  </div>
                ))}
                {activeModifiers.length === 0 && (
                  <div className="col-span-full py-6 text-center text-zinc-600 text-xs italic font-serif">
                    No active elixirs or tonics. Stir the cauldron to brew!
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

        </div>
      )}
    </div>
    </TooltipProvider>
  )
}
