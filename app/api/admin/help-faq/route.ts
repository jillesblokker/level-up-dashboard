import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedAdminUserId } from '@/lib/admin-auth';
import {
  deletePublishedFaq,
  dismissSubmittedQuestion,
  getAllPublishedFaqs,
  getSubmittedQuestions,
  publishFaqToPage,
} from '@/lib/help-faq-service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const adminId = await getVerifiedAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const [questions, faqsByPage] = await Promise.all([
      getSubmittedQuestions(),
      getAllPublishedFaqs(),
    ]);
    return NextResponse.json({ questions, faqsByPage });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load FAQ data';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const adminId = await getVerifiedAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const action = String(body?.action || '');

    if (action === 'publish_question' || action === 'add_faq') {
      const faq = await publishFaqToPage({
        pageKey: String(body?.pageKey || 'general'),
        question: String(body?.question || ''),
        answer: String(body?.answer || ''),
        questionId: body?.questionId ? String(body.questionId) : undefined,
      });
      return NextResponse.json({ success: true, faq });
    }

    if (action === 'dismiss_question') {
      const questionId = String(body?.questionId || '');
      if (!questionId) {
        return NextResponse.json({ error: 'questionId required' }, { status: 400 });
      }
      await dismissSubmittedQuestion(questionId);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'FAQ action failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const adminId = await getVerifiedAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const pageKey = searchParams.get('pageKey');
    const faqId = searchParams.get('faqId');
    if (!pageKey || !faqId) {
      return NextResponse.json({ error: 'pageKey and faqId required' }, { status: 400 });
    }
    await deletePublishedFaq(pageKey, faqId);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete FAQ';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
