import { ReactNode, useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Text, Button } from '@/ui/components';
import { useAuthStore } from './authStore';

export function AuthGate({ children }: { children: ReactNode }) {
  const status = useAuthStore((s) => s.status);
  const error = useAuthStore((s) => s.error);
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (status === 'error') {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-bg p-6">
        <Text variant="h3" tone="danger">
          Đăng nhập thất bại
        </Text>
        <Text tone="muted" className="text-center">
          {error ?? 'Không thể kết nối cloud của MV.'}
        </Text>
        <Button title="Thử lại" onPress={() => initialize()} />
      </View>
    );
  }

  if (status !== 'ready') {
    return (
      <View className="flex-1 items-center justify-center bg-bg">
        <ActivityIndicator />
      </View>
    );
  }

  return <>{children}</>;
}
