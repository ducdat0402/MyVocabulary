import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { cssInterop } from 'nativewind';

import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

cssInterop(Pressable, { className: 'style' });
cssInterop(View, { className: 'style' });

type Props = {
  value: string | null;
  onChange: (uri: string | null) => void;
};

/**
 * Production Effect: making the user say the word out loud and hear themselves
 * boosts retention. We record locally; Phase 3 sync uploads to Storage.
 */
export function VoiceRecorder({ value, onChange }: Props) {
  const { colors } = useTheme();
  const [permitted, setPermitted] = useState<boolean | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 250);
  const player = useAudioPlayer(value ?? null);

  useEffect(() => {
    (async () => {
      const perm = await requestRecordingPermissionsAsync();
      setPermitted(perm.granted);
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    })();
  }, []);

  const start = async () => {
    if (!permitted) {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) return;
      setPermitted(true);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  const stop = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await recorder.stop();
    if (recorder.uri) onChange(recorder.uri);
  };

  const clear = () => {
    onChange(null);
  };

  const playback = async () => {
    if (!value) return;
    player.seekTo(0);
    player.play();
  };

  const isRecording = recorderState.isRecording;

  if (permitted === false) {
    return (
      <View className="rounded-md border border-border bg-bg-subtle p-3">
        <Text variant="bodySm" tone="muted">
          Microphone access is denied. Enable it in Settings to use Production-effect recording.
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-2">
      <Text variant="bodySm" tone="muted">
        Record yourself saying it (Production Effect)
      </Text>
      <View className="flex-row items-center gap-3">
        <Pressable
          onPress={isRecording ? stop : start}
          className={`h-14 w-14 items-center justify-center rounded-pill ${
            isRecording ? 'bg-danger' : 'bg-primary'
          } active:opacity-80`}
        >
          <Ionicons name={isRecording ? 'stop' : 'mic'} size={22} color="#fff" />
        </Pressable>
        <View className="flex-1">
          <Text variant="bodyLg" className="font-medium">
            {isRecording
              ? `Recording... ${(recorderState.durationMillis / 1000).toFixed(1)}s`
              : value
                ? 'Saved recording'
                : 'Tap to record'}
          </Text>
          <Text variant="bodySm" tone="subtle">
            {isRecording ? 'Tap again to stop' : 'Say it the way you want to remember it.'}
          </Text>
        </View>
        {value && !isRecording ? (
          <>
            <Pressable
              onPress={playback}
              className="h-10 w-10 items-center justify-center rounded-pill bg-bg-subtle active:opacity-70"
            >
              <Ionicons name="play" size={18} color={colors.primary} />
            </Pressable>
            <Pressable
              onPress={clear}
              className="h-10 w-10 items-center justify-center rounded-pill bg-bg-subtle active:opacity-70"
            >
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
            </Pressable>
          </>
        ) : null}
      </View>
    </View>
  );
}
