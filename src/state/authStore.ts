import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';

import { supabase } from '@/data/supabase/client';
import { createLogger } from '@/utils/logger';

const log = createLogger('auth');

let authSubscription: { unsubscribe: () => void } | null = null;

type AuthStatus = 'idle' | 'initializing' | 'ready' | 'error';

type AuthState = {
  status: AuthStatus;
  session: Session | null;
  user: User | null;
  isAnonymous: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'idle',
  session: null,
  user: null,
  isAnonymous: false,
  error: null,

  initialize: async () => {
    if (get().status === 'initializing') return;
    set({ status: 'initializing', error: null });
    try {
      const { data: existing } = await supabase.auth.getSession();
      let session = existing.session;

      if (!session) {
        log.info('No session - signing in anonymously');
        const { data, error } = await supabase.auth.signInAnonymously();
        if (error) throw error;
        session = data.session;
      }

      authSubscription?.unsubscribe();
      const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
        set({
          session: next,
          user: next?.user ?? null,
          isAnonymous: next?.user?.is_anonymous ?? false,
        });
      });
      authSubscription = listener.subscription;

      set({
        status: 'ready',
        session,
        user: session?.user ?? null,
        isAnonymous: session?.user?.is_anonymous ?? false,
      });
    } catch (e) {
      log.error('Failed to initialize auth', e);
      set({
        status: 'error',
        error: e instanceof Error ? e.message : String(e),
      });
    }
  },

  signOut: async () => {
    authSubscription?.unsubscribe();
    authSubscription = null;
    await supabase.auth.signOut();
    set({ session: null, user: null, isAnonymous: false, status: 'idle' });
    await get().initialize();
  },
}));
