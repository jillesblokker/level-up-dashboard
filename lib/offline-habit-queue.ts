import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface QueuedHabitCompletion {
  questId: string;
  completedAt: string;
  endpoint: string;
  payload: Record<string, any>;
}

const QUEUE_KEY = 'thrivehaven_offline_habit_queue';

export function getOfflineHabitQueue(): QueuedHabitCompletion[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineHabitCompletion(item: QueuedHabitCompletion): QueuedHabitCompletion[] {
  const queue = getOfflineHabitQueue();
  const deduped = queue.filter((q) => q.questId !== item.questId);
  const next = [...deduped, item];
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('offline-habit-queue-updated', { detail: { count: next.length } }));
    } catch {}
  }
  return next;
}

export async function flushOfflineHabitQueue(): Promise<{ synced: number; remaining: number }> {
  if (typeof window === 'undefined' || !navigator.onLine) {
    return { synced: 0, remaining: getOfflineHabitQueue().length };
  }

  const queue = getOfflineHabitQueue();
  if (queue.length === 0) return { synced: 0, remaining: 0 };

  const failed: QueuedHabitCompletion[] = [];
  let synced = 0;

  for (const item of queue) {
    try {
      const res = await fetchWithAuth(item.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.payload),
      });
      if (res.ok) {
        synced++;
      } else if (res.status >= 500) {
        failed.push(item);
      }
    } catch {
      failed.push(item);
    }
  }

  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(failed));
    window.dispatchEvent(new CustomEvent('offline-habit-queue-updated', { detail: { count: failed.length } }));
    if (synced > 0) {
      window.dispatchEvent(new CustomEvent('quests-updated'));
    }
  } catch {}

  return { synced, remaining: failed.length };
}
