import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { supabaseServer } from '@/lib/supabase/server-client';
import { apiLogger } from '@/lib/logger';
import {
  EQUIPMENT_SLOTS,
  EquipmentSlotId,
  MAX_TEMPER_LEVEL,
  getNextTemperConfig,
  getTemperSealTitle,
} from '@/lib/economy-scaling';

export const dynamic = 'force-dynamic';

const TEMPER_PREF_KEY = 'equipment_temper_levels_v1';

interface SlotTemperState {
  level: number;
  failedAttempts: number;
}

type TemperStateMap = Record<EquipmentSlotId, SlotTemperState>;

function getDefaultTemperState(): TemperStateMap {
  return {
    weapon: { level: 0, failedAttempts: 0 },
    shield: { level: 0, failedAttempts: 0 },
    armor: { level: 0, failedAttempts: 0 },
    mount: { level: 0, failedAttempts: 0 },
    artifact: { level: 0, failedAttempts: 0 },
  };
}

function normalizeTemperState(raw: any): TemperStateMap {
  const base = getDefaultTemperState();
  if (!raw || typeof raw !== 'object') return base;
  for (const slot of EQUIPMENT_SLOTS) {
    const entry = raw[slot.id];
    if (entry && typeof entry === 'object') {
      base[slot.id] = {
        level: Math.max(0, Math.min(MAX_TEMPER_LEVEL, Number(entry.level || 0))),
        failedAttempts: Math.max(0, Number(entry.failedAttempts || 0)),
      };
    }
  }
  return base;
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [{ data: prefRow }, { data: statsRow }] = await Promise.all([
      supabaseServer
        .from('user_preferences')
        .select('preference_value')
        .eq('user_id', userId)
        .eq('preference_key', TEMPER_PREF_KEY)
        .maybeSingle(),
      supabaseServer
        .from('character_stats')
        .select('gold')
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    const slots = normalizeTemperState(prefRow?.preference_value);

    return NextResponse.json({
      success: true,
      data: {
        slots,
        gold: Number(statsRow?.gold || 0),
      },
    });
  } catch (err) {
    apiLogger.error('[Temper API] GET error:', err);
    return NextResponse.json({ error: 'Failed to load tempering state' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const slotId = body?.slotId as EquipmentSlotId;
    if (!EQUIPMENT_SLOTS.some((s) => s.id === slotId)) {
      return NextResponse.json({ error: 'Invalid equipment slot' }, { status: 400 });
    }

    const [{ data: prefRow }, { data: statsRow }] = await Promise.all([
      supabaseServer
        .from('user_preferences')
        .select('preference_value')
        .eq('user_id', userId)
        .eq('preference_key', TEMPER_PREF_KEY)
        .maybeSingle(),
      supabaseServer
        .from('character_stats')
        .select('gold')
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    const slots = normalizeTemperState(prefRow?.preference_value);
    const current = slots[slotId];
    const next = getNextTemperConfig(current.level, current.failedAttempts);

    if (!next) {
      return NextResponse.json({ error: 'This slot has already reached +9 Seal of the Sun.' }, { status: 400 });
    }

    const currentGold = Number(statsRow?.gold || 0);
    if (currentGold < next.config.goldCost) {
      return NextResponse.json(
        { error: `Requires ${next.config.goldCost.toLocaleString()} gold.` },
        { status: 400 }
      );
    }

    const remainingGold = currentGold - next.config.goldCost;
    await supabaseServer
      .from('character_stats')
      .update({ gold: remainingGold })
      .eq('user_id', userId);

    const succeeded = Math.random() < next.effectiveSuccessRate;

    if (succeeded) {
      slots[slotId] = {
        level: next.config.targetLevel,
        failedAttempts: 0,
      };
    } else {
      // Never destroys or downgrades the item — builds pity bonus for the next attempt
      slots[slotId] = {
        level: current.level,
        failedAttempts: current.failedAttempts + 1,
      };
    }

    await supabaseServer
      .from('user_preferences')
      .upsert(
        {
          user_id: userId,
          preference_key: TEMPER_PREF_KEY,
          preference_value: slots,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,preference_key' }
      );

    const newSeal = getTemperSealTitle(slots[slotId].level);

    return NextResponse.json({
      success: true,
      data: {
        succeeded,
        slotId,
        newLevel: slots[slotId].level,
        failedAttempts: slots[slotId].failedAttempts,
        sealTitle: newSeal,
        remainingGold,
        slots,
        message: succeeded
          ? `Forge flare! ${slotId.charAt(0).toUpperCase() + slotId.slice(1)} tempered to +${slots[slotId].level}${newSeal ? ` (${newSeal})` : ''}!`
          : `The metal held firm — item kept safely at +${slots[slotId].level} and your next attempt gains +${Math.round(next.config.pityBonusPerMiss * 100)}% forge luck.`,
      },
    });
  } catch (err) {
    apiLogger.error('[Temper API] POST error:', err);
    return NextResponse.json({ error: 'Tempering failed' }, { status: 500 });
  }
}
