const {
  withAndroidManifest,
  AndroidConfig,
} = require('@expo/config-plugins');

const NOTIFICATIONS_RECEIVER =
  'expo.modules.notifications.service.NotificationsService';

/** ML Kit barcode UI (transitive); Play flags portrait lock on large screens. */
const MLKIT_BARCODE_ACTIVITY =
  'com.google.mlkit.vision.codescanner.internal.GmsBarcodeScanningDelegateActivity';

/**
 * Google Play (Android 15/16):
 * - Remove portrait lock on activities for large-screen support.
 * - Replace expo-notifications BOOT_COMPLETED intent-filter (FGS restriction on boot).
 *   Reminders are rescheduled when the app opens (SyncRunner / profile toggle).
 */
function withAndroidPlayCompliance(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults;

    if (!manifest.manifest.$['xmlns:tools']) {
      manifest.manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    }

    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);

    for (const activity of app.activity ?? []) {
      if (activity.$?.['android:screenOrientation']) {
        delete activity.$['android:screenOrientation'];
      }
    }

    const activities = app.activity ?? [];
    if (!activities.some((a) => a.$?.['android:name'] === MLKIT_BARCODE_ACTIVITY)) {
      activities.push({
        $: {
          'android:name': MLKIT_BARCODE_ACTIVITY,
          'tools:node': 'merge',
          'tools:remove': 'android:screenOrientation',
        },
      });
      app.activity = activities;
    }

    const receivers = app.receiver ?? [];
    const existing = receivers.find(
      (r) => r.$?.['android:name'] === NOTIFICATIONS_RECEIVER,
    );

    const safeIntentFilter = {
      $: { 'tools:node': 'replace' },
      action: [
        {
          $: {
            'android:name': 'expo.modules.notifications.NOTIFICATION_EVENT',
          },
        },
        {
          $: { 'android:name': 'android.intent.action.MY_PACKAGE_REPLACED' },
        },
      ],
    };

    if (existing) {
      existing['intent-filter'] = [safeIntentFilter];
      existing.$['tools:node'] = 'merge';
    } else {
      receivers.push({
        $: {
          'android:name': NOTIFICATIONS_RECEIVER,
          'android:enabled': 'true',
          'android:exported': 'false',
          'tools:node': 'merge',
        },
        'intent-filter': [safeIntentFilter],
      });
      app.receiver = receivers;
    }

    return config;
  });
}

module.exports = withAndroidPlayCompliance;
