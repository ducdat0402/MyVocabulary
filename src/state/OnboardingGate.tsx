import { ReactNode } from 'react';

import { useOnboardingStore } from './onboardingStore';
import { OnboardingScreen } from '@/ui/screens/OnboardingScreen';

export function OnboardingGate({ children }: { children: ReactNode }) {
  const seen = useOnboardingStore((s) => s.seen);

  if (!seen) {
    return <OnboardingScreen onDone={() => {}} />;
  }

  return <>{children}</>;
}
