import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { logger } from '@/lib/logger';

export interface AchievementProgressSnapshot {
  completedQuests: number;
  completedMilestones: number;
  completedChallenges: number;
  waterPlaced: number;
  forestPlaced: number;
  icePlaced: number;
  citiesPlaced: number;
  friendsCount: number;
  sentQuestsCount: number;
  level: number;
  gold: number;
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [
      questsRes,
      milestonesRes,
      challengesRes,
      tilesRes,
      friendsRes,
      sentQuestsRes,
      statsRes,
    ] = await Promise.all([
      supabaseServer
        .from('quest_completion')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('completed', true),
      supabaseServer
        .from('milestone_completion')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('completed', true),
      supabaseServer
        .from('challenge_completion')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('completed', true),
      supabaseServer
        .from('realm_tiles')
        .select('tile_type')
        .eq('user_id', userId),
      supabaseServer
        .from('friends')
        .select('*', { count: 'exact', head: true })
        .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
        .eq('status', 'accepted'),
      supabaseServer
        .from('quests')
        .select('*', { count: 'exact', head: true })
        .eq('sender_id', userId)
        .eq('is_friend_quest', true),
      supabaseServer
        .from('character_stats')
        .select('level, gold')
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    const counts: Record<string, number> = {};
    for (const row of tilesRes.data || []) {
      const key = String(row.tile_type ?? '').toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    }

    const waterPlaced =
      (counts['4'] || 0) +
      (counts['water'] || 0) +
      (counts['54'] || 0) +
      (counts['oasis'] || 0) +
      (counts['55'] || 0) +
      (counts['coral_reef'] || 0);

    const forestPlaced =
      (counts['3'] || 0) +
      (counts['forest'] || 0) +
      (counts['48'] || 0) +
      (counts['jungle'] || 0) +
      (counts['52'] || 0) +
      (counts['farmland'] || 0);

    const icePlaced =
      (counts['14'] || 0) +
      (counts['ice'] || 0) +
      (counts['10'] || 0) +
      (counts['snow'] || 0);

    const citiesPlaced =
      (counts['5'] || 0) +
      (counts['city'] || 0) +
      (counts['6'] || 0) +
      (counts['town'] || 0) +
      (counts['74'] || 0) +
      (counts['settlement'] || 0) +
      (counts['75'] || 0) +
      (counts['megapolis'] || 0) +
      (counts['81'] || 0) +
      (counts['abbey'] || 0);

    const snapshot: AchievementProgressSnapshot = {
      completedQuests: questsRes.count || 0,
      completedMilestones: milestonesRes.count || 0,
      completedChallenges: challengesRes.count || 0,
      waterPlaced,
      forestPlaced,
      icePlaced,
      citiesPlaced,
      friendsCount: friendsRes.count || 0,
      sentQuestsCount: sentQuestsRes.count || 0,
      level: statsRes.data?.level || 1,
      gold: statsRes.data?.gold || 0,
    };

    return NextResponse.json({ success: true, data: snapshot });
  } catch (err) {
    logger.error('[ACHIEVEMENTS][PROGRESS] Error:', err);
    return NextResponse.json({ error: 'Failed to load achievement progress' }, { status: 500 });
  }
}
