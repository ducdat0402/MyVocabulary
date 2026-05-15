import { useEffect, useState } from 'react';
import { Alert, Switch, View } from 'react-native';

import { Screen, Card, Text, Button, Input } from '@/ui/components';
import { useAuthStore } from '@/state/authStore';
import { useLinkIdentity } from '@/state/useLinkIdentity';
import { useOnboardingStore } from '@/state/onboardingStore';
import { useSync } from '@/data/sync/useSync';
import {
  disableReviewReminders,
  getRemindersEnabled,
  requestPermissions,
  rescheduleReview,
  setRemindersEnabled,
} from '@/services/notifications/reviewReminders';

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const isAnonymous = useAuthStore((s) => s.isAnonymous);
  const signOut = useAuthStore((s) => s.signOut);
  const { linkEmail, pending } = useLinkIdentity();
  const { running, last, trigger } = useSync();
  const resetOnboarding = useOnboardingStore((s) => s.reset);

  const [email, setEmail] = useState('');
  const [showLink, setShowLink] = useState(false);
  const [remindersOn, setRemindersOn] = useState(false);

  useEffect(() => {
    setRemindersOn(getRemindersEnabled());
  }, []);

  const onToggleReminders = async (next: boolean) => {
    if (next) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          'Không có quyền thông báo',
          'Bật thông báo trong cài đặt hệ thống để nhận nhắc ôn tập hằng ngày.',
        );
        setRemindersOn(false);
        return;
      }
      setRemindersOn(true);
      setRemindersEnabled(true);
      await rescheduleReview();
    } else {
      setRemindersOn(false);
      await disableReviewReminders();
    }
  };

  const onLink = async () => {
    const ok = await linkEmail(email);
    if (ok) {
      setShowLink(false);
      setEmail('');
    }
  };

  const onSignOut = () =>
    Alert.alert(
      'Đăng xuất?',
      isAnonymous
        ? 'Bạn sẽ mất quyền truy cập tài khoản khách này. Dữ liệu trên thiết bị vẫn còn.'
        : 'Bạn có thể đăng nhập lại bất cứ lúc nào.',
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Đăng xuất', style: 'destructive', onPress: () => signOut() },
      ],
    );

  return (
    <Screen scroll>
      <View className="gap-4">
        <Text variant="h1">Cá nhân</Text>

        <Card>
          <View className="flex-row items-center justify-between">
            <View>
              <Text variant="h3">{isAnonymous ? 'Tài khoản khách' : (user?.email ?? 'Đã đăng nhập')}</Text>
              <Text variant="bodySm" tone="muted" className="mt-1">
                {isAnonymous
                  ? 'Dữ liệu của bạn đang đồng bộ ẩn danh lên cloud. Liên kết email để giữ dữ liệu trên nhiều thiết bị.'
                  : 'Dữ liệu của bạn đã được đồng bộ đầy đủ.'}
              </Text>
            </View>
          </View>
          {isAnonymous && !showLink ? (
            <Button
              title="Liên kết email để giữ tiến độ"
              variant="primary"
              className="mt-4"
              onPress={() => setShowLink(true)}
            />
          ) : null}
          {showLink ? (
            <View className="mt-4 gap-3">
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="ban@example.com"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
              />
              <View className="flex-row gap-2">
                <Button
                  title="Hủy"
                  variant="ghost"
                  onPress={() => {
                    setShowLink(false);
                    setEmail('');
                  }}
                />
                <View className="flex-1">
                  <Button title="Gửi liên kết" onPress={onLink} loading={pending} fullWidth />
                </View>
              </View>
            </View>
          ) : null}
        </Card>

        <Card>
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text variant="h3">Nhắc ôn hằng ngày</Text>
              <Text variant="bodySm" tone="muted" className="mt-1">
                Thông báo lúc 19:00 chỉ khi có từ đến hạn. Dựa trên đường cong quên, không phải để tạo áp lực.
              </Text>
            </View>
            <Switch value={remindersOn} onValueChange={onToggleReminders} />
          </View>
        </Card>

        <Card>
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text variant="h3">Đồng bộ</Text>
              <Text variant="bodySm" tone="muted" className="mt-1">
                {running
                  ? 'Đang đồng bộ...'
                  : last
                    ? `Lần gần nhất: đẩy ${last.stats.pushed}, kéo ${last.stats.pulled}${
                        last.stats.errors ? `, ${last.stats.errors} lỗi` : ''
                      }`
                    : 'Phiên này chưa đồng bộ.'}
              </Text>
            </View>
            <Button title="Đồng bộ ngay" variant="secondary" loading={running} onPress={trigger} />
          </View>
        </Card>

        <Card>
          <Text variant="h3">Về MV</Text>
          <Text variant="bodySm" tone="muted" className="mt-1">
            Version 1.0.0 - Layered Cognitive Learning Engine
          </Text>
          <Button
            title="Xem lại hướng dẫn"
            variant="ghost"
            className="mt-3"
            onPress={resetOnboarding}
            accessibilityLabel="Xem lại phần giới thiệu ứng dụng"
          />
        </Card>

        <Card variant="outline">
          <Button title="Đăng xuất" variant="ghost" onPress={onSignOut} />
        </Card>
      </View>
    </Screen>
  );
}
