"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  MapPin,
  Trees,
  Mountain,
  Compass,
  Waves,
  ShoppingBag,
  Crown,
  Sparkles,
  Anchor,
  ScrollText,
  Flame,
} from "lucide-react";
import { TEXT_CONTENT } from "@/lib/text-content";
import { getCharacterStats } from "@/lib/character-stats-service";

const PROVINCES = [
  {
    id: "castle",
    title: TEXT_CONTENT.worldMap?.castle?.title || "Valoreth Citadel",
    desc: TEXT_CONTENT.worldMap?.castle?.desc || "The central seat of royal power, hero vault, and knightly equipment.",
    buttonText: TEXT_CONTENT.worldMap?.castle?.button || "Enter citadel",
    href: "/character",
    icon: Crown,
    iconBg: "bg-amber-600/30 text-amber-300 border-amber-500/40",
    headerImage: "/images/headers/character-header.webp",
    badge: "Hero vault",
    highlight: "Equipment, titles, and virtues",
  },
  {
    id: "kingdom",
    title: TEXT_CONTENT.worldMap?.forest?.title || "Whispering Grove",
    desc: TEXT_CONTENT.worldMap?.forest?.desc || "Your fortified settlement board, tax-producing tiles, citizens, and Grand Apotheca.",
    buttonText: "Visit kingdom",
    href: "/kingdom",
    icon: Trees,
    iconBg: "bg-emerald-600/30 text-emerald-300 border-emerald-500/40",
    headerImage: "/images/headers/kingdom-header.webp",
    badge: "Settlement board",
    highlight: "Taxes, citizens, and alchemy",
  },
  {
    id: "realm",
    title: TEXT_CONTENT.worldMap?.mountain?.title || "Ironstone Frontier",
    desc: TEXT_CONTENT.worldMap?.mountain?.desc || "Open frontier sandbox where you chart cities, towns, abbeys, and monuments.",
    buttonText: TEXT_CONTENT.worldMap?.mountain?.button || "Explore realm",
    href: "/realm",
    icon: Mountain,
    iconBg: "bg-slate-600/30 text-slate-300 border-slate-500/40",
    headerImage: "/images/headers/realm-header.webp",
    badge: "Sandbox frontier",
    highlight: "Cities, towns, and exploration",
  },
  {
    id: "quests",
    title: TEXT_CONTENT.worldMap?.village?.title || "Haven Ledger",
    desc: TEXT_CONTENT.worldMap?.village?.desc || "Your daily habit board, weekly challenges, and lifetime milestones.",
    buttonText: TEXT_CONTENT.worldMap?.village?.button || "Open quests",
    href: "/quests",
    icon: Compass,
    iconBg: "bg-orange-600/30 text-orange-300 border-orange-500/40",
    headerImage: "/images/headers/quests-header.webp",
    badge: "Habit ledger",
    highlight: "Daily quests and streaks",
  },
  {
    id: "harbor",
    title: TEXT_CONTENT.worldMap?.lake?.title || "Serene Harbor",
    desc: TEXT_CONTENT.worldMap?.lake?.desc || "Crystal waterways and habit-powered Ether voyages to distant trading ports.",
    buttonText: TEXT_CONTENT.worldMap?.lake?.button || "Visit harbor",
    href: "/airship-harbor",
    icon: Waves,
    iconBg: "bg-blue-600/30 text-blue-300 border-blue-500/40",
    headerImage: "/images/headers/allies-header.webp",
    badge: "Airship port",
    highlight: "Ether voyages and cargo",
  },
  {
    id: "market",
    title: TEXT_CONTENT.worldMap?.market?.title || "Royal Bazaar",
    desc: TEXT_CONTENT.worldMap?.market?.desc || "The Royal Exchange trading post, mythic booster packs, and Apotheca shortcut.",
    buttonText: TEXT_CONTENT.worldMap?.market?.button || "Visit market",
    href: "/market",
    icon: ShoppingBag,
    iconBg: "bg-purple-600/30 text-purple-300 border-purple-500/40",
    headerImage: "/images/headers/daily-hub-hero.webp",
    badge: "Grand bazaar",
    highlight: "Trading post and card packs",
  },
];

export default function WorldMapPage() {
  const [heroLevel, setHeroLevel] = useState<number>(1);
  const [heroStreak, setHeroStreak] = useState<number>(0);

  useEffect(() => {
    const stats = getCharacterStats();
    if (stats?.level) setHeroLevel(stats.level);
    if (typeof (stats as any)?.streak === "number") setHeroStreak((stats as any).streak);
  }, []);

  const hasStreakSpeed = heroStreak >= 7;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-serif pb-24 pb-safe overflow-x-hidden w-full max-w-full">
      {/* Top Floating Navigation Header */}
      <div className="sticky top-0 z-50 bg-zinc-950/90 backdrop-blur-md border-b border-amber-900/40 px-3 sm:px-4 py-3 flex items-center justify-between shadow-xl">
        <Link href="/realm">
          <Button
            variant="outline"
            className="bg-zinc-900 hover:bg-zinc-800 border-amber-800/40 text-amber-400 gap-1.5 sm:gap-2 font-bold text-xs sm:text-sm min-h-[44px]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to realm
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Badge className="bg-amber-950/80 border border-amber-500/40 text-amber-300 text-xs font-serif px-3 py-1 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            World cartography
          </Badge>
        </div>
      </div>

      <div className="container mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-6 sm:space-y-8 max-w-full min-w-0 overflow-hidden">
        {/* Cartography Hero Banner */}
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-amber-500/30 shadow-2xl bg-gradient-to-b from-amber-950/60 via-zinc-950 to-zinc-950 p-4 sm:p-8 text-center space-y-3 sm:space-y-4">
          <div className="absolute inset-0 -z-10 opacity-30">
            <Image
              src="/images/headers/realm-header.webp"
              alt="World map header"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent -z-10" />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/50 text-amber-300 font-serif text-xs tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Grand kingdom cartography
          </div>

          <h1 className="font-serif font-bold text-2xl sm:text-4xl md:text-5xl text-amber-300 tracking-wide">
            The provinces of Valoreth
          </h1>
          <p className="text-zinc-300 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed font-sans">
            Fast travel across the realm to manage your settlement board, tend your frontier cities, trade goods, or launch habit-powered voyages.
          </p>
        </div>

        {/* Live Habit Engine Banner */}
        <div className="bg-zinc-900/90 border border-amber-500/30 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl w-full min-w-0">
          <div className="flex items-center gap-3 w-full md:w-auto min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-amber-950/80 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0 shadow-md">
              <Anchor className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="font-serif font-bold text-amber-200 text-sm sm:text-base flex items-center gap-2 flex-wrap">
                Airship ether engine
                {hasStreakSpeed && (
                  <Badge className="bg-emerald-950 border-emerald-500/40 text-emerald-300 text-[10px] font-mono inline-flex items-center gap-1">
                    <Flame className="w-3 h-3" /> 2x streak speed active
                  </Badge>
                )}
              </h4>
              <p className="text-xs text-zinc-400 font-sans">
                Every daily habit you complete fuels airship voyages and strengthens your realm.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-between sm:justify-end flex-wrap">
            <Badge className="bg-amber-950/80 border-amber-500/40 text-amber-300 text-xs font-mono py-1 px-3">
              Level {heroLevel} sovereign
            </Badge>
            <Link href="/quests" className="shrink-0">
              <Button size="sm" variant="outline" className="h-9 text-xs border-amber-500/40 text-amber-300 hover:bg-amber-950/60 font-bold font-serif gap-1.5">
                <ScrollText className="w-3.5 h-3.5" /> Open quests
              </Button>
            </Link>
          </div>
        </div>

        {/* Territory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full max-w-full min-w-0">
          {PROVINCES.map((province) => {
            const Icon = province.icon;

            return (
              <Card
                key={province.id}
                className="bg-zinc-900/90 border-amber-900/40 hover:border-amber-500/60 transition-all duration-300 overflow-hidden shadow-xl group flex flex-col justify-between w-full min-w-0"
              >
                {/* Cover Image & Badge */}
                <div className="relative h-36 sm:h-40 w-full overflow-hidden border-b border-amber-900/30">
                  <Image
                    src={province.headerImage}
                    alt={province.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />

                  <Badge className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 bg-zinc-950/90 border border-amber-500/40 text-amber-300 font-serif text-[11px] px-2.5 py-0.5 shadow-md">
                    {province.badge}
                  </Badge>

                  <div className={`absolute bottom-2.5 left-3 sm:bottom-3 sm:left-4 p-2 sm:p-2.5 rounded-xl border ${province.iconBg} shadow-lg backdrop-blur-sm`}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                </div>

                {/* Card Content */}
                <CardContent className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3 sm:space-y-4 min-w-0">
                  <div className="space-y-2 min-w-0">
                    <h3 className="font-serif font-bold text-lg sm:text-xl text-amber-200 group-hover:text-amber-100 transition-colors truncate">
                      {province.title}
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                      {province.desc}
                    </p>
                    <p className="text-[11px] text-amber-300/80 font-sans pt-0.5">
                      {province.highlight}
                    </p>
                  </div>

                  <Link href={province.href} className="w-full pt-2">
                    <Button
                      className="w-full btn-rpg-emerald font-serif font-bold text-xs py-3 rounded-xl shadow-md min-h-[44px] flex items-center justify-center gap-2 tracking-wide transition-all active:scale-95"
                    >
                      <MapPin className="w-4 h-4" /> {province.buttonText}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
