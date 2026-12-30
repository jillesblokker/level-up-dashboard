import { NextRequest, NextResponse } from 'next/server';
import { auth, verifyToken } from '@clerk/nextjs/server';
import { applyMapSeedToUser, type MapSeedScope } from '@/lib/map-seeds-service';

export const dynamic = 'force-dynamic';

async function getSignedInUserId(request: Request): Promise<string | null> {
  try {
    const session = await auth();
    if (session.userId) return session.userId;
  } catch {
    // Fallback to Bearer token verification
  }

  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const secretKey = process.env['CLERK_SECRET_KEY'];
    if (token && secretKey) {
      try {
        const verified = await verifyToken(token, { secretKey });
        if (verified.sub) return verified.sub;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  const userId = await getSignedInUserId(req);
  if (!userId) {
    return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const code = String(body?.code || '').trim();
    const scopeOverride: MapSeedScope | undefined =
      body?.scope === 'both' || body?.scope === 'kingdom' || body?.scope === 'realm'
        ? body.scope
        : undefined;

    if (!code) {
      return NextResponse.json({ error: 'Enter a map seed code.' }, { status: 400 });
    }

    const result = await applyMapSeedToUser({
      code,
      targetUserId: userId,
      scopeOverride,
      trackRedemption: true,
    });

    return NextResponse.json({ success: true, result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not redeem map seed.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
