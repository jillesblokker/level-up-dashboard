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
            name: 'Settlement trading post',
            description: 'Barter frontier timber, provisions, and Ether cargo with passing Valoreth merchants.',
            icon: 'ShoppingBag',
            image: '/images/locations/kingdom-marketplace.webp'
          },
          {
            id: 'the-dragons-rest',
            name: "The Wayfarer's Hearth",
            description: 'Warm your boots by the stove, share frontier rumours, and hear what Castle Valoreth sent this week.',
            icon: 'Home',
            image: '/images/locations/the-dragons-rest-tavern.webp'
          },
          {
            id: 'royal-stables',
            name: 'Frontier stables',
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
            name: 'Market square',
            description: 'Honest bargains, fresh rations, and Ether-shipped supplies from Castle Valoreth.',
            icon: 'ShoppingBag',
            image: '/images/locations/kingdom-marketplace.webp'
          },
          {
            id: 'the-dragons-rest',
            name: "The Dragon's Rest",
            description: 'A warm timber inn known for spiced broth, dry rooms, and quiet news from the capital.',
            icon: 'Home',
            image: '/images/locations/the-dragons-rest-tavern.webp'
          },
          {
            id: 'royal-stables',
            name: 'Town stables',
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

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* Cover image banner */}
      <HeaderSection
        title={townData.name}
        subtitle={townData.description}
        imageSrc="/images/locations/town.webp"
        shouldRevealImage={true}
        className="mb-6"
        guideComponent={
          <Button
            onClick={() => router.push('/realm')}
            variant="outline"
            className="bg-black/60 backdrop-blur-md border border-amber-500/30 text-amber-300 hover:bg-black/80 hover:text-amber-200 text-xs font-serif shadow-lg"
            aria-label="Back to realm"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" aria-hidden="true" />
            Back to realm
          </Button>
        }
      />

      <main className="flex-1 p-4 md:p-6 space-y-6">
        {settlementLore && (
          <Card className="rounded-2xl bg-zinc-950/95 border border-amber-900/35 shadow-lg">
            <CardContent className="p-4 sm:p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-serif font-bold text-amber-300">
                  <ScrollText className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{settlementLore.specialtyLabel}</span>
                </span>
                <span className="text-[11px] font-mono text-zinc-400">
                  {settlementLore.chapterTitle}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                {settlementLore.specialtyNote}
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed border-t border-amber-900/20 pt-2">
                {settlementLore.dispatch}
              </p>
            </CardContent>
          </Card>
        )}

        <HabitFocusCard
          locationName={townData.name}
          locationType={townData.name.toLowerCase().includes('settlement') || townData.name.toLowerCase().includes('outpost') || townData.name.toLowerCase() === 'akercity' ? 'settlement' : 'town'}
        />

        {/* Airship Trade Route Connection (reuses existing consumable late-game cargo) */}
        <Card className="bg-gradient-to-br from-amber-950/30 via-[#15100c] to-zinc-950 border border-amber-700/40 rounded-2xl overflow-hidden">
          <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-950/70 border border-amber-500/35 flex items-center justify-center shrink-0 mt-0.5">
                <Ship className="w-5 h-5 text-amber-300" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-serif font-bold text-amber-200">
                  Airship trade route: {townData.name}
                </h3>
                <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">
                  Power airship voyages with your daily habits to import repeatable late-game supplies: <strong className="text-amber-300">Alchemy reagents, Scholar parchments, Golden apples, and Astral crystals</strong>.
                </p>
              </div>
            </div>
            <Link href="/kingdom?tab=airship" className="w-full sm:w-auto shrink-0">
              <Button size="sm" className="btn-primary-cta w-full sm:w-auto h-10 px-4 text-xs inline-flex items-center justify-center gap-1.5">
                <span>Dispatch airship</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="town-locations-grid">
          {townData.locations.map((location) => (
            <Link
              key={location.id}
              href={`/town/${slug}/${location.id}`}
              aria-label={`Enter ${location.name}`}
              className="block"
            >
              <Card className="overflow-hidden bg-black border border-amber-800/20 hover:border-amber-500 transition-colors cursor-pointer rounded-lg">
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