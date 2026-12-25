/**
 * Pure, local-timezone analytics engine for Daily Quests:
 * - 7-day Mon-Sun weekly completion strip per quest
 * - 12-month x 31-day Year overview heatmap + streaks
 * - Insights dashboard (completion ring, week-by-week, weekday strength,
 *   quest-by-quest %, Morning / Afternoon / Evening reliability)
 */

export type QuestTimeSlot = 'morning' | 'afternoon' | 'evening' | 'anytime';

export type InsightsRange = '4w' | '12w' | 'year';

export interface QuestCompletionRecord {
  id?: string | undefined;
  quest_id: string;
  completed_at: string;
  completed_date?: string | undefined;
  title?: string | undefined;
  category?: string | undefined;
}

export interface QuestLite {
  id: string;
  name: string;
  title?: string | undefined;
  category: string;
  completed?: boolean | undefined;
}

export interface WeekDaySlot {
  dateKey: string;
  shortLabel: string;
  fullLabel: string;
  isToday: boolean;
  isFuture: boolean;
}

export interface YearDayCell {
  day: number;
  dateKey: string;
  count: number;
  isToday: boolean;
  isFuture: boolean;
}

export interface YearMonthRow {
  monthIndex: number;
  label: string;
  shortLabel: string;
  daysInMonth: number;
  cells: YearDayCell[];
  completedDays: number;
  elapsedDays: number;
  monthPercent: number;
}

export interface YearOverviewData {
  year: number;
  months: YearMonthRow[];
  currentStreak: number;
  longestStreak: number;
  daysDone: number;
  totalElapsedDays: number;
  completionPercent: number;
  firstTrackedDate: string | null;
}

export interface WeekdayStat {
  dayIndex: number; // 0 = Mon .. 6 = Sun
  shortLabel: string;
  fullName: string;
  done: number;
  due: number;
  percent: number;
  isStrongest: boolean;
  isWeakest: boolean;
}

export interface QuestInsightRow {
  questId: string;
  name: string;
  category: string;
  done: number;
  due: number;
  percent: number;
  currentStreak: number;
}

export interface WeekBarPoint {
  weekKey: string;
  label: string;
  done: number;
  due: number;
  percent: number;
}

export interface TimeOfDayStat {
  slot: 'morning' | 'afternoon' | 'evening';
  label: string;
  count: number;
  percent: number;
}

export interface InsightsSummary {
  range: InsightsRange;
  rangeLabel: string;
  doneCount: number;
  dueCount: number;
  overallPercent: number;
  previousPercent: number | null;
  deltaPercent: number | null;
  weekByWeek: WeekBarPoint[];
  byWeekday: WeekdayStat[];
  byQuest: QuestInsightRow[];
  timeOfDay: TimeOfDayStat[];
  highlights: string[];
}

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTH_SHORT = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

const WEEKDAY_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const WEEKDAY_FULL = [
  'Mondays',
  'Tuesdays',
  'Wednesdays',
  'Thursdays',
  'Fridays',
  'Saturdays',
  'Sundays',
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/**
 * Formats a Date or ISO timestamp into strict local calendar YYYY-MM-DD.
 */
export function toLocalDateKey(input: Date | string): string {
  const d = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) {
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}/.test(input)) {
      return input.slice(0, 10);
    }
    const fallback = new Date();
    return `${fallback.getFullYear()}-${pad2(fallback.getMonth() + 1)}-${pad2(fallback.getDate())}`;
  }
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function makeDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * Returns 0 for Monday .. 6 for Sunday in local time.
 */
export function getMondayBasedWeekday(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function getLocalTimeOfDayBucket(
  timestamp: string
): 'morning' | 'afternoon' | 'evening' {
  const d = new Date(timestamp);
  const hour = Number.isNaN(d.getTime()) ? 12 : d.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  return 'evening';
}

/**
 * Returns the 7 Mon-Sun day slots for the current local week.
 */
export function getCurrentWeekDates(now: Date = new Date()): WeekDaySlot[] {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toLocalDateKey(todayStart);
  const offsetFromMonday = getMondayBasedWeekday(todayStart);
  const monday = new Date(todayStart);
  monday.setDate(todayStart.getDate() - offsetFromMonday);

  const slots: WeekDaySlot[] = [];
  for (let i = 0; i < 7; i += 1) {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + i);
    const dateKey = toLocalDateKey(dayDate);
    slots.push({
      dateKey,
      shortLabel: WEEKDAY_SHORT[i] ?? 'M',
      fullLabel: WEEKDAY_FULL[i] ?? 'Monday',
      isToday: dateKey === todayKey,
      isFuture: dayDate.getTime() > todayStart.getTime(),
    });
  }
  return slots;
}

/**
 * Builds a map of questId -> Set of local YYYY-MM-DD dates completed in the current week.
 */
export function buildWeeklyMapByQuest(
  completions: QuestCompletionRecord[],
  now: Date = new Date()
): Record<string, Set<string>> {
  const weekDates = getCurrentWeekDates(now);
  const weekKeySet = new Set(weekDates.map((d) => d.dateKey));
  const byQuest: Record<string, Set<string>> = {};

  for (const c of completions) {
    if (!c.quest_id) continue;
    const key = toLocalDateKey(c.completed_at || c.completed_date || '');
    if (!weekKeySet.has(key)) continue;
    const qId = String(c.quest_id);
    if (!byQuest[qId]) byQuest[qId] = new Set<string>();
    byQuest[qId].add(key);
  }

  return byQuest;
}

/**
 * Computes current streak and longest streak from a set of completed YYYY-MM-DD keys
 * within a contiguous range of elapsed dates.
 */
export function computeStreaksFromDateKeys(
  completedKeys: Set<string>,
  orderedElapsedKeys: string[]
): { currentStreak: number; longestStreak: number } {
  let longest = 0;
  let running = 0;

  for (const key of orderedElapsedKeys) {
    if (completedKeys.has(key)) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  // Current streak counts backwards from the latest elapsed day (allowing today not done yet)
  let current = 0;
  let idx = orderedElapsedKeys.length - 1;
  if (idx >= 0) {
    const lastKey = orderedElapsedKeys[idx];
    if (lastKey && !completedKeys.has(lastKey)) {
      idx -= 1;
    }
  }
  while (idx >= 0) {
    const key = orderedElapsedKeys[idx];
    if (key && completedKeys.has(key)) {
      current += 1;
      idx -= 1;
    } else {
      break;
    }
  }

  return { currentStreak: current, longestStreak: longest };
}

/**
 * Builds the 12-month x 31-day Year Overview matrix and stats for either all quests
 * or a single selected quest.
 */
export function buildYearMatrix(
  completions: QuestCompletionRecord[],
  year: number,
  selectedQuestId: string | 'all',
  now: Date = new Date()
): YearOverviewData {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toLocalDateKey(todayStart);

  // Deduplicate (quest_id, dateKey) so duplicate toggles on the same day count once per quest
  const countsByDate = new Map<string, number>();
  const seenQuestDate = new Set<string>();
  let firstTrackedDate: string | null = null;

  for (const c of completions) {
    if (!c.quest_id) continue;
    const qId = String(c.quest_id);
    if (selectedQuestId !== 'all' && qId !== selectedQuestId) continue;

    const dateKey = toLocalDateKey(c.completed_at || c.completed_date || '');
    if (!dateKey.startsWith(`${year}-`)) continue;

    const pair = `${qId}::${dateKey}`;
    if (seenQuestDate.has(pair)) continue;
    seenQuestDate.add(pair);

    countsByDate.set(dateKey, (countsByDate.get(dateKey) || 0) + 1);
    if (!firstTrackedDate || dateKey < firstTrackedDate) {
      firstTrackedDate = dateKey;
    }
  }

  const months: YearMonthRow[] = [];
  const orderedElapsedKeys: string[] = [];
  const completedDateKeys = new Set<string>();
  let totalDaysDone = 0;
  let totalElapsedDays = 0;

  for (let m = 0; m < 12; m += 1) {
    const daysInMonth = getDaysInMonth(year, m);
    const cells: YearDayCell[] = [];
    let monthCompleted = 0;
    let monthElapsed = 0;

    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateObj = new Date(year, m, d);
      const dateKey = makeDateKey(year, m, d);
      const isFuture = dateObj.getTime() > todayStart.getTime();
      const isToday = dateKey === todayKey;
      const count = countsByDate.get(dateKey) || 0;

      if (!isFuture) {
        monthElapsed += 1;
        totalElapsedDays += 1;
        orderedElapsedKeys.push(dateKey);
        if (count > 0) {
          monthCompleted += 1;
          totalDaysDone += 1;
          completedDateKeys.add(dateKey);
        }
      }

      cells.push({ day: d, dateKey, count, isToday, isFuture });
    }

    months.push({
      monthIndex: m,
      label: MONTH_LABELS[m] ?? 'Jan',
      shortLabel: MONTH_SHORT[m] ?? 'J',
      daysInMonth,
      cells,
      completedDays: monthCompleted,
      elapsedDays: monthElapsed,
      monthPercent:
        monthElapsed > 0 ? Math.round((monthCompleted / monthElapsed) * 100) : 0,
    });
  }

  const { currentStreak, longestStreak } = computeStreaksFromDateKeys(
    completedDateKeys,
    orderedElapsedKeys
  );

  return {
    year,
    months,
    currentStreak,
    longestStreak,
    daysDone: totalDaysDone,
    totalElapsedDays,
    completionPercent:
      totalElapsedDays > 0 ? Math.round((totalDaysDone / totalElapsedDays) * 100) : 0,
    firstTrackedDate,
  };
}

/**
 * Builds the Insights Dashboard metrics for 4 weeks, 12 weeks, or Year.
 */
export function buildInsightsSummary(
  completions: QuestCompletionRecord[],
  quests: QuestLite[],
  range: InsightsRange,
  timeSlots: Record<string, QuestTimeSlot> = {},
  now: Date = new Date()
): InsightsSummary {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const rangeDays = range === '4w' ? 28 : range === '12w' ? 84 : 365;
  const rangeLabel =
    range === '4w' ? 'Last 4 weeks' : range === '12w' ? 'Last 12 weeks' : 'Past year';

  const startDate = new Date(todayStart);
  startDate.setDate(todayStart.getDate() - (rangeDays - 1));

  // Previous period for delta comparison (for 4w and 12w)
  const prevStartDate = new Date(startDate);
  prevStartDate.setDate(startDate.getDate() - rangeDays);

  // Build ordered dates in current range
  const rangeDateKeys: string[] = [];
  const dateObjByKey = new Map<string, Date>();
  for (let i = 0; i < rangeDays; i += 1) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const key = toLocalDateKey(d);
    rangeDateKeys.push(key);
    dateObjByKey.set(key, d);
  }
  const rangeKeySet = new Set(rangeDateKeys);

  const prevKeySet = new Set<string>();
  for (let i = 0; i < rangeDays; i += 1) {
    const d = new Date(prevStartDate);
    d.setDate(prevStartDate.getDate() + i);
    prevKeySet.add(toLocalDateKey(d));
  }

  const activeQuests = quests.length > 0 ? quests : [];
  const activeQuestIdSet = new Set(activeQuests.map((q) => String(q.id)));

  // Deduplicate completions per (quest_id, dateKey)
  const seenRange = new Set<string>();
  const seenPrev = new Set<string>();
  const questCompletedDates = new Map<string, Set<string>>();
  const dateCompletionCount = new Map<string, number>();

  // Time-of-day counters
  const slotDoneCount: Record<'morning' | 'afternoon' | 'evening', number> = {
    morning: 0,
    afternoon: 0,
    evening: 0,
  };

  for (const c of completions) {
    if (!c.quest_id) continue;
    const qId = String(c.quest_id);
    if (activeQuestIdSet.size > 0 && !activeQuestIdSet.has(qId)) continue;
    const dateKey = toLocalDateKey(c.completed_at || c.completed_date || '');
    const pair = `${qId}::${dateKey}`;

    if (rangeKeySet.has(dateKey)) {
      if (seenRange.has(pair)) continue;
      seenRange.add(pair);

      dateCompletionCount.set(dateKey, (dateCompletionCount.get(dateKey) || 0) + 1);
      if (!questCompletedDates.has(qId)) questCompletedDates.set(qId, new Set());
      questCompletedDates.get(qId)?.add(dateKey);

      const configuredSlot = timeSlots[qId];
      const bucket =
        configuredSlot && configuredSlot !== 'anytime'
          ? configuredSlot
          : getLocalTimeOfDayBucket(c.completed_at || '');
      slotDoneCount[bucket] += 1;
    } else if (prevKeySet.has(dateKey)) {
      seenPrev.add(pair);
    }
  }

  // Only count days starting from the earliest tracked day inside the range (so brand-new users aren't penalized by 365 empty days)
  const firstActiveIdx = rangeDateKeys.findIndex((k) => (dateCompletionCount.get(k) || 0) > 0);
  const effectiveDateKeys =
    firstActiveIdx >= 0 ? rangeDateKeys.slice(firstActiveIdx) : rangeDateKeys.slice(-7);

  const questCount = Math.max(1, activeQuests.length);
  const doneCount = seenRange.size;
  const dueCount = effectiveDateKeys.length * questCount;
  const overallPercent = dueCount > 0 ? Math.min(100, Math.round((doneCount / dueCount) * 100)) : 0;

  const prevDoneCount = seenPrev.size;
  const previousPercent =
    prevDoneCount > 0 ? Math.min(100, Math.round((prevDoneCount / (rangeDays * questCount)) * 100)) : null;
  const deltaPercent = previousPercent !== null ? overallPercent - previousPercent : null;

  // Week-by-week bars
  const weekBuckets: WeekBarPoint[] = [];
  const totalWeeks = Math.ceil(effectiveDateKeys.length / 7);
  for (let w = 0; w < totalWeeks; w += 1) {
    const slice = effectiveDateKeys.slice(w * 7, w * 7 + 7);
    if (!slice.length) continue;
    let wDone = 0;
    for (const k of slice) {
      wDone += dateCompletionCount.get(k) || 0;
    }
    const wDue = slice.length * questCount;
    const firstKey = slice[0] ?? '';
    const firstDate = dateObjByKey.get(firstKey);
    const label = firstDate
      ? `${firstDate.getDate()} ${MONTH_LABELS[firstDate.getMonth()]}`
      : firstKey;
    weekBuckets.push({
      weekKey: firstKey,
      label,
      done: wDone,
      due: wDue,
      percent: wDue > 0 ? Math.min(100, Math.round((wDone / wDue) * 100)) : 0,
    });
  }

  // By weekday (Mon=0 .. Sun=6)
  const weekdayDone = [0, 0, 0, 0, 0, 0, 0];
  const weekdayDue = [0, 0, 0, 0, 0, 0, 0];
  for (const key of effectiveDateKeys) {
    const d = dateObjByKey.get(key);
    if (!d) continue;
    const wd = getMondayBasedWeekday(d);
    weekdayDone[wd] = (weekdayDone[wd] ?? 0) + (dateCompletionCount.get(key) || 0);
    weekdayDue[wd] = (weekdayDue[wd] ?? 0) + questCount;
  }

  const rawWeekdays = weekdayDone.map((done, idx) => {
    const due = weekdayDue[idx] ?? 0;
    const percent = due > 0 ? Math.min(100, Math.round((done / due) * 100)) : 0;
    return {
      dayIndex: idx,
      shortLabel: WEEKDAY_SHORT[idx] ?? 'M',
      fullName: WEEKDAY_FULL[idx] ?? 'Mondays',
      done,
      due,
      percent,
      isStrongest: false,
      isWeakest: false,
    };
  });

  const maxWdPct = Math.max(...rawWeekdays.map((w) => w.percent));
  const minWdPct = Math.min(...rawWeekdays.map((w) => w.percent));
  const byWeekday = rawWeekdays.map((w) => ({
    ...w,
    isStrongest: maxWdPct > 0 && w.percent === maxWdPct,
    isWeakest: maxWdPct > minWdPct && w.percent === minWdPct,
  }));

  // Quest-by-quest breakdown
  const byQuest: QuestInsightRow[] = activeQuests
    .map((q) => {
      const qId = String(q.id);
      const dates = questCompletedDates.get(qId) || new Set<string>();
      const done = dates.size;
      const due = effectiveDateKeys.length;
      const percent = due > 0 ? Math.min(100, Math.round((done / due) * 100)) : 0;
      const { currentStreak } = computeStreaksFromDateKeys(dates, effectiveDateKeys);
      return {
        questId: qId,
        name: q.name || q.title || 'Quest',
        category: q.category || 'might',
        done,
        due,
        percent,
        currentStreak,
      };
    })
    .sort((a, b) => b.percent - a.percent || b.currentStreak - a.currentStreak);

  // Morning / Afternoon / Evening breakdown
  const totalTimeTagged =
    slotDoneCount.morning + slotDoneCount.afternoon + slotDoneCount.evening;

  // If user tagged specific quests into Morning/Afternoon/Evening, compute true completion % per slot;
  // otherwise compute share of completions across the 3 windows.
  const taggedQuestsBySlot: Record<'morning' | 'afternoon' | 'evening', number> = {
    morning: 0,
    afternoon: 0,
    evening: 0,
  };
  for (const q of activeQuests) {
    const slot = timeSlots[String(q.id)];
    if (slot === 'morning' || slot === 'afternoon' || slot === 'evening') {
      taggedQuestsBySlot[slot] += 1;
    }
  }
  const hasExplicitSlots =
    taggedQuestsBySlot.morning + taggedQuestsBySlot.afternoon + taggedQuestsBySlot.evening > 0;

  const timeOfDay: TimeOfDayStat[] = (['morning', 'afternoon', 'evening'] as const).map(
    (slot) => {
      const count = slotDoneCount[slot];
      let percent = 0;
      if (hasExplicitSlots && taggedQuestsBySlot[slot] > 0) {
        const slotDue = taggedQuestsBySlot[slot] * effectiveDateKeys.length;
        percent = slotDue > 0 ? Math.min(100, Math.round((count / slotDue) * 100)) : 0;
      } else {
        percent = totalTimeTagged > 0 ? Math.round((count / totalTimeTagged) * 100) : 0;
      }
      const label =
        slot === 'morning' ? 'Morning' : slot === 'afternoon' ? 'Afternoon' : 'Evening';
      return { slot, label, count, percent };
    }
  );

  // Plain-English highlights
  const highlights: string[] = [];
  const strongestDay = byWeekday.find((w) => w.isStrongest);
  const weakestDay = byWeekday.find((w) => w.isWeakest);
  if (strongestDay && weakestDay) {
    highlights.push(
      `${strongestDay.fullName} are your strongest day at ${strongestDay.percent}%. ${weakestDay.fullName} are lowest at ${weakestDay.percent}%.`
    );
  } else if (strongestDay) {
    highlights.push(
      `${strongestDay.fullName} are your strongest day at ${strongestDay.percent}%.`
    );
  }

  const bestTime = [...timeOfDay].sort((a, b) => b.percent - a.percent)[0];
  if (bestTime && bestTime.count > 0) {
    highlights.push(
      hasExplicitSlots
        ? `${bestTime.label} quests are your most reliable at ${bestTime.percent}% done.`
        : `Most of your quests happen in the ${bestTime.label.toLowerCase()} (${bestTime.percent}% of completions).`
    );
  }

  if (highlights.length === 0) {
    highlights.push(
      'Check off daily quests for a few days to unlock weekday and time-of-day patterns.'
    );
  }

  return {
    range,
    rangeLabel,
    doneCount,
    dueCount,
    overallPercent,
    previousPercent,
    deltaPercent,
    weekByWeek: weekBuckets,
    byWeekday,
    byQuest,
    timeOfDay,
    highlights,
  };
}
