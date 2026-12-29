'use client';

import React, { useMemo, useState } from 'react';
import {
  buildInsightsSummary,
  InsightsRange,
  QuestCompletionRecord,
  QuestLite,
  QuestTimeSlot,
} from '@/lib/quest-analytics';
import { cn } from '@/lib/utils';
import { Calendar, Clock, Flame, Sparkles } from 'lucide-react';

interface QuestInsightsViewProps {
  quests: QuestLite[];
  completions: QuestCompletionRecord[];
  timeSlots: Record<string, QuestTimeSlot>;
  onOpenQuestYear: (questId: string) => void;
  loading?: boolean | undefined;
}

const CATEGORY_BAR_COLOR: Record<string, string> = {
  might: 'bg-orange-400',
  knowledge: 'bg-sky-400',
  honor: 'bg-amber-400',
  castle: 'bg-slate-300',
  craft: 'bg-purple-400',
  vitality: 'bg-rose-400',
  wellness: 'bg-emerald-400',
  exploration: 'bg-cyan-400',
};

export function QuestInsightsView({
  quests,
  completions,
  timeSlots,
  onOpenQuestYear,
  loading = false,
}: QuestInsightsViewProps) {
  const [range, setRange] = useState<InsightsRange>('12w');

  const summary = useMemo(
    () => buildInsightsSummary(completions, quests, range, timeSlots),
    [completions, quests, range, timeSlots]
  );

  // SVG Ring math
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, Math.max(0, summary.overallPercent)) / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Header + Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-serif font-bold text-xl text-amber-100">Quest insights</h3>
          <p className="text-xs text-slate-400">
            {summary.rangeLabel} · Daily quests consistency and time-of-day patterns
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-zinc-950/90 border border-amber-900/40 self-start sm:self-auto">
          {(
            [
              { id: '4w', label: '4 weeks' },
              { id: '12w', label: '12 weeks' },
              { id: 'year', label: 'Year' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                range === opt.id
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-amber-200'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl p-10 bg-zinc-950/90 border border-amber-900/40 text-center text-xs text-slate-400">
          Calculating insights...
        </div>
      ) : (
        <>
          {/* Top 3-card row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* 1. Completion Ring */}
            <div className="rounded-2xl p-5 bg-zinc-950/90 border border-amber-900/40 flex flex-col justify-between gap-4">
              <div className="text-xs font-medium text-slate-400">Done out of due</div>
              <div className="flex items-center gap-5">
                <div className="relative w-28 h-28 shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 104 104">
                    <circle
                      cx="52"
                      cy="52"
                      r={radius}
                      fill="none"
                      stroke="rgba(30,41,59,0.9)"
                      strokeWidth="10"
                    />
                    <circle
                      cx="52"
                      cy="52"
                      r={radius}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-mono font-bold text-2xl text-amber-100">
                      {summary.overallPercent}%
                    </span>
                  </div>
                </div>
                <div className="space-y-1 min-w-0">
                  {summary.deltaPercent !== null ? (
                    <div
                      className={cn(
                        'text-sm font-semibold',
                        summary.deltaPercent >= 0 ? 'text-emerald-300' : 'text-rose-300'
                      )}
                    >
                      {summary.deltaPercent >= 0 ? '+' : ''}
                      {summary.deltaPercent}% vs prior period
                    </div>
                  ) : (
                    <div className="text-sm font-semibold text-slate-200">
                      Current range baseline
                    </div>
                  )}
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {summary.doneCount.toLocaleString()} done out of{' '}
                    {summary.dueCount.toLocaleString()} due
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Week by week */}
            <div className="rounded-2xl p-5 bg-zinc-950/90 border border-amber-900/40 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-medium">Week by week</span>
                <span>Share done</span>
              </div>
              <div className="flex items-end gap-1 h-28 pt-2">
                {summary.weekByWeek.length === 0 ? (
                  <div className="w-full text-center text-xs text-slate-500 self-center">
                    No completions in this range yet
                  </div>
                ) : (
                  summary.weekByWeek.map((week) => (
                    <div
                      key={week.weekKey}
                      title={`Week of ${week.label}: ${week.percent}% (${week.done}/${week.due})`}
                      className="flex-1 h-full flex items-end"
                    >
                      <div
                        className={cn(
                          'w-full rounded-t-sm transition-all duration-500 min-h-[3px]',
                          week.percent >= 75
                            ? 'bg-amber-400'
                            : week.percent > 0
                              ? 'bg-emerald-500/80'
                              : 'bg-zinc-800'
                        )}
                        style={{ height: `${Math.max(4, week.percent)}%` }}
                      />
                    </div>
                  ))
                )}
              </div>
              {summary.weekByWeek.length > 0 && (
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>{summary.weekByWeek[0]?.label}</span>
                  <span>
                    {summary.weekByWeek[summary.weekByWeek.length - 1]?.label}
                  </span>
                </div>
              )}
            </div>

            {/* 3. By weekday */}
            <div className="rounded-2xl p-5 bg-zinc-950/90 border border-amber-900/40 flex flex-col justify-between gap-4">
              <div className="text-xs font-medium text-slate-400">By weekday</div>
              <div className="grid grid-cols-7 gap-2 items-end h-32">
                {summary.byWeekday.map((day) => (
                  <div
                    key={day.dayIndex}
                    className="flex flex-col items-center justify-end h-full gap-1.5"
                    title={`${day.fullName}: ${day.percent}%`}
                  >
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                      {day.percent}
                    </span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={cn(
                          'w-full rounded-t-md transition-all duration-500',
                          day.isStrongest
                            ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.4)]'
                            : day.percent > 0
                              ? 'bg-emerald-500/75'
                              : 'bg-zinc-800'
                        )}
                        style={{ height: `${Math.max(8, day.percent)}%` }}
                      />
                    </div>
                    <span
                      className={cn(
                        'text-[11px] font-mono',
                        day.isStrongest ? 'text-amber-300 font-bold' : 'text-slate-400'
                      )}
                    >
                      {day.shortLabel}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom 2-card row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Quest by quest */}
            <div className="rounded-2xl p-5 bg-zinc-950/90 border border-amber-900/40 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">Quest by quest</span>
                <span className="text-[11px] text-slate-500">Tap a quest to view its year</span>
              </div>

              {summary.byQuest.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">
                  Add daily quests to see per-quest completion rates and streaks.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {summary.byQuest.map((row) => {
                    const barColor =
                      CATEGORY_BAR_COLOR[row.category.toLowerCase()] || 'bg-amber-400';
                    return (
                      <button
                        key={row.questId}
                        type="button"
                        onClick={() => onOpenQuestYear(row.questId)}
                        className="w-full group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-900/70 transition-colors text-left"
                      >
                        <span className="text-xs text-slate-200 group-hover:text-amber-200 truncate w-32 sm:w-40 shrink-0">
                          {row.name}
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-500',
                              barColor
                            )}
                            style={{ width: `${row.percent}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-slate-200 w-9 text-right shrink-0 tabular-nums">
                          {row.percent}%
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-300 w-10 justify-end shrink-0 tabular-nums">
                          <Flame className="w-3 h-3 text-amber-400" />
                          {row.currentStreak}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* What the numbers say + Morning / Afternoon / Evening */}
            <div className="rounded-2xl p-5 bg-zinc-950/90 border border-amber-900/40 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>What the numbers say</span>
                </div>

                <div className="space-y-3">
                  {summary.highlights.map((text, idx) => (
                    <div
                      key={`hl-${idx}`}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80"
                    >
                      {idx === 0 ? (
                        <Calendar className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      ) : (
                        <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      <p className="text-xs text-slate-200 leading-relaxed">{text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Morning / Afternoon / Evening strip */}
              <div className="pt-4 border-t border-slate-800/80 grid grid-cols-3 gap-3">
                {summary.timeOfDay.map((slot) => (
                  <div
                    key={slot.slot}
                    className="rounded-xl p-3 bg-slate-950/60 border border-slate-800/80"
                  >
                    <div className="font-mono font-bold text-xl text-amber-200">
                      {slot.percent}%
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{slot.label}</div>
                    <div className="text-[10px] font-mono text-slate-500">
                      {slot.count} logged
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
