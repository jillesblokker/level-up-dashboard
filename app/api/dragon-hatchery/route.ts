import { NextRequest, NextResponse } from 'next/server';
import { auth, getAuth } from '@clerk/nextjs/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { verifyClerkJWT } from '@/lib/supabase/jwt-verification';
import { apiLogger } from '@/lib/logger';
import { formatDate, getToday } from '@/lib/date-utils';
import {
  DRAGON_BREEDS,
  DragonBreedId,
  HATCH_TARGET_DAYS,
  getHatcheryStage,
  getLocalCalendarDateString,
} from '@/lib/dragon-hatchery';

export const dynamic = 'force-dynamic';

interface HatcheryPrefState {
  activeBreed: DragonBreedId;
  nurtureDays: number;
  lastNurturedDate: string | null;
  nurtureDates: string[];
  hatched: boolean;
  hatchedBreeds: DragonBreedId[];
  totalHatchedCount: number;
  updatedAt?: string | undefined;
}

const DEFAULT_STATE: HatcheryPrefState = {
  activeBreed: 'sapphire',
  nurtureDays: 0,
  lastNurturedDate: null,
  nurtureDates: [],
  hatched: false,
  hatchedBreeds: [],
  totalHatchedCount: 0,
};

function sanitizeLocalDate(raw: string | null | undefined): string {
  if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }
  return getLocalCalendarDateString(new Date());
}

function normalizeState(raw: unknown): HatcheryPrefState {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_STATE };
  const obj = raw as Record<string, any>;
  const rawBreed = obj['activeBreed'];
  const breed: DragonBreedId =
    typeof rawBreed === 'string' && rawBreed in DRAGON_BREEDS
      ? (rawBreed as DragonBreedId)
      : 'sapphire';

  const rawHatched = obj['hatchedBreeds'];
  const hatchedBreeds: DragonBreedId[] = Array.isArray(rawHatched)
    ? rawHatched.filter((b: any) => typeof b === 'string' && b in DRAGON_BREEDS)
    : [];

  const rawDates = obj['nurtureDates'];
  const rawLastDate = obj['lastNurturedDate'];
  const rawUpdatedAt = obj['updatedAt'];

  return {
    activeBreed: breed,
    nurtureDays: Math.max(0, Math.min(HATCH_TARGET_DAYS, Number(obj['nurtureDays']) || 0)),
    lastNurturedDate: typeof rawLastDate === 'string' ? rawLastDate : null,
    nurtureDates: Array.isArray(rawDates)
      ? rawDates.filter((d: any) => typeof d === 'string').slice(-30)
      : [],
    hatched: Boolean(obj['hatched']),
    hatchedBreeds,
    totalHatchedCount: Math.max(hatchedBreeds.length, Number(obj['totalHatchedCount']) || 0),
    updatedAt: typeof rawUpdatedAt === 'string' ? rawUpdatedAt : undefined,
  };
}

async function resolveUserId(request: NextRequest): Promise<string | null> {
  try {
    const jwt = await verifyClerkJWT(request);
    if (jwt?.userId) return jwt.userId;
  } catch {}
  try {
    const { userId } = await auth();
    if (userId) return userId;
  } catch {}
  try {
    const { userId } = await getAuth(request);
    if (userId) return userId;
  } catch {}
  return null;
}

function toValidUUID(str: string): string {
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)) {
    return str;
  }
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(12, '0');
  return `00000000-0000-4000-8000-${hex.slice(0, 12)}`;
}

interface TodayHabitSummary {
  count: number;
  categories: Set<string>;
}

async function getTodayHabitSummary(
  userId: string,
  localDate: string,
  requestTz?: string
): Promise<TodayHabitSummary> {
  try {
    const effectiveToday = requestTz ? getToday(requestTz) : localDate;
    const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

    const [questCompRes, challengeCompRes, userQuestsRes] = await Promise.all([
      supabaseServer
        .from('quest_completion')
        .select('quest_id, completed, completed_at, created_at')
        .eq('user_id', userId)
        .gte('completed_at', twoDaysAgo),
      supabaseServer
        .from('challenge_completion')
        .select('challenge_id, completed, date, completed_at')
        .eq('user_id', userId)
        .eq('completed', true),
      supabaseServer
        .from('quests')
        .select('id, name, title, category, completed, updated_at')
        .eq('user_id', userId),
    ]);

    const todayUtc = new Date().toISOString().split('T')[0];
    const matchesCalendarToday = (ts?: string | null): boolean => {
      if (!ts) return false;
      const d = new Date(ts);
      if (Number.isNaN(d.getTime())) return String(ts).split('T')[0] === effectiveToday;
      const tzDate = requestTz ? formatDate(d, requestTz) : String(ts).split('T')[0];
      const utcDate = d.toISOString().split('T')[0];
      return tzDate === localDate || tzDate === effectiveToday || utcDate === localDate || utcDate === todayUtc;
    };

    const todayQuestRows = Array.isArray(questCompRes.data)
      ? questCompRes.data.filter((row: any) => row?.completed !== false && matchesCalendarToday(row?.completed_at || row?.created_at))
      : [];

    const todayChallengeRows = Array.isArray(challengeCompRes.data)
      ? challengeCompRes.data.filter((row: any) => {
          if (row?.date && (row.date === localDate || row.date === effectiveToday)) return true;
          return matchesCalendarToday(row?.completed_at);
        })
      : [];

    // Fallback: user quests toggled directly with completed=true & updated_at today
    const completedQuestFlagRows = Array.isArray(userQuestsRes.data)
      ? userQuestsRes.data.filter((q: any) => q?.completed === true && matchesCalendarToday(q?.updated_at))
      : [];

    const distinctHabitKeys = new Set<string>();
    const categories = new Set<string>();
    const questLookup = new Map<string, string>();

    if (Array.isArray(userQuestsRes.data)) {
      for (const q of userQuestsRes.data) {
        if (!q?.category) continue;
        const cat = String(q.category).toLowerCase();
        if (q.id) {
          const idStr = String(q.id).toLowerCase();
          questLookup.set(idStr, cat);
          questLookup.set(toValidUUID(idStr), cat);
        }
        if (q.name) {
          const nameStr = String(q.name).toLowerCase();
          questLookup.set(nameStr, cat);
          questLookup.set(toValidUUID(nameStr), cat);
        }
      }
    }

    const unresolvedIds: string[] = [];
    for (const row of todayQuestRows) {
      const qid = row?.quest_id ? String(row.quest_id) : '';
      if (qid) distinctHabitKeys.add(`q:${qid.toLowerCase()}`);
      const mappedCat = questLookup.get(qid.toLowerCase()) || questLookup.get(toValidUUID(qid.toLowerCase()));
      if (mappedCat) {
        categories.add(mappedCat);
      } else if (qid && /^[0-9a-f-]{36}$/i.test(qid)) {
        unresolvedIds.push(qid);
      }
    }

    for (const row of todayChallengeRows) {
      const cid = row?.challenge_id ? String(row.challenge_id) : '';
      if (cid) distinctHabitKeys.add(`c:${cid.toLowerCase()}`);
    }

    for (const q of completedQuestFlagRows) {
      if (q?.id) distinctHabitKeys.add(`q:${String(q.id).toLowerCase()}`);
      if (q?.category) categories.add(String(q.category).toLowerCase());
    }

    if (unresolvedIds.length > 0) {
      const { data: extraQuests } = await supabaseServer
        .from('quests')
        .select('id, category')
        .in('id', Array.from(new Set(unresolvedIds)));
      if (Array.isArray(extraQuests)) {
        for (const q of extraQuests) {
          if (q?.category) categories.add(String(q.category).toLowerCase());
        }
      }
    }

    const totalCount = Math.max(
      distinctHabitKeys.size,
      todayQuestRows.length + todayChallengeRows.length
    );

    return { count: totalCount, categories };
  } catch (err) {
    apiLogger.warn('[Dragon Hatchery API] Today habit summary check fallback:', err);
    return { count: 0, categories: new Set() };
  }
}

function isBreedAlignedToday(breedId: DragonBreedId, todayCategories: Set<string>): boolean {
  const breed = DRAGON_BREEDS[breedId];
  return breed.focusCategories.some((cat) => todayCategories.has(cat));
}

export async function GET(request: NextRequest) {
  try {
    const userId = await resolveUserId(request);
    const requestTz = request.headers.get('x-timezone') || undefined;
    const localDate = sanitizeLocalDate(
      request.nextUrl.searchParams.get('localDate') || (requestTz ? getToday(requestTz) : undefined)
    );

    let state: HatcheryPrefState = { ...DEFAULT_STATE };
    let todaySummary: TodayHabitSummary = { count: 0, categories: new Set() };

    if (userId) {
      try {
        const { data: prefData } = await supabaseServer
          .from('user_preferences')
          .select('preference_value')
          .eq('user_id', userId)
          .eq('preference_key', 'dragon_hatchery_state')
          .maybeSingle();

        if (prefData?.preference_value) {
          state = normalizeState(prefData.preference_value);
        }

        todaySummary = await getTodayHabitSummary(userId, localDate, requestTz);
      } catch (err) {
        apiLogger.warn('[Dragon Hatchery API] DB load fallback:', err);
      }
    }

    // Strict calendar date matching (never rolling 24h)
    const nurturedToday = state.lastNurturedDate === localDate;
    const stage = getHatcheryStage(state.nurtureDays, state.hatched);
    const canHatch = !state.hatched && state.nurtureDays >= HATCH_TARGET_DAYS;
    const breedAlignedToday = isBreedAlignedToday(state.activeBreed, todaySummary.categories);

    return NextResponse.json({
      success: true,
      data: {
        ...state,
        localDate,
        stage,
        targetDays: HATCH_TARGET_DAYS,
        nurturedToday,
        canHatch,
        habitsCompletedToday: todaySummary.count,
        breedAlignedToday,
        breedInfo: DRAGON_BREEDS[state.activeBreed],
      },
    });
  } catch (error: any) {
    apiLogger.error('[Dragon Hatchery API] GET Error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await resolveUserId(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, breedId, localDate: rawLocalDate } = body || {};
    const requestTz = request.headers.get('x-timezone') || undefined;
    const localDate = sanitizeLocalDate(rawLocalDate || (requestTz ? getToday(requestTz) : undefined));

    // Load current state
    let state: HatcheryPrefState = { ...DEFAULT_STATE };
    try {
      const { data: prefData } = await supabaseServer
        .from('user_preferences')
        .select('preference_value')
        .eq('user_id', userId)
        .eq('preference_key', 'dragon_hatchery_state')
        .maybeSingle();

      if (prefData?.preference_value) {
        state = normalizeState(prefData.preference_value);
      }
    } catch (err) {
      apiLogger.warn('[Dragon Hatchery API] Load existing state fallback:', err);
    }

    if (action === 'select_egg') {
      if (!breedId || !(breedId in DRAGON_BREEDS)) {
        return NextResponse.json({ error: 'Invalid dragon breed' }, { status: 400 });
      }

      const nextState: HatcheryPrefState = {
        ...state,
        activeBreed: breedId as DragonBreedId,
        nurtureDays: 0,
        lastNurturedDate: null,
        nurtureDates: [],
        hatched: false,
        updatedAt: new Date().toISOString(),
      };

      await supabaseServer
        .from('user_preferences')
        .upsert(
          {
            user_id: userId,
            preference_key: 'dragon_hatchery_state',
            preference_value: nextState,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,preference_key' }
        );

      return NextResponse.json({
        success: true,
        message: 'New egg placed in nest',
        data: {
          ...nextState,
          localDate,
          stage: getHatcheryStage(nextState.nurtureDays, nextState.hatched),
          targetDays: HATCH_TARGET_DAYS,
          nurturedToday: false,
          canHatch: false,
          breedInfo: DRAGON_BREEDS[nextState.activeBreed],
        },
      });
    }

    if (action === 'nurture') {
      if (state.hatched) {
        return NextResponse.json({ error: 'Egg has already hatched. Place a new egg to incubate.' }, { status: 400 });
      }

      // Strict calendar-date check
      if (state.lastNurturedDate === localDate) {
        return NextResponse.json({ error: 'Already nurtured today' }, { status: 400 });
      }

      if (state.nurtureDays >= HATCH_TARGET_DAYS) {
        return NextResponse.json({ error: 'Egg is already ready to hatch' }, { status: 400 });
      }

      const todaySummary = await getTodayHabitSummary(userId, localDate, requestTz);
      if (todaySummary.count < 1) {
        return NextResponse.json(
          { error: 'Complete at least 1 real habit today to warm the egg.' },
          { status: 400 }
        );
      }

      const breedAlignedToday = isBreedAlignedToday(state.activeBreed, todaySummary.categories);
      const growthStep = breedAlignedToday ? 2 : 1;
      const nextDays = Math.min(HATCH_TARGET_DAYS, state.nurtureDays + growthStep);
      const nextDates = Array.from(new Set([...state.nurtureDates, localDate])).slice(-30);

      const nextState: HatcheryPrefState = {
        ...state,
        nurtureDays: nextDays,
        lastNurturedDate: localDate,
        nurtureDates: nextDates,
        updatedAt: new Date().toISOString(),
      };

      await supabaseServer
        .from('user_preferences')
        .upsert(
          {
            user_id: userId,
            preference_key: 'dragon_hatchery_state',
            preference_value: nextState,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,preference_key' }
        );

      // Award +15 gold nurturing bonus
      const NURTURE_GOLD = 15;
      try {
        const { data: charStats } = await supabaseServer
          .from('character_stats')
          .select('gold, stats_data')
          .eq('user_id', userId)
          .maybeSingle();

        if (charStats) {
          const newGold = (charStats.gold || 0) + NURTURE_GOLD;
          await supabaseServer
            .from('character_stats')
            .update({
              gold: newGold,
              stats_data: {
                ...(charStats.stats_data || {}),
                gold: newGold,
              },
            })
            .eq('user_id', userId);
        }
      } catch (goldErr) {
        apiLogger.warn('[Dragon Hatchery API] Nurture gold update fallback:', goldErr);
      }

      const nextStage = getHatcheryStage(nextState.nurtureDays, nextState.hatched);

      return NextResponse.json({
        success: true,
        message: breedAlignedToday ? 'Egg nurtured with 2× breed warmth' : 'Egg nurtured for today',
        goldAwarded: NURTURE_GOLD,
        data: {
          ...nextState,
          localDate,
          stage: nextStage,
          targetDays: HATCH_TARGET_DAYS,
          nurturedToday: true,
          canHatch: nextState.nurtureDays >= HATCH_TARGET_DAYS,
          habitsCompletedToday: todaySummary.count,
          breedAlignedToday,
          growthApplied: growthStep,
          breedInfo: DRAGON_BREEDS[nextState.activeBreed],
        },
      });
    }

    if (action === 'hatch') {
      if (state.hatched) {
        return NextResponse.json({ error: 'Egg already hatched' }, { status: 400 });
      }
      if (state.nurtureDays < HATCH_TARGET_DAYS) {
        return NextResponse.json({ error: 'Egg needs more nurturing days before hatching' }, { status: 400 });
      }

      const hatchedBreeds = Array.from(new Set([...state.hatchedBreeds, state.activeBreed])) as DragonBreedId[];
      const nextState: HatcheryPrefState = {
        ...state,
        hatched: true,
        hatchedBreeds,
        totalHatchedCount: state.totalHatchedCount + 1,
        updatedAt: new Date().toISOString(),
      };

      await supabaseServer
        .from('user_preferences')
        .upsert(
          {
            user_id: userId,
            preference_key: 'dragon_hatchery_state',
            preference_value: nextState,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,preference_key' }
        );

      // Award +100 gold hatch celebration reward
      const HATCH_GOLD = 100;
      try {
        const { data: charStats } = await supabaseServer
          .from('character_stats')
          .select('gold, stats_data')
          .eq('user_id', userId)
          .maybeSingle();

        if (charStats) {
          const newGold = (charStats.gold || 0) + HATCH_GOLD;
          await supabaseServer
            .from('character_stats')
            .update({
              gold: newGold,
              stats_data: {
                ...(charStats.stats_data || {}),
                gold: newGold,
              },
            })
            .eq('user_id', userId);
        }
      } catch (goldErr) {
        apiLogger.warn('[Dragon Hatchery API] Hatch gold update fallback:', goldErr);
      }

      return NextResponse.json({
        success: true,
        message: 'Dragon whelp hatched!',
        goldAwarded: HATCH_GOLD,
        data: {
          ...nextState,
          localDate,
          stage: 4,
          targetDays: HATCH_TARGET_DAYS,
          nurturedToday: state.lastNurturedDate === localDate,
          canHatch: false,
          breedInfo: DRAGON_BREEDS[nextState.activeBreed],
        },
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    apiLogger.error('[Dragon Hatchery API] POST Error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
