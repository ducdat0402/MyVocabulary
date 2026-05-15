import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import 'react-native-url-polyfill/auto';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. See .env.example.',
  );
}

/**
 * AsyncStorage touches `window` on web and crashes during Expo Router SSR (Node has no window).
 * Use localStorage in the browser; no-op + null during SSR so the server render can finish.
 */
const authStorage = {
  getItem: async (key: string) => {
    if (Platform.OS !== 'web') return AsyncStorage.getItem(key);
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string) => {
    if (Platform.OS !== 'web') {
      await AsyncStorage.setItem(key, value);
      return;
    }
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* quota / private mode */
    }
  },
  removeItem: async (key: string) => {
    if (Platform.OS !== 'web') {
      await AsyncStorage.removeItem(key);
      return;
    }
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export const supabase = createClient(url, anonKey, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Supabase = typeof supabase;
