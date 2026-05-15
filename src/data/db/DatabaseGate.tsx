import { ReactNode } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';

import { Screen, Text } from '@/ui/components';
import { useDbMigrations } from './useMigrate';

function NativeDatabaseInner({ children }: { children: ReactNode }) {
  const { success, error } = useDbMigrations();

  if (error) {
    return (
      <View className="flex-1 items-center justify-center gap-2 bg-bg p-6">
        <Text variant="h3" tone="danger">
          Lỗi cơ sở dữ liệu cục bộ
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

export function DatabaseGate({ children }: { children: ReactNode }) {
  if (Platform.OS === 'web') {
    return (
      <Screen>
        <View className="flex-1 justify-center gap-4 py-8">
          <Text variant="caption" tone="muted">
            MV trên web
          </Text>
          <Text variant="h2">SQLite cục bộ chưa được hỗ trợ trên trình duyệt</Text>
          <Text tone="muted">
            Bản web preview dùng server-side rendering và wa-sqlite thường gặp timeout đồng bộ. MV
            được xây theo hướng mobile offline-first với expo-sqlite trên iOS và Android.
          </Text>
          <Text tone="muted" className="mt-2">
            Trong thư mục dự án, chạy npm run start rồi mở app bằng Expo Go trên điện thoại.
            Nếu dùng Android emulator, chạy npm run android.
          </Text>
        </View>
      </Screen>
    );
  }

  return <NativeDatabaseInner>{children}</NativeDatabaseInner>;
}
