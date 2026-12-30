'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from '@/components/ui/navigation-menu';
import { useState, useEffect } from 'react';
import { getLocalDateKey, loadCastleState } from '@/lib/castle-service';

interface NavLinkItem {
  href: string;
  label: string;
  match: (pathname: string | null) => boolean;
  badgeCount?: number;
  dotReady?: boolean;
}

export function MainNav() {
  const pathname = usePathname();
  const [readyCount, setReadyCount] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('kingdom_collectable_taxes_count');
      return saved ? parseInt(saved, 10) || 0 : 0;
    }
    return 0;
  });
  const [castleReady, setCastleReady] = useState<boolean>(false);

  useEffect(() => {
    const handleReadyUpdate = (event: CustomEvent) => {
      const cnt = event.detail?.count ?? 0;
      setReadyCount(cnt);
      try {
        localStorage.setItem('kingdom_collectable_taxes_count', String(cnt));
      } catch {}
    };

    window.addEventListener('kingdom-taxes-count-update', handleReadyUpdate as EventListener);
    return () => {
      window.removeEventListener('kingdom-taxes-count-update', handleReadyUpdate as EventListener);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function checkCastleReadiness() {
      try {
        const state = await loadCastleState();
        if (cancelled || !state) return;
        const today = getLocalDateKey();
        const caskReady = (state.cellar?.activeCasks || []).some(
          (c) => c.agedDays >= c.targetDays
        );
        const decreeUnclaimed = state.dailyDecree?.date !== today;
        setCastleReady(caskReady || decreeUnclaimed);
      } catch {
        // ignore
      }
    }
    checkCastleReadiness();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const items: NavLinkItem[] = [
    {
      href: '/daily-hub',
      label: 'Daily hub',
      match: (p) => p === '/daily-hub',
    },
    {
      href: '/quests',
      label: 'Quests',
      match: (p) => Boolean(p?.startsWith('/quests')),
    },
    {
      href: '/kingdom',
      label: 'Kingdom',
      match: (p) => p === '/kingdom',
      badgeCount: readyCount > 0 ? readyCount : 0,
    },
    {
      href: '/castle',
      label: 'Castle',
      match: (p) => Boolean(p?.startsWith('/castle')),
      dotReady: castleReady,
    },
    {
      href: '/realm',
      label: 'Realm',
      match: (p) => Boolean(p?.startsWith('/realm')),
    },
    {
      href: '/character',
      label: 'Character',
      match: (p) => Boolean(p?.startsWith('/character')),
    },
    {
      href: '/social',
      label: 'Tavern',
      match: (p) => Boolean(p?.startsWith('/social') || p?.includes('/tavern')),
    },
    {
      href: '/achievements',
      label: 'Achievements',
      match: (p) => Boolean(p?.startsWith('/achievements')),
    },
    {
      href: '/tales',
      label: 'Tales',
      match: (p) => Boolean(p?.startsWith('/tales') || p?.startsWith('/chronicle')),
    },
  ];

  return (
    <div className="mr-3 hidden md:flex pl-5">
      <NavigationMenu>
        <NavigationMenuList className="gap-0.5 xl:gap-1 bg-transparent border-none p-0">
          {items.map((item) => {
            const active = item.match(pathname);
            return (
              <NavigationMenuItem key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'text-sm xl:text-base font-semibold transition-all duration-150 hover:text-amber-300 hover:bg-amber-500/10 px-2.5 xl:px-3 py-2 rounded-md relative flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
                    active
                      ? 'text-amber-400 bg-amber-500/15 border border-amber-500/30'
                      : 'text-zinc-100'
                  )}
                  aria-label={`Navigate to ${item.label}`}
                  aria-current={active ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-emerald-700/90 border border-emerald-400/40 text-[10px] font-bold text-emerald-100">
                      {item.badgeCount}
                    </span>
                  ) : null}
                  {item.dotReady && !active ? (
                    <span
                      aria-label="Action ready"
                      className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"
                    />
                  ) : null}
                </Link>
              </NavigationMenuItem>
            );
          })}
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}
