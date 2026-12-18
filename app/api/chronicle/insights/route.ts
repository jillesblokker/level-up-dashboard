import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { apiLogger } from '@/lib/logger';

function getHourInTimezone(isoString: string, timeZone?: string): number | null {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return null;
    if (timeZone) {
      const hourStr = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        hour12: false,
        timeZone,
      }).format(date);
      const parsed = parseInt(hourStr, 10);
      if (!Number.isNaN(parsed)) return parsed % 24;
    }
    return date.getUTCHours();
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const requestTz = req.headers.get('x-timezone') || undefined;
    const sevenDaysAgoIso = new Date(Date.now() - 7 * 86400000).toISOString();
    const sevenDaysAgoDate = sevenDaysAgoIso.split('T')[0]!;
    const thirtyDaysAgoIso = new Date(Date.now() - 30 * 86400000).toISOString();
    const thirtyDaysAgoDate = thirtyDaysAgoIso.split('T')[0]!;

    // Fetch daily quest completions (30d so we cover both 7d insights and 30d constellation), user's quests, weekly challenges, and journal entries
    const [
      { data: questCompletions },
      { data: userQuests },
      { data: challengeCompletions },
      { data: entries },
    ] = await Promise.all([
      supabaseServer
        .from('quest_completion')
        .select('quest_id, completed_at')
        .eq('user_id', userId)
        .gte('completed_at', thirtyDaysAgoIso),
      supabaseServer
        .from('quests')
        .select('id, name, category')
        .eq('user_id', userId),
      supabaseServer
        .from('challenge_completion')
        .select('date, completed, challenges(category, title)')
        .eq('user_id', userId)
        .eq('completed', true)
        .gte('date', thirtyDaysAgoDate),
      supabaseServer
        .from('chronicle_entries')
        .select('mood_score, mood_tag, entry_date, created_at')
        .eq('user_id', userId)
        .gte('entry_date', sevenDaysAgoDate),
    ]);

    // Build quest lookup supporting UUID and quest name
    const questCategoryMap = new Map<string, string>();
    (userQuests || []).forEach((q: any) => {
      const cat = (q.category || 'might').toLowerCase();
      if (q.id) questCategoryMap.set(String(q.id).toLowerCase(), cat);
      if (q.name) questCategoryMap.set(String(q.name).toLowerCase(), cat);
    });

    const weeklyCategories: Record<string, number> = {};
    const monthlyCategories: Record<string, number> = {};
    const focusBuckets: Record<string, number> = {
      'Morning (5 AM - 12 PM)': 0,
      'Afternoon (12 PM - 5 PM)': 0,
      'Evening (5 PM - 10 PM)': 0,
      'Night (10 PM - 5 AM)': 0,
    };

    let weeklyCount = 0;

    (questCompletions || []).forEach((qc: any) => {
      const cat = questCategoryMap.get(String(qc.quest_id || '').toLowerCase()) || 'might';
      monthlyCategories[cat] = (monthlyCategories[cat] || 0) + 1;

      if (qc.completed_at && qc.completed_at >= sevenDaysAgoIso) {
        weeklyCount += 1;
        weeklyCategories[cat] = (weeklyCategories[cat] || 0) + 1;

        const hour = getHourInTimezone(qc.completed_at, requestTz);
        if (hour !== null) {
          if (hour >= 5 && hour < 12) focusBuckets['Morning (5 AM - 12 PM)']! += 1;
          else if (hour >= 12 && hour < 17) focusBuckets['Afternoon (12 PM - 5 PM)']! += 1;
          else if (hour >= 17 && hour < 22) focusBuckets['Evening (5 PM - 10 PM)']! += 1;
          else focusBuckets['Night (10 PM - 5 AM)']! += 1;
        }
      }
    });

    (challengeCompletions || []).forEach((c: any) => {
      const cat = (c.challenges?.category || 'might').toLowerCase();
      monthlyCategories[cat] = (monthlyCategories[cat] || 0) + 1;
      if (c.date && c.date >= sevenDaysAgoDate) {
        weeklyCount += 1;
        weeklyCategories[cat] = (weeklyCategories[cat] || 0) + 1;
      }
    });

    let topCategory = '';
    let maxCatCount = 0;
    Object.entries(weeklyCategories).forEach(([cat, count]) => {
      if (count > maxCatCount) {
        maxCatCount = count;
        topCategory = cat;
      }
    });

    let peakFocusWindow = 'No habits logged yet';
    let maxBucketCount = 0;
    Object.entries(focusBuckets).forEach(([windowLabel, count]) => {
      if (count > maxBucketCount) {
        maxBucketCount = count;
        peakFocusWindow = windowLabel;
      }
    });

    const moodCounts: Record<string, number> = {};
    (entries || []).forEach((e: any) => {
      const label = e.mood_tag || (e.mood_score ? `Score ${e.mood_score}` : null);
      if (label) {
        moodCounts[label] = (moodCounts[label] || 0) + 1;
      }
    });

    const formattedTopCategory = topCategory
      ? topCategory.charAt(0).toUpperCase() + topCategory.slice(1)
      : 'None yet';

    let takeaway = 'Complete your first daily habit this week to reveal your personal focus rhythm.';
    if (weeklyCount >= 15) {
      takeaway = `Strong momentum: you completed ${weeklyCount} habits over the last 7 days, led by ${formattedTopCategory.toLowerCase()}.`;
    } else if (weeklyCount >= 7) {
      takeaway = `Steady consistency: you averaged ${Math.max(1, Math.round(weeklyCount / 7))} habits a day with ${formattedTopCategory.toLowerCase()} in front.`;
    } else if (weeklyCount > 0) {
      takeaway = `You completed ${weeklyCount} ${weeklyCount === 1 ? 'habit' : 'habits'} this week, mostly in ${formattedTopCategory.toLowerCase()}. Aim for 5 a day to hit your sweet spot.`;
    }

    return NextResponse.json({
      totalCompletions: weeklyCount,
      topCategory: formattedTopCategory,
      topCategoryCount: maxCatCount,
      peakFocusWindow,
      moodDistribution: moodCounts,
      weeklyCategoryCounts: weeklyCategories,
      monthlyCategoryCounts: monthlyCategories,
      takeaway,
    });
  } catch (error) {
    apiLogger.error('[Chronicle Insights API] Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
