'use client';

import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { getOfflineHabitQueue, flushOfflineHabitQueue } from '@/lib/offline-habit-queue';

export function OfflineSyncBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [queuedCount, setQueuedCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsOffline(!navigator.onLine);
    setQueuedCount(getOfflineHabitQueue().length);

    const syncNow = async () => {
      if (!navigator.onLine) return;
      const pending = getOfflineHabitQueue().length;
      if (pending === 0) return;
      setIsSyncing(true);
      try {
        const res = await flushOfflineHabitQueue();
        setQueuedCount(res.remaining);
      } finally {
        setIsSyncing(false);
      }
    };

    const handleOnline = () => {
      setIsOffline(false);
      syncNow();
    };
    const handleOffline = () => {
      setIsOffline(true);
    };
    const handleQueueUpdate = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      setQueuedCount(typeof detail?.count === 'number' ? detail.count : getOfflineHabitQueue().length);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('offline-habit-queue-updated', handleQueueUpdate);

    if (navigator.onLine && getOfflineHabitQueue().length > 0) {
      syncNow();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('offline-habit-queue-updated', handleQueueUpdate);
    };
  }, []);

  if (!isOffline && queuedCount === 0 && !isSyncing) return null;

  return (
    <div className="rounded-xl border border-amber-500/40 bg-amber-950/50 px-3.5 py-2 text-xs text-amber-200 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        {isSyncing ? (
          <RefreshCw className="w-3.5 h-3.5 text-amber-300 animate-spin shrink-0" />
        ) : (
          <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        )}
        <span className="truncate">
          {isSyncing
            ? 'Reconnected. Syncing queued habit completions...'
            : isOffline
              ? `Offline mode${queuedCount > 0 ? ` · ${queuedCount} habit${queuedCount === 1 ? '' : 's'} queued to sync` : ' · Changes will sync when back online'}`
              : `${queuedCount} habit${queuedCount === 1 ? '' : 's'} waiting to sync`}
        </span>
      </div>
    </div>
  );
}
