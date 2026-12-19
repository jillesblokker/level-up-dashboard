import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { apiLogger } from '@/lib/logger';
import { grantReward } from '@/app/api/kingdom/grantReward';

const INMATES = [
  { id: 'rogue_smuggler', name: 'Rogue Smuggler', crime: 'Smuggling forbidden silk across borders', hint: 'Check the coastal market for hidden elixirs.' },
  { id: 'outlaw_alchemist', name: 'Outlaw Alchemist', crime: 'Distilling unstable mercury potions', hint: 'Combine Crystal Essence with Water in the Cauldron.' },
  { id: 'wayward_goblin', name: 'Wayward Goblin', crime: 'Stealing polished gems from the quarry', hint: 'The Sun Pyramid shines brightest after completing daily habits.' },
  { id: 'phantom_thief', name: 'Phantom Thief', crime: 'Infiltrating the royal treasury at midnight', hint: 'Forging an Irony Sword requires 3 Steel and 2 Wood.' }
];

const DUNGEON_BOSS_CAPTIVES = [
  { floor: 5, name: 'Mossback Warden', reagentId: 'material-deeproot', reagentName: 'Deeproot herb', image: '/images/items/materials/material-deeproot.webp' },
  { floor: 10, name: 'Frostspire Sentinel', reagentId: 'material-astral-shard', reagentName: 'Astral shard', image: '/images/items/materials/material-crystal.webp' },
  { floor: 15, name: 'Abyssal Leviathan', reagentId: 'material-abyssal-pearl', reagentName: 'Abyssal pearl', image: '/images/items/materials/material-abyssal-pearl.webp' },
  { floor: 20, name: 'Obsidian Wyrmlord', reagentId: 'material-dragon-scale', reagentName: 'Dragon scale', image: '/images/items/materials/material-dragon-scale.webp' },
];

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const body = await request.json();
    const { action, localDate } = body; // 'get_inmate' | 'recruit' | 'interrogate' | 'labor' | 'claim_boss_bounty'

    // Use caller's local calendar date (YYYY-MM-DD) when provided, else UTC date
    const today = typeof localDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(localDate)
      ? localDate
      : new Date().toISOString().slice(0, 10);

    // Pick deterministic inmate for the day based on date hash
    const dateHash = today.split('-').reduce((acc, part) => acc + parseInt(part, 10), 0);
    const inmateIndex = dateHash % INMATES.length;
    const inmate = INMATES[inmateIndex]!;

    // Determine captured Dungeon Bosses from highest floor cleared
    const [{ data: floorPref }, { data: bountyPref }] = await Promise.all([
      supabaseServer
        .from('user_preferences')
        .select('preference_value')
        .eq('user_id', userId)
        .in('preference_key', ['dungeon_highest_floor', 'dungeon_max_floor'])
        .limit(2),
      supabaseServer
        .from('user_preferences')
        .select('preference_value')
        .eq('user_id', userId)
        .eq('preference_key', 'prison_boss_bounty_date')
        .maybeSingle(),
    ]);

    const highestFloor = (floorPref || []).reduce((max, row: any) => {
      const val = Number(row?.preference_value?.floor ?? row?.preference_value ?? 0);
      return Number.isFinite(val) ? Math.max(max, val) : max;
    }, 0);

    const capturedBosses = DUNGEON_BOSS_CAPTIVES.filter(b => highestFloor >= b.floor);
    const bountyClaimedToday = String(bountyPref?.preference_value || '') === today;

    if (action === 'get_inmate') {
      return NextResponse.json({
        inmate,
        today,
        highestFloor,
        capturedBosses,
        bountyClaimedToday,
      });
    }

    if (action === 'claim_boss_bounty') {
      if (capturedBosses.length === 0) {
        return NextResponse.json({ error: 'Clear Dungeon floor 5+ to capture your first boss.' }, { status: 400 });
      }
      if (bountyClaimedToday) {
        return NextResponse.json({ error: 'Boss reagents already collected today.' }, { status: 400 });
      }

      const grantedNames: string[] = [];
      for (const boss of capturedBosses) {
        const { data: existingItem } = await supabaseServer
          .from('inventory_items')
          .select('quantity')
          .eq('user_id', userId)
          .eq('item_id', boss.reagentId)
          .maybeSingle();

        await supabaseServer
          .from('inventory_items')
          .upsert({
            user_id: userId,
            item_id: boss.reagentId,
            name: boss.reagentName,
            type: 'material',
            category: 'material',
            image: boss.image,
            quantity: (existingItem?.quantity || 0) + 1,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id,item_id' });
        grantedNames.push(boss.reagentName);
      }

      await supabaseServer
        .from('user_preferences')
        .upsert({
          user_id: userId,
          preference_key: 'prison_boss_bounty_date',
          preference_value: today,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id,preference_key' });

      return NextResponse.json({
        success: true,
        inmate,
        capturedBosses,
        bountyClaimedToday: true,
        message: `Collected daily Alchemy reagents from ${capturedBosses.length} captured dungeon ${capturedBosses.length === 1 ? 'boss' : 'bosses'}: ${grantedNames.join(', ')}.`,
      });
    }

    let rewardMessage = '';

    if (action === 'recruit') {
      // Deduct 25 gold, grant +100 XP
      await grantReward({ userId, type: 'exp', amount: 100, context: 'prison-recruit' });
      rewardMessage = `Recruited ${inmate.name}! Granted +100 XP to your kingdom.`;
    } else if (action === 'interrogate') {
      rewardMessage = `Inmate Secret Revealed: "${inmate.hint}"`;
    } else if (action === 'labor') {
      // Grant stone material
      const { data: currentStone } = await supabaseServer
        .from('inventory_items')
        .select('quantity')
        .eq('user_id', userId)
        .eq('item_id', 'material-stone')
        .maybeSingle();

      const stoneQty = (currentStone?.quantity || 0) + 10;
      await supabaseServer
        .from('inventory_items')
        .upsert({
          user_id: userId,
          item_id: 'material-stone',
          name: 'Cobblestone',
          type: 'material',
          category: 'material',
          emoji: '🪨',
          image: '/images/items/materials/material-stone.webp',
          quantity: stoneQty,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id,item_id' });

      rewardMessage = `Assigned Hard Labor! Received +10 Stone.`;
    } else {
      return new NextResponse(JSON.stringify({ error: 'Invalid action' }), { status: 400 });
    }

    return NextResponse.json({
      success: true,
      inmate,
      message: rewardMessage
    });
  } catch (error) {
    apiLogger.error('Error in prison API', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}
