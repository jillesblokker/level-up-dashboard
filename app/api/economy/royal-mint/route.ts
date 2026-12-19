import { NextRequest, NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { apiLogger } from '@/lib/logger';
import {
  ROYAL_MINT_RELICS,
  ROYAL_MINT_DRAW_COST,
  ROYAL_MINT_DRAW_ODDS,
  RoyalMintClaim,
  RoyalMintRelicState,
} from '@/lib/royal-mint';

export const dynamic = 'force-dynamic';

const GLOBAL_MINT_USER_ID = 'GLOBAL_ROYAL_MINT';
const GLOBAL_MINT_KEY = 'royal_mint_registry_v1';

type RegistryMap = Record<string, RoyalMintClaim[]>;

async function loadRegistry(): Promise<RegistryMap> {
  try {
    const { data } = await supabaseServer
      .from('user_preferences')
      .select('preference_value')
      .eq('user_id', GLOBAL_MINT_USER_ID)
      .eq('preference_key', GLOBAL_MINT_KEY)
      .maybeSingle();

    if (data?.preference_value && typeof data.preference_value === 'object') {
      return data.preference_value as RegistryMap;
    }
  } catch (err) {
    apiLogger.warn('[Royal Mint API] Failed reading registry:', err);
  }
  return {};
}

async function saveRegistry(registry: RegistryMap): Promise<void> {
  await supabaseServer
    .from('user_preferences')
    .upsert(
      {
        user_id: GLOBAL_MINT_USER_ID,
        preference_key: GLOBAL_MINT_KEY,
        preference_value: registry,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,preference_key' }
    );
}

function buildRelicStates(registry: RegistryMap, userId: string | null): RoyalMintRelicState[] {
  return ROYAL_MINT_RELICS.map((def) => {
    const claims = Array.isArray(registry[def.id]) ? registry[def.id]! : [];
    const userClaim = userId ? claims.find((c) => c.ownerId === userId) : undefined;
    return {
      ...def,
      claimedCount: claims.length,
      remainingCount: Math.max(0, def.maxEdition - claims.length),
      claims,
      ownedSerialByUser: userClaim ? userClaim.serialNumber : null,
    };
  });
}

async function resolveOwnerName(userId: string): Promise<string> {
  try {
    const { data: stats } = await supabaseServer
      .from('character_stats')
      .select('display_name, character_name')
      .eq('user_id', userId)
      .maybeSingle();
    if (stats?.display_name) return String(stats.display_name);
    if (stats?.character_name) return String(stats.character_name);

    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
    return fullName || user.username || 'Champion';
  } catch {
    return 'Champion';
  }
}

export async function GET() {
  try {
    const { userId } = await auth();
    const registry = await loadRegistry();
    const relics = buildRelicStates(registry, userId || null);
    const userOwned = relics.filter((r) => r.ownedSerialByUser !== null);

    return NextResponse.json({
      success: true,
      data: {
        relics,
        ownedCount: userOwned.length,
        drawCost: ROYAL_MINT_DRAW_COST,
        drawOddsPercent: Math.round(ROYAL_MINT_DRAW_ODDS * 100),
      },
    });
  } catch (err) {
    apiLogger.error('[Royal Mint API] GET error:', err);
    return NextResponse.json({ error: 'Failed to load Royal Mint registry' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, floor } = body || {};

    const registry = await loadRegistry();

    // Eligible relics: still have remaining editions (< 10) AND not already owned by this player
    const eligible = ROYAL_MINT_RELICS.filter((def) => {
      const claims = Array.isArray(registry[def.id]) ? registry[def.id]! : [];
      const alreadyOwned = claims.some((c) => c.ownerId === userId);
      return claims.length < def.maxEdition && !alreadyOwned;
    });

    if (action === 'roll_boss_drop') {
      const floorNum = Number(floor || 0);
      if (floorNum < 10 || eligible.length === 0) {
        return NextResponse.json({ success: true, data: { dropped: false } });
      }

      const candidate = eligible[Math.floor(Math.random() * eligible.length)]!;
      const bonusRate = floorNum >= 20 ? 1.5 : 1.0;
      const rolled = Math.random() < candidate.dropRate * bonusRate;

      if (!rolled) {
        return NextResponse.json({ success: true, data: { dropped: false } });
      }

      const prevClaims = Array.isArray(registry[candidate.id]) ? registry[candidate.id]! : [];
      const serialNumber = prevClaims.length + 1;
      const ownerName = await resolveOwnerName(userId);
      const claim: RoyalMintClaim = {
        serialNumber,
        ownerId: userId,
        ownerName,
        claimedAt: new Date().toISOString(),
        source: 'dungeon_boss',
      };
      registry[candidate.id] = [...prevClaims, claim];
      await saveRegistry(registry);

      return NextResponse.json({
        success: true,
        data: {
          dropped: true,
          relic: candidate,
          serialNumber,
          maxEdition: candidate.maxEdition,
        },
      });
    }

    if (action === 'mint_draw') {
      if (eligible.length === 0) {
        return NextResponse.json(
          { error: 'All available Royal Mint editions are already vaulted or owned by you.' },
          { status: 400 }
        );
      }

      // Verify & deduct gold from character_stats
      const { data: statsRow, error: statsErr } = await supabaseServer
        .from('character_stats')
        .select('gold')
        .eq('user_id', userId)
        .maybeSingle();

      if (statsErr || !statsRow) {
        return NextResponse.json({ error: 'Character treasury not found.' }, { status: 404 });
      }

      const currentGold = Number(statsRow.gold || 0);
      if (currentGold < ROYAL_MINT_DRAW_COST) {
        return NextResponse.json(
          { error: `Requires ${ROYAL_MINT_DRAW_COST.toLocaleString()} gold.` },
          { status: 400 }
        );
      }

      const remainingGold = currentGold - ROYAL_MINT_DRAW_COST;
      await supabaseServer
        .from('character_stats')
        .update({ gold: remainingGold })
        .eq('user_id', userId);

      const won = Math.random() < ROYAL_MINT_DRAW_ODDS;
      if (!won) {
        return NextResponse.json({
          success: true,
          data: {
            won: false,
            remainingGold,
            message: 'The Royal Mint anvil cooled without a numbered strike. Your treasury contribution strengthens the realm.',
            relics: buildRelicStates(registry, userId),
          },
        });
      }

      const candidate = eligible[Math.floor(Math.random() * eligible.length)]!;
      const prevClaims = Array.isArray(registry[candidate.id]) ? registry[candidate.id]! : [];
      const serialNumber = prevClaims.length + 1;
      const ownerName = await resolveOwnerName(userId);
      const claim: RoyalMintClaim = {
        serialNumber,
        ownerId: userId,
        ownerName,
        claimedAt: new Date().toISOString(),
        source: 'mint_draw',
      };
      registry[candidate.id] = [...prevClaims, claim];
      await saveRegistry(registry);

      return NextResponse.json({
        success: true,
        data: {
          won: true,
          remainingGold,
          relic: candidate,
          serialNumber,
          maxEdition: candidate.maxEdition,
          message: `Historic strike! You claimed ${candidate.name} #${serialNumber}/${candidate.maxEdition} in the world!`,
          relics: buildRelicStates(registry, userId),
        },
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    apiLogger.error('[Royal Mint API] POST error:', err);
    return NextResponse.json({ error: 'Royal Mint request failed' }, { status: 500 });
  }
}
