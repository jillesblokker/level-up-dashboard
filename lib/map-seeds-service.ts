import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env['NEXT_PUBLIC_SUPABASE_URL']!;
const supabaseServiceKey = process.env['SUPABASE_SERVICE_ROLE_KEY']!;
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

const SEED_STORAGE_USER_ID = '__thrivehaven_map_seeds__';
const SEED_KEY_PREFIX = 'map_seed:';

export type MapSeedScope = 'both' | 'kingdom' | 'realm';

export interface RealmSeedTile {
  x: number;
  y: number;
  tile_type: unknown;
}

export interface MapSeedRecord {
  code: string;
  name: string;
  description: string;
  scope: MapSeedScope;
  maxUses: number | null; // null = unlimited multi-use
  useCount: number;
  redeemedBy: string[];
  createdAt: string;
  createdBy: string;
  sourceUserId: string;
  kingdomGrid: unknown[] | null;
  kingdomExpansions: number | null;
  kingdomTileCount: number;
  realmTiles: RealmSeedTile[] | null;
  realmTileCount: number;
}

export type MapSeedSummary = Omit<MapSeedRecord, 'kingdomGrid' | 'realmTiles'>;

export function normalizeSeedCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
}

function generateSeedCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `VAL-${suffix}`;
}

/**
 * Strips personal cooldown/timer timestamps from a Kingdom grid snapshot
 * so recipients start with clean, ready-to-play buildings.
 */
export function sanitizeKingdomGrid(grid: unknown): unknown[] | null {
  if (!Array.isArray(grid)) return null;

  const cleanNode = (node: unknown): unknown => {
    if (Array.isArray(node)) {
      return node.map(cleanNode);
    }
    if (node && typeof node === 'object') {
      const copy: Record<string, unknown> = { ...(node as Record<string, unknown>) };
      if ('timerEnd' in copy) copy['timerEnd'] = null;
      if ('hasTimer' in copy) copy['hasTimer'] = false;
      if ('isRewardClaimed' in copy) copy['isRewardClaimed'] = false;
      if ('isBurning' in copy) copy['isBurning'] = false;
      delete copy['lastClicked'];
      delete copy['cooldownUntil'];
      delete copy['last_updated'];
      return copy;
    }
    return node;
  };

  return grid.map(cleanNode);
}

function countNonEmptyKingdomTiles(grid: unknown[] | null): number {
  if (!Array.isArray(grid)) return 0;
  let count = 0;
  const visit = (node: unknown) => {
    if (Array.isArray(node)) {
      node.forEach(visit);
    } else if (node && typeof node === 'object') {
      const t = (node as Record<string, unknown>)['type'];
      if (t && t !== 'empty' && t !== 'vacant') {
        count += 1;
      }
    }
  };
  grid.forEach(visit);
  return count;
}

export async function listMapSeeds(): Promise<MapSeedSummary[]> {
  const { data, error } = await supabaseAdmin
    .from('user_preferences')
    .select('preference_key, preference_value, updated_at')
    .eq('user_id', SEED_STORAGE_USER_ID)
    .like('preference_key', `${SEED_KEY_PREFIX}%`);

  if (error) throw error;

  const seeds: MapSeedSummary[] = [];
  for (const row of data || []) {
    const val = row.preference_value as Partial<MapSeedRecord> | null;
    if (!val || !val.code) continue;
    const { kingdomGrid: _kg, realmTiles: _rt, ...summary } = val as MapSeedRecord;
    seeds.push(summary);
  }

  seeds.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return seeds;
}

export async function getMapSeed(rawCode: string): Promise<MapSeedRecord | null> {
  const code = normalizeSeedCode(rawCode);
  if (!code) return null;

  const { data, error } = await supabaseAdmin
    .from('user_preferences')
    .select('preference_value')
    .eq('user_id', SEED_STORAGE_USER_ID)
    .eq('preference_key', `${SEED_KEY_PREFIX}${code}`)
    .maybeSingle();

  if (error) throw error;
  return (data?.preference_value as MapSeedRecord) || null;
}

export async function deleteMapSeed(rawCode: string): Promise<void> {
  const code = normalizeSeedCode(rawCode);
  if (!code) return;

  const { error } = await supabaseAdmin
    .from('user_preferences')
    .delete()
    .eq('user_id', SEED_STORAGE_USER_ID)
    .eq('preference_key', `${SEED_KEY_PREFIX}${code}`);

  if (error) throw error;
}

export async function createMapSeed(params: {
  adminUserId: string;
  sourceUserId: string;
  name: string;
  description?: string | undefined;
  customCode?: string | undefined;
  scope: MapSeedScope;
  maxUses: number | null;
}): Promise<MapSeedSummary> {
  const { adminUserId, sourceUserId, name, description = '', customCode, scope, maxUses } = params;

  const code = customCode ? normalizeSeedCode(customCode) : generateSeedCode();
  if (!code || code.length < 3) {
    throw new Error('Seed code must be at least 3 characters.');
  }

  const [kingdomRes, statsRes, realmRes] = await Promise.all([
    scope === 'both' || scope === 'kingdom'
      ? supabaseAdmin.from('kingdom_grid').select('grid_data').eq('user_id', sourceUserId).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    scope === 'both' || scope === 'kingdom'
      ? supabaseAdmin.from('character_stats').select('kingdom_expansions').eq('user_id', sourceUserId).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    scope === 'both' || scope === 'realm'
      ? supabaseAdmin.from('realm_tiles').select('x, y, tile_type').eq('user_id', sourceUserId)
      : Promise.resolve({ data: null, error: null }),
  ]);

  const kingdomGrid = sanitizeKingdomGrid(kingdomRes.data?.grid_data ?? null);
  const kingdomExpansions =
    typeof statsRes.data?.kingdom_expansions === 'number' ? statsRes.data.kingdom_expansions : null;
  const realmTiles: RealmSeedTile[] | null = Array.isArray(realmRes.data)
    ? realmRes.data.map((r: any) => ({ x: r.x, y: r.y, tile_type: r.tile_type }))
    : null;

  if ((scope === 'kingdom' || scope === 'both') && (!kingdomGrid || kingdomGrid.length === 0)) {
    if (scope === 'kingdom') {
      throw new Error('No Kingdom map found for this account yet.');
    }
  }
  if ((scope === 'realm' || scope === 'both') && (!realmTiles || realmTiles.length === 0)) {
    if (scope === 'realm') {
      throw new Error('No Realm tiles found for this account yet.');
    }
  }
  if ((!kingdomGrid || kingdomGrid.length === 0) && (!realmTiles || realmTiles.length === 0)) {
    throw new Error('No Kingdom or Realm map data found to snapshot.');
  }

  const record: MapSeedRecord = {
    code,
    name: name.trim() || `Realm seed ${code}`,
    description: description.trim(),
    scope,
    maxUses: maxUses && maxUses > 0 ? maxUses : null,
    useCount: 0,
    redeemedBy: [],
    createdAt: new Date().toISOString(),
    createdBy: adminUserId,
    sourceUserId,
    kingdomGrid,
    kingdomExpansions,
    kingdomTileCount: countNonEmptyKingdomTiles(kingdomGrid),
    realmTiles,
    realmTileCount: realmTiles ? realmTiles.length : 0,
  };

  const { error } = await supabaseAdmin
    .from('user_preferences')
    .upsert(
      {
        user_id: SEED_STORAGE_USER_ID,
        preference_key: `${SEED_KEY_PREFIX}${code}`,
        preference_value: record,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id, preference_key' }
    );

  if (error) throw error;

  const { kingdomGrid: _kg, realmTiles: _rt, ...summary } = record;
  return summary;
}

export async function applyMapSeedToUser(params: {
  code: string;
  targetUserId: string;
  scopeOverride?: MapSeedScope | undefined;
  trackRedemption: boolean;
}): Promise<{
  code: string;
  name: string;
  appliedKingdom: boolean;
  appliedRealm: boolean;
  kingdomTileCount: number;
  realmTileCount: number;
}> {
  const { code, targetUserId, scopeOverride, trackRedemption } = params;
  const seed = await getMapSeed(code);
  if (!seed) {
    throw new Error('Map seed code not found.');
  }

  if (trackRedemption) {
    if (seed.maxUses !== null && seed.useCount >= seed.maxUses) {
      throw new Error('This map seed code has reached its redemption limit.');
    }
    if (seed.redeemedBy.includes(targetUserId)) {
      throw new Error('You have already redeemed this map seed.');
    }
  }

  const effectiveScope: MapSeedScope = scopeOverride || seed.scope;
  const shouldApplyKingdom =
    (effectiveScope === 'both' || effectiveScope === 'kingdom') &&
    Array.isArray(seed.kingdomGrid) &&
    seed.kingdomGrid.length > 0;
  const shouldApplyRealm =
    (effectiveScope === 'both' || effectiveScope === 'realm') &&
    Array.isArray(seed.realmTiles) &&
    seed.realmTiles.length > 0;

  if (!shouldApplyKingdom && !shouldApplyRealm) {
    throw new Error('This seed does not contain map data for the selected scope.');
  }

  if (shouldApplyKingdom && seed.kingdomGrid) {
    const cleanGrid = sanitizeKingdomGrid(seed.kingdomGrid);
    const { error: kgErr } = await supabaseAdmin
      .from('kingdom_grid')
      .upsert(
        {
          user_id: targetUserId,
          grid_data: cleanGrid,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    if (kgErr) throw kgErr;

    // Ensure target player's expansion size fits the seeded Kingdom map
    if (typeof seed.kingdomExpansions === 'number' && seed.kingdomExpansions > 0) {
      const { data: currentStats } = await supabaseAdmin
        .from('character_stats')
        .select('kingdom_expansions')
        .eq('user_id', targetUserId)
        .maybeSingle();

      const currentExp = typeof currentStats?.kingdom_expansions === 'number' ? currentStats.kingdom_expansions : 0;
      if (seed.kingdomExpansions > currentExp) {
        await supabaseAdmin
          .from('character_stats')
          .update({ kingdom_expansions: seed.kingdomExpansions })
          .eq('user_id', targetUserId);
      }
    }
  }

  if (shouldApplyRealm && seed.realmTiles) {
    const { error: delErr } = await supabaseAdmin
      .from('realm_tiles')
      .delete()
      .eq('user_id', targetUserId);
    if (delErr) throw delErr;

    const rowsToInsert = seed.realmTiles.map((t) => ({
      user_id: targetUserId,
      x: t.x,
      y: t.y,
      tile_type: t.tile_type,
    }));

    // Batch insert in chunks of 250 for large maps
    const chunkSize = 250;
    for (let i = 0; i < rowsToInsert.length; i += chunkSize) {
      const chunk = rowsToInsert.slice(i, i + chunkSize);
      const { error: insErr } = await supabaseAdmin.from('realm_tiles').insert(chunk);
      if (insErr) throw insErr;
    }
  }

  // Update usage count
  const updatedRecord: MapSeedRecord = {
    ...seed,
    useCount: seed.useCount + 1,
    redeemedBy: seed.redeemedBy.includes(targetUserId)
      ? seed.redeemedBy
      : [...seed.redeemedBy, targetUserId],
  };

  await supabaseAdmin
    .from('user_preferences')
    .upsert(
      {
        user_id: SEED_STORAGE_USER_ID,
        preference_key: `${SEED_KEY_PREFIX}${seed.code}`,
        preference_value: updatedRecord,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id, preference_key' }
    );

  return {
    code: seed.code,
    name: seed.name,
    appliedKingdom: shouldApplyKingdom,
    appliedRealm: shouldApplyRealm,
    kingdomTileCount: shouldApplyKingdom ? seed.kingdomTileCount : 0,
    realmTileCount: shouldApplyRealm ? seed.realmTileCount : 0,
  };
}
