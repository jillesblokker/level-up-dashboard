import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from 'next/server';
import { authenticatedSupabaseQuery } from '@/lib/supabase/jwt-verification';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body || {};
    if (!action) {
      return NextResponse.json({ error: 'Action is required' }, { status: 400 });
    }

    const result = await authenticatedSupabaseQuery(request, async (_supabase, userId) => {
      logger.debug('[progress/increment] Verified call:', { userId, action });
      return { userId, action };
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (error) {
    logger.error('[progress/increment] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
