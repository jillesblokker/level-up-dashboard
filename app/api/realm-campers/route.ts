import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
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
  isRealUser?: boolean;
  hasToastedToday: boolean;
}

const DEFAULT_CAMPERS: Omit<RealmCamper, 'hasToastedToday'>[] = [
  {
    id: 'camper-lyra',
    name: 'Lyra Moonwhisper',
    title: 'Astral scout',
    avatar: '/images/character/hero-portrait.webp',
    companionName: 'Moonlight wolf',
    companionAvatar: '/images/creatures/AstralWolf.webp',
    habitsToday: 6,
    streakDays: 8,
    recentAchievement: 'Conquered morning focus',
    speech: 'The early morning air clears the mind. Six habits checked off before sunrise!',
    isRealUser: false,
  },
  {
    id: 'camper-torin',
    name: 'Torin Ironheart',
    title: 'Vanguard paladin',
    avatar: '/images/character/warrior.webp',
    companionName: 'Armored bear',
    companionAvatar: '/images/creatures/ArmoredBear.webp',
    habitsToday: 5,
    streakDays: 14,
    recentAchievement: 'Cleared dungeon floor 15',
    speech: 'Discipline is armor that never dulls. Rest well by the fire, friend.',
    isRealUser: false,
  },
  {
    id: 'camper-elena',
    name: 'Elena Sunstrider',
    title: 'High apothecary',
    avatar: '/images/character/mage.webp',
    companionName: 'Golden griffon',
    companionAvatar: '/images/creatures/GoldenGriffon.webp',
    habitsToday: 7,
    streakDays: 9,
    recentAchievement: 'Brewed 3 master draughts',
    speech: 'Daily persistence compounds like ancient magic. Proud to visit your realm!',
    isRealUser: false,
  },
];

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0] || '';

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

    const campers: RealmCamper[] = DEFAULT_CAMPERS.map(c => ({
      ...c,
      hasToastedToday: toastedCampers.includes(c.id),
    }));

    return NextResponse.json({
      success: true,
      data: {
        date: todayStr,
        campers,
        toastedCount: toastedCampers.length,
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
