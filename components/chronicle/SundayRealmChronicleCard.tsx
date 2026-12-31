'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Compass, ScrollText, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { unwrapApiResponse } from '@/lib/api-response-unwrapper';
import { getLocalDateKey } from '@/lib/castle-service';

interface InsightsPayload {
  totalCompletions: number;
  topCategory: string;
  topCategoryCount: number;
  peakFocusWindow: string;
  takeaway: string;
}

interface SundayRealmChronicleCardProps {
  onlyOnSunday?: boolean | undefined;
  showChronicleLink?: boolean | undefined;
}

const CATEGORY_WORLD_STORY: Record<string, { impact: (count: number) => string; nextFocus: string }> = {
  might: {
    impact: (n) => `Your ${n} Might ${n === 1 ? 'habit' : 'habits'} kept the goblins out of the royal bakery and kept the garrison shields polished.`,
    nextFocus: 'Balance that steel with a couple of Wellness or Knowledge habits this week.',
  },
  knowledge: {
    impact: (n) => `Your ${n} Knowledge ${n === 1 ? 'habit' : 'habits'} kept Dolphio’s observatory lanterns lit and uncovered new notes in the Hidden reading room.`,
    nextFocus: 'Pair your study momentum with a Might or Exploration habit to test your wisdom afield.',
  },
  wellness: {
    impact: (n) => `Your ${n} Wellness ${n === 1 ? 'habit' : 'habits'} steadied the courtyard spring and gave your whole Dungeon squad deeper stamina.`,
    nextFocus: 'Carry that calm energy into a Craft or Castle habit early in the week.',
  },
  honor: {
    impact: (n) => `Your ${n} Honor ${n === 1 ? 'habit' : 'habits'} raised the Valoreth banners high and rallied citizens across the square.`,
    nextFocus: 'Keep your oath steady and aim for at least 5 daily habits on Monday to set the pace.',
  },
  castle: {
    impact: (n) => `Your ${n} Castle ${n === 1 ? 'habit' : 'habits'} kept the keep spotless, the hearths warm, and every dungeon trap mechanism sharp.`,
    nextFocus: 'Step beyond the walls this week with a Vitality or Exploration habit.',
  },
  craft: {
    impact: (n) => `Your ${n} Craft ${n === 1 ? 'habit' : 'habits'} kept the workshops humming and earned quiet nods from every artisan in town.`,
    nextFocus: 'Pair your steady making with a Wellness check-in so your focus stays fresh.',
  },
  vitality: {
    impact: (n) => `Your ${n} Vitality ${n === 1 ? 'habit' : 'habits'} put spring in the realm’s step and kept the harbor crews energized from dawn to dusk.`,
    nextFocus: 'Channel that energy into one weekly Challenge for a bigger payout.',
  },
  exploration: {
    impact: (n) => `Your ${n} Exploration ${n === 1 ? 'habit' : 'habits'} pushed back the frontier mist and brought fresh stories back to the Tavern.`,
    nextFocus: 'Anchor your adventures with a simple daily Castle or Honor habit this week.',
  },
};

export function SundayRealmChronicleCard({
  onlyOnSunday = false,
  showChronicleLink = false,
}: SundayRealmChronicleCardProps) {
  const [data, setData] = useState<InsightsPayload | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isSunday, setIsSunday] = useState(false);

  useEffect(() => {
    const now = new Date();
    const sundayNow = now.getDay() === 0;
    setIsSunday(sundayNow);

    const todayKey = getLocalDateKey(now);
    const dismissKey = `sunday-chronicle-dismissed:${todayKey}`;
    if (onlyOnSunday && typeof window !== 'undefined' && localStorage.getItem(dismissKey) === 'true') {
      setIsDismissed(true);
      setIsLoaded(true);
      return;
    }

    if (onlyOnSunday && !sundayNow) {
      setIsLoaded(true);
      return;
    }

    let cancelled = false;
    async function load() {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const res = await fetch('/api/chronicle/insights', tz ? { headers: { 'X-Timezone': tz } } : {});
        if (res.ok && !cancelled) {
          const raw = await res.json();
          const json = unwrapApiResponse<InsightsPayload>(raw);
          if (json) setData(json);
        }
      } catch {
        // ignore network errors
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [onlyOnSunday]);

  if (!isLoaded) return null;
  if (onlyOnSunday && (!isSunday || isDismissed)) return null;

  const total = data?.totalCompletions ?? 0;
  const topCatRaw = (data?.topCategory || '').trim();
  const topCatKey = topCatRaw.toLowerCase();
  const topCount = data?.topCategoryCount ?? 0;
  const storyEntry = CATEGORY_WORLD_STORY[topCatKey];

  const worldSummary =
    total <= 0
      ? 'The chroniclers have a fresh parchment ready. Complete your first daily habits to write this week’s chapter of Valoreth.'
      : storyEntry
        ? storyEntry.impact(topCount)
        : `You completed ${total} ${total === 1 ? 'habit' : 'habits'} this week, keeping the torches of Valoreth burning bright.`;

  const nextWeekFocus =
    total <= 0
      ? 'Aim for 3–5 simple daily habits to spark your momentum for the week ahead.'
      : total >= 35
        ? 'Remarkable consistency! Protect your energy this week — use Honest Rest Day anytime you need a breather.'
        : storyEntry?.nextFocus || 'Aim for 5 daily habits on Monday to kick off the new week strong.';

  const handleDismiss = () => {
    const todayKey = getLocalDateKey();
    if (typeof window !== 'undefined') {
      localStorage.setItem(`sunday-chronicle-dismissed:${todayKey}`, 'true');
    }
    setIsDismissed(true);
  };

  return (
    <section className="surface-card rounded-2xl border border-amber-500/35 p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl surface-well flex items-center justify-center shrink-0">
            <ScrollText className="w-4 h-4 text-amber-400" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-serif font-bold text-amber-200">
              Sunday realm chronicle
            </h2>
            <p className="text-xs text-zinc-400">
              {total > 0
                ? `${total} ${total === 1 ? 'habit' : 'habits'} logged in the past 7 days${data?.peakFocusWindow && data.peakFocusWindow !== 'No habits logged yet' ? ` · Peak: ${data.peakFocusWindow}` : ''}`
                : 'Your weekly Valoreth recap'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showChronicleLink && (
            <Button variant="outline" size="sm" asChild className="min-h-[36px]">
              <Link href="/chronicle">
                Chronicle
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </Button>
          )}
          {onlyOnSunday && (
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss Sunday chronicle for today"
              className="p-2 rounded-lg text-zinc-400 hover:text-amber-200 hover:bg-zinc-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-4 rounded-xl surface-well space-y-1.5 h-full flex flex-col">
          <span className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            What your habits built
          </span>
          <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
            {worldSummary}
          </p>
        </div>

        <div className="p-4 rounded-xl surface-well space-y-1.5 h-full flex flex-col">
          <span className="text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            Focus for the week ahead
          </span>
          <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
            {nextWeekFocus}
          </p>
        </div>
      </div>
    </section>
  );
}
