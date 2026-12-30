import { auth, clerkClient, verifyToken } from '@clerk/nextjs/server';
import { apiLogger } from '@/lib/logger';

/**
 * Cryptographically verifies that the incoming request belongs to the Master Admin.
 *
 * Auth priority (all cryptographically verified by Clerk):
 * 1. Official Clerk `auth()` session (reads verified cookie or Bearer token via middleware)
 * 2. Direct Clerk `verifyToken()` on the `Authorization: Bearer <jwt>` header
 *
 * Authorization check:
 * - Matches `ADMIN_EMAIL` (defaults to `jillesblokker@gmail.com`), OR
 * - Has `publicMetadata.role === 'admin'` in Clerk
 */
export async function getVerifiedAdminUserId(request: Request): Promise<string | null> {
  try {
    let userId: string | null = null;

    // 1. Official Clerk middleware-verified session
    try {
      const session = await auth();
      if (session.userId) {
        userId = session.userId;
      }
    } catch {
      // Fallback to explicit Bearer verification below
    }

    // 2. Cryptographically verify Bearer token directly (crucial when browsers strip third-party cookies)
    if (!userId) {
      const authHeader = request.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7).trim();
        const secretKey = process.env['CLERK_SECRET_KEY'];
        if (token && secretKey) {
          try {
            const verified = await verifyToken(token, { secretKey });
            if (verified.sub) {
              userId = verified.sub;
            }
          } catch (verifyErr) {
            apiLogger.warn('[Admin Auth] Bearer token verification failed:', verifyErr);
          }
        }
      }
    }

    if (!userId) {
      return null;
    }

    const client = await clerkClient();
    const user = await client.users.getUser(userId);

    // Check Clerk role metadata first (recommended for adding extra admins without code changes)
    const role = (user.publicMetadata as Record<string, unknown> | undefined)?.['role'];
    if (role === 'admin') {
      return userId;
    }

    // Always allow the primary Master Admin email plus any comma-separated ADMIN_EMAIL env values
    const allowedAdminEmails = new Set<string>(['jillesblokker@gmail.com']);
    const envAdminEmails = (process.env['ADMIN_EMAIL'] || '')
      .replace(/^['"]|['"]$/g, '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    for (const email of envAdminEmails) {
      allowedAdminEmails.add(email);
    }

    const userEmails = user.emailAddresses.map((e) => e.emailAddress.toLowerCase());
    if (userEmails.some((e) => allowedAdminEmails.has(e))) {
      return userId;
    }

    apiLogger.warn('[Admin Auth] Authenticated user is not an admin:', userId);
    return null;
  } catch (err) {
    apiLogger.error('[Admin Auth] Unexpected verification error:', err);
    return null;
  }
}
