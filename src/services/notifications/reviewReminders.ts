import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { createMMKV } from 'react-native-mmkv';

import { createLogger } from '@/utils/logger';
import { countDueWords } from '@/domain/srs/scheduler';

const log = createLogger('notifications');
const storage = createMMKV({ id: 'mv-notifications' });
const SCHEDULED_KEY = 'lastScheduledAt';
const ENABLED_KEY = 'remindersEnabled';

/**
 * Forgetting curve says recall drops sharpest in the first 24h. We schedule a
 * single anchor reminder at the user's preferred local time (default 19:00),
 * but only if they have due words. Re-scheduling is idempotent - we cancel
 * MV-tagged notifications first.
 */

const TAG = 'mv:review';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('mv-reviews', {
    name: 'Daily reviews',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 200, 100, 200],
    lightColor: '#4F46E5',
  });
}

export async function requestPermissions(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

async function cancelMvNotifications(): Promise<void> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all
      .filter((n) => n.content.data && (n.content.data as { tag?: string }).tag === TAG)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

export type RemindOptions = {
  hour?: number; // 0..23 local
  minute?: number;
};

export async function rescheduleReview(options: RemindOptions = {}): Promise<void> {
  if (!storage.getBoolean(ENABLED_KEY)) return;
  await ensureChannel();
  const granted = await requestPermissions();
  if (!granted) {
    log.info('Permission not granted; skipping schedule');
    return;
  }
  await cancelMvNotifications();

  const due = countDueWords(null);
  if (due === 0) {
    log.debug('No due words - skip scheduling');
    storage.set(SCHEDULED_KEY, Date.now());
    return;
  }

  const hour = options.hour ?? 19;
  const minute = options.minute ?? 0;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'MV is your daily 5 minutes',
      body: `${due} word${due === 1 ? '' : 's'} ready - your forgetting curve is calling.`,
      data: { tag: TAG },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: 'mv-reviews',
    },
  });

  storage.set(SCHEDULED_KEY, Date.now());
  log.info('Scheduled daily review reminder', { hour, minute, due });
}

export function setRemindersEnabled(enabled: boolean): void {
  storage.set(ENABLED_KEY, enabled);
}

export function getRemindersEnabled(): boolean {
  return storage.getBoolean(ENABLED_KEY) ?? false;
}

export async function disableReviewReminders(): Promise<void> {
  setRemindersEnabled(false);
  await cancelMvNotifications();
}
