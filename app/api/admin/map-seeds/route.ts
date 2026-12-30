import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedAdminUserId } from '@/lib/admin-auth';
import {
  applyMapSeedToUser,
  createMapSeed,
  deleteMapSeed,
  listMapSeeds,
  type MapSeedScope,
} from '@/lib/map-seeds-service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const adminUserId = await getVerifiedAdminUserId(req);
  if (!adminUserId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const seeds = await listMapSeeds();
    return NextResponse.json({ seeds });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to list map seeds';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const adminUserId = await getVerifiedAdminUserId(req);
  if (!adminUserId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const action = body?.action as string;

    if (action === 'create') {
      const scope: MapSeedScope =
        body?.scope === 'kingdom' || body?.scope === 'realm' ? body.scope : 'both';
      const rawMaxUses = body?.maxUses;
      const maxUses =
        rawMaxUses === null || rawMaxUses === '' || rawMaxUses === undefined
          ? null
          : Math.max(1, parseInt(String(rawMaxUses), 10) || 1);

      const seed = await createMapSeed({
        adminUserId,
        sourceUserId: (body?.sourceUserId || adminUserId).trim(),
        name: String(body?.name || ''),
        description: String(body?.description || ''),
        customCode: body?.customCode ? String(body.customCode) : undefined,
        scope,
        maxUses,
      });

      return NextResponse.json({ success: true, seed });
    }

    if (action === 'apply') {
      const code = String(body?.code || '').trim();
      const targetUserId = String(body?.targetUserId || '').trim();
      const scopeOverride: MapSeedScope | undefined =
        body?.scope === 'both' || body?.scope === 'kingdom' || body?.scope === 'realm'
          ? body.scope
          : undefined;

      if (!code || !targetUserId) {
        return NextResponse.json({ error: 'Seed code and target player are required.' }, { status: 400 });
      }

      const result = await applyMapSeedToUser({
        code,
        targetUserId,
        scopeOverride,
        trackRedemption: false,
      });

      return NextResponse.json({ success: true, result });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Map seed action failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const adminUserId = await getVerifiedAdminUserId(req);
  if (!adminUserId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    if (!code) {
      return NextResponse.json({ error: 'Seed code required' }, { status: 400 });
    }

    await deleteMapSeed(code);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete map seed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
