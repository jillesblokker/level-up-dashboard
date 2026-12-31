'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowLeft,
  Castle,
  Compass,
  Mountain,
  ShoppingBag,
  Trees,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import { getCharacterStats } from '@/lib/character-stats-service';
import { getLocalDateKey, loadCastleState } from '@/lib/castle-service';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { unwrapApiResponse } from '@/lib/api-response-unwrapper';
import { PageGuide } from '@/components/page-guide';
import { getPageGuideProps } from '@/lib/page-guides-content';

interface ProvinceDef {
  id: 'castle' | 'kingdom' | 'quests' | 'realm' | 'harbor' | 'market';
  title: string;
  desc: string;
  cta: string;
  href: string;
  icon: LucideIcon;
  headerImage: string;
}

const PROVINCES: ProvinceDef[] = [
  {
    id: 'castle',
    title: 'Castle of Valoreth',
    desc: 'Throne decrees, wine cellar casks, astronomy tower, kitchen, and Royal vault.',
    cta: 'Enter',
    href: '/castle',
    icon: Castle,
    headerImage: '/images/castle/castle-exterior.webp',
  },
  {
    id: 'kingdom',
    title: 'Kingdom grounds',
    desc: 'Fortified settlement board, tax-producing properties, citizens, and Apotheca.',
    cta: 'Visit',
    href: '/kingdom',
    icon: Trees,
    headerImage: '/images/headers/kingdom-header.webp',
  },
  {
    id: 'quests',
    title: 'Haven ledger',
    desc: 'Daily repeating habits, weekly challenges, and permanent lifetime milestones.',
    cta: 'Open',
    href: '/quests',
    icon: Compass,
    headerImage: '/images/headers/quests-header.webp',
  },
  {
    id: 'realm',
    title: 'Ironstone frontier',
    desc: 'Open sandbox realm where you chart settlements, abbeys, and landmarks.',
    cta: 'Explore',
    href: '/realm',
    icon: Mountain,
    headerImage: '/images/headers/realm-header.webp',
  },
  {
    id: 'harbor',
    title: 'Serene harbor',
    desc: 'Habit-powered airship voyages carrying cargo across distant trading ports.',
    cta: 'Sail',
    href: '/airship-harbor',
    icon: Waves,
    headerImage: '/images/headers/allies-header.webp',
  },
  {
    id: 'market',
    title: 'Royal bazaar',
    desc: 'Global trading post, mythic booster packs, supplies, and rare gear.',
    cta: 'Browse',
    href: '/market',
    icon: ShoppingBag,
    headerImage: '/images/headers/daily-hub-hero.webp',
  },
];

export default function WorldMapPage() {
  const [heroGold, setHeroGold] = useState<number>(0);
  const [heroStreak, setHeroStreak] = useState<number>(0);
  const [taxesReady, setTaxesReady] = useState<number>(0);
  const [castleStatus, setCastleStatus] = useState<string>('Six wings of the keep');
  const [habitsDoneToday, setHabitsDoneToday] = useState<number | null>(null);

  useEffect(() => {
    const stats = getCharacterStats();
    setHeroGold(stats?.gold || 0);
    if (typeof (stats as any)?.streak === 'number') setHeroStreak((stats as any).streak);

    try {
      const savedTaxes = localStorage.getItem('kingdom_collectable_taxes_count');
      if (savedTaxes) setTaxesReady(parseInt(savedTaxes, 10) || 0);
    } catch {
      // ignore
    }

    let cancelled = false;

    async function loadLiveAtlas() {
      // Live Castle status
      try {
        const state = await loadCastleState();
        if (!cancelled && state) {
          const today = getLocalDateKey();
          const readyCasks = (state.cellar?.activeCasks || []).filter(
            (c) => c.agedDays >= c.targetDays
          ).length;
          if (readyCasks > 0) {
            setCastleStatus(`${readyCasks} ${readyCasks === 1 ? 'cask' : 'casks'} ready to uncork`);
          } else if (state.dailyDecree?.date !== today) {
            setCastleStatus('Daily royal decree ready');
          } else {
            setCastleStatus('Royal decree active today');
          }
        }
      } catch {
        // ignore
      }

      // Live Quests today count (strict local calendar date)
      try {
        const res = await fetchWithAuth('/api/quests');
        if (res.ok && !cancelled) {
          const raw = await res.json();
          const parsed = unwrapApiResponse<any>(raw);
          const list: any[] = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed?.quests)
              ? parsed.quests
              : Array.isArray(raw)
                ? raw
                : [];
          const todayLocal = getLocalDateKey();
          const todayUtc = new Date().toISOString().split('T')[0] || todayLocal;
          let count = 0;
          for (const q of list) {
            if (!q || q.type === 'milestone' || q.type === 'challenge') continue;
            const rawDate = String(q.completedAt || q.date || q.updated_at || '');
            const cDateUtc = rawDate ? rawDate.slice(0, 10) : '';
            const cDateLocal = rawDate ? getLocalDateKey(new Date(rawDate)) : '';
            if (q.completed && (cDateLocal === todayLocal || cDateUtc === todayUtc)) {
              count += 1;
            }
          }
          setHabitsDoneToday(count);
        }
      } catch {
        // ignore
      }
    }

    loadLiveAtlas();
    return () => {
      cancelled = true;
    };
  }, []);

  const getLiveStatus = (id: ProvinceDef['id']): string => {
    switch (id) {
      case 'castle':
        return castleStatus;
      case 'kingdom':
        return taxesReady > 0
          ? `${taxesReady} ${taxesReady === 1 ? 'property' : 'properties'} ready to collect`
          : 'All settlements tended';
      case 'quests':
        return habitsDoneToday !== null
          ? `${habitsDoneToday} / 5 daily habits today`
          : 'Daily habits and streaks';
      case 'realm':
        return 'Sandbox settlements and landmarks';
      case 'harbor':
        return heroStreak >= 7 ? '2x streak speed active' : 'Ether voyages ready';
      case 'market':
        return `${heroGold.toLocaleString()}g in treasury`;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-24 pb-safe overflow-x-hidden w-full">
      <div className="container mx-auto px-4 sm:px-6 pt-6 space-y-6 max-w-7xl min-w-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif font-bold text-2xl sm:text-4xl text-amber-100">
              Provinces of Valoreth
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Live status across your castle, kingdom, frontier, and market.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <PageGuide {...getPageGuideProps('worldmap')} />
            <Link href="/realm" className="shrink-0">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            </Link>
          </div>
        </div>

        {/* Territory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full min-w-0">
          {PROVINCES.map((province) => {
            const Icon = province.icon;
            const liveLine = getLiveStatus(province.id);

            return (
              <Card
                key={province.id}
                className="h-full flex flex-col bg-zinc-900/90 border-amber-900/35 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-[0_6px_20px_rgba(245,158,11,0.12)] overflow-hidden group min-w-0"
              >
                {/* Cover Image */}
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-amber-900/25 shrink-0">
                  <Image
                    src={province.headerImage}
                    alt={province.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2.5">
                    <span className="p-2 rounded-xl bg-zinc-950/85 border border-amber-500/40 text-amber-300 shadow">
                      <Icon className="w-4 h-4" />
                    </span>
                    <h2 className="font-serif font-bold text-lg text-amber-100 drop-shadow">
                      {province.title}
                    </h2>
                  </div>
                </div>

                {/* Card Content */}
                <CardContent className="p-4 flex-1 flex flex-col gap-3 min-w-0">
                  <p className="text-xs text-zinc-300 leading-relaxed flex-1">
                    {province.desc}
                  </p>
                  <p className="text-xs font-medium text-amber-300">
                    {liveLine}
                  </p>
                  <Link href={province.href} className="mt-auto block w-full">
                    <Button className="w-full min-h-[44px]">
                      {province.cta}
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
