'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  HelpCircle,
  Loader2,
  MessageSquarePlus,
  Search,
  Send,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import {
  ORDERED_PAGE_GUIDES,
  PAGE_GUIDES,
  PAGE_GUIDE_ROUTES,
  type PageGuideConfig,
} from '@/lib/page-guides-content';
import type { PublishedFaqItem } from '@/lib/help-faq-service';
import type { GuideFaqItem, GuideSection } from '@/components/page-guide';
import { renderSafeNode } from '@/lib/utils';

type ContentMode = 'all' | 'faqs' | 'guides';

interface FaqClientProps {
  initialLiveFaqs: Record<string, PublishedFaqItem[]>;
}

interface FilteredPageBlock {
  guide: PageGuideConfig;
  route: string | undefined;
  sections: GuideSection[];
  faqs: GuideFaqItem[];
}

function getSectionText(content: GuideSection['content']): string {
  return typeof content === 'string' ? content : '';
}

export function FaqClient({ initialLiveFaqs }: FaqClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const initialPageParam = searchParams.get('page') || 'all';
  const validInitialPage =
    initialPageParam !== 'all' && Boolean(PAGE_GUIDES[initialPageParam])
      ? initialPageParam
      : 'all';

  const [selectedPage, setSelectedPage] = useState<string>(validInitialPage);
  const [contentMode, setContentMode] = useState<ContentMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqKeys, setOpenFaqKeys] = useState<Record<string, boolean>>({});

  // Ask a question form state
  const [askPageKey, setAskPageKey] = useState<string>(
    validInitialPage === 'all' ? 'daily-hub' : validInitialPage
  );
  const [questionText, setQuestionText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync URL ?page= changes
  useEffect(() => {
    const param = searchParams.get('page');
    if (param && PAGE_GUIDES[param]) {
      setSelectedPage(param);
      setAskPageKey(param);
    } else if (!param) {
      setSelectedPage('all');
    }
  }, [searchParams]);

  const handleSelectPage = (pageKey: string) => {
    setSelectedPage(pageKey);
    if (pageKey !== 'all') {
      setAskPageKey(pageKey);
      router.replace(`/faq?page=${encodeURIComponent(pageKey)}`, { scroll: false });
    } else {
      router.replace('/faq', { scroll: false });
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBlocks = useMemo<FilteredPageBlock[]>(() => {
    const blocks: FilteredPageBlock[] = [];

    for (const guide of ORDERED_PAGE_GUIDES) {
      if (selectedPage !== 'all' && guide.pageKey !== selectedPage) {
        continue;
      }

      const liveItems = initialLiveFaqs[guide.pageKey] || [];
      const mergedFaqs: GuideFaqItem[] = [
        ...guide.faqs,
        ...liveItems.map((item) => ({ q: item.question, a: item.answer })),
      ];

      if (!normalizedQuery) {
        const visibleSections = contentMode === 'faqs' ? [] : guide.sections;
        const visibleFaqs = contentMode === 'guides' ? [] : mergedFaqs;
        if (visibleSections.length > 0 || visibleFaqs.length > 0) {
          blocks.push({
            guide,
            route: PAGE_GUIDE_ROUTES[guide.pageKey],
            sections: visibleSections,
            faqs: visibleFaqs,
          });
        }
        continue;
      }

      const pageMatches =
        guide.title.toLowerCase().includes(normalizedQuery) ||
        guide.subtitle.toLowerCase().includes(normalizedQuery) ||
        guide.pageKey.toLowerCase().includes(normalizedQuery);

      const matchingSections =
        contentMode === 'faqs'
          ? []
          : pageMatches
            ? guide.sections
            : guide.sections.filter(
                (section) =>
                  section.title.toLowerCase().includes(normalizedQuery) ||
                  getSectionText(section.content).toLowerCase().includes(normalizedQuery)
              );

      const matchingFaqs =
        contentMode === 'guides'
          ? []
          : pageMatches
            ? mergedFaqs
            : mergedFaqs.filter(
                (faq) =>
                  faq.q.toLowerCase().includes(normalizedQuery) ||
                  faq.a.toLowerCase().includes(normalizedQuery)
              );

      if (matchingSections.length > 0 || matchingFaqs.length > 0) {
        blocks.push({
          guide,
          route: PAGE_GUIDE_ROUTES[guide.pageKey],
          sections: matchingSections,
          faqs: matchingFaqs,
        });
      }
    }

    return blocks;
  }, [initialLiveFaqs, selectedPage, contentMode, normalizedQuery]);

  const totalCounts = useMemo(() => {
    let faqs = 0;
    let guides = 0;
    for (const block of filteredBlocks) {
      faqs += block.faqs.length;
      guides += block.sections.length;
    }
    return { pages: filteredBlocks.length, faqs, guides };
  }, [filteredBlocks]);

  const toggleFaq = (key: string, currentlyExpanded: boolean) => {
    setOpenFaqKeys((prev) => ({ ...prev, [key]: !currentlyExpanded }));
  };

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

    const pageTitle = PAGE_GUIDES[askPageKey]?.title || 'General';
    setIsSubmitting(true);
    try {
      const res = await fetchWithAuth('/api/help-faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageKey: askPageKey,
          pageTitle,
          question: trimmed,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast({
          title: 'Question sent',
          description: 'Thanks! Your question was added to the review inbox.',
        });
        setQuestionText('');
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

  const handleJumpToAsk = () => {
    if (normalizedQuery && !questionText.trim()) {
      setQuestionText(searchQuery.trim());
    }
    const el = document.getElementById('ask-faq-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen surface-canvas text-amber-50 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="h-6 w-6 text-amber-400 shrink-0" />
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-200">
                Help &amp; FAQ
              </h1>
            </div>
            <p className="text-sm text-zinc-400">
              Guides and quick answers across every page of Thrivehaven.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleJumpToAsk}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-[38px]"
          >
            <MessageSquarePlus className="h-4 w-4 text-amber-400 shrink-0" />
            Ask question
          </Button>
        </header>

        {/* Search & Filters */}
        <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions, guides, or pages..."
                aria-label="Search help and FAQ"
                className="pl-10 pr-10 min-h-[44px] bg-zinc-950/90 border-zinc-800 text-sm text-amber-50 placeholder:text-zinc-500 focus-visible:ring-amber-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-400 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Content mode segmented filter */}
            <div
              role="group"
              aria-label="Filter content type"
              className="grid grid-cols-3 sm:inline-flex rounded-xl bg-zinc-950/90 border border-zinc-800 p-1 gap-1 shrink-0"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'faqs', label: 'Questions' },
                  { id: 'guides', label: 'Guides' },
                ] as const
              ).map((tab) => {
                const active = contentMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setContentMode(tab.id)}
                    className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      active
                        ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                        : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Page filter strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
            <button
              type="button"
              onClick={() => handleSelectPage('all')}
              className={`shrink-0 min-h-[36px] px-3 rounded-lg text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                selectedPage === 'all'
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                  : 'bg-zinc-950/70 border-zinc-800 text-zinc-300 hover:border-amber-500/35 hover:text-amber-100'
              }`}
            >
              All pages
            </button>
            {ORDERED_PAGE_GUIDES.map((guide) => {
              const active = selectedPage === guide.pageKey;
              return (
                <button
                  key={guide.pageKey}
                  type="button"
                  onClick={() => handleSelectPage(guide.pageKey)}
                  className={`shrink-0 min-h-[36px] px-3 rounded-lg text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    active
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                      : 'bg-zinc-950/70 border-zinc-800 text-zinc-300 hover:border-amber-500/35 hover:text-amber-100'
                  }`}
                >
                  {guide.title}
                </button>
              );
            })}
          </div>

          {/* Live result summary */}
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 pt-1 border-t border-zinc-800/80">
            <span>
              Showing {totalCounts.guides} {totalCounts.guides === 1 ? 'guide' : 'guides'} and{' '}
              {totalCounts.faqs} {totalCounts.faqs === 1 ? 'answer' : 'answers'} across{' '}
              {totalCounts.pages} {totalCounts.pages === 1 ? 'page' : 'pages'}
            </span>
            {(selectedPage !== 'all' || searchQuery || contentMode !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setContentMode('all');
                  handleSelectPage('all');
                }}
                className="text-amber-300 hover:text-amber-200 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-1"
              >
                Reset
              </button>
            )}
          </div>
        </section>

        {/* Results */}
        {filteredBlocks.length === 0 ? (
          <section className="surface-card rounded-2xl p-8 sm:p-10 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-2xl surface-well flex items-center justify-center">
              <Search className="h-5 w-5 text-amber-400" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="text-lg font-serif font-bold text-amber-200">
                No matching answers yet
              </h2>
              <p className="text-sm text-zinc-400">
                Try another keyword, or send your question so we can add it to the guide.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
              <Button
                onClick={() => {
                  setSearchQuery('');
                  setContentMode('all');
                  handleSelectPage('all');
                }}
                className="w-full sm:w-auto min-h-[44px]"
              >
                Show all
              </Button>
              <Button
                variant="outline"
                onClick={handleJumpToAsk}
                className="w-full sm:w-auto min-h-[44px]"
              >
                Ask question
              </Button>
            </div>
          </section>
        ) : (
          <div className="space-y-5">
            {filteredBlocks.map(({ guide, route, sections, faqs }) => (
              <article
                key={guide.pageKey}
                className="surface-card rounded-2xl p-4 sm:p-6 space-y-5"
              >
                {/* Page block header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
                  <div className="min-w-0 space-y-0.5">
                    <h2 className="text-xl font-serif font-bold text-amber-200">
                      {guide.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400">{guide.subtitle}</p>
                  </div>
                  {route && (
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      className="w-full sm:w-auto min-h-[40px] shrink-0"
                    >
                      <Link href={route}>
                        Open page
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  )}
                </div>

                {/* How it works guide sections */}
                {sections.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span>How it works</span>
                    </div>
                    <div
                      className={`grid gap-3 ${
                        sections.length > 1 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {sections.map((section, idx) => (
                        <div
                          key={`${guide.pageKey}-sec-${idx}`}
                          className="h-full flex flex-col p-4 rounded-xl surface-well space-y-2"
                        >
                          <div className="flex items-center gap-2 text-amber-200 font-semibold">
                            {renderSafeNode(section.icon, {
                              className: 'h-4 w-4 shrink-0 text-amber-400',
                            })}
                            <h3 className="text-sm font-serif min-w-0">{section.title}</h3>
                          </div>
                          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                            {section.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick answers */}
                {faqs.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                      <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>Quick answers</span>
                    </div>
                    <div className="space-y-2">
                      {faqs.map((faq, idx) => {
                        const faqId = `${guide.pageKey}-faq-${idx}`;
                        const defaultExpanded = Boolean(normalizedQuery) || selectedPage !== 'all';
                        const isExpanded = openFaqKeys[faqId] ?? defaultExpanded;
                        return (
                          <div
                            key={faqId}
                            className="rounded-xl surface-well overflow-hidden"
                          >
                            <button
                              type="button"
                              onClick={() => toggleFaq(faqId, isExpanded)}
                              aria-expanded={isExpanded}
                              className="w-full min-h-[44px] flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-zinc-900/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
                            >
                              <span className="text-xs sm:text-sm font-semibold text-amber-100 min-w-0">
                                {faq.q}
                              </span>
                              <ChevronDown
                                className={`h-4 w-4 text-amber-400 shrink-0 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                            {isExpanded && (
                              <div className="px-4 pb-3.5 pt-0.5 text-xs sm:text-sm text-zinc-300 leading-relaxed border-t border-zinc-800/70">
                                {faq.a}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {/* Ask a Question Card */}
        <section
          id="ask-faq-section"
          className="surface-card rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl surface-well flex items-center justify-center shrink-0">
              <MessageSquarePlus className="h-5 w-5 text-amber-400" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-lg font-serif font-bold text-amber-200">
                Still have a question?
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400">
                Send it here and we can publish the answer for everyone.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="faq-ask-page"
                className="block text-xs font-medium text-zinc-300"
              >
                Page
              </label>
              <select
                id="faq-ask-page"
                value={askPageKey}
                onChange={(e) => setAskPageKey(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3 text-sm text-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {ORDERED_PAGE_GUIDES.map((guide) => (
                  <option key={guide.pageKey} value={guide.pageKey}>
                    {guide.title}
                  </option>
                ))}
                <option value="general">General</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="faq-ask-question"
                className="block text-xs font-medium text-zinc-300"
              >
                Your question
              </label>
              <Textarea
                id="faq-ask-question"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="What were you trying to do or find?"
                maxLength={300}
                rows={3}
                className="bg-zinc-950 border-zinc-800 text-sm text-amber-50 placeholder:text-zinc-500 resize-none focus-visible:ring-amber-400"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleSubmitQuestion}
              disabled={isSubmitting || questionText.trim().length < 5}
              className="w-full sm:w-auto min-h-[44px]"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
