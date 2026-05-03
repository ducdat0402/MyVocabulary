import '@/utils/polyfills';
import '../global.css';

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useTheme } from '@/ui/theme/useTheme';
import { DatabaseGate } from '@/data/db/DatabaseGate';
import { AuthGate } from '@/state/AuthGate';
import { OnboardingGate } from '@/state/OnboardingGate';
import { SyncRunner } from '@/data/sync/SyncRunner';

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const { isDark } = useTheme();

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <DatabaseGate>
            <AuthGate>
              <OnboardingGate>
                <SyncRunner />
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: 'transparent' },
                    animation: 'slide_from_right',
                  }}
                >
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="deck/[id]" options={{ presentation: 'card' }} />
                  <Stack.Screen name="word/[id]" options={{ presentation: 'card' }} />
                  <Stack.Screen name="study/quiz" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="study/story" options={{ presentation: 'modal' }} />
                </Stack>
              </OnboardingGate>
            </AuthGate>
          </DatabaseGate>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
