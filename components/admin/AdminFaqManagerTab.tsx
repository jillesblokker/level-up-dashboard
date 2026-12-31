'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import {
  CheckCircle2,
  HelpCircle,
  Loader2,
  MessageSquare,
  PlusCircle,
  RefreshCw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { HELP_PAGE_OPTIONS } from '@/lib/help-faq-service';

interface AdminFaqManagerTabProps {
  adminFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onOpenCountChange?: (count: number) => void;
}

interface InboxQuestion {
  id: string;
  pageKey: string;
  pageTitle: string;
  question: string;
  userId: string;
  userName: string;
  status: 'open' | 'answered' | 'dismissed';
  createdAt: string;
}

interface PublishedFaq {
  id: string;
  pageKey: string;
  question: string;
  answer: string;
  createdAt: string;
}

export function AdminFaqManagerTab({ adminFetch, onOpenCountChange }: AdminFaqManagerTabProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<InboxQuestion[]>([]);
  const [faqsByPage, setFaqsByPage] = useState<Record<string, PublishedFaq[]>>({});
  const [draftAnswers, setDraftAnswers] = useState<Record<string, { pageKey: string; question: string; answer: string }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const [manualForm, setManualForm] = useState({
    pageKey: 'castle',
    question: '',
    answer: '',
  });
  const [isAddingManual, setIsAddingManual] = useState(false);

  const loadFaqData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/api/admin/help-faq');
      const data = await res.json();
      if (res.ok) {
        const list: InboxQuestion[] = data.questions || [];
        setQuestions(list);
        setFaqsByPage(data.faqsByPage || {});
        onOpenCountChange?.(list.filter((q) => q.status === 'open').length);
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to load FAQ inbox', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [adminFetch, onOpenCountChange, toast]);

  useEffect(() => {
    loadFaqData();
  }, [loadFaqData]);

  const getDraft = (q: InboxQuestion) =>
    draftAnswers[q.id] || { pageKey: q.pageKey || 'daily-hub', question: q.question, answer: '' };

  const setDraft = (id: string, patch: Partial<{ pageKey: string; question: string; answer: string }>, base: InboxQuestion) => {
    setDraftAnswers((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || { pageKey: base.pageKey || 'daily-hub', question: base.question, answer: '' }), ...patch },
    }));
  };

  const handlePublishFromInbox = async (q: InboxQuestion) => {
    const draft = getDraft(q);
    if (!draft.answer.trim()) {
      toast({ title: 'Answer required', description: 'Write an answer before publishing.', variant: 'destructive' });
      return;
    }
    setBusyId(q.id);
    try {
      const res = await adminFetch('/api/admin/help-faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'publish_question',
          questionId: q.id,
          pageKey: draft.pageKey,
          question: draft.question,
          answer: draft.answer,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast({ title: 'Published to FAQ', description: `Live on ${draft.pageKey} guide.` });
        await loadFaqData();
      } else {
        toast({ title: 'Publish failed', description: data.error || 'Could not publish', variant: 'destructive' });
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDismissQuestion = async (id: string) => {
    setBusyId(id);
    try {
      const res = await adminFetch('/api/admin/help-faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'dismiss_question', questionId: id }),
      });
      if (res.ok) {
        toast({ title: 'Question dismissed' });
        await loadFaqData();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleAddManualFaq = async () => {
    if (!manualForm.question.trim() || !manualForm.answer.trim()) {
      toast({ title: 'Missing fields', description: 'Enter both a question and an answer.', variant: 'destructive' });
      return;
    }
    setIsAddingManual(true);
    try {
      const res = await adminFetch('/api/admin/help-faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_faq',
          pageKey: manualForm.pageKey,
          question: manualForm.question,
          answer: manualForm.answer,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast({ title: 'FAQ added', description: `Live on ${manualForm.pageKey} guide.` });
        setManualForm((prev) => ({ ...prev, question: '', answer: '' }));
        await loadFaqData();
      } else {
        toast({ title: 'Error', description: data.error || 'Failed to add FAQ', variant: 'destructive' });
      }
    } finally {
      setIsAddingManual(false);
    }
  };

  const handleDeleteFaq = async (pageKey: string, faqId: string) => {
    try {
      const res = await adminFetch(
        `/api/admin/help-faq?pageKey=${encodeURIComponent(pageKey)}&faqId=${encodeURIComponent(faqId)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        toast({ title: 'FAQ removed' });
        await loadFaqData();
      }
    } catch {
      toast({ title: 'Error', description: 'Could not delete FAQ', variant: 'destructive' });
    }
  };

  const openQuestions = questions.filter((q) => q.status === 'open');
  const pageLabel = (key: string) =>
    HELP_PAGE_OPTIONS.find((opt) => opt.key === key)?.label || key;
  const publishedPages = Object.entries(faqsByPage).filter(([, list]) => list.length > 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Player Questions Inbox */}
        <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xl flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-amber-400" />
                Player questions ({openQuestions.length})
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={loadFaqData} disabled={loading}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            <CardDescription>
              Questions players submit from any page&apos;s ? guide. Answer and publish them straight to that page&apos;s FAQ.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading && questions.length === 0 ? (
              <div className="flex justify-center p-8">
                <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
              </div>
            ) : openQuestions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-44 text-zinc-400 border-2 border-dashed border-zinc-800 rounded-xl p-4 text-center">
                <CheckCircle2 className="w-8 h-8 opacity-30 mb-2 text-emerald-400" />
                <p className="text-sm">No open player questions right now.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[540px] overflow-y-auto pr-1">
                {openQuestions.map((q) => {
                  const draft = getDraft(q);
                  const isBusy = busyId === q.id;
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-medium text-amber-300">
                          {q.userName} · from {pageLabel(q.pageKey)}
                        </span>
                        <span className="text-xs text-zinc-500">
                          {new Date(q.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs text-zinc-400">Target page</Label>
                        <Select
                          value={draft.pageKey}
                          onValueChange={(v) => setDraft(q.id, { pageKey: v }, q)}
                        >
                          <SelectTrigger className="bg-zinc-900 border-zinc-700 h-9 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                            {HELP_PAGE_OPTIONS.map((opt) => (
                              <SelectItem key={opt.key} value={opt.key}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs text-zinc-400">Question</Label>
                        <Input
                          value={draft.question}
                          onChange={(e) => setDraft(q.id, { question: e.target.value }, q)}
                          className="bg-zinc-900 border-zinc-700 text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs text-zinc-400">Answer</Label>
                        <Textarea
                          value={draft.answer}
                          onChange={(e) => setDraft(q.id, { answer: e.target.value }, q)}
                          placeholder="Write a clear, helpful answer..."
                          rows={3}
                          className="bg-zinc-900 border-zinc-700 text-sm resize-none"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleDismissQuestion(q.id)}
                        >
                          <X className="w-3.5 h-3.5" /> Dismiss
                        </Button>
                        <Button
                          size="sm"
                          disabled={isBusy || !draft.answer.trim()}
                          onClick={() => handlePublishFromInbox(q)}
                        >
                          {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          Publish
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add FAQ Manually */}
        <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl h-fit">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-amber-400" />
              Add FAQ entry
            </CardTitle>
            <CardDescription>
              Publish a new quick answer directly to any page&apos;s ? guide.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Page</Label>
              <Select
                value={manualForm.pageKey}
                onValueChange={(v) => setManualForm((p) => ({ ...p, pageKey: v }))}
              >
                <SelectTrigger className="bg-zinc-950 border-zinc-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                  {HELP_PAGE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.key} value={opt.key}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Question</Label>
              <Input
                value={manualForm.question}
                onChange={(e) => setManualForm((p) => ({ ...p, question: e.target.value }))}
                placeholder="e.g. Where do I find Tactical scrolls?"
                className="bg-zinc-950 border-zinc-700"
              />
            </div>

            <div className="space-y-2">
              <Label>Answer</Label>
              <Textarea
                value={manualForm.answer}
                onChange={(e) => setManualForm((p) => ({ ...p, answer: e.target.value }))}
                placeholder="Write a clear, concise answer..."
                rows={4}
                className="bg-zinc-950 border-zinc-700 resize-none"
              />
            </div>

            <Button onClick={handleAddManualFaq} disabled={isAddingManual} className="w-full">
              {isAddingManual ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Publish
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Published Live FAQs */}
      <Card className="bg-zinc-900/30 border-zinc-800 shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-400" />
            Published live FAQs
          </CardTitle>
          <CardDescription>
            Custom FAQs currently live inside each page&apos;s ? guide.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {publishedPages.length === 0 ? (
            <p className="text-sm text-zinc-400">No custom live FAQs published yet.</p>
          ) : (
            <div className="space-y-5">
              {publishedPages.map(([pageKey, list]) => (
                <div key={pageKey} className="space-y-2">
                  <h4 className="text-sm font-serif font-bold text-amber-300">
                    {pageLabel(pageKey)} ({list.length})
                  </h4>
                  <div className="space-y-2">
                    {list.map((faq) => (
                      <div
                        key={faq.id}
                        className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-semibold text-white">{faq.question}</p>
                          <p className="text-xs text-zinc-300 leading-relaxed">{faq.answer}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete FAQ"
                          onClick={() => handleDeleteFaq(pageKey, faq.id)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-950/40 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
