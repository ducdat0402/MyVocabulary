import { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Text } from '@/ui/components';
import { useDbMigrations } from './useMigrate';

export function DatabaseGate({ children }: { children: ReactNode }) {
  const { success, error } = useDbMigrations();

  if (error) {
    return (
      <View className="flex-1 items-center justify-center gap-2 bg-bg p-6">
        <Text variant="h3" tone="danger">
          Local database error
        </Text>
        <Text tone="muted" className="text-center">
          {error.message}
        </Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View className="flex-1 items-center justify-center bg-bg">
        <ActivityIndicator />
      </View>
    );
  }

  return <>{children}</>;
}
