import { useEffect, useRef } from 'react';
import { View, TextInput } from 'react-native';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';

import type { Question } from '@/domain/quiz/types';
import { Text, Input, Button, PronounceButton } from './index';

cssInterop(View, { className: 'style' });
cssInterop(Image, { className: 'style' });

type Props = {
  question: Question;
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
};

const MODE_TITLES: Record<Question['mode'], string> = {
  type_from_definition: 'Type the word',
  type_from_audio: 'Listen and type',
  type_from_image: 'Type what you see',
  cloze_personal: 'Fill the blank (your sentence)',
  cloze_context: 'Fill the blank',
  feynman: 'Explain it like Feynman',
  speak: 'Say it out loud',
};

const MODE_HINT: Record<Question['mode'], string> = {
  type_from_definition: 'Active Recall - retrieve from memory.',
  type_from_audio: 'Production + auditory recall.',
  type_from_image: 'Dual Coding reverse.',
  cloze_personal: 'Elaborative recall - your own sentence.',
  cloze_context: 'Contextual learning.',
  feynman: 'Teach it in plain English.',
  speak: 'Production effect.',
};

export function QuizPrompt({ question, value, onChange, onSubmit, disabled }: Props) {
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (question.mode !== 'speak' && question.mode !== 'feynman') {
      inputRef.current?.focus();
    }
  }, [question.id, question.mode]);

  return (
    <View className="gap-4">
      <View>
        <Text variant="caption" tone="muted">
          {MODE_HINT[question.mode]}
        </Text>
        <Text variant="h2" className="mt-1">
          {MODE_TITLES[question.mode]}
        </Text>
      </View>

      {question.mode === 'type_from_definition' ? (
        <View className="gap-2">
          <Text variant="bodyLg">{question.prompt}</Text>
          {question.hint ? (
            <Text variant="bodySm" tone="subtle">
              ({question.hint})
            </Text>
          ) : null}
        </View>
      ) : null}

      {question.mode === 'type_from_audio' ? (
        <View className="flex-row items-center gap-3">
          <PronounceButton text={question.speakText} />
          <Text tone="muted">Tap to play. Type what you hear.</Text>
        </View>
      ) : null}

      {question.mode === 'type_from_image' ? (
        <View className="overflow-hidden rounded-md">
          <Image
            source={{ uri: question.imageUrl }}
            style={{ width: '100%', aspectRatio: 1 }}
            contentFit="cover"
          />
          {question.hint ? (
            <Text variant="bodySm" tone="subtle" className="mt-2">
              ({question.hint})
            </Text>
          ) : null}
        </View>
      ) : null}

      {question.mode === 'cloze_personal' || question.mode === 'cloze_context' ? (
        <View>
          <Text variant="bodyLg" className="leading-7">
            {question.sentence}
          </Text>
        </View>
      ) : null}

      {question.mode === 'feynman' ? (
        <View>
          <Text variant="bodyLg">{question.prompt}</Text>
          <Text variant="bodySm" tone="muted" className="mt-1">
            Use simple English a beginner could understand.
          </Text>
        </View>
      ) : null}

      {question.mode === 'speak' ? (
        <View className="flex-row items-center gap-3">
          <PronounceButton text={question.speakText} />
          <Text tone="muted">
            Hear the cue, then type or say the word back. Speech recognition arrives in Phase 6.
          </Text>
        </View>
      ) : null}

      <Input
        ref={inputRef}
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={
          question.mode === 'feynman'
            ? 'Write your explanation here...'
            : question.mode === 'cloze_personal' || question.mode === 'cloze_context'
              ? 'Just the missing word'
              : 'Type your answer'
        }
        multiline={question.mode === 'feynman'}
        editable={!disabled}
        onSubmitEditing={question.mode === 'feynman' ? undefined : onSubmit}
        returnKeyType={question.mode === 'feynman' ? 'default' : 'go'}
      />
      <Button title="Submit" onPress={onSubmit} disabled={disabled || value.trim().length === 0} fullWidth size="lg" />
    </View>
  );
}
