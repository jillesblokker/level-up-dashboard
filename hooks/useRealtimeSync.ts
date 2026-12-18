import { useEffect, useRef, useCallback } from 'react';

interface RealtimeSyncOptions {
  enabled?: boolean;
  intervalMs?: number;
  onVisibilityChange?: boolean;
  onFocus?: boolean;
}

interface RealtimeSyncCallbacks {
  onSync?: () => Promise<void>;
  onError?: (error: Error) => void;
}

export function useRealtimeSync(
  callbacks: RealtimeSyncCallbacks,
  options: RealtimeSyncOptions = {}
) {
  const {
    enabled = true,
    intervalMs = 30000, // 30 seconds
    onVisibilityChange = true,
    onFocus = true,
  } = options;

  const callbacksRef = useRef(callbacks);
  useEffect(() => {
    callbacksRef.current = callbacks;
  }, [callbacks]);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isSyncingRef = useRef(false);
  const lastSyncRef = useRef<number>(0);
  const consecutiveErrorsRef = useRef<number>(0);
  const nextAllowedSyncRef = useRef<number>(0);

  const performSync = useCallback(async () => {
    if (isSyncingRef.current || !callbacksRef.current.onSync) return;
    if (Date.now() < nextAllowedSyncRef.current) return;

    isSyncingRef.current = true;
    try {
      await callbacksRef.current.onSync();
      lastSyncRef.current = Date.now();
      consecutiveErrorsRef.current = 0;
      nextAllowedSyncRef.current = 0;
    } catch (error) {
      consecutiveErrorsRef.current = Math.min(5, consecutiveErrorsRef.current + 1);
      const backoffMs = Math.min(180000, 15000 * Math.pow(2, consecutiveErrorsRef.current - 1));
      nextAllowedSyncRef.current = Date.now() + backoffMs;
      if (consecutiveErrorsRef.current === 1) {
        console.warn('[Realtime Sync] Sync failed, backing off:', error);
      }
      callbacksRef.current.onError?.(error instanceof Error ? error : new Error(String(error)));
    } finally {
      isSyncingRef.current = false;
    }
  }, []);

  const startPolling = useCallback(() => {
    if (intervalRef.current) return; // Already polling
    
    intervalRef.current = setInterval(() => {
      // Only sync if page is visible
      if (document.visibilityState === 'visible') {
        performSync();
      }
    }, intervalMs);
  }, [intervalMs, performSync]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Handle visibility changes
  useEffect(() => {
    if (!onVisibilityChange) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Page became visible, sync if it's been a while
        const timeSinceLastSync = Date.now() - lastSyncRef.current;
        if (timeSinceLastSync > intervalMs) {
          performSync();
        }
        startPolling();
      } else {
        // Page became hidden, stop polling to save resources
        stopPolling();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [onVisibilityChange, intervalMs, performSync, startPolling, stopPolling]);

  // Handle window focus
  useEffect(() => {
    if (!onFocus) return;

    const handleFocus = () => {
      // Window focused, sync if it's been a while
      const timeSinceLastSync = Date.now() - lastSyncRef.current;
      if (timeSinceLastSync > intervalMs) {
        performSync();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [onFocus, intervalMs, performSync]);

  // Start/stop polling based on enabled state
  useEffect(() => {
    if (enabled && document.visibilityState === 'visible') {
      startPolling();
    } else {
      stopPolling();
    }

    return stopPolling;
  }, [enabled, startPolling, stopPolling]);

  // Manual sync function
  const syncNow = useCallback(() => {
    performSync();
  }, [performSync]);

  return {
    syncNow,
    isSyncing: isSyncingRef.current,
    lastSync: lastSyncRef.current,
  };
}
