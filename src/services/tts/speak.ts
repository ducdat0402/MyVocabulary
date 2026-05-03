import * as Speech from 'expo-speech';

/**
 * Production Effect requires hearing the word with proper prosody. We default
 * to en-US but allow caller to override (e.g., for British learners).
 */
export type SpeakOptions = {
  language?: string;
  rate?: number;
  pitch?: number;
};

export async function speak(text: string, options: SpeakOptions = {}): Promise<void> {
  return new Promise((resolve, reject) => {
    Speech.speak(text, {
      language: options.language ?? 'en-US',
      rate: options.rate ?? 0.95,
      pitch: options.pitch ?? 1,
      onDone: () => resolve(),
      onStopped: () => resolve(),
      onError: (err) => reject(err),
    });
  });
}

export function stopSpeaking(): void {
  Speech.stop();
}

export async function isSpeaking(): Promise<boolean> {
  return Speech.isSpeakingAsync();
}
