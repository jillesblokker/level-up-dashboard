import { NextResponse } from 'next/server';
import { verifyClerkJWT } from '@/lib/supabase/jwt-verification';
import { supabaseServer } from '@/lib/supabase/server-client';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const authResult = await verifyClerkJWT(request);
    const userId = authResult.userId;

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const rawYear = searchParams.get('year');
    const parsedYear = rawYear ? Number.parseInt(rawYear, 10) : NaN;
    const rawDays = Number.parseInt(searchParams.get('days') || '7', 10);
    const days = Number.isFinite(rawDays) ? Math.min(Math.max(rawDays, 1), 366) : 7;

    let sinceIso: string;
    let untilIso: string | null = null;
    if (Number.isFinite(parsedYear) && parsedYear >= 2020 && parsedYear <= 2100) {
      // Pad by 1 day on both ends so local timezones near Jan 1 / Dec 31 never lose a record
      sinceIso = new Date(Date.UTC(parsedYear - 1, 11, 31, 0, 0, 0)).toISOString();
      untilIso = new Date(Date.UTC(parsedYear + 1, 0, 2, 0, 0, 0)).toISOString();
    } else {
      const since = new Date();
      since.setDate(since.getDate() - days);
      sinceIso = since.toISOString();
    }

    let query = supabaseServer
      .from('quest_completion')
      .select('id, quest_id, completed, completed_at, created_at')
      .eq('user_id', userId)
      .gte('completed_at', sinceIso)
      .order('completed_at', { ascending: false })
      .limit(10000);

    if (untilIso) {
      query = query.lte('completed_at', untilIso);
    }

    const { data: completionRows, error: completionError } = await query;

    if (completionError) {
      logger.error('[Quests History API] Failed to load quest_completion:', completionError);
      return NextResponse.json(
        { success: false, error: 'Failed to load quest history' },
        { status: 500 }
      );
    }

    const validRows = (completionRows || []).filter((r: any) => r.completed !== false);

    // Enrich with quest title and category when available
    const questIds = Array.from(
      new Set(validRows.map((r: any) => r.quest_id).filter(Boolean))
    );

    const questMeta = new Map<string, { title?: string; category?: string }>();
    if (questIds.length > 0) {
      const { data: quests } = await supabaseServer
        .from('quests')
        .select('id, title, name, category')
        .in('id', questIds);

      for (const q of quests || []) {
        questMeta.set(String(q.id), {
          title: q.title || q.name || undefined,
          category: q.category || undefined,
        });
      }
    }

    const completions = validRows.map((row: any) => {
      const timestamp = row.completed_at || row.created_at || '';
      const meta = row.quest_id ? questMeta.get(String(row.quest_id)) : undefined;
      return {
        id: row.id,
        quest_id: row.quest_id,
        completed_at: timestamp,
        completed_date: String(timestamp).slice(0, 10),
        title: meta?.title,
        category: meta?.category,
      };
    });

    const response = NextResponse.json({
      success: true,
      data: { completions },
    });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    logger.error('[Quests History API] Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load quest history' },
      { status: 500 }
    );
  }
}
