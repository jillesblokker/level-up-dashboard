import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { TEXT_CONTENT } from '@/lib/text-content'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"

import { useState, useEffect } from "react"

export function MainNav() {
  const pathname = usePathname()
  const [readyCount, setReadyCount] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('kingdom_collectable_taxes_count');
      return saved ? parseInt(saved, 10) || 0 : 0;
    }
    return 0;
  });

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

  return (
    <div className="mr-4 hidden md:flex pl-6">
      <NavigationMenu>
        <NavigationMenuList className="gap-1 bg-transparent border-none p-0">
          <NavigationMenuItem>
            <Link
              href="/kingdom"
              className={cn(
                "text-base font-semibold transition-all duration-200 hover:text-amber-400 hover:bg-amber-500/10 px-3 py-2 rounded-md relative flex items-center gap-2",
                pathname === "/kingdom"
                  ? "text-amber-500 bg-amber-500/15 border border-amber-500/30"
                  : "text-white"
              )}
              aria-label="Navigate to Kingdom"
              aria-current={pathname === "/kingdom" ? "page" : undefined}
            >
              {TEXT_CONTENT.navigation.kingdom}
              {readyCount > 0 && (
                <span className="flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-emerald-700/90 border border-emerald-400/40 text-[10px] font-bold text-emerald-100">
                  {readyCount}
                </span>
              )}
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link
              href="/castle"
              className={cn(
                "text-base font-semibold transition-all duration-200 hover:text-amber-400 hover:bg-amber-500/10 px-3 py-2 rounded-md",
                pathname?.startsWith("/castle")
                  ? "text-amber-500 bg-amber-500/15 border border-amber-500/30"
                  : "text-white"
              )}
              aria-label="Navigate to Castle"
              aria-current={pathname?.startsWith("/castle") ? "page" : undefined}
            >
              Castle
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link
              href="/quests"
              className={cn(
                "text-base font-semibold transition-all duration-200 hover:text-amber-400 hover:bg-amber-500/10 px-3 py-2 rounded-md",
                pathname?.startsWith("/quests")
                  ? "text-amber-500 bg-amber-500/15 border border-amber-500/30"
                  : "text-white"
              )}
              aria-label="Navigate to Tasks"
              aria-current={pathname?.startsWith("/quests") ? "page" : undefined}
            >
              {TEXT_CONTENT.navigation.tasks}
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link
              href="/realm"
              className={cn(
                "text-base font-semibold transition-all duration-200 hover:text-amber-400 hover:bg-amber-500/10 px-3 py-2 rounded-md",
                pathname?.startsWith("/realm")
                  ? "text-amber-500 bg-amber-500/15 border border-amber-500/30"
                  : "text-white"
              )}
              aria-label="Navigate to Realm"
              aria-current={pathname?.startsWith("/realm") ? "page" : undefined}
            >
              {TEXT_CONTENT.navigation.realm}
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link
              href="/achievements"
              className={cn(
                "text-base font-semibold transition-all duration-200 hover:text-amber-400 hover:bg-amber-500/10 px-3 py-2 rounded-md",
                pathname?.startsWith("/achievements")
                  ? "text-amber-500 bg-amber-500/15 border border-amber-500/30"
                  : "text-white"
              )}
              aria-label="Navigate to Achievements"
              aria-current={pathname?.startsWith("/achievements") ? "page" : undefined}
            >
              {TEXT_CONTENT.navigation.achievements}
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link
              href="/character"
              className={cn(
                "text-base font-semibold transition-all duration-200 hover:text-amber-400 hover:bg-amber-500/10 px-3 py-2 rounded-md",
                pathname?.startsWith("/character")
                  ? "text-amber-500 bg-amber-500/15 border border-amber-500/30"
                  : "text-white"
              )}
              aria-label="Navigate to Character"
              aria-current={pathname?.startsWith("/character") ? "page" : undefined}
            >
              {TEXT_CONTENT.navigation.character}
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link
              href="/social"
              className={cn(
                "text-base font-semibold transition-all duration-200 hover:text-amber-400 hover:bg-amber-500/10 px-3 py-2 rounded-md",
                pathname?.startsWith("/social") || pathname?.includes("/tavern")
                  ? "text-amber-500 bg-amber-500/15 border border-amber-500/30"
                  : "text-white"
              )}
              aria-label="Navigate to Social"
              aria-current={pathname?.startsWith("/social") || pathname?.includes("/tavern") ? "page" : undefined}
            >
              {TEXT_CONTENT.navigation.social}
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link
              href="/tales"
              className={cn(
                "text-base font-semibold transition-all duration-200 hover:text-amber-400 hover:bg-amber-500/10 px-3 py-2 rounded-md",
                pathname?.startsWith("/tales") || pathname?.startsWith("/chronicle")
                  ? "text-amber-500 bg-amber-500/15 border border-amber-500/30"
                  : "text-white"
              )}
              aria-label="Navigate to Tales"
              aria-current={pathname?.startsWith("/tales") || pathname?.startsWith("/chronicle") ? "page" : undefined}
            >
              Tales
            </Link>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
} 