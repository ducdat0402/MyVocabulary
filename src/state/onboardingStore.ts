import { createMMKV } from 'react-native-mmkv';
import { create } from 'zustand';

const storage = createMMKV({ id: 'mv-onboarding' });
const SEEN_KEY = 'seen_v1';

function readSeen(): boolean {
  try {
    return storage.getBoolean(SEEN_KEY) ?? false;
  } catch {
    return false;
  }
}

type OnboardingState = {
  seen: boolean;
  markSeen: () => void;
  reset: () => void;
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  seen: readSeen(),
  markSeen: () => {
    try {
      storage.set(SEEN_KEY, true);
    } catch {}
    set({ seen: true });
  },
  reset: () => {
    try {
      storage.remove(SEEN_KEY);
    } catch {}
    set({ seen: false });
  },
}));
