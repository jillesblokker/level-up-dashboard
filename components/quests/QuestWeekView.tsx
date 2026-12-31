'use client';

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  QuestCompletionRecord,
  QuestLite,
  toLocalDateKey,
} from '@/lib/quest-analytics';
import { Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

interface QuestWeekViewProps {
  quests: Array<QuestLite & { completed?: boolean | undefined }>;
  completions: QuestCompletionRecord[];
  loading?: boolean | undefined;
  onToggleToday?: ((questId: string, completed: boolean) => void) | undefined;
  onOpenQuestYear?: ((questId: string) => void) | undefined;
}

const WEEKDAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const;

const CATEGORY_ACCENT: Record<
  string,
  { dot: string; circleFilled: string; circleRing: string; label: string }
> = {
  might: {
    dot: 'bg-orange-400',
    circleFilled: 'bg-orange-500 text-zinc-950 border-orange-400',
    circleRing: 'border-orange-500/50',
    label: 'Might',
  },
  knowledge: {
    dot: 'bg-sky-400',
    circleFilled: 'bg-sky-500 text-zinc-950 border-sky-400',
    circleRing: 'border-sky-500/50',
    label: 'Knowledge',
  },
  honor: {
    dot: 'bg-amber-400',
    circleFilled: 'bg-amber-500 text-zinc-950 border-amber-400',
    circleRing: 'border-amber-500/50',
    label: 'Honor',
  },
  castle: {
    dot: 'bg-stone-300',
    circleFilled: 'bg-stone-300 text-zinc-950 border-stone-200',
    circleRing: 'border-stone-400/50',
    label: 'Castle',
  },
  craft: {
    dot: 'bg-purple-400',
    circleFilled: 'bg-purple-500 text-zinc-950 border-purple-400',
    circleRing: 'border-purple-500/50',
    label: 'Craft',
  },
  vitality: {
    dot: 'bg-rose-400',
    circleFilled: 'bg-rose-500 text-zinc-950 border-rose-400',
    circleRing: 'border-rose-500/50',
    label: 'Vitality',
  },
  wellness: {
    dot: 'bg-emerald-400',
    circleFilled: 'bg-emerald-500 text-zinc-950 border-emerald-400',
    circleRing: 'border-emerald-500/50',
    label: 'Wellness',
  },
  exploration: {
    dot: 'bg-cyan-400',
    circleFilled: 'bg-cyan-500 text-zinc-950 border-cyan-400',
    circleRing: 'border-cyan-500/50',
    label: 'Exploration',
  },
};

function getMondayOfWeek(offsetWeeks: number): Date {
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = base.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  base.setDate(base.getDate() + diffToMonday + offsetWeeks * 7);
  return base;
}

function formatRangeLabel(start: Date, end: Date): string {
  const sameMonth = start.getMonth() === end.getMonth();
  const startMonth = start.toLocaleDateString('en-US', { month: 'short' });
  const endMonth = end.toLocaleDateString('en-US', { month: 'short' });
  if (sameMonth) {
    return `${startMonth} ${start.getDate()} – ${end.getDate()}`;
  }
  return `${startMonth} ${start.getDate()} – ${endMonth} ${end.getDate()}`;
}

export function QuestWeekView({
  quests,
  completions,
  loading = false,
  onToggleToday,
  onOpenQuestYear,
}: QuestWeekViewProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const todayKey = toLocalDateKey(new Date());

  const weekDays = useMemo(() => {
    const monday = getMondayOfWeek(weekOffset);
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
      const key = toLocalDateKey(d);
      return {
        label: WEEKDAY_LABELS[idx]!,
        dateKey: key,
        isToday: key === todayKey,
        isFuture: key > todayKey,
      };
    });
  }, [weekOffset, todayKey]);

  const rangeLabel = useMemo(() => {
    const first = getMondayOfWeek(weekOffset);
    const last = new Date(first.getFullYear(), first.getMonth(), first.getDate() + 6);
    return formatRangeLabel(first, last);
  }, [weekOffset]);

  // Map questId -> Set<dateKey> from completion history + live today state
  const completionSetByQuest = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const rec of completions) {
      const qId = String(rec.quest_id);
      const dk = rec.completed_at ? toLocalDateKey(new Date(rec.completed_at)) : null;
      if (!dk) continue;
      let set = map.get(qId);
      if (!set) {
        set = new Set<string>();
        map.set(qId, set);
      }
      set.add(dk);
    }
    // Ensure live optimistic today state is always reflected accurately
    for (const q of quests) {
      const qId = String(q.id);
      let set = map.get(qId);
      if (!set) {
        set = new Set<string>();
        map.set(qId, set);
      }
      if (q.completed) {
        set.add(todayKey);
      } else {
        set.delete(todayKey);
      }
    }
    return map;
  }, [completions, quests, todayKey]);

  const availableCategories = useMemo(() => {
    const present = new Set<string>();
    for (const q of quests) {
      if (q.category) present.add(q.category.toLowerCase());
    }
    return Object.keys(CATEGORY_ACCENT).filter((k) => present.has(k));
  }, [quests]);

  const visibleQuests = useMemo(() => {
    if (categoryFilter === 'all') return quests;
    return quests.filter((q) => (q.category || '').toLowerCase() === categoryFilter);
  }, [quests, categoryFilter]);

  return (
    <div className="space-y-4">
      {/* Week Header & Controls */}
      <div className="surface-card rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Previous week"
              onClick={() => setWeekOffset((w) => w - 1)}
              className="h-9 w-9 rounded-lg"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Next week"
              disabled={weekOffset >= 0}
              onClick={() => setWeekOffset((w) => Math.min(0, w + 1))}
              className="h-9 w-9 rounded-lg"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <span className="text-sm font-serif font-bold text-amber-200 px-1">
            {rangeLabel}
          </span>
          {weekOffset !== 0 && (
            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              className="text-xs font-medium text-amber-300 hover:text-amber-200 px-2 py-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Back to this week
            </button>
          )}
        </div>

        {/* Category Filter Strip (scrollable on narrow mobile, wrapped on tablet/desktop) */}
        {availableCategories.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={cn(
                'shrink-0 min-h-[32px] px-2.5 rounded-lg text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
                categoryFilter === 'all'
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                  : 'bg-zinc-950/70 border-zinc-800 text-zinc-300 hover:border-amber-500/35'
              )}
            >
              All
            </button>
            {availableCategories.map((cat) => {
              const accent = CATEGORY_ACCENT[cat];
              if (!accent) return null;
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    'shrink-0 min-h-[32px] px-2.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
                    active
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                      : 'bg-zinc-950/70 border-zinc-800 text-zinc-300 hover:border-amber-500/35'
                  )}
                >
                  <span className={cn('w-2 h-2 rounded-full shrink-0', accent.dot)} />
                  <span>{accent.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Responsive 2-Column Weekly Habit Cards */}
      {loading && completions.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl surface-card animate-pulse"
            />
          ))}
        </div>
      ) : visibleQuests.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center space-y-2">
          <Sparkles className="w-6 h-6 text-amber-400 mx-auto" />
          <p className="text-sm font-serif font-bold text-amber-200">No daily quests here yet</p>
          <p className="text-xs text-zinc-400">Add a daily quest to track your 7-day circle strip.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleQuests.map((quest) => {
            const catKey = (quest.category || 'honor').toLowerCase();
            const accent = CATEGORY_ACCENT[catKey] || CATEGORY_ACCENT['honor']!;
            const doneSet = completionSetByQuest.get(String(quest.id));
            const weekCount = weekDays.reduce(
              (acc, d) => acc + (doneSet?.has(d.dateKey) ? 1 : 0),
              0
            );
            const questLabel = quest.title || quest.name || 'Daily quest';

            return (
              <div
                key={quest.id}
                className="surface-card rounded-2xl p-4 space-y-3 h-full flex flex-col justify-between min-w-0 hover:border-amber-500/40 transition-colors"
              >
                {/* Title row */}
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenQuestYear?.(String(quest.id))}
                    className="flex items-center gap-2 min-w-0 flex-1 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
                  >
                    <span className={cn('w-2.5 h-2.5 rounded-full shrink-0', accent.dot)} />
                    <span className="text-sm font-serif font-semibold text-stone-100 group-hover:text-amber-200 truncate">
                      {questLabel}
                    </span>
                  </button>
                  <span className="text-xs font-mono text-zinc-400 shrink-0">
                    {weekCount}/7
                  </span>
                </div>

                {/* 7-Day Circle Strip */}
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {weekDays.map((day) => {
                    const isDone = Boolean(doneSet?.has(day.dateKey));
                    const canToggle = day.isToday && Boolean(onToggleToday);
                    const circleClass = cn(
                      'w-full aspect-square max-w-[38px] mx-auto rounded-full border flex items-center justify-center transition-all',
                      isDone
                        ? accent.circleFilled
                        : day.isToday
                          ? cn('bg-zinc-950/90 border-2', accent.circleRing, 'hover:scale-105')
                          : day.isFuture
                            ? 'bg-zinc-950/40 border-zinc-800/50 opacity-45'
                            : 'bg-zinc-950/80 border-zinc-800'
                    );

                    return (
                      <div key={day.dateKey} className="flex flex-col items-center gap-1.5 min-w-0">
                        <span
                          className={cn(
                            'text-xs font-mono leading-none',
                            day.isToday ? 'text-amber-300 font-bold' : 'text-zinc-500'
                          )}
                        >
                          {day.label}
                        </span>
                        {canToggle ? (
                          <button
                            type="button"
                            onClick={() => onToggleToday?.(String(quest.id), !isDone)}
                            aria-label={`${isDone ? 'Undo' : 'Complete'} ${questLabel} for today`}
                            className={cn(
                              circleClass,
                              'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
                            )}
                          >
                            {isDone && <Check className="w-4 h-4 stroke-[2.75]" />}
                          </button>
                        ) : (
                          <div
                            aria-label={`${questLabel} on ${day.label}: ${isDone ? 'completed' : 'not completed'}`}
                            className={circleClass}
                          >
                            {isDone && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
