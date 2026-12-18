import { NextRequest, NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { apiLogger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export interface RealmCamper {
  id: string;
  name: string;
  title: string;
  avatar: string;
  companionName: string;
  companionAvatar: string;
  habitsToday: number;
  streakDays: number;
  recentAchievement: string;
  speech: string;
  isRealUser: boolean;
  hasToastedToday: boolean;
}

const VERIFIED_COMPANIONS = [
  { name: 'Sparky', avatar: '/images/creatures/Sparky.webp' },
  { name: 'Flamio', avatar: '/images/creatures/Flamio.webp' },
  { name: 'Turtoisy', avatar: '/images/creatures/Turtoisy.webp' },
  { name: 'Divero', avatar: '/images/creatures/Divero.webp' },
  { name: 'Buldour', avatar: '/images/creatures/Buldour.webp' },
  { name: 'Spirit sprite', avatar: '/images/creatures/SpiritSprite.webp' },
];

const CAMPFIRE_QUOTES = [
  'Keeping the streak ember steady today. Good to share the fire!',
  'One habit at a time—passing through your gates after today’s quests.',
  'Long road ahead, warm hearth here. Wishing you a strong day!',
];

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0] || '';
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();

    let toastedCampers: string[] = [];

    if (userId) {
      try {
        const { data: prefData } = await supabaseServer
          .from('user_preferences')
          .select('preference_value')
          .eq('user_id', userId)
          .eq('preference_key', `realm_campers_${todayStr}`)
          .maybeSingle();

        if (prefData?.preference_value && typeof prefData.preference_value === 'object') {
          const val = prefData.preference_value as any;
          if (Array.isArray(val.toastedCampers)) {
            toastedCampers = val.toastedCampers;
          }
        }
      } catch (err) {
        apiLogger.warn('[Realm Campers API] DB preference read fallback:', err);
      }
    }

    // Load actual players from Supabase (friends + active realm players), never mock NPCs
    const campers: RealmCamper[] = [];
    try {
      const { data: statsRows } = await supabaseServer
        .from('character_stats')
        .select('user_id, display_name, character_name, level')
        .order('level', { ascending: false })
        .limit(20);

      const otherPlayers = (statsRows || []).filter(
        (row: any) => row?.user_id && row.user_id !== userId
      );

      if (otherPlayers.length > 0) {
        const candidateIds = otherPlayers.map((p: any) => String(p.user_id));

        const [completionsRes, streaksRes] = await Promise.all([
          supabaseServer
            .from('quest_completion')
            .select('user_id, completed_at')
            .in('user_id', candidateIds)
            .gte('completed_at', startOfToday),
          supabaseServer
            .from('streaks')
            .select('user_id, current_streak')
            .in('user_id', candidateIds),
        ]);

        const habitsByUser = new Map<string, number>();
        for (const c of completionsRes.data || []) {
          if (c?.user_id) {
            habitsByUser.set(c.user_id, (habitsByUser.get(c.user_id) || 0) + 1);
          }
        }

        const streakByUser = new Map<string, number>();
        for (const s of streaksRes.data || []) {
          if (s?.user_id) {
            const cur = streakByUser.get(s.user_id) || 0;
            streakByUser.set(s.user_id, Math.max(cur, Number(s.current_streak) || 0));
          }
        }

        // Prioritize real players who completed habits today, then highest level
        const sortedPlayers = [...otherPlayers].sort((a: any, b: any) => {
          const hDiff = (habitsByUser.get(b.user_id) || 0) - (habitsByUser.get(a.user_id) || 0);
          if (hDiff !== 0) return hDiff;
          return (Number(b.level) || 1) - (Number(a.level) || 1);
        }).slice(0, 3);

        // Fetch real Clerk profiles (names + avatars) for selected players
        const clerkMap = new Map<string, { name?: string | undefined; imageUrl?: string | undefined }>();
        try {
          const client = await clerkClient();
          const clerkUsers = await client.users.getUserList({
            userId: sortedPlayers.map((p: any) => String(p.user_id)),
          });
          for (const u of clerkUsers.data || []) {
            const fullName = [u.firstName, u.lastName].filter(Boolean).join(' ').trim();
            clerkMap.set(u.id, {
              name: u.username || fullName || undefined,
              imageUrl: u.imageUrl || undefined,
            });
          }
        } catch (clerkErr) {
          apiLogger.warn('[Realm Campers API] Clerk profile lookup skipped:', clerkErr);
        }

        sortedPlayers.forEach((p: any, idx: number) => {
          const pid = String(p.user_id);
          const clerkProfile = clerkMap.get(pid);
          const displayName =
            p.display_name ||
            p.character_name ||
            clerkProfile?.name ||
            `Champion ${idx + 1}`;
          const companion = VERIFIED_COMPANIONS[idx % VERIFIED_COMPANIONS.length]!;
          const habitsToday = habitsByUser.get(pid) || 0;
          const streakDays = streakByUser.get(pid) || 0;

          campers.push({
            id: pid,
            name: displayName,
            title: `Level ${Number(p.level) || 1} ally`,
            avatar: clerkProfile?.imageUrl || '',
            companionName: companion.name,
            companionAvatar: companion.avatar,
            habitsToday,
            streakDays,
            recentAchievement: habitsToday > 0 ? `${habitsToday} habits done today` : 'Resting by the fire',
            speech: CAMPFIRE_QUOTES[idx % CAMPFIRE_QUOTES.length]!,
            isRealUser: true,
            hasToastedToday: toastedCampers.includes(pid),
          });
        });
      }
    } catch (dbErr) {
      apiLogger.warn('[Realm Campers API] Real players query fallback:', dbErr);
    }

    return NextResponse.json({
      success: true,
      data: {
        date: todayStr,
        campers,
        toastedCount: toastedCampers.filter((id) => campers.some((c) => c.id === id)).length,
        maxToasts: campers.length,
        goldPerToast: 25,
        hearthBuffActive: toastedCampers.length > 0,
      }
    });
  } catch (error: any) {
    apiLogger.error('[Realm Campers API] GET Error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, camperId } = body;

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0] || '';

    if (action === 'toast') {
      if (!camperId) {
        return NextResponse.json({ error: 'Camper id required' }, { status: 400 });
      }

      // 1. Fetch current toasted list for today
      let currentToasted: string[] = [];
      try {
        const { data: prefData } = await supabaseServer
          .from('user_preferences')
          .select('preference_value')
          .eq('user_id', userId)
          .eq('preference_key', `realm_campers_${todayStr}`)
          .maybeSingle();

        if (prefData?.preference_value && typeof prefData.preference_value === 'object') {
          const val = prefData.preference_value as any;
          if (Array.isArray(val.toastedCampers)) {
            currentToasted = val.toastedCampers;
          }
        }
      } catch (err) {
        apiLogger.warn('[Realm Campers API] Error checking today toasts:', err);
      }

      if (currentToasted.includes(camperId)) {
        return NextResponse.json({ error: 'Already toasted this camper today' }, { status: 400 });
      }

      const updatedToasted = [...currentToasted, camperId];

      // 2. Save preference
      try {
        await supabaseServer
          .from('user_preferences')
          .upsert({
            user_id: userId,
            preference_key: `realm_campers_${todayStr}`,
            preference_value: {
              toastedCampers: updatedToasted,
              lastToastedAt: new Date().toISOString(),
            },
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id,preference_key' });
      } catch (err) {
        apiLogger.warn('[Realm Campers API] DB preference save fallback:', err);
      }

      // 3. Award +25 gold to user
      const REWARD_GOLD = 25;
      try {
        const { data: charStats } = await supabaseServer
          .from('character_stats')
          .select('gold, stats_data')
          .eq('user_id', userId)
          .maybeSingle();

        if (charStats) {
          const currentGold = charStats.gold || 0;
          await supabaseServer
            .from('character_stats')
            .update({
              gold: currentGold + REWARD_GOLD,
              stats_data: {
                ...(charStats.stats_data || {}),
                gold: currentGold + REWARD_GOLD,
              }
            })
            .eq('user_id', userId);
        }
      } catch (goldErr) {
        apiLogger.warn('[Realm Campers API] Gold reward update fallback:', goldErr);
      }

      return NextResponse.json({
        success: true,
        message: 'Raised a toast with camper',
        goldAwarded: REWARD_GOLD,
        toastedCampers: updatedToasted,
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    apiLogger.error('[Realm Campers API] POST Error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
