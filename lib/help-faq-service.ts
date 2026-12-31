import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env['NEXT_PUBLIC_SUPABASE_URL']!;
const supabaseServiceKey = process.env['SUPABASE_SERVICE_ROLE_KEY']!;
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

const FAQ_STORAGE_USER_ID = '__thrivehaven_help_faq__';
const PUBLISHED_PREFIX = 'faq_published:';
const INBOX_KEY = 'faq_questions_inbox';

export const HELP_PAGE_OPTIONS = [
  { key: 'daily-hub', label: 'Daily' },
  { key: 'quests', label: 'Quests' },
  { key: 'kingdom', label: 'Kingdom' },
  { key: 'castle', label: 'Castle' },
  { key: 'realm', label: 'Realm' },
  { key: 'dungeon', label: 'Dungeon' },
  { key: 'character', label: 'Character' },
  { key: 'achievements', label: 'Trophy room' },
  { key: 'inventory', label: 'Royal vault' },
  { key: 'market', label: 'Market' },
  { key: 'airship-harbor', label: 'Airship harbor' },
  { key: 'social', label: 'Tavern' },
  { key: 'house-cup', label: 'House cup' },
  { key: 'chronicle', label: 'Chronicle' },
  { key: 'riddles', label: 'Riddles' },
  { key: 'worldmap', label: 'World map' },
] as const;

export interface PublishedFaqItem {
  id: string;
  pageKey: string;
  question: string;
  answer: string;
  createdAt: string;
}

export interface SubmittedQuestion {
  id: string;
  pageKey: string;
  pageTitle: string;
  question: string;
  userId: string;
  userName: string;
  status: 'open' | 'answered' | 'dismissed';
  createdAt: string;
}

export function normalizePageKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'general';
}

export async function getPublishedFaqs(rawPageKey: string): Promise<PublishedFaqItem[]> {
  const pageKey = normalizePageKey(rawPageKey);
  const { data, error } = await supabaseAdmin
    .from('user_preferences')
    .select('preference_value')
    .eq('user_id', FAQ_STORAGE_USER_ID)
    .eq('preference_key', `${PUBLISHED_PREFIX}${pageKey}`)
    .maybeSingle();

  if (error) throw error;
  const list = data?.preference_value;
  return Array.isArray(list) ? (list as PublishedFaqItem[]) : [];
}

export async function getAllPublishedFaqs(): Promise<Record<string, PublishedFaqItem[]>> {
  const { data, error } = await supabaseAdmin
    .from('user_preferences')
    .select('preference_key, preference_value')
    .eq('user_id', FAQ_STORAGE_USER_ID)
    .like('preference_key', `${PUBLISHED_PREFIX}%`);

  if (error) throw error;

  const byPage: Record<string, PublishedFaqItem[]> = {};
  for (const row of data || []) {
    const key = String(row.preference_key || '').replace(PUBLISHED_PREFIX, '');
    if (key && Array.isArray(row.preference_value)) {
      byPage[key] = row.preference_value as PublishedFaqItem[];
    }
  }
  return byPage;
}

async function savePublishedFaqs(pageKey: string, items: PublishedFaqItem[]): Promise<void> {
  const { error } = await supabaseAdmin
    .from('user_preferences')
    .upsert(
      {
        user_id: FAQ_STORAGE_USER_ID,
        preference_key: `${PUBLISHED_PREFIX}${pageKey}`,
        preference_value: items,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id, preference_key' }
    );
  if (error) throw error;
}

export async function getSubmittedQuestions(): Promise<SubmittedQuestion[]> {
  const { data, error } = await supabaseAdmin
    .from('user_preferences')
    .select('preference_value')
    .eq('user_id', FAQ_STORAGE_USER_ID)
    .eq('preference_key', INBOX_KEY)
    .maybeSingle();

  if (error) throw error;
  const list = data?.preference_value;
  if (!Array.isArray(list)) return [];
  return (list as SubmittedQuestion[]).sort((a, b) =>
    (b.createdAt || '').localeCompare(a.createdAt || '')
  );
}

async function saveSubmittedQuestions(list: SubmittedQuestion[]): Promise<void> {
  const { error } = await supabaseAdmin
    .from('user_preferences')
    .upsert(
      {
        user_id: FAQ_STORAGE_USER_ID,
        preference_key: INBOX_KEY,
        preference_value: list.slice(0, 200),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id, preference_key' }
    );
  if (error) throw error;
}

export async function submitPlayerQuestion(params: {
  pageKey: string;
  pageTitle: string;
  question: string;
  userId: string;
  userName: string;
}): Promise<SubmittedQuestion> {
  const cleanQuestion = params.question.trim().slice(0, 300);
  if (cleanQuestion.length < 5) {
    throw new Error('Please write at least 5 characters for your question.');
  }

  const pageKey = normalizePageKey(params.pageKey);
  const existing = await getSubmittedQuestions();

  const item: SubmittedQuestion = {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    pageKey,
    pageTitle: params.pageTitle.trim().slice(0, 60) || pageKey,
    question: cleanQuestion,
    userId: params.userId,
    userName: params.userName.trim().slice(0, 60) || 'Player',
    status: 'open',
    createdAt: new Date().toISOString(),
  };

  await saveSubmittedQuestions([item, ...existing]);
  return item;
}

export async function publishFaqToPage(params: {
  pageKey: string;
  question: string;
  answer: string;
  questionId?: string | undefined;
}): Promise<PublishedFaqItem> {
  const pageKey = normalizePageKey(params.pageKey);
  const q = params.question.trim().slice(0, 300);
  const a = params.answer.trim().slice(0, 1200);
  if (!q || !a) {
    throw new Error('Both question and answer are required.');
  }

  const current = await getPublishedFaqs(pageKey);
  const newItem: PublishedFaqItem = {
    id: `faq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    pageKey,
    question: q,
    answer: a,
    createdAt: new Date().toISOString(),
  };

  await savePublishedFaqs(pageKey, [...current, newItem]);

  if (params.questionId) {
    const inbox = await getSubmittedQuestions();
    const updatedInbox = inbox.map((item) =>
      item.id === params.questionId ? { ...item, status: 'answered' as const } : item
    );
    await saveSubmittedQuestions(updatedInbox);
  }

  return newItem;
}

export async function dismissSubmittedQuestion(questionId: string): Promise<void> {
  const inbox = await getSubmittedQuestions();
  const updated = inbox.map((item) =>
    item.id === questionId ? { ...item, status: 'dismissed' as const } : item
  );
  await saveSubmittedQuestions(updated);
}

export async function deletePublishedFaq(rawPageKey: string, faqId: string): Promise<void> {
  const pageKey = normalizePageKey(rawPageKey);
  const current = await getPublishedFaqs(pageKey);
  const filtered = current.filter((item) => item.id !== faqId);
  await savePublishedFaqs(pageKey, filtered);
}
