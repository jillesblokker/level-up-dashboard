'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  buildYearMatrix,
  QuestCompletionRecord,
  QuestLite,
  toLocalDateKey,
} from '@/lib/quest-analytics';
import { collectAllMasteryTrophies } from '@/lib/mastery-engine';
import { useMasterySystem } from '@/lib/mastery-service';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';

interface MilestoneLite {
  id: string;
  name?: string | undefined;
  title?: string | undefined;
  completed?: boolean | undefined;
  date?: string | null | undefined;
}

interface QuestYearViewProps {
  year: number;
  onYearChange: (year: number) => void;
  quests: QuestLite[];
  completions: QuestCompletionRecord[];
  milestones: MilestoneLite[];
  selectedQuestId: string | 'all';
  onSelectQuestId: (id: string | 'all') => void;
  loading?: boolean | undefined;
}

const DAY_NUMBERS = Array.from({ length: 31 }, (_, i) => i + 1);

const CATEGORY_PILL_DOT: Record<string, string> = {
  might: 'bg-orange-400',
  knowledge: 'bg-sky-400',
  honor: 'bg-amber-400',
  castle: 'bg-slate-300',
  craft: 'bg-purple-400',
  vitality: 'bg-rose-400',
  wellness: 'bg-emerald-400',
  exploration: 'bg-cyan-400',
};

export function QuestYearView({
  year,
  onYearChange,
  quests,
  completions,
  milestones,
  selectedQuestId,
  onSelectQuestId,
  loading = false,
}: QuestYearViewProps) {
  const [hoveredCell, setHoveredCell] = useState<{
    dateKey: string;
    count: number;
    isFuture: boolean;
  } | null>(null);
  const [replayMonthLimit, setReplayMonthLimit] = useState<number | null>(null);
  const { subStats } = useMasterySystem();

  const currentYear = new Date().getFullYear();

  const yearData = useMemo(
    () => buildYearMatrix(completions, year, selectedQuestId),
    [completions, year, selectedQuestId]
  );

  // Replay animation across months 0..11
  useEffect(() => {
    if (replayMonthLimit === null) return;
    if (replayMonthLimit >= 12) {
      const doneTimer = setTimeout(() => setReplayMonthLimit(null), 600);
      return () => clearTimeout(doneTimer);
    }
    const timer = setTimeout(() => {
      setReplayMonthLimit((prev) => (prev === null ? null : prev + 1));
    }, 180);
    return () => clearTimeout(timer);
  }, [replayMonthLimit]);

  const selectedQuest =
    selectedQuestId === 'all'
      ? null
      : quests.find((q) => String(q.id) === selectedQuestId) ?? null;

  // Milestones completed in the selected year (or total completed if date wasn't recorded)
  const completedMilestones = useMemo(() => {
    const allCompleted = milestones.filter((m) => Boolean(m.completed));
    const inYear = allCompleted.filter((m) => {
      if (!m.date) return year === currentYear;
      return toLocalDateKey(m.date).startsWith(`${year}-`);
    });
    return { inYear, totalCompleted: allCompleted.length, total: milestones.length };
  }, [milestones, year, currentYear]);

  const yearMasteryTrophies = useMemo(() => {
    return collectAllMasteryTrophies(subStats).filter((t) =>
      toLocalDateKey(t.completedAt).startsWith(`${year}-`)
    );
  }, [subStats, year]);

  const getCellColorClass = (count: number, isFuture: boolean, isToday: boolean) => {
    if (isFuture) {
      return 'bg-transparent border border-zinc-800/60';
    }
    if (count === 0) {
      return cn(
        'bg-zinc-900/90 border border-zinc-800/80',
        isToday && 'ring-1 ring-amber-400/80'
      );
    }
    if (selectedQuestId !== 'all') {
      return cn(
        'bg-emerald-400 border border-emerald-300/80 shadow-[0_0_6px_rgba(52,211,153,0.35)]',
        isToday && 'ring-1 ring-white'
      );
    }
    if (count >= 5) {
      return cn(
        'bg-amber-400 border border-amber-300/90 shadow-[0_0_7px_rgba(251,191,36,0.45)]',
        isToday && 'ring-1 ring-white'
      );
    }
    if (count >= 3) {
      return cn(
        'bg-emerald-400/90 border border-emerald-300/70',
        isToday && 'ring-1 ring-white'
      );
    }
    return cn(
      'bg-emerald-700/80 border border-emerald-500/50',
      isToday && 'ring-1 ring-amber-300'
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Year Header + Replay button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl p-4 sm:p-5 bg-zinc-950/90 border border-amber-900/40">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 rounded-xl p-1">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-slate-300 hover:text-amber-200"
              onClick={() => onYearChange(year - 1)}
              aria-label="Previous year"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="font-serif font-bold text-2xl text-amber-100 px-2 tabular-nums">
              {year}
            </span>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-slate-300 hover:text-amber-200"
              disabled={year >= currentYear}
              onClick={() => onYearChange(year + 1)}
              aria-label="Next year"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <div>
            <div className="text-xs text-amber-300/90 font-medium">
              {selectedQuest ? selectedQuest.name : 'All daily quests'}
            </div>
            <div className="text-sm text-slate-200 font-semibold">
              {yearData.daysDone} {yearData.daysDone === 1 ? 'day' : 'days'} done this year
            </div>
          </div>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setReplayMonthLimit(replayMonthLimit === null ? 1 : null)}
          className="w-full sm:w-auto border-amber-500/40 bg-amber-950/35 text-amber-100 hover:bg-amber-900/50 hover:text-white"
        >
          {replayMonthLimit === null ? (
            <>
              <Play className="w-3.5 h-3.5 mr-1.5" />
              Replay the year
            </>
          ) : (
            <>
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              Stop replay
            </>
          )}
        </Button>
      </div>

      {/* Scrollable per-quest filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => onSelectQuestId('all')}
          className={cn(
            'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors shrink-0',
            selectedQuestId === 'all'
              ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
              : 'bg-zinc-950/90 text-slate-300 border-slate-800 hover:border-amber-500/40 hover:text-amber-200'
          )}
        >
          All quests
        </button>
        {quests.map((q) => {
          const qId = String(q.id);
          const isSelected = selectedQuestId === qId;
          const dotColor =
            CATEGORY_PILL_DOT[(q.category || '').toLowerCase()] || 'bg-amber-400';
          return (
            <button
              key={qId}
              type="button"
              onClick={() => onSelectQuestId(qId)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors shrink-0',
                isSelected
                  ? 'bg-emerald-400 text-slate-950 border-emerald-300 font-semibold'
                  : 'bg-zinc-950/90 text-slate-300 border-slate-800 hover:border-amber-500/40 hover:text-amber-200'
              )}
            >
              <span
                className={cn(
                  'w-2 h-2 rounded-full shrink-0',
                  isSelected ? 'bg-slate-950' : dotColor
                )}
              />
              <span className="max-w-[180px] truncate">{q.name || q.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main 12x31 Grid + Right Stats Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px] gap-4">
        {/* 12x31 Calendar Matrix */}
        <div className="rounded-2xl p-4 sm:p-5 bg-zinc-950/90 border border-amber-900/40 space-y-3 overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Loading {year} quest history...
            </div>
          ) : (
            <div className="min-w-[560px]">
              {/* Day number header */}
              <div className="grid grid-cols-[36px_repeat(31,minmax(0,1fr))_40px] gap-1 items-center mb-1.5">
                <span />
                {DAY_NUMBERS.map((day) => (
                  <span
                    key={`hdr-${day}`}
                    className="text-[9px] font-mono text-slate-500 text-center select-none"
                  >
                    {day % 2 === 1 ? day : ''}
                  </span>
                ))}
                <span className="text-[9px] font-mono text-slate-500 text-right">%</span>
              </div>

              {/* 12 Month rows */}
              <div className="space-y-1.5">
                {yearData.months.map((month) => {
                  const hiddenByReplay =
                    replayMonthLimit !== null && month.monthIndex >= replayMonthLimit;

                  return (
                    <div
                      key={month.label}
                      className="grid grid-cols-[36px_repeat(31,minmax(0,1fr))_40px] gap-1 items-center"
                    >
                      <span className="text-[11px] font-mono text-slate-400 select-none">
                        {month.label}
                      </span>
                      {DAY_NUMBERS.map((day) => {
                        const cell = month.cells[day - 1];
                        if (!cell) {
                          return <div key={`empty-${month.monthIndex}-${day}`} className="aspect-square" />;
                        }
                        const effectiveCount = hiddenByReplay ? 0 : cell.count;
                        return (
                          <button
                            key={cell.dateKey}
                            type="button"
                            onMouseEnter={() =>
                              setHoveredCell({
                                dateKey: cell.dateKey,
                                count: cell.count,
                                isFuture: cell.isFuture,
                              })
                            }
                            onFocus={() =>
                              setHoveredCell({
                                dateKey: cell.dateKey,
                                count: cell.count,
                                isFuture: cell.isFuture,
                              })
                            }
                            aria-label={`${cell.dateKey}: ${cell.count} completed`}
                            className={cn(
                              'aspect-square w-full rounded-[4px] transition-all duration-300 hover:scale-110 focus:outline-none',
                              getCellColorClass(effectiveCount, cell.isFuture, cell.isToday)
                            )}
                          />
                        );
                      })}
                      <span className="text-[11px] font-mono text-slate-400 text-right tabular-nums">
                        {month.elapsedDays > 0 ? `${month.monthPercent}%` : ''}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Footer legend + hover readout */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-800/80 text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <span>Less</span>
                  <span className="w-3 h-3 rounded-[3px] bg-zinc-900 border border-zinc-800" />
                  <span className="w-3 h-3 rounded-[3px] bg-emerald-700/80 border border-emerald-500/50" />
                  <span className="w-3 h-3 rounded-[3px] bg-emerald-400/90 border border-emerald-300/70" />
                  {selectedQuestId === 'all' && (
                    <span className="w-3 h-3 rounded-[3px] bg-amber-400 border border-amber-300" />
                  )}
                  <span>More</span>
                </div>
                <div className="font-mono text-slate-300">
                  {hoveredCell
                    ? hoveredCell.isFuture
                      ? `${hoveredCell.dateKey} · upcoming`
                      : `${hoveredCell.dateKey} · ${hoveredCell.count} ${
                          hoveredCell.count === 1 ? 'quest' : 'quests'
                        } done`
                    : 'Tap or hover any day for details'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right-Hand Stats Panel */}
        <div className="rounded-2xl p-5 bg-zinc-950/90 border border-amber-900/40 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="text-xs font-medium text-amber-300/90 truncate">
              {selectedQuest ? selectedQuest.name : 'All daily quests'}
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-400">Current streak</div>
                <div className="font-mono font-bold text-2xl text-slate-100">
                  {yearData.currentStreak}{' '}
                  <span className="text-xs font-sans font-normal text-slate-400">days</span>
                </div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center">
                <Flame className="w-5 h-5 text-amber-400" />
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-400">Longest streak</div>
              <div className="font-mono font-bold text-2xl text-slate-100">
                {yearData.longestStreak}{' '}
                <span className="text-xs font-sans font-normal text-slate-400">days</span>
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-400">Days done</div>
              <div className="font-mono font-bold text-2xl text-slate-100">
                {yearData.daysDone}{' '}
                <span className="text-xs font-sans font-normal text-slate-400">
                  of {yearData.totalElapsedDays}
                </span>
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-400">Completion</div>
              <div className="font-mono font-bold text-2xl text-amber-300">
                {yearData.completionPercent}%{' '}
                <span className="text-xs font-sans font-normal text-slate-400">this year</span>
              </div>
            </div>
          </div>

          {/* Month by month mini bar chart */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2">
            <div className="text-[11px] font-medium text-slate-400">Month by month</div>
            <div className="grid grid-cols-12 gap-1 items-end h-20">
              {yearData.months.map((m) => (
                <div
                  key={`bar-${m.monthIndex}`}
                  className="flex flex-col items-center justify-end h-full gap-1"
                  title={`${m.label}: ${m.monthPercent}%`}
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={cn(
                        'w-full rounded-t-sm transition-all duration-500',
                        m.monthPercent >= 70
                          ? 'bg-amber-400'
                          : m.monthPercent > 0
                            ? 'bg-emerald-500/80'
                            : 'bg-zinc-800/70'
                      )}
                      style={{ height: `${Math.max(m.monthPercent > 0 ? 10 : 4, m.monthPercent)}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-slate-500">{m.shortLabel}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Milestones & Mastery Trophies Strip */}
      <div className="rounded-2xl p-4 sm:p-5 bg-zinc-950/90 border border-amber-900/40 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h4 className="font-serif font-bold text-sm text-amber-100">
              Milestones and mastery tiers in {year}
            </h4>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {completedMilestones.inYear.length} milestones · {yearMasteryTrophies.length} mastery tiers
          </span>
        </div>

        {completedMilestones.inYear.length === 0 && yearMasteryTrophies.length === 0 ? (
          <p className="text-xs text-slate-400">
            Completed milestones and ascended 0-100 mastery tiers for {year} will appear here.
            {completedMilestones.totalCompleted > 0
              ? ` (${completedMilestones.totalCompleted} of ${completedMilestones.total} lifetime milestones reached overall.)`
              : ''}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {completedMilestones.inYear.map((m) => (
              <div
                key={`ms-${m.id}`}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-950/40 border border-emerald-500/35 text-xs text-emerald-100"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{m.name || m.title || 'Milestone'}</span>
              </div>
            ))}
            {yearMasteryTrophies.map((t) => (
              <div
                key={t.id}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-950/45 border border-amber-500/45 text-xs text-amber-100"
              >
                <Award className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>{t.title}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
