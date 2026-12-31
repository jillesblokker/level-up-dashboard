import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllPublishedFaqs, type PublishedFaqItem } from '@/lib/help-faq-service';
import { FaqClient } from './faq-client';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Help & FAQ | Thrivehaven',
  description: 'Search guides and quick answers across every page of Thrivehaven.',
};

export default async function FaqPage() {
  let initialLiveFaqs: Record<string, PublishedFaqItem[]> = {};
  try {
    initialLiveFaqs = await getAllPublishedFaqs();
  } catch {
    initialLiveFaqs = {};
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen surface-canvas px-4 py-8">
          <div className="max-w-5xl mx-auto space-y-4">
            <div className="h-10 w-56 rounded-xl bg-zinc-900/80 animate-pulse" />
            <div className="h-12 w-full rounded-xl bg-zinc-900/80 animate-pulse" />
            <div className="h-48 w-full rounded-2xl bg-zinc-900/80 animate-pulse" />
          </div>
        </div>
      }
    >
      <FaqClient initialLiveFaqs={initialLiveFaqs} />
    </Suspense>
  );
}
