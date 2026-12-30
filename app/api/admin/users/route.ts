import { NextRequest, NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { createClient } from "@supabase/supabase-js";
import { apiLogger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env['NEXT_PUBLIC_SUPABASE_URL']!;
const supabaseServiceKey = process.env['SUPABASE_SERVICE_ROLE_KEY']!;
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Types
interface UserPreference {
    preference_key: string;
    preference_value: unknown;
}

interface GameStats {
    user_id: string;
    level?: number;
    gold?: number;
    experience?: number;
    [key: string]: unknown;
}

// Helper to verify admin status and return admin userId
async function getAdminUserId(): Promise<string | null> {
    try {
        const { userId } = await auth();

        if (!userId) {
            apiLogger.debug('Admin check failed: No userId from auth()');
            return null;
        }

        const client = await clerkClient();
        const user = await client.users.getUser(userId);

        const adminEmail = (process.env['ADMIN_EMAIL'] || 'jillesblokker@gmail.com').toLowerCase();
        const userEmails = user.emailAddresses.map(e => e.emailAddress.toLowerCase());

        const isMatch = userEmails.includes(adminEmail);

        if (!isMatch) {
            apiLogger.warn('Admin check failed: Email mismatch');
            return null;
        }

        return userId;
    } catch (e) {
        apiLogger.error('Exception in admin check:', e);
        return null;
    }
}

// List or Search Users
export async function GET(req: NextRequest) {
    const adminUserId = await getAdminUserId();
    if (!adminUserId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const query = (searchParams.get('query') || '').trim();
    const targetUserId = searchParams.get('userId');
    const listMode = searchParams.get('list') === 'true';
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '25', 10) || 25, 1), 100);
    const offset = Math.max(parseInt(searchParams.get('offset') || '0', 10) || 0, 0);

    try {
        if (targetUserId) {
            // Fetch single user details + preferences + Clerk status
            const client = await clerkClient();
            const [statsRes, prefsRes, clerkUser] = await Promise.all([
                supabaseAdmin
                    .from('character_stats')
                    .select('*')
                    .eq('user_id', targetUserId)
                    .single(),
                supabaseAdmin
                    .from('user_preferences')
                    .select('*')
                    .eq('user_id', targetUserId),
                client.users.getUser(targetUserId).catch(() => null),
            ]);

            const preferences: Record<string, unknown> = {};
            if (prefsRes.data) {
                (prefsRes.data as UserPreference[]).forEach((p) => {
                    preferences[p.preference_key] = p.preference_value;
                });
            }

            return NextResponse.json({
                user: {
                    ...(statsRes.data || {}),
                    preferences,
                    banned: Boolean(clerkUser?.banned),
                    created_at: clerkUser?.createdAt || null,
                    last_active_at: clerkUser?.lastActiveAt || clerkUser?.lastSignInAt || null,
                    is_self: targetUserId === adminUserId,
                }
            });
        }

        if (!listMode && query.length < 2) {
            return NextResponse.json({ users: [], totalCount: 0 });
        }

        apiLogger.debug(`Admin users fetch: list=${listMode} query=${query}`);

        try {
            const client = await clerkClient();

            const clerkUsers = query.length >= 2
                ? await client.users.getUserList({
                    query,
                    limit,
                    offset,
                })
                : await client.users.getUserList({
                    limit,
                    offset,
                    orderBy: '-last_active_at',
                });

            if (query.length >= 2 && clerkUsers.data.length === 0) {
                const emailUsers = await client.users.getUserList({
                    emailAddress: [query],
                    limit: 10
                });

                if (emailUsers.data.length > 0) {
                    clerkUsers.data.push(...emailUsers.data);
                }
            }

            if (clerkUsers.data.length === 0) {
                return NextResponse.json({ users: [], totalCount: clerkUsers.totalCount || 0 });
            }

            // Get user IDs from Clerk results
            const clerkUserIds = clerkUsers.data.map(u => u.id);

            // Fetch game data from Supabase for these users
            const { data: gameStats } = await supabaseAdmin
                .from('character_stats')
                .select('*')
                .in('user_id', clerkUserIds);

            // Combine Clerk profile data with game stats
            const enrichedUsers = clerkUsers.data.map(clerkUser => {
                const gameStat = (gameStats as GameStats[] | null)?.find(s => s.user_id === clerkUser.id);
                const displayName = clerkUser.username ||
                    `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() ||
                    clerkUser.emailAddresses[0]?.emailAddress?.split('@')[0] ||
                    'Unknown';
                const email = clerkUser.emailAddresses[0]?.emailAddress || '';

                return {
                    user_id: clerkUser.id,
                    display_name: displayName,
                    email,
                    level: gameStat?.level || 1,
                    gold: gameStat?.gold || 0,
                    experience: gameStat?.experience || 0,
                    has_game_data: !!gameStat,
                    banned: Boolean(clerkUser.banned),
                    created_at: clerkUser.createdAt || null,
                    last_active_at: clerkUser.lastActiveAt || clerkUser.lastSignInAt || null,
                    is_self: clerkUser.id === adminUserId,
                };
            });

            return NextResponse.json({
                users: enrichedUsers,
                totalCount: clerkUsers.totalCount ?? enrichedUsers.length,
            });

        } catch (clerkError) {
            apiLogger.error('Clerk search error:', clerkError);

            // Fallback to database search if Clerk fails
            const { data: fallbackUsers } = await supabaseAdmin
                .from('character_stats')
                .select('*')
                .limit(20);

            return NextResponse.json({ users: fallbackUsers || [], totalCount: fallbackUsers?.length || 0 });
        }

    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Internal Error';
        apiLogger.error('Admin Users API Error:', errorMessage);
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}

// Update User Stats, Preferences, or Ban/Unban Status
export async function PUT(req: NextRequest) {
    const adminUserId = await getAdminUserId();
    if (!adminUserId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await req.json();
    const { userId, updates, type } = body;

    if (!userId) {
        return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    try {
        if (type === 'ban' || type === 'unban') {
            if (userId === adminUserId) {
                return NextResponse.json({ error: 'You cannot ban your own Master Admin account.' }, { status: 400 });
            }

            const client = await clerkClient();
            if (type === 'ban') {
                await client.users.banUser(userId);
                return NextResponse.json({ success: true, banned: true, message: 'Account banned and signed out.' });
            } else {
                await client.users.unbanUser(userId);
                return NextResponse.json({ success: true, banned: false, message: 'Account unbanned.' });
            }
        }

        if (type === 'preference') {
            const key = Object.keys(updates)[0];
            if (!key) {
                return NextResponse.json({ error: 'No preference key provided' }, { status: 400 });
            }
            const value = updates[key];

            const { data, error } = await supabaseAdmin
                .from('user_preferences')
                .upsert({
                    user_id: userId,
                    preference_key: key,
                    preference_value: value
                }, { onConflict: 'user_id, preference_key' })
                .select();

            if (error) throw error;
            return NextResponse.json({ success: true, preference: data });
        } else {
            const { data, error } = await supabaseAdmin
                .from('character_stats')
                .update(updates)
                .eq('user_id', userId)
                .select()
                .single();

            if (error) throw error;
            return NextResponse.json({ success: true, stats: data });
        }
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Update error';
        apiLogger.error('Admin Update Error:', errorMessage);
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}

// Delete / Reset User
export async function DELETE(req: NextRequest) {
    const adminUserId = await getAdminUserId();
    if (!adminUserId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const action = searchParams.get('action'); // 'reset' | 'delete_data' | 'delete' | 'reset_map' | 'reset_kingdom'

    if (!userId || !action) {
        return NextResponse.json({ error: "Missing userId or action" }, { status: 400 });
    }

    if (action === 'delete' && userId === adminUserId) {
        return NextResponse.json({ error: 'You cannot delete your own Master Admin account.' }, { status: 400 });
    }

    try {
        if (action === 'reset_map') {
            await supabaseAdmin.from('realm_data').delete().eq('user_id', userId);
            return NextResponse.json({ success: true, message: "Realm map reset to default." });
        }

        if (action === 'reset_kingdom') {
            await supabaseAdmin.from('character_stats')
                .update({ kingdom_expansions: 0 })
                .eq('user_id', userId);
            return NextResponse.json({ success: true, message: "Kingdom stats reset." });
        }

        if (action === 'reset') {
            await supabaseAdmin.from('character_stats').update({
                level: 1,
                experience: 0,
                gold: 0,
                streak_tokens: 0,
                kingdom_expansions: 0
            }).eq('user_id', userId);

            await supabaseAdmin.from('tile_inventory').delete().eq('user_id', userId);

            return NextResponse.json({ success: true, message: "Account stats reset." });
        }

        if (action === 'delete_data' || action === 'delete') {
            const tables = [
                'character_stats',
                'user_preferences',
                'realm_data',
                'tile_inventory',
                'streaks',
                'user_quests',
                'quest_completion',
                'user_inventory',
                'user_achievements',
            ];

            await Promise.allSettled(
                tables.map((table) => supabaseAdmin.from(table).delete().eq('user_id', userId))
            );

            if (action === 'delete') {
                const client = await clerkClient();
                await client.users.deleteUser(userId);
                return NextResponse.json({
                    success: true,
                    message: "Account permanently deleted from Clerk and Supabase."
                });
            }

            return NextResponse.json({
                success: true,
                message: "Game data wiped. The player can still sign in fresh."
            });
        }

        return NextResponse.json({ error: "Invalid action" }, { status: 400 });

    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Delete error';
        apiLogger.error('Admin Delete Error:', errorMessage);
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}
