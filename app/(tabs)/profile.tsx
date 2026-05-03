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
    setRemindersOn(next);
    if (next) {
      setRemindersEnabled(true);
      await rescheduleReview();
    } else {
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
      'Sign out?',
      isAnonymous
        ? 'You will lose access to this guest account. Decks on this device remain.'
        : 'You can sign back in any time.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
      ],
    );

  return (
    <Screen scroll>
      <View className="gap-4">
        <Text variant="h1">Profile</Text>

        <Card>
          <View className="flex-row items-center justify-between">
            <View>
              <Text variant="h3">{isAnonymous ? 'Guest account' : (user?.email ?? 'Signed in')}</Text>
              <Text variant="bodySm" tone="muted" className="mt-1">
                {isAnonymous
                  ? 'Your data syncs to the cloud anonymously. Link an email to keep it across devices.'
                  : 'Your data is fully synced.'}
              </Text>
            </View>
          </View>
          {isAnonymous && !showLink ? (
            <Button
              title="Link email to keep your progress"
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
                placeholder="you@example.com"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
              />
              <View className="flex-row gap-2">
                <Button
                  title="Cancel"
                  variant="ghost"
                  onPress={() => {
                    setShowLink(false);
                    setEmail('');
                  }}
                />
                <View className="flex-1">
                  <Button title="Send link" onPress={onLink} loading={pending} fullWidth />
                </View>
              </View>
            </View>
          ) : null}
        </Card>

        <Card>
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text variant="h3">Daily reminder</Text>
              <Text variant="bodySm" tone="muted" className="mt-1">
                One push at 19:00 only when you have due words. Tied to the forgetting curve, not
                your guilt.
              </Text>
            </View>
            <Switch value={remindersOn} onValueChange={onToggleReminders} />
          </View>
        </Card>

        <Card>
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text variant="h3">Sync</Text>
              <Text variant="bodySm" tone="muted" className="mt-1">
                {running
                  ? 'Syncing...'
                  : last
                    ? `Last run: pushed ${last.stats.pushed}, pulled ${last.stats.pulled}${
                        last.stats.errors ? `, ${last.stats.errors} errors` : ''
                      }`
                    : 'Not synced yet this session.'}
              </Text>
            </View>
            <Button title="Sync now" variant="secondary" loading={running} onPress={trigger} />
          </View>
        </Card>

        <Card>
          <Text variant="h3">About MV</Text>
          <Text variant="bodySm" tone="muted" className="mt-1">
            Version 1.0.0 - Layered Cognitive Learning Engine
          </Text>
          <Button
            title="Replay onboarding"
            variant="ghost"
            className="mt-3"
            onPress={resetOnboarding}
            accessibilityLabel="Replay the introduction tour"
          />
        </Card>

        <Card variant="outline">
          <Button title="Sign out" variant="ghost" onPress={onSignOut} />
        </Card>
      </View>
    </Screen>
  );
}
