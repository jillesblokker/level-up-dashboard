'use client';

import React, { useMemo } from 'react';
import { getCurrentWeekDates } from '@/lib/quest-analytics';
import { cn } from '@/lib/utils';

interface QuestWeeklyStripProps {
  completedDates?: Set<string> | undefined;
  completedToday?: boolean | undefined;
  category?: string | undefined;
  onInspectYear?: (() => void) | undefined;
}

const CATEGORY_ACTIVE_BAR: Record<string, string> = {
  might: 'bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.45)]',
  knowledge: 'bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.45)]',
  honor: 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.45)]',
  castle: 'bg-slate-300 shadow-[0_0_6px_rgba(203,213,225,0.4)]',
  craft: 'bg-purple-400 shadow-[0_0_6px_rgba(192,132,252,0.45)]',
  vitality: 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.45)]',
  wellness: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.45)]',
  exploration: 'bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.45)]',
};

export function QuestWeeklyStrip({
  completedDates,
  completedToday,
  category = 'might',
  onInspectYear,
}: QuestWeeklyStripProps) {
  const weekSlots = useMemo(() => getCurrentWeekDates(), []);
  const activeClass =
    CATEGORY_ACTIVE_BAR[category.toLowerCase()] ||
    'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.45)]';

  let doneThisWeek = 0;
  const slotStates = weekSlots.map((slot) => {
    const done = slot.isToday
      ? Boolean(completedToday || completedDates?.has(slot.dateKey))
      : Boolean(completedDates?.has(slot.dateKey));
    if (done) doneThisWeek += 1;
    return { ...slot, done };
  });

  const Wrapper = onInspectYear ? 'button' : 'div';

  return (
    <Wrapper
      type={onInspectYear ? 'button' : undefined}
      onClick={
        onInspectYear
          ? (e: React.MouseEvent) => {
              e.stopPropagation();
              onInspectYear();
            }
          : undefined
      }
      title="This week (Mon-Sun). Tap to view full year."
      className={cn(
        'w-full mb-2.5 group/week text-left',
        onInspectYear && 'cursor-pointer'
      )}
    >
      <div className="flex items-center gap-1.5">
        <div className="grid grid-cols-7 gap-1 flex-1">
          {slotStates.map((slot) => (
            <div key={slot.dateKey} className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  'h-1.5 w-full rounded-full transition-all duration-300',
                  slot.done
                    ? activeClass
                    : slot.isToday
                      ? 'bg-amber-500/25 ring-1 ring-amber-400/60'
                      : slot.isFuture
                        ? 'bg-zinc-800/60'
                        : 'bg-zinc-800'
                )}
              />
              <span
                className={cn(
                  'text-[9px] font-mono leading-none select-none',
                  slot.done
                    ? 'text-zinc-200 font-semibold'
                    : slot.isToday
                      ? 'text-amber-300 font-semibold'
                      : 'text-zinc-600'
                )}
              >
                {slot.shortLabel}
              </span>
            </div>
          ))}
        </div>
        <span className="text-[10px] font-mono text-zinc-400 group-hover/week:text-amber-300 transition-colors shrink-0 pl-1">
          {doneThisWeek}/7
        </span>
      </div>
    </Wrapper>
  );
}
