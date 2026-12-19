export interface ScribeCompletionRecord {
  date: string; // YYYY-MM-DD
  category?: string | undefined;
  questId?: string | undefined;
  title?: string | undefined;
}

export interface ScribeQuestItem {
  id: string;
  title: string;
  category?: string | undefined;
}

export interface WeeklyScribeNote {
  weekKey: string;
  totalLast7Days: number;
  strongestDayName: string | null;
  strongestDayCount: number;
  topVirtue: string | null;
  slippingQuest: {
    id: string;
    title: string;
    completionsLast7: number;
  } | null;
  headline: string;
  coachingTip: string;
}

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function formatVirtueName(raw?: string): string {
  if (!raw) return 'Might';
  const clean = raw.trim().toLowerCase();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function getIsoWeekKey(now: Date = new Date()): string {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function analyzeWeeklyHabitPatterns(
  completions: ScribeCompletionRecord[],
  activeQuests: ScribeQuestItem[],
  now: Date = new Date()
): WeeklyScribeNote {
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - 6);
  const cutoffStr = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;

  const recent = completions.filter((c) => typeof c.date === 'string' && c.date >= cutoffStr);
  const dayCounts: Record<number, number> = {};
  const virtueCounts: Record<string, number> = {};
  const questCounts: Record<string, number> = {};

  for (const item of recent) {
    const parts = item.date.split('-').map((n) => parseInt(n, 10));
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const localDate = new Date(parts[0]!, parts[1]! - 1, parts[2]!);
      const dow = localDate.getDay();
      dayCounts[dow] = (dayCounts[dow] || 0) + 1;
    }
    if (item.category) {
      const v = formatVirtueName(item.category);
      virtueCounts[v] = (virtueCounts[v] || 0) + 1;
    }
    if (item.questId) {
      questCounts[item.questId] = (questCounts[item.questId] || 0) + 1;
    }
  }

  let strongestDayIdx: number | null = null;
  let strongestDayCount = 0;
  for (const [dowStr, count] of Object.entries(dayCounts)) {
    if (count > strongestDayCount) {
      strongestDayCount = count;
      strongestDayIdx = Number(dowStr);
    }
  }

  let topVirtue: string | null = null;
  let topVirtueCount = 0;
  for (const [virtue, count] of Object.entries(virtueCounts)) {
    if (count > topVirtueCount) {
      topVirtueCount = count;
      topVirtue = virtue;
    }
  }

  // Find a slipping daily quest (<= 1 completion in last 7 days) when user has at least 2 quests
  let slippingQuest: WeeklyScribeNote['slippingQuest'] = null;
  if (activeQuests.length >= 2) {
    const sorted = activeQuests
      .map((q) => ({
        id: q.id,
        title: q.title,
        completionsLast7: questCounts[q.id] || 0,
      }))
      .sort((a, b) => a.completionsLast7 - b.completionsLast7);

    const candidate = sorted[0];
    if (candidate && candidate.completionsLast7 <= 1) {
      slippingQuest = candidate;
    }
  }

  const strongestDayName =
    strongestDayIdx !== null ? WEEKDAY_NAMES[strongestDayIdx] || null : null;

  let headline = 'A quiet ledger this week — one small habit gets the ink flowing again.';
  if (recent.length >= 25) {
    headline = `Remarkable steadiness: ${recent.length} habits logged in the last 7 days.`;
  } else if (recent.length >= 10) {
    headline = `Solid footing: ${recent.length} habits logged across the last 7 days.`;
  } else if (recent.length > 0) {
    headline = `${recent.length} habit${recent.length === 1 ? '' : 's'} logged this week — keep the bar low and steady.`;
  }

  let coachingTip = 'Aim for 5 habits on your next active day to light the hearth.';
  if (slippingQuest) {
    coachingTip = `"${slippingQuest.title}" was only checked ${slippingQuest.completionsLast7 === 0 ? '0 times' : 'once'} this week — try using 2m Kindling on busy days to keep it effortless.`;
  } else if (strongestDayName && topVirtue) {
    coachingTip = `${strongestDayName} was your strongest day (${strongestDayCount} done), led by ${topVirtue}.`;
  }

  return {
    weekKey: getIsoWeekKey(now),
    totalLast7Days: recent.length,
    strongestDayName,
    strongestDayCount,
    topVirtue,
    slippingQuest,
    headline,
    coachingTip,
  };
}
