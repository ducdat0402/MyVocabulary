import { useSync } from './useSync';

/**
 * Headless component that lives inside the auth-ready tree and triggers
 * background sync. Kept separate so AuthGate can render without invoking
 * useQueryClient (which lives further inside the provider tree).
 */
export function SyncRunner() {
  useSync();
  return null;
}
