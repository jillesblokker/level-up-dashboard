'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Image from "next/image"
import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Building, ShoppingBag, Swords, Home, Ship, ArrowRight, ScrollText } from "lucide-react"
import Link from "next/link"
import { setUserPreference } from '@/lib/user-preferences-manager'
import { TEXT_CONTENT } from '@/lib/text-content'
import { HeaderSection } from "@/components/HeaderSection"
import { HabitFocusCard } from "@/components/kingdom/habit-focus-card"
import { getResolvedLocationName } from "@/lib/location-names"
import {
  SettlementInteractiveScene,
  type SettlementHotspot,
} from "@/components/locations/SettlementInteractiveScene"
import { getSettlementLore, type SettlementLore } from "@/lib/settlement-lore"
import { getCharacterStats } from "@/lib/character-stats-service"
import { SwordLoader } from '@/components/ui/sword-loader'

interface TownData {
  name: string
  description: string
  type: 'town'
  locations: {
    id: string
    name: string
    description: string
    icon: string
    image: string
  }[]
}

const defaultTownData: TownData = {
  name: TEXT_CONTENT.town.name,
  type: 'town',
  description: TEXT_CONTENT.town.description,
  locations: [
    {
      id: 'kingdom-marketplace',
      name: TEXT_CONTENT.town.locations.marketplace.name,
      description: TEXT_CONTENT.town.locations.marketplace.description,
      icon: 'ShoppingBag',
      image: '/images/locations/kingdom-marketplace.webp'
    },
    {
      id: 'the-dragons-rest',
      name: TEXT_CONTENT.town.locations.dragonsRest.name,
      description: TEXT_CONTENT.town.locations.dragonsRest.description,
      icon: 'Home',
      image: '/images/locations/the-dragons-rest-tavern.webp'
    },
    {
      id: 'royal-stables',
      name: TEXT_CONTENT.town.locations.stables.name,
      description: TEXT_CONTENT.town.locations.stables.description,
      icon: 'Swords',
      image: '/images/locations/royal-stables.webp'
    }
  ]
}

interface Props {
  slug: string
}

export default function TownClient({ slug }: Props) {
  const router = useRouter()
  const [townData, setTownData] = useState<TownData | null>(null)
  const [settlementLore, setSettlementLore] = useState<SettlementLore | null>(null)
  const [hoveredShopId, setHoveredShopId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const decodedSlug = decodeURIComponent(slug || '').trim();
    const isSettlement = decodedSlug.toLowerCase().includes('settlement') || decodedSlug.toLowerCase() === 'akercity';
    const resolvedName = getResolvedLocationName(isSettlement ? 'settlement' : 'town', decodedSlug);
    let level = 1;
    try {
      const stats = getCharacterStats();
      if (stats?.level) level = stats.level;
    } catch {}
    const lore = getSettlementLore(isSettlement ? 'settlement' : 'town', resolvedName, level);
    setSettlementLore(lore);

    if (isSettlement) {
      setTownData({
        name: resolvedName,
        type: 'town',
        description: lore.charterSubtitle,
        locations: [
          {
            id: 'kingdom-marketplace',
            name: lore.shopNames.marketplace,
            description: 'Barter frontier timber, provisions, and Ether cargo with passing Valoreth merchants.',
            icon: 'ShoppingBag',
            image: '/images/locations/kingdom-marketplace.webp'
          },
          {
            id: 'the-dragons-rest',
            name: lore.shopNames.tavern,
            description: 'Warm your boots by the stove, share frontier rumours, and hear what Castle Valoreth sent this week.',
            icon: 'Home',
            image: '/images/locations/the-dragons-rest-tavern.webp'
          },
          {
            id: 'royal-stables',
            name: lore.shopNames.stables,
            description: 'Hardy pack mules, sturdy riding ponies, and dry hay for travellers heading past the fog line.',
            icon: 'Swords',
            image: '/images/locations/royal-stables.webp'
          }
        ]
      });
    } else {
      setTownData({
        ...defaultTownData,
        name: resolvedName,
        description: lore.charterSubtitle,
        locations: [
          {
            id: 'kingdom-marketplace',
            name: lore.shopNames.marketplace,
            description: 'Honest bargains, fresh rations, and Ether-shipped supplies from Castle Valoreth.',
            icon: 'ShoppingBag',
            image: '/images/locations/kingdom-marketplace.webp'
          },
          {
            id: 'the-dragons-rest',
            name: lore.shopNames.tavern,
            description: 'A warm timber inn known for spiced broth, dry rooms, and quiet news from the capital.',
            icon: 'Home',
            image: '/images/locations/the-dragons-rest-tavern.webp'
          },
          {
            id: 'royal-stables',
            name: lore.shopNames.stables,
            description: 'Reliable riding horses and courier mounts kept ready for the Valoreth road.',
            icon: 'Swords',
            image: '/images/locations/royal-stables.webp'
          }
        ]
      });
    }
    setIsLoading(false);

    // Track that the user has visited a town for the "New Hero Journey"
    setUserPreference('onboarding_town_visited', 'true');
  }, [slug]);

  const handleVisitLocation = (locationId: string) => {
    router.push(`/town/${slug}/${locationId}`);
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <SwordLoader 
          size="lg" 
          label={`Approaching ${townData?.name || 'Settlement'}...`}
          sublabel="Stoking tavern hearth fires and preparing merchant stalls"
        />
      </div>
    )
  }

  if (!townData) {
    return null
  }

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'ShoppingBag':
        return <ShoppingBag className="h-8 w-8 text-amber-500" />
      case 'Home':
        return <Home className="h-8 w-8 text-amber-500" />
      case 'Swords':
        return <Swords className="h-8 w-8 text-amber-500" />
      default:
        return <Building className="h-8 w-8 text-amber-500" />
    }
  }

  const slugLower = String(slug || '').toLowerCase();
  const townKind = slugLower.includes('abbey')
    ? 'abbey'
    : slugLower.includes('settlement') || slugLower.includes('outpost') || slugLower === 'akercity'
      ? 'settlement'
      : 'town';

  const townHotspots: SettlementHotspot[] = (() => {
    const coords = [
      { x: 26, y: 58, icon: ShoppingBag },
      { x: 52, y: 50, icon: Home },
      { x: 78, y: 58, icon: Swords },
    ];
    return townData.locations.map((loc, idx) => {
      const pos = coords[idx % coords.length] ?? { x: 50, y: 52, icon: Building };
      return {
        id: loc.id,
        label: loc.name,
        subtitle: loc.description,
        href: `/town/${slug}/${loc.id}`,
        icon: pos.icon,
        x: pos.x,
        y: pos.y,
      };
    });
  })();

  return (
    <div className="flex min-h-screen flex-col bg-black text-white pb-24 md:pb-12">
      <SettlementInteractiveScene
        kind={townKind}
        title={townData.name}
        subtitle={townData.description}
        hotspots={townHotspots}
        highlightedId={hoveredShopId}
        onHoverHotspot={setHoveredShopId}
        onBack={() => router.push('/realm')}
        backLabel="Back to realm"
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Unified Bento Row: Valoreth Charter + Airship link on left, Habit Focus on right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {settlementLore && (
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
                  <div className="rounded-xl bg-zinc-900/70 border border-amber-900/25 p-3.5 text-xs text-zinc-300 leading-relaxed">
                    {settlementLore.dispatch}
                  </div>
                </div>

                {/* Integrated compact Airship trade route footer */}
                <div className="pt-3 border-t border-amber-900/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-amber-950/70 border border-amber-500/30 flex items-center justify-center shrink-0">
                      <Ship className="w-4 h-4 text-amber-300" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-serif font-bold text-amber-200 truncate">Airship trade route</p>
                      <p className="text-[11px] text-zinc-400 truncate">Reagents, parchment, apples &amp; crystals</p>
                    </div>
                  </div>
                  <Link href="/kingdom?tab=airship" className="w-full sm:w-auto shrink-0">
                    <Button size="sm" className="btn-primary-cta w-full sm:w-auto h-9 px-3.5 text-xs inline-flex items-center justify-center gap-1.5">
                      <span>Dispatch</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          <div className={settlementLore ? "lg:col-span-7 flex flex-col" : "lg:col-span-12 flex flex-col"}>
            <HabitFocusCard
              locationName={townData.name}
              locationType={townData.name.toLowerCase().includes('settlement') || townData.name.toLowerCase().includes('outpost') || townData.name.toLowerCase() === 'akercity' ? 'settlement' : 'town'}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="town-locations-grid">
          {townData.locations.map((location) => (
            <Link
              key={location.id}
              href={`/town/${slug}/${location.id}`}
              aria-label={`Enter ${location.name}`}
              className="block"
              onMouseEnter={() => setHoveredShopId(location.id)}
              onMouseLeave={() => setHoveredShopId(null)}
            >
              <Card
                className={`overflow-hidden bg-black border transition-all duration-300 cursor-pointer rounded-lg h-full ${
                  hoveredShopId === location.id
                    ? 'border-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.28)] -translate-y-0.5'
                    : 'border-amber-800/25 hover:border-amber-500'
                }`}
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden rounded-t-lg bg-zinc-900">
                  <Image
                    src={location.image}
                    alt={location.name}
                    fill
                    className="object-cover transition-transform duration-500 hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    aria-label={`${location.name}-image`}
                  />
                </div>
                <CardHeader className="pb-2 flex-row items-start gap-3">
                  <div className="mr-3" aria-hidden="true">{getIcon(location.icon)}</div>
                  <div>
                    <CardTitle className="text-xl font-medievalsharp text-white mb-1">{location.name}</CardTitle>
                    <CardDescription className="text-zinc-400">{location.description}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent />
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
} 