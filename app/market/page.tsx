"use client"

import { useState, useEffect, useMemo } from "react"
import { ArrowLeft, Coins, TrendingUp, TrendingDown, Package, ShoppingBag, Search, Gem, Sparkles, ChevronDown } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { getCharacterStats, addToCharacterStat, fetchFreshCharacterStats } from "@/lib/character-stats-service"
import { useUser } from "@clerk/nextjs"
import { useRealmInventory } from '@/hooks/use-realm-inventory'
import { Skeleton } from "@/components/ui/skeleton"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MarketInteractiveScene } from "@/components/market/MarketInteractiveScene"
import { TileType } from "@/types/tiles"
import { PACK_TYPES, FREE_PACK_TYPES, generatePack } from "@/lib/pack-generator"
import { TreasureChestVisual } from "@/components/ui/treasure-chest-visual"
import dynamic from 'next/dynamic'
const PackOpeningModal = dynamic(
  () => import('@/components/pack-opening-modal').then((mod) => mod.PackOpeningModal),
  { ssr: false }
)
const ApothecaModal = dynamic(
  () => import('@/components/kingdom/apotheca-modal').then((mod) => mod.ApothecaModal),
  { ssr: false }
)
const RoyalMintCard = dynamic(
  () => import('@/components/economy/RoyalMintCard').then((mod) => mod.RoyalMintCard),
  { ssr: false }
)
import { formatGold, cn } from "@/lib/utils"
import { CollectibleRune } from "@/components/runes/collectible-rune"
import { getOwnedPacks, saveOwnedPack, OwnedPack } from "@/lib/owned-packs-service"
import { hapticSuccess } from "@/lib/haptics"
import { playSFX } from "@/lib/sound-manager"

// Define available commodities & materials for trade (rare blueprints are excluded as dungeon/endgame rewards)
const MATERIALS = [
  { id: 'material-water', name: 'Water', icon: '💧', image: '/images/items/materials/material-water.webp', buyPrice: 40, sellPrice: 20, description: 'Essential for kingdom life and growth.' },
  { id: 'material-logs', name: 'Logs', icon: '🪵', image: '/images/items/materials/material-logs.webp', buyPrice: 60, sellPrice: 30, description: 'Raw wood harvested from lumber mills.' },
  { id: 'material-stone', name: 'Stone', icon: '🪨', image: '/images/items/materials/material-stone.webp', buyPrice: 80, sellPrice: 40, description: 'Quarried stone for foundations.' },
  { id: 'material-planks', name: 'Planks', icon: '🪚', image: '/images/items/materials/material-planks.webp', buyPrice: 120, sellPrice: 60, description: 'Refined lumber for kingdom structures.' },
  { id: 'material-stone-block', name: 'Stone blocks', icon: '🧱', image: '/images/items/materials/material-stone-block.webp', buyPrice: 160, sellPrice: 80, description: 'Cut masonry for fortifications and walls.' },
  { id: 'material-iron', name: 'Iron ore', icon: '🔩', image: '/images/items/materials/material-damascus-steel.webp', buyPrice: 200, sellPrice: 100, description: 'Heavy ore for blacksmithing and arms.' },
  { id: 'material-steel', name: 'Steel ingots', icon: '⚔️', image: '/images/items/materials/material-steel.webp', buyPrice: 280, sellPrice: 140, description: 'Tempered metal for siege engines and weapons.' },
  { id: 'material-crystal', name: 'Astral crystal', icon: '🔮', image: '/images/items/materials/material-crystal.webp', buyPrice: 450, sellPrice: 225, description: 'Rare magical resource from cosmic rifts.' },
  { id: 'material-gold', name: 'Gold ore', icon: '🪙', image: '/images/items/materials/material-gold.webp', buyPrice: 400, sellPrice: 200, description: 'Precious ore extracted from deep mines.' },
  { id: 'material-silver', name: 'Silver ore', icon: '🥈', image: '/images/items/materials/material-silver.webp', buyPrice: 250, sellPrice: 125, description: 'Fine silver for minting and relics.' },
  { id: 'golden_apple', name: 'Golden apple', icon: '🍎', image: '/images/items/food/golden-apple.webp', buyPrice: 150, sellPrice: 75, description: 'Botanical delicacy fed to guardian pets (+5% affection).' },
  { id: 'honeyed_berries', name: 'Honeyed berries', icon: '🫐', image: '/images/items/food/food-royal-pastry.webp', buyPrice: 120, sellPrice: 60, description: 'Sweet wild berries fed to guardian pets.' },
  { id: 'food-grain-sack', name: 'Grain sack', icon: '🌾', image: '/images/items/food/food-grain-sack.webp', buyPrice: 70, sellPrice: 35, description: 'Harvested crops for bakery and settlement food.' },
  { id: 'fish-silver', name: 'Silver trout', icon: '🐟', image: '/images/items/food/fish-silver.webp', buyPrice: 90, sellPrice: 45, description: 'Fresh river fish for citizens and tavern stew.' },
  { id: 'fish-golden', name: 'Golden koi', icon: '🐠', image: '/images/items/food/fish-golden.webp', buyPrice: 260, sellPrice: 130, description: 'Prized ornamental fish found in serene waters.' },
  { id: 'fish-rainbow', name: 'Rainbow bass', icon: '🌈', image: '/images/items/food/fish-rainbow.webp', buyPrice: 380, sellPrice: 190, description: 'Luminous rare fish rich in elemental mana.' },
  { id: 'potion-health', name: 'Health potion', icon: '🧪', image: '/images/items/potion/potion-health.webp', buyPrice: 100, sellPrice: 50, description: 'Restores vitality during dungeon expeditions.' },
  { id: 'potion-mana', name: 'Mana potion', icon: '🧪', image: '/images/items/potion/potion-mana.webp', buyPrice: 100, sellPrice: 50, description: 'Restores spell energy for wizard strikes.' },
  { id: 'potion-exp', name: 'Exp potion', icon: '🧪', image: '/images/items/potion/potion-exp.webp', buyPrice: 220, sellPrice: 110, description: 'Grants instant experience toward leveling.' },
  { id: 'potion-gold', name: 'Gold potion', icon: '🧪', image: '/images/items/potion/potion-gold.webp', buyPrice: 220, sellPrice: 110, description: 'Multiplies gold yields from daily habits.' },
  { id: 'scroll-scrolly', name: 'Ancient scroll', icon: '📜', image: '/images/items/scroll/scroll-scrolly.webp', buyPrice: 160, sellPrice: 80, description: 'Citizen training parchment for specialization.' },
  { id: 'scroll-perkamento', name: 'Scholar parchment', icon: '📜', image: '/images/items/scroll/scroll-perkamento.webp', buyPrice: 140, sellPrice: 70, description: 'Knowledge document for library research.' },
]

const RELIC_EXCHANGE_ITEMS = [
  { id: 'curio-skull', name: 'Ancient curio skull', goldReward: 75, crystalReward: 1 },
  { id: 'trophy-wyrm-fang', name: 'Wyrm fang trophy', goldReward: 120, crystalReward: 2 },
  { id: 'lockbox-ancient', name: 'Ancient lockbox', goldReward: 95, crystalReward: 1 },
  { id: 'medallion-sun', name: 'Sun medallion', goldReward: 85, crystalReward: 1 },
  { id: 'talisman-moon', name: 'Moon talisman', goldReward: 85, crystalReward: 1 },
];

export default function MarketPage() {
  const { user } = useUser()
  const [goldBalance, setGoldBalance] = useState(0)
  const [gemBalance, setGemBalance] = useState(0)
  const [playerLevel, setPlayerLevel] = useState(1)
  const { inventoryAsItems, updateTileQuantity } = useRealmInventory(user?.id, true)
  const [mainTab, setMainTab] = useState("trading-post")
  const [activeTab, setActiveTab] = useState("buy")
  const [isProcessing, setIsProcessing] = useState(false)
  const [openingPack, setOpeningPack] = useState<any>(null)
  const [apothecaOpen, setApothecaOpen] = useState(false)
  const [ownedPacksList, setOwnedPacksList] = useState<OwnedPack[]>([])

  useEffect(() => {
    setOwnedPacksList(getOwnedPacks());
    const handleOwnedPacksChanged = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      setOwnedPacksList(Array.isArray(detail) ? detail : getOwnedPacks());
    };
    window.addEventListener('owned-packs-changed', handleOwnedPacksChanged);
    return () => window.removeEventListener('owned-packs-changed', handleOwnedPacksChanged);
  }, []);

  const scaledMaterials = useMemo(() => {
    return MATERIALS.map(mat => {
      const scale = 1 + Math.max(0, playerLevel - 1) * 0.05;
      const scaledBuy = Math.floor(mat.buyPrice * scale);
      const scaledSell = Math.floor(scaledBuy * 0.5);
      return {
        ...mat,
        buyPrice: scaledBuy,
        sellPrice: scaledSell
      };
    });
  }, [playerLevel]);

  // Search, Filter & Sort State
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState("name-asc")
  const [filterBy, setFilterBy] = useState("all")

  // Transaction state
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  // Free pack claiming and cooldowns state
  const [claimedTimestamps, setClaimedTimestamps] = useState<Record<string, number>>({})
  const [unlockStartTimestamps, setUnlockStartTimestamps] = useState<Record<string, number>>({})
  const [currentTime, setCurrentTime] = useState(Date.now())

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("claimed_packs_timestamps")
      if (stored) {
        try {
          setClaimedTimestamps(JSON.parse(stored))
        } catch (e) {}
      }
      const storedUnlocks = localStorage.getItem("unlock_packs_timestamps")
      if (storedUnlocks) {
        try {
          setUnlockStartTimestamps(JSON.parse(storedUnlocks))
        } catch (e) {}
      }

      const params = new URLSearchParams(window.location.search)
      const tabParam = params.get("tab")
      if (tabParam === "mystic-bazaar" || tabParam === "mystic-shop" || tabParam === "mystic_bazaar") {
        setActiveTab("mystic-shop")
      } else if (tabParam === "buy" || tabParam === "sell") {
        setActiveTab(tabParam)
      }
    }

    const timer = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const [ownedMythics, setOwnedMythics] = useState<{ cardId: number; variantId: number }[]>([]);
  const [hasAstralFortune, setHasAstralFortune] = useState(false);

  useEffect(() => {
    const loadMythics = async () => {
      try {
        const res = await fetch('/api/packs/mythics');
        if (res.ok) {
          const json = await res.json();
          if (json.mythics) {
            setOwnedMythics(json.mythics.map((m: any) => ({
              cardId: parseInt(m.card_id, 10),
              variantId: parseInt(m.variant_id, 10)
            })));
          }
        }
      } catch (err) {
        console.error('Failed to load owned mythics:', err);
      }
    };
    loadMythics();

    const checkPerks = async () => {
      try {
        const res = await fetch('/api/active-perks');
        if (res.ok) {
          const json = await res.json();
          const list = json.data || [];
          const now = new Date();
          const hasAstral = list.some((p: any) => p.perk_name === 'Astral Fortune' && new Date(p.expires_at) > now);
          setHasAstralFortune(hasAstral);
        }
      } catch (err) {
        console.error('Failed to load active perks for market:', err);
      }
    };
    checkPerks();
  }, [openingPack]);

  const isPackOnCooldown = (pack: any) => {
    if (!pack.cooldownType) return false
    const lastClaimed = claimedTimestamps[pack.id]
    if (!lastClaimed) return false

    if (pack.cooldownType === 'daily' || pack.cooldownType === 'mystery') {
      const lastDate = new Date(lastClaimed).toLocaleDateString('en-CA')
      const todayDate = new Date(currentTime).toLocaleDateString('en-CA')
      return lastDate === todayDate
    }

    const diff = currentTime - lastClaimed

    if (pack.cooldownType === 'weekly') {
      return diff < 7 * 24 * 60 * 60 * 1000
    }
    if (pack.cooldownType === 'monthly') {
      return diff < 30 * 24 * 60 * 60 * 1000
    }
    return false
  }

  const getCooldownRemaining = (pack: any) => {
    if (!pack.cooldownType) return ""
    const lastClaimed = claimedTimestamps[pack.id]
    if (!lastClaimed) return ""

    let remaining = 0

    if (pack.cooldownType === 'daily' || pack.cooldownType === 'mystery') {
      const lastDate = new Date(lastClaimed).toLocaleDateString('en-CA')
      const todayDate = new Date(currentTime).toLocaleDateString('en-CA')
      if (lastDate !== todayDate) return ""
      const tomorrow = new Date(currentTime)
      tomorrow.setHours(24, 0, 0, 0)
      remaining = tomorrow.getTime() - currentTime
    } else {
      const diff = currentTime - lastClaimed
      if (pack.cooldownType === 'weekly') {
        remaining = 7 * 24 * 60 * 60 * 1000 - diff
      } else if (pack.cooldownType === 'monthly') {
        remaining = 30 * 24 * 60 * 60 * 1000 - diff
      }
    }

    if (remaining <= 0) return ""

    const totalSeconds = Math.floor(remaining / 1000)
    const hours = Math.floor(totalSeconds / 3600)
    const days = Math.floor(hours / 24)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    if (days > 0) {
      return `${days}d ${hours % 24}h ${minutes}m remaining`
    }
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s remaining`
    }
    return `${minutes}m ${seconds}s remaining`
  }

  useEffect(() => {
    // Initial stats fetch
    const stats = getCharacterStats()
    setGoldBalance(stats.gold)
    setGemBalance(stats.gems || 0)
    if (stats.level) setPlayerLevel(stats.level)

    fetchFreshCharacterStats().then(fresh => {
      if (fresh) {
        setGoldBalance(fresh.gold)
        setGemBalance(fresh.gems || 0)
        if (fresh.level) setPlayerLevel(fresh.level)
      }
    })

    const handleStatsUpdate = () => {
      const updated = getCharacterStats()
      setGoldBalance(updated.gold)
      setGemBalance(updated.gems || 0)
      if (updated.level) setPlayerLevel(updated.level)
    }
    window.addEventListener('character-stats-update', handleStatsUpdate)
    return () => window.removeEventListener('character-stats-update', handleStatsUpdate)
  }, [user])

  const getInventoryQuantity = (materialId: string) => {
    const item = inventoryAsItems.find(i => i.id === materialId || i.id === materialId.replace('material-', ''))
    if (!item) {
      const byType = inventoryAsItems.find(i => i.type === materialId as any);
      return byType?.quantity || 0;
    }
    return item ? (item.quantity || 0) : 0
  }


  const handleQuantityChange = (id: string, value: string) => {
    const qty = parseInt(value)
    if (isNaN(qty) || qty < 0) {
      setQuantities(prev => ({ ...prev, [id]: 0 }))
    } else {
      setQuantities(prev => ({ ...prev, [id]: qty }))
    }
  }

  const handleBuy = async (material: typeof MATERIALS[0]) => {
    if (isProcessing) return
    const qty = quantities[material.id] || 1
    const totalCost = qty * material.buyPrice

    if (qty <= 0) return

    setIsProcessing(true)
    setTimeout(() => setIsProcessing(false), 600)

    if (goldBalance < totalCost) {
      toast({
        title: "Low gold",
        description: `You need ${totalCost} gold for this purchase.`,
        variant: "destructive"
      })
      return
    }

    // Process transaction
    addToCharacterStat('gold', -totalCost, 'market-buy-material')

    // Update inventory (add)
    updateTileQuantity(material.id as TileType, qty)

    setGoldBalance(prev => prev - totalCost)
    toast({
      title: "Purchase complete",
      description: `Bought ${qty} ${material.name} for ${totalCost} gold.`
    })
    setQuantities(prev => ({ ...prev, [material.id]: 0 }))
  }

  const handleExchangeRelic = (relic: typeof RELIC_EXCHANGE_ITEMS[0]) => {
    if (isProcessing) return
    const qty = getInventoryQuantity(relic.id)
    if (qty <= 0) return
    setIsProcessing(true)
    setTimeout(() => setIsProcessing(false), 500)

    updateTileQuantity(relic.id as TileType, -1)
    updateTileQuantity('material-crystal' as TileType, relic.crystalReward)
    addToCharacterStat('gold', relic.goldReward, 'market-relic-exchange')
    setGoldBalance(prev => prev + relic.goldReward)
    hapticSuccess()
    playSFX('sparkle')
    toast({
      title: "Relic exchanged",
      description: `Traded ${relic.name} for +${relic.goldReward} gold and +${relic.crystalReward} Astral crystal.`
    })
  }

  const handleSalvageGear = (item: { id: string; name: string }) => {
    if (isProcessing) return
    const qty = getInventoryQuantity(item.id)
    if (qty <= 0) return
    setIsProcessing(true)
    setTimeout(() => setIsProcessing(false), 500)

    updateTileQuantity(item.id as TileType, -1)
    updateTileQuantity('material-iron' as TileType, 5)
    addToCharacterStat('gold', 50, 'market-gear-salvage')
    setGoldBalance(prev => prev + 50)
    hapticSuccess()
    toast({
      title: "Gear salvaged",
      description: `Salvaged ${item.name} for +50 gold and +5 Iron ore.`
    })
  }

  const handleSkeletonKeyUnlock = (packId: string) => {
    if (isProcessing) return
    const keyQty = getInventoryQuantity('key-skeleton')
    if (keyQty <= 0) return
    setIsProcessing(true)
    setTimeout(() => setIsProcessing(false), 500)

    updateTileQuantity('key-skeleton' as TileType, -1)
    const backdated = Date.now() - (3 * 60 * 60 * 1000 + 5000)
    const updated = { ...unlockStartTimestamps, [packId]: backdated }
    setUnlockStartTimestamps(updated)
    try {
      localStorage.setItem('mystic_unlock_starts', JSON.stringify(updated))
    } catch {}
    hapticSuccess()
    playSFX('sparkle')
    toast({
      title: "Skeleton key used",
      description: "The 3-hour lock snapped open! Your Mystery Chest is ready to claim."
    })
  }

  const ownedRelics = RELIC_EXCHANGE_ITEMS.filter(r => getInventoryQuantity(r.id) > 0)
  const salvageableGear = (inventoryAsItems || []).filter((item: any) => {
    const id = String(item.id || item.type || '').toLowerCase()
    return (id.startsWith('boots-') || id.startsWith('robe-')) && (item.quantity || 0) > 0
  })
  const skeletonKeyCount = getInventoryQuantity('key-skeleton')

  const handleSell = async (material: typeof MATERIALS[0]) => {
    if (isProcessing) return
    const qty = quantities[material.id] || 1
    const totalValue = qty * material.sellPrice
    const currentOwned = getInventoryQuantity(material.id)

    if (qty <= 0) return

    setIsProcessing(true)
    setTimeout(() => setIsProcessing(false), 600)

    if (currentOwned < qty) {
      toast({
        title: "Low stock",
        description: `You only have ${currentOwned} ${material.name}.`,
        variant: "destructive"
      })
      return
    }

    // Process transaction
    updateTileQuantity(material.id as TileType, -qty)

    // Add gold
    addToCharacterStat('gold', totalValue, 'market-sell-material')
    setGoldBalance(prev => prev + totalValue) // Optimistic update

    toast({
      title: "Sale complete",
      description: `Sold ${qty} ${material.name} for ${totalValue} gold.`
    })
    setQuantities(prev => ({ ...prev, [material.id]: 0 }))
  }

  const handleLiquidateSurplus = async () => {
    if (isProcessing) return
    let totalGoldGained = 0
    let itemsSold = 0

    MATERIALS.forEach(mat => {
      const owned = getInventoryQuantity(mat.id)
      if (owned > 50) {
        const surplus = owned - 50
        const value = surplus * mat.sellPrice
        totalGoldGained += value
        itemsSold += surplus
        updateTileQuantity(mat.id as TileType, -surplus)
      }
    })

    if (totalGoldGained === 0) {
      toast({
        title: "No surplus",
        description: "All material stocks are within the 50 reserve threshold."
      })
      return
    }

    setIsProcessing(true)
    setTimeout(() => setIsProcessing(false), 600)

    addToCharacterStat('gold', totalGoldGained, 'market-liquidate-surplus')
    setGoldBalance(prev => prev + totalGoldGained)

    toast({
      title: "Surplus sold",
      description: `Sold ${itemsSold} surplus materials for +${totalGoldGained.toLocaleString()} gold.`
    })
  }

  const handleBuyPack = (packType: any) => {
    if (isProcessing) return
    if (packType.cooldownType && isPackOnCooldown(packType)) {
      toast({
        title: "Pack cooldown",
        description: `This pack can only be claimed once per ${packType.cooldownType === 'mystery' ? 'day' : packType.cooldownType}.`,
        variant: "destructive"
      })
      return
    }

    if (packType.cooldownType === 'mystery') {
      const unlockStarted = unlockStartTimestamps[packType.id]
      if (!unlockStarted) {
        // Start unlocking
        const updated = { ...unlockStartTimestamps, [packType.id]: Date.now() }
        setUnlockStartTimestamps(updated)
        if (typeof window !== "undefined") {
          localStorage.setItem("unlock_packs_timestamps", JSON.stringify(updated))
        }
        toast({ title: "Unlock started", description: "Come back in 3 hours to claim your mystery chest!" })
        return
      }
      const diff = currentTime - unlockStarted
      if (diff < 3 * 60 * 60 * 1000) {
        toast({ title: "Chest locked", description: "The mystery chest is not ready yet.", variant: "destructive" })
        return
      }
      
      // Clear unlock timestamp
      const updatedUnlocks = { ...unlockStartTimestamps }
      delete updatedUnlocks[packType.id]
      setUnlockStartTimestamps(updatedUnlocks)
      if (typeof window !== "undefined") {
        localStorage.setItem("unlock_packs_timestamps", JSON.stringify(updatedUnlocks))
      }
    }

    setIsProcessing(true)
    setTimeout(() => setIsProcessing(false), 600)

    const isGemPurchase = packType.currency === 'gems'
    const balance = isGemPurchase ? gemBalance : goldBalance
    const currencyName = isGemPurchase ? 'gems' : 'gold'
    const currencyLabel = isGemPurchase ? 'Gems' : 'Gold'

    if (balance < packType.price) {
      toast({
        title: "Low balance",
        description: `You need ${packType.price} ${currencyLabel} to buy this pack.`,
        variant: "destructive"
      })
      return
    }

    // Deduct currency
    if (packType.price > 0) {
      addToCharacterStat(currencyName, -packType.price, `market-buy-${packType.id}`)
      if (isGemPurchase) {
        setGemBalance(prev => prev - packType.price)
      } else {
        setGoldBalance(prev => prev - packType.price)
      }
    }

    // Update cooldown
    if (packType.cooldownType) {
      const updated = { ...claimedTimestamps, [packType.id]: Date.now() }
      setClaimedTimestamps(updated)
      if (typeof window !== "undefined") {
        localStorage.setItem("claimed_packs_timestamps", JSON.stringify(updated))
      }
    }
    
    // Generate and save pack to Owned Packs inventory (Buy Moment!)
    const generatedPackData = generatePack(packType.id, Math.random, ownedMythics, hasAstralFortune)
    const cleanStoredTitle = packType.title ? packType.title.replace(/\bChest\b/gi, 'Pack').trim() : 'Mystery Card Pack'
    const newOwnedPack: OwnedPack = {
      id: `owned_pack_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      packTypeId: packType.id,
      packTitle: cleanStoredTitle,
      shortLabel: packType.shortLabel || 'Card Pack',
      purchasedAt: Date.now(),
      packData: generatedPackData
    }

    saveOwnedPack(newOwnedPack)
    setOwnedPacksList(getOwnedPacks())
    hapticSuccess()

    if (packType.price === 0) {
      if (typeof window !== 'undefined') {
        import('canvas-confetti').then(confetti => {
          confetti.default({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.5 },
            colors: ['#f59e0b', '#fbbf24', '#fcd34d', '#10b981', '#ffffff']
          });
        }).catch(() => {});
      }
      playSFX('sparkle');
    }

    toast({
      title: "Pack claimed",
      description: `Bought ${packType.title || 'Pack'}! Click your Owned Packs in the Mystic Bazaar to unpack anytime.`
    })
  }

  // Filter and sort standard materials dynamically
  const filteredAndSortedMaterials = useMemo(() => {
    return scaledMaterials.filter(material => {
      // 1. Search Query filter
      const matchesSearch = material.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            material.description.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;

      // 2. Owned/Unowned filter
      const ownedQty = getInventoryQuantity(material.id);
      if (filterBy === "owned") return ownedQty > 0;
      if (filterBy === "unowned") return ownedQty === 0;

      return true;
    }).sort((a, b) => {
      // 3. Sorting logic
      if (sortBy === "name-asc") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "name-desc") {
        return b.name.localeCompare(a.name);
      }
      if (sortBy === "price-asc") {
        const priceA = activeTab === "sell" ? a.sellPrice : a.buyPrice;
        const priceB = activeTab === "sell" ? b.sellPrice : b.buyPrice;
        return priceA - priceB;
      }
      if (sortBy === "price-desc") {
        const priceA = activeTab === "sell" ? a.sellPrice : a.buyPrice;
        const priceB = activeTab === "sell" ? b.sellPrice : b.buyPrice;
        return priceB - priceA;
      }
      if (sortBy === "owned-desc") {
        return getInventoryQuantity(b.id) - getInventoryQuantity(a.id);
      }
      return 0;
    });
  }, [searchQuery, sortBy, filterBy, activeTab, inventoryAsItems, scaledMaterials]);

  // Helper to resolve styling, image, and visual type for Owned Packs
  const getOwnedPackMeta = (op: OwnedPack) => {
    const typeId = op.packTypeId?.toLowerCase() || '';
    const rawTitle = op.packTitle || '';
    const titleLower = rawTitle.toLowerCase();
    const cleanTitle = rawTitle.replace(/\bChest\b/gi, 'Pack').trim();

    if (typeId === 'free_monthly' || titleLower.includes('monthly')) {
      return {
        cleanTitle,
        image: '/images/packs/monthly-pack.jpg',
        cardBorder: 'border border-amber-700/50 hover:border-amber-500/70 shadow-lg',
        packBorder: 'border-amber-500/50 shadow-md',
        gradient: 'from-amber-950/30 via-[#15100c] to-zinc-950',
        titleColor: 'text-amber-300',
        subColor: 'text-amber-400/80',
        btnColor: 'btn-primary-cta',
      };
    }
    if (typeId === 'free_mystery' || titleLower.includes('mystery')) {
      return {
        cleanTitle: cleanTitle.includes('Pack') ? cleanTitle : `${cleanTitle} Pack`,
        image: '/images/packs/mystery-pack.jpg',
        cardBorder: 'border border-purple-700/40 hover:border-purple-500/60 shadow-lg',
        packBorder: 'border-purple-500/40 shadow-md',
        gradient: 'from-purple-950/25 via-[#15100c] to-zinc-950',
        titleColor: 'text-purple-300',
        subColor: 'text-purple-400/80',
        btnColor: 'btn-primary-cta',
      };
    }
    if (typeId === 'free_weekly' || titleLower.includes('weekly')) {
      return {
        cleanTitle,
        image: '/images/packs/weekly-pack.jpg',
        cardBorder: 'border border-blue-700/40 hover:border-blue-500/60 shadow-lg',
        packBorder: 'border-blue-500/40 shadow-md',
        gradient: 'from-blue-950/25 via-[#15100c] to-zinc-950',
        titleColor: 'text-blue-300',
        subColor: 'text-blue-400/80',
        btnColor: 'btn-primary-cta',
      };
    }
    if (typeId === 'free_daily' || titleLower.includes('daily')) {
      return {
        cleanTitle,
        image: '/images/packs/daily-pack.jpg',
        cardBorder: 'border border-emerald-700/40 hover:border-emerald-500/60 shadow-lg',
        packBorder: 'border-emerald-500/40 shadow-md',
        gradient: 'from-emerald-950/25 via-[#15100c] to-zinc-950',
        titleColor: 'text-emerald-300',
        subColor: 'text-emerald-400/80',
        btnColor: 'btn-primary-cta',
      };
    }

    // Paid Card Packs (Crown, Vault, Drift)
    if (typeId === 'crown' || titleLower.includes('crown')) {
      return {
        cleanTitle,
        image: '/images/packs/crown-pack.jpg',
        cardBorder: 'border border-amber-700/50 hover:border-amber-500/70 shadow-lg',
        packBorder: 'border-amber-500/50 shadow-md',
        gradient: 'from-amber-950/30 via-[#15100c] to-zinc-950',
        titleColor: 'text-amber-300',
        subColor: 'text-amber-200/80',
        btnColor: 'btn-primary-cta',
      };
    }
    if (typeId === 'vault' || titleLower.includes('vault')) {
      return {
        cleanTitle,
        image: '/images/packs/vault-pack.jpg',
        cardBorder: 'border border-purple-700/40 hover:border-purple-500/60 shadow-lg',
        packBorder: 'border-purple-500/40 shadow-md',
        gradient: 'from-purple-950/25 via-[#15100c] to-zinc-950',
        titleColor: 'text-purple-300',
        subColor: 'text-purple-200/80',
        btnColor: 'btn-primary-cta',
      };
    }
    // Default Drift pack (Tier I)
    return {
      cleanTitle,
      image: '/images/packs/drift-pack.jpg',
      cardBorder: 'border border-cyan-700/40 hover:border-cyan-500/60 shadow-lg',
      packBorder: 'border-cyan-500/40 shadow-md',
      gradient: 'from-cyan-950/25 via-[#15100c] to-zinc-950',
      titleColor: 'text-cyan-300',
      subColor: 'text-cyan-200/80',
      btnColor: 'btn-primary-cta',
    };
  };

  // Group owned packs by pack type so duplicate packs stack together
  const groupedOwnedPacks = useMemo(() => {
    const groups: {
      key: string;
      packTypeId: string;
      packTitle: string;
      shortLabel: string;
      count: number;
      packs: OwnedPack[];
      latestPack: OwnedPack;
    }[] = [];

    const map = new Map<string, typeof groups[0]>();

    for (const op of ownedPacksList) {
      const key = op.packTypeId || op.packTitle.toLowerCase().trim();
      let existing = map.get(key);
      if (!existing) {
        existing = {
          key,
          packTypeId: op.packTypeId,
          packTitle: op.packTitle,
          shortLabel: op.shortLabel,
          count: 0,
          packs: [],
          latestPack: op
        };
        map.set(key, existing);
        groups.push(existing);
      }
      existing.count += 1;
      existing.packs.push(op);
      existing.latestPack = op;
    }

    return groups;
  }, [ownedPacksList]);

  return (
    <div className="min-h-screen thrivehaven-page-bg text-zinc-100 p-4 sm:p-6 lg:p-8 pb-28 pb-safe md:pb-12 font-serif">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bento Header Bar: Back, Balances & Apotheca Glasshouse */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-950/90 border border-amber-900/40 shadow-xl">
          <div className="flex items-center gap-3">
            <Link href="/kingdom">
              <Button
                variant="ghost"
                size="icon"
                className="text-amber-400 hover:text-amber-200 hover:bg-amber-950/60 rounded-full h-10 w-10 border border-amber-500/40 shadow-lg shrink-0 cursor-pointer"
                title="Back to Kingdom"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-bold font-medieval text-amber-300">Market</h1>
              <p className="text-xs text-zinc-400 font-sans">Trade resources, claim chests & uncover cards</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
            {/* Gold balance pill */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs font-mono tabular-nums font-bold text-amber-300 shadow-inner">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{formatGold(goldBalance)} gold</span>
            </div>
            {/* Gems balance pill */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-pink-950/40 border border-pink-500/30 text-xs font-mono tabular-nums font-bold text-pink-300 shadow-inner">
              <Gem className="w-3.5 h-3.5 text-pink-400" />
              <span>{gemBalance} gems</span>
            </div>
            {/* Apotheca Glasshouse button */}
            <Button
              size="sm"
              variant="outline"
              onClick={() => setApothecaOpen(true)}
              className="bg-amber-950/50 border border-amber-500/40 text-amber-200 hover:bg-amber-900/50 text-xs px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Apotheca glasshouse</span>
              <CollectibleRune
                id="berkano_apotheca"
                runeId="berkano"
                symbol="ᛒ"
                name="Berkano"
                meaning="The birch goddess, botanical vitality & gentle healing"
                className="text-emerald-400"
              />
              <Badge className="bg-amber-500/20 text-amber-200 text-[9px] font-mono border-amber-400/40 ml-0.5">
                Brew ready
              </Badge>
            </Button>
          </div>
        </div>

        <MarketInteractiveScene
          activeTab={apothecaOpen ? 'apotheca' : activeTab}
          onSelect={(target) => {
            if (target === 'apotheca') {
              setApothecaOpen(true);
            } else {
              setActiveTab(target);
              setSearchQuery('');
            }
          }}
          className="mb-6"
        />

        <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); setSearchQuery(""); }} className="space-y-6">
          <TabsList className="mb-8 bg-zinc-950 border border-amber-900/40 p-1 rounded-xl w-full sm:w-auto flex md:hidden overflow-x-auto no-scrollbar">
            <TabsTrigger value="buy" className="rounded-lg text-xs font-bold font-serif py-2.5">
              <ShoppingBag className="w-4 h-4 mr-1.5 text-amber-400" /> Buy materials
              <CollectibleRune
                id="fehu_buy"
                runeId="fehu"
                symbol="ᚠ"
                name="Fehu"
                meaning="Wealth, mobile property, and abundance"
                className="ml-1.5"
              />
            </TabsTrigger>
            <TabsTrigger value="sell" className="rounded-lg text-xs font-bold font-serif py-2.5">
              <Coins className="w-4 h-4 mr-1.5 text-green-400" /> Sell resources
              <CollectibleRune
                id="jera_sell"
                runeId="jera"
                symbol="ᛃ"
                name="Jera"
                meaning="Fruitful harvest and reward for labor"
                className="ml-1.5"
              />
            </TabsTrigger>
            <TabsTrigger value="mystic-shop" className="rounded-lg text-xs font-bold font-serif py-2.5">
              <Package className="w-4 h-4 mr-1.5 text-pink-400" /> Mystic bazaar
              <CollectibleRune
                id="perthro_mystic"
                runeId="perthro"
                symbol="ᛈ"
                name="Perthro"
                meaning="Mystery, fate, and occult chance"
                className="ml-1.5"
              />
            </TabsTrigger>
          </TabsList>

          {/* MYSTIC SHOP TAB */}
          <TabsContent value="mystic-shop" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* MYSTIC BAZAAR HERO HEADER BANNER */}
            <div className="relative h-52 md:h-64 rounded-2xl overflow-hidden border border-emerald-500/40 shadow-2xl flex items-end">
              <Image
                src="/images/headers/mystic-bazaar-header.jpg"
                alt="Mystic Bazaar Card Shop"
                fill
                priority
                className="object-cover brightness-90 select-none pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
              <div className="p-6 relative z-10 space-y-2">
                <Badge className="bg-amber-950/90 border border-amber-500/40 text-amber-200 font-semibold text-[10px] tracking-wide mb-1">
                  Mystic bazaar • Cards of fate
                </Badge>
                <h2 className="font-medieval text-2xl sm:text-4xl text-amber-300 tracking-wide drop-shadow-md">
                  Mystic bazaar
                </h2>
                <p className="text-xs sm:text-sm text-zinc-200 max-w-2xl leading-relaxed drop-shadow-sm">
                  Unlock daily mystic chests, collect mystery cards, and unlock legendary realm blueprint tiles.
                </p>
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <Badge className="bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono font-bold px-2.5 py-1 backdrop-blur-sm">
                    Mystic chests
                  </Badge>
                  <Badge className="bg-amber-950/90 border border-amber-500/40 text-amber-300 text-[10px] font-mono font-bold px-2.5 py-1 backdrop-blur-sm">
                    Card packs
                  </Badge>
                </div>
              </div>
            </div>

            {/* Silkroad-style Royal Mint: Globally serialized #1–10 ultra-rare relics */}
            <RoyalMintCard />

            {/* BENTO ROW 1 — Owned Packs & Mystic Chests */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left: Owned Packs Section (lg:col-span-7) */}
              <div className="lg:col-span-7 flex flex-col gap-4 bg-gradient-to-b from-amber-950/30 via-zinc-950 to-zinc-950 p-5 sm:p-6 rounded-2xl border-2 border-amber-500/40 shadow-2xl">
                <div className="space-y-4 flex flex-col flex-1">
                  <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-amber-900/30">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">📦</span>
                      <div>
                        <h3 className="text-xl sm:text-2xl font-bold text-amber-300 font-serif">
                          Owned packs ({ownedPacksList.length})
                        </h3>
                        <p className="text-xs text-zinc-400 font-serif">
                          Scratch cards to reveal matching symbols and claim mystery cards
                        </p>
                      </div>
                    </div>
                    {ownedPacksList.length > 0 && (
                      <Badge className="bg-amber-950/90 border border-amber-500/50 text-amber-300 text-xs font-mono font-bold px-3 py-1 shadow-md">
                        Ready to unpack ✨
                      </Badge>
                    )}
                  </div>

                  {ownedPacksList.length === 0 ? (
                    <div className="p-5 sm:p-6 rounded-2xl border border-amber-500/25 bg-zinc-950/80 flex flex-col justify-between gap-5 my-auto shadow-inner">
                      <div className="flex items-start sm:items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-3xl shrink-0 shadow-inner">
                          <span>🃏</span>
                        </div>
                        <div>
                          <h4 className="text-base font-bold text-amber-300 font-serif mb-1">Mystic scratch card workshop</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            No packs waiting in your inventory. Claim free gifts from the chests on the right or purchase booster packs below to scratch and reveal mystery creatures.
                          </p>
                        </div>
                      </div>

                      {/* Card Rarity Showcase preview */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-center text-xs font-mono">
                        <div className="p-2.5 bg-zinc-900/80 rounded-xl border border-zinc-800">
                          <span className="text-zinc-400 text-[10px] block font-sans">Common</span>
                          <span className="text-zinc-300 font-bold">50% chance</span>
                        </div>
                        <div className="p-2.5 bg-blue-950/40 rounded-xl border border-blue-500/30">
                          <span className="text-blue-300 text-[10px] block font-sans">Rare</span>
                          <span className="text-blue-200 font-bold">30% chance</span>
                        </div>
                        <div className="p-2.5 bg-purple-950/40 rounded-xl border border-purple-500/30">
                          <span className="text-purple-300 text-[10px] block font-sans">Epic</span>
                          <span className="text-purple-200 font-bold">15% chance</span>
                        </div>
                        <div className="p-2.5 bg-amber-950/50 rounded-xl border border-amber-500/40 shadow-sm">
                          <span className="text-amber-300 text-[10px] block font-sans">Mythic</span>
                          <span className="text-amber-200 font-bold">5% jackpot</span>
                        </div>
                      </div>

                      <div className="p-3 bg-gradient-to-r from-amber-950/40 via-zinc-900 to-zinc-950 rounded-xl border border-amber-500/30 flex items-center justify-between text-xs font-serif">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-400" />
                          <span className="text-zinc-300">Scratch 3 matching glyphs to win full card drops!</span>
                        </div>
                        <span className="text-amber-400 font-mono text-[10px] font-bold">Guaranteed drop</span>
                      </div>
                    </div>
                  ) : (
                    <div className={cn(
                      "grid gap-4 pt-2",
                      groupedOwnedPacks.length === 1 ? "grid-cols-1 max-w-sm mx-auto" : "grid-cols-1 sm:grid-cols-2"
                    )}>
                      {groupedOwnedPacks.map((group, index) => {
                        const meta = getOwnedPackMeta(group.latestPack);
                        const currentPackToOpen = group.packs[0] || group.latestPack;

                        return (
                          <Card
                            key={group.key}
                            style={{ animationDelay: `${index * 60}ms` }}
                            onClick={() => {
                              if (!currentPackToOpen) return;
                              hapticSuccess();
                              setOpeningPack({
                                ...currentPackToOpen.packData,
                                ownedPackId: currentPackToOpen.id,
                                packTypeId: currentPackToOpen.packTypeId,
                                packTitle: currentPackToOpen.packTitle,
                              });
                            }}
                            className={cn(
                              "bg-gradient-to-b transition-all duration-300 group flex flex-col justify-between relative overflow-hidden animate-in fade-in slide-in-from-bottom-3 cursor-pointer hover:scale-[1.02] shadow-xl min-h-[400px] w-full",
                              meta.gradient,
                              meta.cardBorder
                            )}
                          >
                            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-40 pointer-events-none" />

                            <div>
                              <CardHeader className="text-center relative z-10 pb-2 pt-4">
                                <CardTitle className={cn("text-lg font-bold font-serif tracking-wide truncate", meta.titleColor)}>
                                  {meta.cleanTitle}
                                </CardTitle>
                                <CardDescription className={cn("text-[10px] font-mono font-bold tracking-wider", meta.subColor)}>
                                  {group.shortLabel || 'Card pack'}
                                </CardDescription>
                              </CardHeader>

                              <CardContent className="text-center relative z-10 space-y-3 px-3">
                                <div className="relative w-28 h-36 sm:w-32 sm:h-40 mx-auto">
                                  <div className={cn(
                                    "relative w-full h-full rounded-2xl overflow-hidden shadow-2xl border-2 transition-all duration-500 group-hover:scale-105 group-hover:rotate-1 group-hover:-translate-y-1",
                                    meta.packBorder
                                  )}>
                                    <Image
                                      src={meta.image}
                                      alt={meta.cleanTitle}
                                      fill
                                      sizes="(max-width: 768px) 140px, 160px"
                                      className="object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                                  </div>

                                  {group.count > 1 && (
                                    <div className="absolute -top-2 -right-2 z-30 bg-amber-500 text-zinc-950 font-bold text-xs px-2 py-0.5 rounded-full shadow-md border border-amber-200 flex items-center gap-1 tabular-nums">
                                      <span>x{group.count}</span>
                                    </div>
                                  )}
                                </div>

                                <p className="text-xs text-zinc-300 leading-snug line-clamp-2 px-1">
                                  Tap to begin scratching cards and reveal 3 matching symbols to win!
                                </p>
                              </CardContent>
                            </div>

                            <CardFooter className="pt-2 pb-4 relative z-10">
                              <Button
                                className={cn(
                                  "w-full h-11 text-xs font-bold rounded-xl shadow-md transition-all",
                                  meta.btnColor
                                )}
                              >
                                {group.count > 1 ? `Unpack (x${group.count})` : "Unpack now"}
                              </Button>
                            </CardFooter>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Free Mystic Chests Section (lg:col-span-5) */}
              <div className="lg:col-span-5 flex flex-col gap-4 bg-zinc-950/90 p-5 sm:p-6 rounded-2xl border border-amber-900/40 shadow-xl h-full">
                <div className="flex flex-col flex-1 h-full">
                  <div className="flex items-center gap-3 mb-4 pb-3 border-b border-amber-900/30 shrink-0">
                    <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-500/35 flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4 text-amber-300" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-amber-400 font-serif">Mystic chests</h3>
                      <p className="text-xs text-zinc-400">Daily and recurring free gifts</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 items-stretch">
                    {FREE_PACK_TYPES.map((pack, index) => {
                      const onCooldown = isPackOnCooldown(pack);
                      const remaining = getCooldownRemaining(pack);

                      let isUnlocking = false;
                      let unlockRemaining = "";
                      let canClaimMystery = false;
                      let mysteryStarted = false;
                      
                      if (pack.cooldownType === 'mystery' && !onCooldown) {
                        const unlockStarted = unlockStartTimestamps[pack.id];
                        if (unlockStarted) {
                          mysteryStarted = true;
                          const diff = currentTime - unlockStarted;
                          const remainingMs = 3 * 60 * 60 * 1000 - diff;
                          if (remainingMs > 0) {
                            isUnlocking = true;
                            const totalSeconds = Math.floor(remainingMs / 1000);
                            const hours = Math.floor(totalSeconds / 3600);
                            const minutes = Math.floor((totalSeconds % 3600) / 60);
                            const seconds = totalSeconds % 60;
                            unlockRemaining = hours > 0 ? `${hours}h ${minutes}m ${seconds}s` : `${minutes}m ${seconds}s`;
                          } else {
                            canClaimMystery = true;
                          }
                        }
                      }
                      
                      const isButtonDisabled = onCooldown || isProcessing || isUnlocking;
                      let buttonLabel = onCooldown ? "Claimed" : (isProcessing ? "Processing..." : `Claim free ${pack.shortLabel.toLowerCase()}`);
                      
                      if (pack.cooldownType === 'mystery' && !onCooldown && !isProcessing) {
                        if (!mysteryStarted) {
                          buttonLabel = "Start unlock (3h)";
                        } else if (isUnlocking) {
                          buttonLabel = `Unlocking... (${unlockRemaining})`;
                        } else if (canClaimMystery) {
                          buttonLabel = "Claim mystery chest!";
                        }
                      }

                      const isDaily = pack.id === 'free_daily';
                      const isMystery = pack.id === 'free_mystery';
                      const isWeekly = pack.id === 'free_weekly';

                      const cardTheme = isDaily
                        ? {
                            border: "border-emerald-800/50 hover:border-emerald-500/60",
                            gradient: "from-emerald-950/25 via-[#15100c] to-zinc-950",
                            title: "text-emerald-300",
                            sub: "text-emerald-400/80",
                            btn: "btn-primary-cta",
                            rarity: "uncommon" as const
                          }
                        : isMystery
                        ? {
                            border: "border-purple-800/50 hover:border-purple-500/60",
                            gradient: "from-purple-950/25 via-[#15100c] to-zinc-950",
                            title: "text-purple-300",
                            sub: "text-purple-400/80",
                            btn: "btn-primary-cta",
                            rarity: "epic" as const
                          }
                        : isWeekly
                        ? {
                            border: "border-blue-800/50 hover:border-blue-500/60",
                            gradient: "from-blue-950/25 via-[#15100c] to-zinc-950",
                            title: "text-blue-300",
                            sub: "text-blue-400/80",
                            btn: "btn-primary-cta",
                            rarity: "rare" as const
                          }
                        : {
                            border: "border-amber-700/50 hover:border-amber-500/70",
                            gradient: "from-amber-950/30 via-[#15100c] to-zinc-950",
                            title: "text-amber-300",
                            sub: "text-amber-400/80",
                            btn: "btn-primary-cta",
                            rarity: "legendary" as const
                          };

                      return (
                        <Card
                          key={pack.id}
                          style={{ animationDelay: `${index * 75}ms`, animationFillMode: 'backwards' }}
                          className={cn(
                            "bg-gradient-to-b transition-all duration-300 group flex flex-col justify-between relative overflow-hidden p-4 border-2 rounded-2xl flex-1 shadow-md hover:scale-[1.01]",
                            cardTheme.gradient,
                            cardTheme.border,
                            onCooldown && "opacity-70 saturate-75"
                          )}
                        >
                          <div className="flex-1 flex flex-col justify-between">
                            <div className="text-center pb-1">
                              <h4 className={cn("text-sm font-bold font-serif leading-tight", cardTheme.title)}>
                                {pack.title}
                              </h4>
                              <p className={cn("text-[10px] font-mono font-bold mt-0.5 tracking-wide normal-case", cardTheme.sub)}>
                                {pack.shortLabel}
                              </p>
                            </div>
                            
                            {/* Treasure chest image */}
                            <div className="relative w-full h-28 sm:h-32 mx-auto flex items-center justify-center my-2">
                              <TreasureChestVisual
                                state={onCooldown ? 'claimed' : isUnlocking ? 'opening' : 'ready'}
                                rarity={cardTheme.rarity}
                                tierLabel={pack.shortLabel}
                                hideLabels={true}
                                className="w-full h-full bg-transparent border-0 p-0 shadow-none"
                              />
                            </div>

                            {(onCooldown && remaining) ? (
                              <div className="text-[10px] font-semibold text-amber-400 bg-amber-950/50 py-1 px-2.5 rounded-full text-center border border-amber-900/40 font-mono my-1">
                                ⏱️ {remaining}
                              </div>
                            ) : (isUnlocking && unlockRemaining) ? (
                              <div className="text-[10px] font-semibold text-purple-300 bg-purple-950/50 py-1 px-2.5 rounded-full text-center border border-purple-900/40 font-mono my-1">
                                ⏳ {unlockRemaining}
                              </div>
                            ) : (
                              <div className="h-6 my-1" />
                            )}
                          </div>

                          <div className="mt-auto pt-2 space-y-1.5">
                            {isMystery && isUnlocking && skeletonKeyCount > 0 && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleSkeletonKeyUnlock(pack.id)}
                                disabled={isProcessing}
                                className="w-full h-8 text-[11px] font-bold rounded-xl border-amber-500/40 bg-amber-950/50 hover:bg-amber-900/50 text-amber-200"
                              >
                                Use skeleton key ({skeletonKeyCount} left)
                              </Button>
                            )}
                            <Button 
                              className={cn(
                                "w-full h-10 text-xs font-bold font-serif normal-case rounded-xl transition-all shadow-md",
                                isButtonDisabled
                                  ? "bg-zinc-800 text-zinc-500 border border-zinc-700/50 cursor-not-allowed shadow-none"
                                  : cardTheme.btn
                              )}
                              onClick={() => handleBuyPack(pack)}
                              disabled={isButtonDisabled}
                            >
                              {buttonLabel}
                            </Button>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* BENTO ROW 2 — Paid Booster Card Packs */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-500/35 flex items-center justify-center shrink-0">
                  <Coins className="w-4 h-4 text-amber-300" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-amber-300 font-serif">Buy card packs</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {PACK_TYPES.map((pack, index) => {
                  const packImg = (pack as any).image || (pack.id === 'starter' ? '/images/packs/drift-pack.jpg' : pack.id === 'vault' ? '/images/packs/vault-pack.jpg' : '/images/packs/crown-pack.jpg');
                  const isCrown = pack.id === 'crown';
                  const isVault = pack.id === 'vault';
                  
                  return (
                    <Card key={pack.id} className={cn(
                      "bg-zinc-950 transition-all duration-200 shadow-xl group flex flex-col justify-between relative overflow-hidden rounded-2xl border",
                      isCrown 
                        ? "border-amber-700/50 hover:border-amber-500/70" 
                        : isVault
                        ? "border-purple-700/40 hover:border-purple-500/60"
                        : "border-cyan-700/40 hover:border-cyan-500/60"
                    )}>
                      <div className={cn(
                        "absolute inset-0 bg-gradient-to-b opacity-40 pointer-events-none",
                        isCrown ? "from-amber-600/20 to-transparent" : isVault ? "from-purple-600/20 to-transparent" : "from-cyan-600/20 to-transparent"
                      )} />
                      <div>
                        <CardHeader className="text-center relative z-10 pb-2 pt-5">
                          <CardTitle className={cn(
                            "text-xl font-bold font-serif tracking-wide",
                            isCrown ? "text-amber-300" : isVault ? "text-purple-300" : "text-cyan-300"
                          )}>
                            {pack.title}
                          </CardTitle>
                          <CardDescription className={cn(
                            "text-xs font-mono font-bold tracking-wider",
                            isCrown ? "text-amber-200/80" : isVault ? "text-purple-200/80" : "text-cyan-200/80"
                          )}>
                            {pack.shortLabel}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="text-center relative z-10 space-y-3 px-4">
                          <div className={cn(
                            "relative w-32 h-44 sm:w-36 sm:h-48 mx-auto rounded-2xl overflow-hidden shadow-lg border transition-transform duration-300 group-hover:scale-[1.03]",
                            isCrown ? "border-amber-500/50" : isVault ? "border-purple-500/40" : "border-cyan-500/40"
                          )}>
                            <Image
                              src={packImg}
                              alt={pack.title}
                              fill
                              sizes="(max-width: 768px) 140px, 160px"
                              className="object-cover"
                              priority={index === 0}
                            />
                            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                          </div>
                          <p className="text-xs text-zinc-300 px-2 line-clamp-2 min-h-[32px] leading-snug">
                            {pack.description}
                          </p>
                        </CardContent>
                      </div>
                      <CardFooter className="relative z-10 pb-5 pt-2">
                        <Button 
                          className="btn-primary-cta w-full h-11 text-sm font-bold rounded-xl shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={() => handleBuyPack(pack)}
                          disabled={(pack.currency === 'gems' ? gemBalance < pack.price : goldBalance < pack.price) || isProcessing}
                        >
                          {isProcessing ? "Processing..." : `Buy for ${pack.currency === 'gems' ? `${pack.price} gems` : `${formatGold(pack.price)} gold`}`} 
                          {pack.currency === 'gems' ? <Gem className="w-4 h-4 ml-1.5 text-pink-200" /> : <Coins className="w-4 h-4 ml-1.5 text-amber-200" />}
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          {/* BUY TAB */}
          <TabsContent value="buy" className="space-y-6">
            {/* BUY MATERIALS HERO HEADER BANNER */}
            <div className="relative h-60 md:h-72 rounded-2xl overflow-hidden border border-amber-500/40 shadow-2xl flex items-end">
              <Image
                src="/images/headers/market-buy-header.jpg"
                alt="Royal Material Exchange"
                fill
                priority
                className="object-cover brightness-90 select-none pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
              <div className="p-6 relative z-10 space-y-2">
                <Badge className="bg-amber-950/90 border border-amber-500/40 text-amber-200 font-semibold text-[10px] tracking-wide mb-1">
                  Royal trade warehouse • Material commerce
                </Badge>
                <h2 className="font-medieval text-2xl sm:text-4xl text-amber-300 tracking-wide drop-shadow-md">
                  Royal material exchange
                </h2>
                <p className="text-xs sm:text-sm text-zinc-200 max-w-2xl leading-relaxed italic drop-shadow-sm">
                  Purchase essential construction timber, quarry stone, refined iron, and magical essences for kingdom realm building.
                </p>
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <Badge className="bg-amber-950/90 border border-amber-500/50 text-amber-300 text-[10px] font-mono font-bold px-2.5 py-1 backdrop-blur-sm">
                    🪵 Construction Timber & Planks
                  </Badge>
                  <Badge className="bg-amber-950/90 border border-amber-500/50 text-amber-300 text-[10px] font-mono font-bold px-2.5 py-1 backdrop-blur-sm">
                    ⛏️ Quarry Stone & Refined Iron
                  </Badge>
                  <Badge className="bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-[10px] font-mono font-bold px-2.5 py-1 backdrop-blur-sm">
                    ⚡ Instant Delivery to Vault
                  </Badge>
                </div>
              </div>
            </div>
            {/* Search, Filter & Sort Controls */}
            <div className="flex flex-col md:flex-row gap-4 bg-zinc-900 p-4 rounded-xl border border-zinc-800/60">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <Input
                  type="text"
                  placeholder="Search standard materials..."
                  className="bg-zinc-950 border-zinc-700 focus:border-amber-500 text-white pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 w-full md:w-auto">
                <div className="relative w-full sm:w-auto">
                  <select
                    value={filterBy}
                    onChange={(e) => setFilterBy(e.target.value)}
                    className="w-full sm:w-auto appearance-none bg-zinc-950 border border-zinc-700 text-zinc-200 rounded-lg pl-3 pr-8 py-2 text-sm focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    <option value="all">All items</option>
                    <option value="owned">Owned only</option>
                    <option value="unowned">Not owned only</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400/70" />
                </div>

                <div className="relative w-full sm:w-auto">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full sm:w-auto appearance-none bg-zinc-950 border border-zinc-700 text-zinc-200 rounded-lg pl-3 pr-8 py-2 text-sm focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    <option value="name-asc">Name (A-Z)</option>
                    <option value="name-desc">Name (Z-A)</option>
                    <option value="price-asc">Price (low to high)</option>
                    <option value="price-desc">Price (high to low)</option>
                    <option value="owned-desc">Most owned</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400/70" />
                </div>

                <Button
                  onClick={handleLiquidateSurplus}
                  disabled={isProcessing}
                  variant="outline"
                  className="w-full sm:w-auto h-9 px-3 text-xs font-bold border-amber-500/40 bg-amber-950/30 hover:bg-amber-900/40 text-amber-200 rounded-lg flex items-center justify-center gap-1.5 transition-all"
                  title="Sell materials above 50 reserve"
                >
                  <Coins className="w-3.5 h-3.5 text-amber-400" /> Liquidate surplus
                </Button>
              </div>
            </div>

            {filteredAndSortedMaterials.length === 0 ? (
              <div className="text-center py-12 text-zinc-500">
                No materials match the selected filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedMaterials.map((material, index) => (
                  <Card key={material.id} style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }} className="bg-zinc-900 border-zinc-800 hover:border-amber-500/50 transition-all duration-300 shadow-lg group h-full flex flex-col animate-in fade-in slide-in-from-bottom-4">
                    <CardHeader className="pb-3 border-b border-zinc-800 bg-zinc-900 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Package className="w-16 h-16 text-amber-500" />
                      </div>
                      <CardTitle className="flex items-center justify-between z-10">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl bg-zinc-950 border border-amber-900/40 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                            <Image src={material.image} alt={material.name} width={40} height={40} className="object-contain p-1 drop-shadow" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xl font-bold text-amber-100">{material.name}</span>
                            <span className="text-xs text-zinc-400 font-normal">{material.description}</span>
                          </div>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4 flex-1">
                      <div className="flex justify-between items-center text-sm text-zinc-400 bg-zinc-950 p-2 rounded-lg">
                        <span>In Inventory:</span>
                        <span className="font-mono text-white font-bold">{getInventoryQuantity(material.id)}</span>
                      </div>

                      {/* 1-Tap Quick Quantity Multiplier Pills */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-zinc-500 tracking-wider">
                          <span>Quantity</span>
                          <div className="flex gap-1">
                            {[1, 5, 10, 50].map((qty) => (
                              <button
                                key={qty}
                                type="button"
                                onClick={() => handleQuantityChange(material.id, String(qty))}
                                className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-all ${
                                  (quantities[material.id] || 0) === qty
                                    ? 'bg-amber-500 text-black font-extrabold border-amber-400 shadow-sm'
                                    : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-amber-500/40 hover:text-white'
                                }`}
                              >
                                {qty}x
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-end gap-3">
                          <div className="flex-1">
                            <Input
                              type="number"
                              min="0"
                              placeholder="0"
                              className="bg-zinc-950 border-zinc-700 focus:border-amber-500 text-lg font-mono text-center"
                              value={quantities[material.id] || ''}
                              onChange={(e) => handleQuantityChange(material.id, e.target.value)}
                            />
                          </div>
                          <div className="flex-1 text-right">
                            <label className="text-[10px] font-bold text-zinc-500 tracking-wider">Total Cost</label>
                            <div className="text-lg font-bold text-amber-500 font-mono flex items-center justify-end gap-1 h-10">
                              {(quantities[material.id] || 0) * material.buyPrice} <Coins className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-2">
                      <Button
                        className="w-full bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/30 text-white font-serif font-bold text-sm tracking-wide h-12 shadow-lg shadow-emerald-950/40 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                        onClick={() => handleBuy(material)}
                        disabled={goldBalance < (quantities[material.id] || 1) * material.buyPrice || (quantities[material.id] || 1) <= 0 || isProcessing}
                      >
                        {isProcessing ? "Processing..." : "Buy"}
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* SELL TAB */}
          <TabsContent value="sell" className="space-y-6">
            {/* SELL RESOURCES HERO HEADER BANNER */}
            <div className="relative h-60 md:h-72 rounded-2xl overflow-hidden border border-emerald-500/40 shadow-2xl flex items-end">
              <Image
                src="/images/headers/market-sell-header.jpg"
                alt="Royal treasury trade post"
                fill
                priority
                className="object-cover brightness-90 select-none pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
              <div className="p-6 relative z-10 space-y-2">
                <Badge className="bg-emerald-600 text-black font-extrabold text-[9px] tracking-wider mb-1">
                  💰 Royal harvest treasury • Resource liquidation
                </Badge>
                <h2 className="font-medieval text-2xl sm:text-4xl text-amber-300 tracking-wide drop-shadow-md">
                  Royal treasury trade post
                </h2>
                <p className="text-xs sm:text-sm text-zinc-200 max-w-2xl leading-relaxed italic drop-shadow-sm">
                  Liquidate excess kingdom crops, surplus minerals, and rare monster trophies for instant gold into your treasury.
                </p>
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <Badge className="bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-[10px] font-mono font-bold px-2.5 py-1 backdrop-blur-sm">
                    🌾 Surplus crops & food goods
                  </Badge>
                  <Badge className="bg-amber-950/90 border border-amber-500/50 text-amber-300 text-[10px] font-mono font-bold px-2.5 py-1 backdrop-blur-sm">
                    💎 Rare minerals & essences
                  </Badge>
                  <Badge className="bg-purple-950/90 border border-purple-500/50 text-purple-300 text-[10px] font-mono font-bold px-2.5 py-1 backdrop-blur-sm">
                    💰 100% guaranteed gold yield
                  </Badge>
                </div>
              </div>
            </div>
            {/* Search, Filter & Sort Controls */}
            <div className="flex flex-col md:flex-row gap-4 bg-zinc-900 p-4 rounded-xl border border-zinc-800/60">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <Input
                  type="text"
                  placeholder="Search resources..."
                  className="bg-zinc-950 border-zinc-700 focus:border-green-500 text-white pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 w-full md:w-auto">
                <div className="relative w-full sm:w-auto">
                  <select
                    value={filterBy}
                    onChange={(e) => setFilterBy(e.target.value)}
                    className="w-full sm:w-auto appearance-none bg-zinc-950 border border-zinc-700 text-zinc-200 rounded-lg pl-3 pr-8 py-2 text-sm focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    <option value="all">All items</option>
                    <option value="owned">Owned only</option>
                    <option value="unowned">Not owned only</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400/70" />
                </div>

                <div className="relative w-full sm:w-auto">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full sm:w-auto appearance-none bg-zinc-950 border border-zinc-700 text-zinc-200 rounded-lg pl-3 pr-8 py-2 text-sm focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    <option value="name-asc">Name (A-Z)</option>
                    <option value="name-desc">Name (Z-A)</option>
                    <option value="price-asc">Price (low to high)</option>
                    <option value="price-desc">Price (high to low)</option>
                    <option value="owned-desc">Most owned</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400/70" />
                </div>

                <Button
                  onClick={handleLiquidateSurplus}
                  disabled={isProcessing}
                  variant="outline"
                  className="w-full sm:w-auto h-9 px-3 text-xs font-bold border-amber-500/40 bg-amber-950/30 hover:bg-amber-900/40 text-amber-200 rounded-lg flex items-center justify-center gap-1.5 transition-all"
                  title="Sell materials above 50 reserve"
                >
                  <Coins className="w-3.5 h-3.5 text-amber-400" /> Liquidate surplus
                </Button>
              </div>
            </div>

            {filteredAndSortedMaterials.length === 0 ? (
              <div className="text-center py-12 text-zinc-500">
                No materials match the selected filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedMaterials.map((material, index) => (
                  <Card key={material.id} style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }} className="bg-zinc-900 border-zinc-800 hover:border-green-500/50 transition-all duration-300 shadow-lg group h-full flex flex-col animate-in fade-in slide-in-from-bottom-4">
                    <CardHeader className="pb-3 border-b border-zinc-800 bg-zinc-900 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <TrendingUp className="w-16 h-16 text-green-500" />
                      </div>
                      <CardTitle className="flex items-center justify-between z-10">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl bg-zinc-950 border border-amber-900/40 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                            <Image src={material.image} alt={material.name} width={40} height={40} className="object-contain p-1 drop-shadow" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xl font-bold text-zinc-100">{material.name}</span>
                            <span className="text-xs text-zinc-400 font-normal">{material.description}</span>
                          </div>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4 flex-1">
                      <div className="flex justify-between items-center text-sm text-zinc-400 bg-zinc-950 p-2 rounded-lg">
                        <span>Available for sale:</span>
                        <span className="font-mono text-white font-bold">{getInventoryQuantity(material.id)}</span>
                      </div>

                      {/* 1-Tap Quick Quantity Multiplier Pills for Selling */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
                          <span>Quantity</span>
                          <div className="flex gap-1">
                            {[1, 5, 10].map((qty) => (
                              <button
                                key={qty}
                                type="button"
                                onClick={() => handleQuantityChange(material.id, String(Math.min(qty, getInventoryQuantity(material.id))))}
                                disabled={getInventoryQuantity(material.id) < qty}
                                className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-all ${
                                  (quantities[material.id] || 0) === qty
                                    ? 'bg-emerald-500 text-black font-extrabold border-emerald-400 shadow-sm'
                                    : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-emerald-500/40 hover:text-white disabled:opacity-40 disabled:hover:border-zinc-800'
                                }`}
                              >
                                {qty}x
                              </button>
                            ))}
                            {getInventoryQuantity(material.id) > 0 && (
                              <button
                                type="button"
                                onClick={() => handleQuantityChange(material.id, String(getInventoryQuantity(material.id)))}
                                className="text-[10px] font-mono px-2 py-0.5 rounded border bg-emerald-950/80 border-emerald-500/40 text-emerald-300 font-bold hover:bg-emerald-900 shadow-sm transition-all"
                              >
                                Max ({getInventoryQuantity(material.id)})
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex items-end gap-3">
                          <div className="flex-1">
                            <Input
                              type="number"
                              min="0"
                              max={getInventoryQuantity(material.id)}
                              placeholder="0"
                              className="bg-zinc-950 border-zinc-700 focus:border-green-500 text-lg font-mono text-center"
                              value={quantities[material.id] || ''}
                              onChange={(e) => handleQuantityChange(material.id, e.target.value)}
                            />
                          </div>
                          <div className="flex-1 text-right">
                            <label className="text-[10px] font-bold text-zinc-400">Total value</label>
                            <div className="text-lg font-bold text-green-400 font-mono flex items-center justify-end gap-1 h-10">
                              {(quantities[material.id] || 0) * material.sellPrice} <Coins className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-2">
                      <Button
                        className="w-full bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/30 text-white font-serif font-bold text-sm tracking-wide h-12 shadow-lg shadow-emerald-950/40 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                        onClick={() => handleSell(material)}
                        disabled={getInventoryQuantity(material.id) < (quantities[material.id] || 1) || (quantities[material.id] || 1) <= 0 || isProcessing}
                      >
                        {isProcessing ? "Processing..." : "Sell"}
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}

            {/* Royal Collector & Surplus Gear Salvage */}
            <div className="mt-8 rounded-2xl border border-amber-700/35 bg-gradient-to-br from-amber-950/25 via-[#15100c] to-zinc-950 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-900/25">
                <div>
                  <h3 className="text-base font-bold font-serif text-amber-300">Royal collector & gear salvage</h3>
                  <p className="text-xs text-zinc-400">
                    Trade dungeon curios & trophies for Astral crystals, or salvage spare boots and robes for Iron ore.
                  </p>
                </div>
                {skeletonKeyCount > 0 && (
                  <Badge className="bg-amber-950/80 border border-amber-500/40 text-amber-200 text-xs font-mono self-start sm:self-auto">
                    {skeletonKeyCount} skeleton {skeletonKeyCount === 1 ? 'key' : 'keys'} (use on Mystery chest)
                  </Badge>
                )}
              </div>

              {ownedRelics.length === 0 && salvageableGear.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  No curios, trophies, or spare robes/boots in your vault right now. Defeat dungeon monsters or explore mystery events to find them.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {ownedRelics.map((relic) => (
                    <div key={relic.id} className="p-3.5 rounded-xl bg-zinc-950/80 border border-amber-800/35 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-amber-200 truncate">{relic.name}</p>
                        <p className="text-[11px] text-zinc-400 font-mono tabular-nums mt-0.5">
                          Owned: {getInventoryQuantity(relic.id)} • +{relic.goldReward}g, +{relic.crystalReward} crystal
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleExchangeRelic(relic)}
                        disabled={isProcessing}
                        className="btn-primary-cta h-8 px-3 text-xs shrink-0"
                      >
                        Trade
                      </Button>
                    </div>
                  ))}
                  {salvageableGear.map((item: any) => (
                    <div key={item.id} className="p-3.5 rounded-xl bg-zinc-950/80 border border-amber-800/35 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-amber-100 truncate">{item.name || item.id}</p>
                        <p className="text-[11px] text-zinc-400 font-mono tabular-nums mt-0.5">
                          Owned: {item.quantity} • +50g, +5 iron
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSalvageGear({ id: item.id, name: item.name || item.id })}
                        disabled={isProcessing}
                        className="h-8 px-3 text-xs border-amber-500/40 text-amber-200 hover:bg-amber-950/50 shrink-0"
                      >
                        Salvage
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {openingPack && (
        <PackOpeningModal 
          packData={openingPack}
          ownedPackId={openingPack.ownedPackId}
          onClose={() => {
            setOpeningPack(null)
            setOwnedPacksList(getOwnedPacks())
          }} 
          onClaimed={(isNew) => {
            setOwnedPacksList(getOwnedPacks())
            toast({
              title: isNew ? "New mythic" : "Card claimed",
              description: isNew ? "A new creature has been unlocked in your collection." : "It has been added to your Mythics collection."
            })
          }} 
        />
      )}
      {apothecaOpen && (
        <ApothecaModal
          open={apothecaOpen}
          onOpenChange={setApothecaOpen}
          onComplete={() => { fetchFreshCharacterStats(); }}
        />
      )}
    </div>
  )
}
