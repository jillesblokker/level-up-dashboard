import { NextRequest, NextResponse } from 'next/server';
import { auth, clerkClient, verifyToken } from '@clerk/nextjs/server';
import { getAllPublishedFaqs, getPublishedFaqs, submitPlayerQuestion } from '@/lib/help-faq-service';

export const dynamic = 'force-dynamic';

async function getSignedInUserId(request: Request): Promise<string | null> {
  try {
    const session = await auth();
    if (session.userId) return session.userId;
  } catch {
    // fallback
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

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const pageKey = searchParams.get('pageKey');
    const all = searchParams.get('all');
    if (all === 'true' || !pageKey) {
      const faqsByPage = await getAllPublishedFaqs();
      return NextResponse.json({ faqsByPage, faqs: [] });
    }
    const faqs = await getPublishedFaqs(pageKey);
    return NextResponse.json({ faqs });
  } catch {
    return NextResponse.json({ faqs: [], faqsByPage: {} });
  }
}

export async function POST(req: NextRequest) {
  const userId = await getSignedInUserId(req);
  if (!userId) {
    return NextResponse.json({ error: 'Please sign in to submit a question.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const pageKey = String(body?.pageKey || 'general');
    const pageTitle = String(body?.pageTitle || pageKey);
    const question = String(body?.question || '');

    let userName = 'Player';
    try {
      const client = await clerkClient();
      const user = await client.users.getUser(userId);
      userName =
        (user.unsafeMetadata?.['user_name'] as string) ||
        user.username ||
        user.emailAddresses[0]?.emailAddress?.split('@')[0] ||
        'Player';
    } catch {
      // keep default
    }

    const submitted = await submitPlayerQuestion({
      pageKey,
      pageTitle,
      question,
      userId,
      userName,
    });

    return NextResponse.json({ success: true, item: submitted });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not submit question.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
