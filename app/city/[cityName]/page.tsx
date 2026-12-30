"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { ChevronLeft, ScrollText, TrendingUp, TrendingDown, Minus, Sword, Shield, FlaskConical, BookOpen, Sparkles, UtensilsCrossed, ShoppingBag, Flame, Compass, Beer } from "lucide-react"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getCityData, type CityLocation } from "@/lib/city-data"
import { getSettlementLore } from "@/lib/settlement-lore"
import { getCharacterStats } from "@/lib/character-stats-service"
import { TEXT_CONTENT } from "@/lib/text-content"
import { HabitFocusCard } from "@/components/kingdom/habit-focus-card"
import {
  SettlementInteractiveScene,
  type SettlementHotspot,
} from "@/components/locations/SettlementInteractiveScene"

import { FortuneTellerModal } from "@/components/fortune-teller-modal"
import { TownRiddleModal } from "@/components/minigames/TownRiddleModal"
import { PlankPuzzleModal } from "@/components/plank-puzzle-modal"
import { getLocalDateKey } from '@/lib/castle-service';

export default function CityPage() {
  const params = useParams()
  const [tarotOpen, setTarotOpen] = useState(false)
  const [riddleOpen, setRiddleOpen] = useState(false)
  const [labyrinthOpen, setLabyrinthOpen] = useState(false)
  const [playerLevel, setPlayerLevel] = useState(1)
  const [hoveredShopId, setHoveredShopId] = useState<string | null>(null)

  useEffect(() => {
    try {
      const stats = getCharacterStats()
      if (stats?.level) setPlayerLevel(stats.level)
    } catch {}
  }, [])

  if (!params) {
    return (
      <div className="container py-10" role="main" aria-label="city-error-section">
        <h1 className="text-2xl font-bold text-white">City Not Found</h1>
      </div>
    )
  }

  const cityName = params['cityName'] as string
  const cityData = getCityData(cityName)

  if (!cityName || !cityData) {
    return (
      <div className="container py-10 text-center text-white" role="main">
        <h1 className="text-2xl font-bold mb-4">City Not Found</h1>
        <Link href="/realm">
          <Button variant="outline" className="border-amber-800/20 text-amber-500">
            Return to Realm Map
          </Button>
        </Link>
      </div>
    )
  }

  const isMegapolis = cityName.toLowerCase().includes('megapolis')
  const settlementLore = getSettlementLore(
    isMegapolis ? 'megapolis' : 'city',
    cityData.name,
    playerLevel
  )

  // Map every city / megapolis shop to a glowing orb on the interactive 16:9 scene
  const cityHotspots: SettlementHotspot[] = (() => {
    if (isMegapolis) {
      const coords = [
        { x: 18, y: 58, icon: Sword },
        { x: 32, y: 46, icon: Shield },
        { x: 48, y: 60, icon: FlaskConical },
        { x: 62, y: 44, icon: BookOpen },
        { x: 76, y: 58, icon: Sparkles },
        { x: 86, y: 48, icon: UtensilsCrossed },
      ];
      return cityData.locations.map((loc, idx) => {
        const pos = coords[idx % coords.length] ?? { x: 50, y: 50, icon: ShoppingBag };
        return {
          id: loc.id,
          label: loc.name,
          subtitle: loc.subtitle,
          href: `/city/${params['cityName']}/${loc.id}`,
          icon: pos.icon,
          x: pos.x,
          y: pos.y,
        };
      });
    }

    const standardCoords: Record<string, { x: number; y: number; icon: any }> = {
      tavern: { x: 22, y: 56, icon: Beer },
      marketplace: { x: 44, y: 60, icon: ShoppingBag },
      'embers-anvil': { x: 66, y: 50, icon: Flame },
      'royal-stables': { x: 82, y: 60, icon: Compass },
    };

    return cityData.locations.map((loc, idx) => {
      const pos = standardCoords[loc.id] ?? {
        x: 24 + idx * 18,
        y: 54,
        icon: ShoppingBag,
      };
      return {
        id: loc.id,
        label: loc.name,
        subtitle: loc.subtitle,
        href: `/city/${params['cityName']}/${loc.id}`,
        icon: pos.icon,
        x: pos.x,
        y: pos.y,
      };
    });
  })();

  return (
    <div className="flex min-h-screen flex-col bg-black text-white pb-24 md:pb-12">
      <SettlementInteractiveScene
        kind={isMegapolis ? 'megapolis' : 'city'}
        title={cityData.name}
        subtitle={settlementLore.charterSubtitle}
        hotspots={cityHotspots}
        highlightedId={hoveredShopId}
        onHoverHotspot={setHoveredShopId}
        backHref="/realm"
        backLabel={TEXT_CONTENT.city.back}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Unified Bento Row: Valoreth Charter + Habit Focus Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <Card className="lg:col-span-5 rounded-2xl bg-zinc-950/95 border border-amber-900/35 shadow-xl flex flex-col justify-between">
            <CardContent className="p-5 flex flex-col justify-between gap-4 flex-1">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-amber-900/20">
                  <span className="inline-flex items-center gap-2 text-sm font-serif font-bold text-amber-300">
                    <ScrollText className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{settlementLore.specialtyLabel}</span>
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                    {settlementLore.chapterTitle}
                  </span>
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">
                  {settlementLore.specialtyNote}
                </p>
              </div>
              <div className="rounded-xl bg-zinc-900/70 border border-amber-900/25 p-3.5 text-xs text-zinc-300 leading-relaxed">
                {settlementLore.dispatch}
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-7 flex flex-col">
            <HabitFocusCard
              locationName={cityName}
              locationType={isMegapolis ? 'megapolis' : 'city'}
            />
          </div>
        </div>

        {(() => {
          const getAveragePriceAdjustment = (): number => {
            const materials = ['material-water', 'material-logs', 'material-stone', 'material-planks', 'material-stone-block', 'material-steel', 'material-crystal'];
            let total = 0;
            materials.forEach(id => {
              const dateStr = getLocalDateKey();
              const str = dateStr + id;
              let hash = 0;
              for (let i = 0; i < str.length; i++) {
                hash = str.charCodeAt(i) + ((hash << 5) - hash);
              }
              const percent = ((Math.abs(hash) % 31) - 15) / 100;
              total += percent;
            });
            return Math.round((total / materials.length) * 100);
          };

          return (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="city-locations-grid">
              {cityData.locations.map((location: CityLocation) => (
                <Link
                  key={location.id}
                  href={`/city/${params['cityName']}/${location.id}`}
                  aria-label={`Enter ${location.name}`}
                  className="block"
                  onMouseEnter={() => setHoveredShopId(location.id)}
                  onMouseLeave={() => setHoveredShopId(null)}
                >
                  <Card
                    className={`overflow-hidden bg-black border transition-all duration-300 cursor-pointer h-full ${
                      hoveredShopId === location.id
                        ? 'border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.28)] -translate-y-0.5'
                        : 'border-amber-800/25 hover:border-amber-500'
                    }`}
                    aria-label={`${location.name}-card`}
                  >
                    <div className="relative aspect-[3/2] w-full overflow-hidden bg-zinc-900 border-b border-amber-800/20">
                      <Image
                        src={location.image}
                        alt={location.name}
                        fill
                        className="object-cover transition-transform duration-500 hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        aria-label={`${location.name}-image`}
                      />
                    </div>
                    <CardHeader>
                      <CardTitle className="text-white flex items-center justify-between gap-2">
                        <span>{location.name}</span>
                        {location.id === 'marketplace' && (() => {
                          const avgTrend = getAveragePriceAdjustment();
                          return (
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                              avgTrend > 0 
                                ? 'bg-red-950/40 text-red-400 border-red-900/30' 
                                : avgTrend < 0 
                                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30' 
                                  : 'bg-zinc-950/40 text-zinc-400 border-zinc-900/30'
                            }`}>
                              {avgTrend > 0 ? <TrendingUp className="w-3 h-3" /> : avgTrend < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                              <span>{avgTrend > 0 ? `+${avgTrend}%` : `${avgTrend}%`} today</span>
                            </span>
                          );
                        })()}
                      </CardTitle>
                      <CardDescription className="text-zinc-400">{location.subtitle}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-zinc-300">{location.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}

              {/* Unique Featured Town Minigame Location Card */}
              {(() => {
                let hash = 0;
                const cName = cityName || 'citadel';
                for (let i = 0; i < cName.length; i++) {
                  hash = (hash << 5) - hash + cName.charCodeAt(i);
                  hash |= 0;
                }
                const mTypeIndex = Math.abs(hash) % 3;
                const assignedType = mTypeIndex === 0 ? 'fortune_teller' : mTypeIndex === 1 ? 'riddle' : 'plank_labyrinth';
                const todayStr = new Date().toDateString();
                const isMinigameDone = typeof window !== 'undefined' && localStorage.getItem(`town_minigame_${cName}_${assignedType}_${todayStr}`) === 'true';

                const minigameCardData = {
                  fortune_teller: {
                    name: "Fortune teller's shrine",
                    subtitle: "Quiet tarot chamber",
                    description: "Draw a daily card for a habit blessing and a modest pouch of gold.",
                    image: "/images/encounters/fortune_teller_sanctum_shop.png",
                    badge: isMinigameDone ? "Completed today" : "1/1 available",
                    action: () => setTarotOpen(true)
                  },
                  riddle: {
                    name: "Scholar's archive",
                    subtitle: "Valoreth riddle vault",
                    description: "Answer the daily Valoreth riddle to recover lost blueprints, XP, and gold.",
                    image: "/images/encounters/scholar_archive_shop.png",
                    badge: isMinigameDone ? "Completed today" : "1/1 available",
                    action: () => setRiddleOpen(true)
                  },
                  plank_labyrinth: {
                    name: "Craftsman's labyrinth",
                    subtitle: "Wooden plank puzzle",
                    description: "Slide the timber blocks free to earn gold and fresh building materials for your realm.",
                    image: "/images/encounters/craftsman_labyrinth_shop.png",
                    badge: isMinigameDone ? "Completed today" : "1/1 available",
                    action: () => setLabyrinthOpen(true)
                  }
                }[assignedType];

                return (
                  <Card 
                    onClick={() => {
                      if (!isMinigameDone) minigameCardData.action();
                    }}
                    className={`overflow-hidden bg-black border transition-colors cursor-pointer group ${
                      isMinigameDone ? 'border-amber-900/20 opacity-75' : 'border-amber-800/40 hover:border-amber-500'
                    }`}
                    aria-label={`${minigameCardData.name}-card`}
                  >
                    <div className="relative aspect-[3/2] w-full overflow-hidden bg-zinc-900 border-b border-amber-800/20">
                      <Image
                        src={minigameCardData.image}
                        alt={minigameCardData.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      <div className="absolute top-2 right-2 z-10">
                        <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border shadow-lg ${
                          isMinigameDone ? 'bg-zinc-950/90 text-zinc-400 border-zinc-700' : 'bg-amber-500/90 text-zinc-950 border-amber-300 font-mono animate-pulse'
                        }`}>
                          {minigameCardData.badge}
                        </span>
                      </div>
                    </div>
                    <CardHeader>
                      <CardTitle className="text-white flex items-center justify-between gap-2">
                        <span>{minigameCardData.name}</span>
                      </CardTitle>
                      <CardDescription className="text-zinc-400">{minigameCardData.subtitle}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-zinc-300">{minigameCardData.description}</p>
                    </CardContent>
                  </Card>
                );
              })()}
            </div>
          );
        })()}
      </main>

      {/* Daily Town Minigame Modals */}
      {tarotOpen && <FortuneTellerModal open={tarotOpen} onOpenChange={setTarotOpen} x={0} y={0} tileId="town-tarot" />}
      {riddleOpen && <TownRiddleModal isOpen={riddleOpen} onClose={() => setRiddleOpen(false)} />}
      {labyrinthOpen && <PlankPuzzleModal isOpen={labyrinthOpen} onClose={() => setLabyrinthOpen(false)} onComplete={() => setLabyrinthOpen(false)} />}
    </div>
  )
}