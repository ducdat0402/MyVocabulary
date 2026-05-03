import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/state/authStore';
import { runSync, stampLocalUserId } from './syncEngine';
import type { SyncRunResult } from './types';
import {
  getRemindersEnabled,
  rescheduleReview,
} from '@/services/notifications/reviewReminders';

export function useSync() {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const qc = useQueryClient();
  const [running, setRunning] = useState(false);
  const [last, setLast] = useState<SyncRunResult | null>(null);
  const lastRunAt = useRef(0);

  const trigger = useCallback(async () => {
    if (!userId || running) return;
    setRunning(true);
    try {
      stampLocalUserId(userId);
      const result = await runSync(userId);
      setLast(result);
      lastRunAt.current = Date.now();
      qc.invalidateQueries();
      if (getRemindersEnabled()) {
        rescheduleReview().catch(() => {});
      }
    } finally {
      setRunning(false);
    }
  }, [userId, running, qc]);

  // Sync on first sign-in.
  useEffect(() => {
    if (userId) trigger();
  }, [userId, trigger]);

  // Sync when app foregrounds (debounced - skip if synced < 30s ago).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active' && Date.now() - lastRunAt.current > 30_000) {
        trigger();
      }
    });
    return () => sub.remove();
  }, [trigger]);

  return { running, last, trigger };
}
