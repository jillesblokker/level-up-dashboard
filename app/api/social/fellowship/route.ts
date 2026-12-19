import { NextRequest, NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { apiLogger } from '@/lib/logger';
import { grantReward } from '@/app/api/kingdom/grantReward';

export const dynamic = 'force-dynamic';

export type FellowshipCadence = 'gentle' | 'steady' | 'ambitious';

export interface FellowshipMember {
  id: string;
  name: string;
  avatar: string;
  level: number;
  habitsToday: number;
  streakDays: number;
  cheeredToday: boolean;
}

const CADENCE_META: Record<FellowshipCadence, { label: string; target: number; subtitle: string }> = {
  gentle: { label: 'Gentle pace', target: 3, subtitle: '3 habits/day · Low-pressure consistency' },
  steady: { label: 'Steady builders', target: 5, subtitle: '5 habits/day · The Thrivehaven sweet spot' },
  ambitious: { label: 'High momentum', target: 10, subtitle: '10 habits/day · Energetic daily push' },
};

const OPT_IN_KEY = 'fellowship_table_opt_in';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0] || '';
    const startOfToday = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    ).toISOString();

    const [{ data: optPref }, { data: cheerPref }] = await Promise.all([
      supabaseServer
        .from('user_preferences')
        .select('preference_value')
        .eq('user_id', userId)
        .eq('preference_key', OPT_IN_KEY)
        .maybeSingle(),
      supabaseServer
        .from('user_preferences')
        .select('preference_value')
        .eq('user_id', userId)
        .eq('preference_key', `fellowship_cheers_${todayStr}`)
        .maybeSingle(),
    ]);

    const optVal = (optPref?.preference_value && typeof optPref.preference_value === 'object')
      ? (optPref.preference_value as any)
      : null;

    const joined = Boolean(optVal?.joined);
    const cadence: FellowshipCadence =
      optVal?.cadence === 'gentle' || optVal?.cadence === 'ambitious' ? optVal.cadence : 'steady';

    const cheeredIds: string[] = Array.isArray((cheerPref?.preference_value as any)?.cheeredIds)
      ? (cheerPref!.preference_value as any).cheeredIds
      : [];

    if (!joined) {
      return NextResponse.json({
        success: true,
        data: {
          joined: false,
          cadence,
          cadenceMeta: CADENCE_META[cadence],
          members: [],
          tableHabitsToday: 0,
        },
      });
    }

    // Load up to 5 real active peers (no synthetic bots)
    const { data: statsRows } = await supabaseServer
      .from('character_stats')
      .select('user_id, display_name, character_name, level')
      .order('level', { ascending: false })
      .limit(24);

    const others = (statsRows || []).filter((r: any) => r?.user_id && String(r.user_id) !== userId);
    const selected = others.slice(0, 5);
    const candidateIds = selected.map((r: any) => String(r.user_id));

    let members: FellowshipMember[] = [];
    if (candidateIds.length > 0) {
      const [completionsRes, streaksRes] = await Promise.all([
        supabaseServer
          .from('quest_completion')
          .select('user_id')
          .in('user_id', candidateIds)
          .gte('completed_at', startOfToday),
        supabaseServer
          .from('streaks')
          .select('user_id, current_streak')
          .in('user_id', candidateIds),
      ]);

      const countByUser: Record<string, number> = {};
      for (const row of completionsRes.data || []) {
        const uid = String((row as any).user_id);
        countByUser[uid] = (countByUser[uid] || 0) + 1;
      }

      const streakByUser: Record<string, number> = {};
      for (const row of streaksRes.data || []) {
        const uid = String((row as any).user_id);
        streakByUser[uid] = Number((row as any).current_streak || 0);
      }

      const clerkMap: Record<string, { name: string; imageUrl: string }> = {};
      try {
        const client = await clerkClient();
        const clerkUsers = await client.users.getUserList({ userId: candidateIds, limit: 10 });
        for (const u of clerkUsers.data || []) {
          const fullName = [u.firstName, u.lastName].filter(Boolean).join(' ').trim();
          clerkMap[u.id] = {
            name: fullName || u.username || 'Fellow traveler',
            imageUrl: u.imageUrl || '',
          };
        }
      } catch (err) {
        apiLogger.warn('[Fellowship API] Clerk lookup skipped:', err);
      }

      members = selected.map((row: any) => {
        const uid = String(row.user_id);
        const clerkInfo = clerkMap[uid];
        const name =
          row.display_name ||
          row.character_name ||
          clerkInfo?.name ||
          'Fellow traveler';

        return {
          id: uid,
          name,
          avatar: clerkInfo?.imageUrl || '',
          level: Number(row.level || 1),
          habitsToday: countByUser[uid] || 0,
          streakDays: streakByUser[uid] || 0,
          cheeredToday: cheeredIds.includes(uid),
        };
      });
    }

    const tableHabitsToday = members.reduce((sum, m) => sum + m.habitsToday, 0);

    return NextResponse.json({
      success: true,
      data: {
        joined: true,
        cadence,
        cadenceMeta: CADENCE_META[cadence],
        members,
        tableHabitsToday,
      },
    });
  } catch (err) {
    apiLogger.error('[Fellowship API] GET failed:', err);
    return NextResponse.json({ error: 'Failed to load fellowship table' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, cadence, peerId } = body || {};

    if (action === 'join') {
      const safeCadence: FellowshipCadence =
        cadence === 'gentle' || cadence === 'ambitious' ? cadence : 'steady';
      await supabaseServer
        .from('user_preferences')
        .upsert(
          {
            user_id: userId,
            preference_key: OPT_IN_KEY,
            preference_value: { joined: true, cadence: safeCadence, joinedAt: new Date().toISOString() },
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,preference_key' }
        );
      return NextResponse.json({ success: true, data: { joined: true, cadence: safeCadence } });
    }

    if (action === 'leave') {
      await supabaseServer
        .from('user_preferences')
        .upsert(
          {
            user_id: userId,
            preference_key: OPT_IN_KEY,
            preference_value: { joined: false, cadence: 'steady', leftAt: new Date().toISOString() },
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,preference_key' }
        );
      return NextResponse.json({ success: true, data: { joined: false } });
    }

    if (action === 'cheer' && typeof peerId === 'string' && peerId.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0] || '';
      const cheerKey = `fellowship_cheers_${todayStr}`;
      const { data: existing } = await supabaseServer
        .from('user_preferences')
        .select('preference_value')
        .eq('user_id', userId)
        .eq('preference_key', cheerKey)
        .maybeSingle();

      const prevIds: string[] = Array.isArray((existing?.preference_value as any)?.cheeredIds)
        ? (existing!.preference_value as any).cheeredIds
        : [];

      if (prevIds.includes(peerId)) {
        return NextResponse.json({ success: true, data: { alreadyCheered: true, goldAwarded: 0 } });
      }

      const nextIds = [...prevIds, peerId];
      await supabaseServer
        .from('user_preferences')
        .upsert(
          {
            user_id: userId,
            preference_key: cheerKey,
            preference_value: { cheeredIds: nextIds },
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,preference_key' }
        );

      const goldAwarded = 15;
      try {
        await grantReward({
          userId,
          type: 'gold',
          amount: goldAwarded,
          relatedId: peerId,
          context: { source: 'fellowship_cheer' },
        });
      } catch (err) {
        apiLogger.warn('[Fellowship API] Cheer reward grant warning:', err);
      }

      return NextResponse.json({ success: true, data: { cheered: true, goldAwarded } });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    apiLogger.error('[Fellowship API] POST failed:', err);
    return NextResponse.json({ error: 'Fellowship action failed' }, { status: 500 });
  }
}
