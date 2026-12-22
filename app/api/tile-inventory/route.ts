import { NextRequest, NextResponse } from 'next/server';
import { authenticatedSupabaseQuery } from '@/lib/supabase/jwt-verification';
import { rollStarRating, calculateItemValue, getStarDisplay, shouldCelebrate } from '@/lib/star-rating';
import { TileInventoryUpdateSchema } from '@/types/schemas';

export async function GET(req: NextRequest) {
  try {
    const result = await authenticatedSupabaseQuery(req, async (supabase, userId) => {
      const { data, error } = await supabase
        .from('tile_inventory')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        throw error;
      }

      return (data || []).map(row => {
        const starRating = row.star_rating ?? 0;
        const baseValue = row.cost ?? 0;
        return {
          ...row,
          id: row.tile_id,
          cost: row.cost,
          connections: row.connections || [],
          rotation: row.rotation,
          last_updated: row.last_updated,
          version: row.version,
          quantity: row.quantity,
          type: row.tile_type,
          star_rating: starRating,
          stars_display: getStarDisplay(starRating),
          actual_value: calculateItemValue(baseValue, starRating),
        };
      });
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    return NextResponse.json(result.data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = TileInventoryUpdateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ 
        error: 'Invalid request data', 
        details: validation.error.format() 
      }, { status: 400 });
    }

    const { tile } = validation.data;

    const result = await authenticatedSupabaseQuery(req, async (supabase, userId) => {
      const tileId = tile.id || tile.type;
      // Check if tile exists by tile_id first, then fall back to tile_type to avoid duplicates
      const { data: existingById, error: fetchError } = await supabase
        .from('tile_inventory')
        .select('*')
        .eq('user_id', userId)
        .eq('tile_id', tileId)
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      let existing = existingById;
      if (!existing && tile.type) {
        const { data: existingByType } = await supabase
          .from('tile_inventory')
          .select('*')
          .eq('user_id', userId)
          .eq('tile_type', tile.type)
          .maybeSingle();
        existing = existingByType;
      }

      if (existing) {
        const { data, error } = await supabase
          .from('tile_inventory')
          .update({
            quantity: (existing.quantity || 0) + (tile.quantity || 1),
            cost: tile.cost ?? existing.cost ?? 0,
            last_updated: new Date().toISOString(),
          })
          .eq('id', existing.id)
          .eq('user_id', userId)
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        // Roll star rating for new item
        const starRating = rollStarRating();
        const celebration = shouldCelebrate(starRating);

        // Insert new tile with star rating
        const { data, error } = await supabase
          .from('tile_inventory')
          .insert({
            user_id: userId,
            tile_id: tileId,
            tile_type: tile.type,
            name: tile.name || tile.type || tileId,
            quantity: tile.quantity || 1,
            cost: tile.cost || 0,
            connections: tile.connections || [],
            rotation: tile.rotation || 0,
            last_updated: new Date().toISOString(),
            version: tile.version || 1,
            star_rating: starRating,
          })
          .select()
          .single();

        if (error) throw error;

        // Return with celebration info
        return {
          ...data,
          star_rating: starRating,
          stars_display: getStarDisplay(starRating),
          actual_value: calculateItemValue(tile.cost || 0, starRating),
          celebration: celebration.celebrate ? celebration : undefined
        };
      }
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tileId = searchParams.get('tileId');
    const quantity = parseInt(searchParams.get('quantity') || '1');

    if (!tileId) {
      return NextResponse.json({ error: 'Missing tileId parameter' }, { status: 400 });
    }

    const result = await authenticatedSupabaseQuery(req, async (supabase, userId) => {
      // Check current quantity by tile_id first, then fall back to tile_type
      const { data: existingById, error: fetchError } = await supabase
        .from('tile_inventory')
        .select('id, tile_id, quantity')
        .eq('user_id', userId)
        .eq('tile_id', tileId)
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      let existing = existingById;
      if (!existing) {
        const { data: existingByType } = await supabase
          .from('tile_inventory')
          .select('id, tile_id, quantity')
          .eq('user_id', userId)
          .eq('tile_type', tileId)
          .maybeSingle();
        existing = existingByType;
      }

      if (!existing) {
        return { removed: false, notFound: true };
      }

      if (existing.quantity <= quantity) {
        // Remove completely
        const { error } = await supabase
          .from('tile_inventory')
          .delete()
          .eq('id', existing.id)
          .eq('user_id', userId);

        if (error) throw error;
        return { removed: true };
      } else {
        // Reduce quantity
        const { data, error } = await supabase
          .from('tile_inventory')
          .update({
            quantity: existing.quantity - quantity,
            last_updated: new Date().toISOString(),
          })
          .eq('id', existing.id)
          .eq('user_id', userId)
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unknown error' }, { status: 500 });
  }
} 