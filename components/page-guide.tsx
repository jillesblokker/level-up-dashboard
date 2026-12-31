'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { ArrowUpRight, HelpCircle, Loader2, MessageSquarePlus, Send, type LucideIcon } from 'lucide-react';
import { renderSafeNode } from '@/lib/utils';

export interface GuideSection {
  title: string;
  content: string | React.ReactNode;
  icon: LucideIcon | React.ReactNode;
}

export interface GuideFaqItem {
  q: string;
  a: string;
}

interface PageGuideProps {
  pageKey?: string | undefined;
  title: string;
  subtitle: string;
  sections: GuideSection[];
  faqs?: GuideFaqItem[] | undefined;
}

export function PageGuide({ pageKey, title, subtitle, sections, faqs = [] }: PageGuideProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [liveFaqs, setLiveFaqs] = useState<Array<{ id: string; question: string; answer: string }>>([]);
  const [showAskBox, setShowAskBox] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resolvedKey =
    pageKey ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  useEffect(() => {
    if (!isOpen || !resolvedKey) return;
    let cancelled = false;
    async function loadLiveFaqs() {
      try {
        const res = await fetch(`/api/help-faq?pageKey=${encodeURIComponent(resolvedKey)}`);
        if (res.ok && !cancelled) {
          const data = await res.json();
          if (Array.isArray(data?.faqs)) {
            setLiveFaqs(data.faqs);
          }
        }
      } catch {
        // ignore network errors silently
      }
    }
    loadLiveFaqs();
    return () => {
      cancelled = true;
    };
  }, [isOpen, resolvedKey]);

  const handleSubmitQuestion = async () => {
    const trimmed = questionText.trim();
    if (trimmed.length < 5) {
      toast({
        title: 'Question too short',
        description: 'Write a short question so we can add a clear answer.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetchWithAuth('/api/help-faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageKey: resolvedKey,
          pageTitle: title,
          question: trimmed,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast({
          title: 'Question sent',
          description: 'Thanks! Your question was sent so it can be added to this page FAQ.',
        });
        setQuestionText('');
        setShowAskBox(false);
      } else {
        toast({
          title: 'Could not send',
          description: data.error || 'Please try again.',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'Network error',
        description: 'Could not send your question right now.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const allFaqs: GuideFaqItem[] = [
    ...faqs,
    ...liveFaqs.map((item) => ({ q: item.question, a: item.answer })),
  ];

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Open ${title} guide`}
        className="bg-zinc-950 hover:bg-zinc-900 text-amber-200 border border-amber-500/25 rounded-full w-10 h-10 transition-all shadow-lg focus-visible:ring-2 focus-visible:ring-amber-400"
        onClick={() => setIsOpen(true)}
      >
        <HelpCircle className="h-5 w-5" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[540px] bg-zinc-950 border-amber-800/60 text-amber-50 max-h-[86dvh] flex flex-col overflow-hidden p-4 sm:p-6">
          <DialogHeader className="shrink-0 pr-8">
            <DialogTitle className="text-2xl font-bold text-amber-300 font-serif">
              {title} guide
            </DialogTitle>
            <DialogDescription className="text-zinc-400 text-xs sm:text-sm">
              {subtitle}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 mt-3 space-y-5">
            {/* Core Guide Sections */}
            <div className="space-y-3 text-sm">
              {sections.map((section, idx) => (
                <section
                  key={idx}
                  className="space-y-2 p-4 rounded-xl bg-zinc-900/80 border border-amber-900/30"
                >
                  <div className="flex items-center gap-2.5 text-amber-300 font-semibold">
                    {renderSafeNode(section.icon, { className: 'h-4 w-4 shrink-0 text-amber-400' })}
                    <h3 className="text-sm sm:text-base font-serif">{section.title}</h3>
                  </div>
                  <div className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                    {section.content}
                  </div>
                </section>
              ))}
            </div>

            {/* Quick Answers / Live FAQ */}
            {allFaqs.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-zinc-800">
                <h4 className="text-sm font-serif font-bold text-amber-200">
                  Quick answers
                </h4>
                <div className="space-y-2">
                  {allFaqs.map((faq, idx) => (
                    <div
                      key={`${faq.q}-${idx}`}
                      className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1"
                    >
                      <p className="text-xs sm:text-sm font-semibold text-amber-100">
                        {faq.q}
                      </p>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {faq.a}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Still Stuck? Ask a Question (flows into Master Admin FAQ inbox) */}
            <div className="pt-2 border-t border-zinc-800 pb-2">
              {!showAskBox ? (
                <button
                  type="button"
                  onClick={() => setShowAskBox(true)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-zinc-900/70 border border-zinc-800 hover:border-amber-500/40 text-xs text-zinc-300 hover:text-amber-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageSquarePlus className="w-4 h-4 text-amber-400 shrink-0" />
                    Still stuck? Submit a question for this page
                  </span>
                  <span className="text-amber-400 font-semibold shrink-0">Ask</span>
                </button>
              ) : (
                <div className="p-3.5 rounded-xl bg-zinc-900 border border-amber-500/30 space-y-2.5">
                  <p className="text-xs font-semibold text-amber-200">
                    Ask a question about {title}
                  </p>
                  <Textarea
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder="What were you trying to do or find?"
                    maxLength={300}
                    rows={3}
                    className="bg-zinc-950 border-zinc-700 text-xs sm:text-sm text-white resize-none"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setShowAskBox(false);
                        setQuestionText('');
                      }}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                    <Button size="sm" onClick={handleSubmitQuestion} disabled={isSubmitting || questionText.trim().length < 5}>
                      {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      Send
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-amber-900/40 shrink-0 flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              asChild
              className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px]"
            >
              <Link
                href={resolvedKey ? `/faq?page=${encodeURIComponent(resolvedKey)}` : '/faq'}
                onClick={() => setIsOpen(false)}
              >
                All FAQs
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              onClick={() => setIsOpen(false)}
              className="w-full sm:flex-1 min-h-[44px] sm:min-h-[40px]"
            >
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
