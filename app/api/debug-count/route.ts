import { supabaseServer } from '@/lib/supabase/server-client';
import { NextResponse } from 'next/server';

export async function GET() {
  // DEV_ONLY_BLOCK: Never expose dev/migration endpoints in production
  if (process.env.NODE_ENV === 'production') {
    return new Response(JSON.stringify({ error: 'Forbidden in production' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
  }
    try {
        const { count, error } = await supabaseServer
            .from('challenges')
            .select('*', { count: 'exact', head: true });

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ count });
    } catch (e) {
        return NextResponse.json({ error: String(e) }, { status: 500 });
    }
}
