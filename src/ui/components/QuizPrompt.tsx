import { useEffect, useRef } from 'react';
import { View, TextInput } from 'react-native';
import { Image } from 'expo-image';
import { cssInterop } from 'nativewind';

import type { Question } from '@/domain/quiz/types';
import { Text } from './Text';
import { Input } from './Input';
import { Button } from './Button';
import { PronounceButton } from './PronounceButton';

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
  type_from_definition: 'Gõ từ đúng',
  type_from_audio: 'Nghe và gõ',
  type_from_image: 'Nhìn hình và gõ',
  cloze_personal: 'Điền chỗ trống (câu của bạn)',
  cloze_context: 'Điền chỗ trống',
  feynman: 'Giải thích theo kiểu Feynman',
  speak: 'Nói to từ đó',
};

const MODE_HINT: Record<Question['mode'], string> = {
  type_from_definition: 'Gợi nhớ chủ động - kéo đáp án từ trí nhớ.',
  type_from_audio: 'Sản sinh + ghi nhớ qua âm thanh.',
  type_from_image: 'Dual Coding theo chiều ngược.',
  cloze_personal: 'Gợi nhớ mở rộng - câu do chính bạn viết.',
  cloze_context: 'Học theo ngữ cảnh.',
  feynman: 'Dạy lại bằng tiếng Anh đơn giản.',
  speak: 'Hiệu ứng tự phát âm.',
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
          <Text tone="muted">Chạm để phát âm. Hãy gõ từ bạn nghe được.</Text>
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
            Dùng tiếng Anh đơn giản để người mới học cũng hiểu được.
          </Text>
        </View>
      ) : null}

      {question.mode === 'speak' ? (
        <View className="flex-row items-center gap-3">
          <PronounceButton text={question.speakText} />
          <Text tone="muted">
            Nghe từ gợi ý rồi gõ lại hoặc nói lại từ đó.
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
            ? 'Viết phần giải thích của bạn...'
            : question.mode === 'cloze_personal' || question.mode === 'cloze_context'
              ? 'Chỉ điền từ còn thiếu'
              : 'Nhập câu trả lời'
        }
        multiline={question.mode === 'feynman'}
        editable={!disabled}
        onSubmitEditing={question.mode === 'feynman' ? undefined : onSubmit}
        returnKeyType={question.mode === 'feynman' ? 'default' : 'go'}
      />
      <Button title="Nộp đáp án" onPress={onSubmit} disabled={disabled || value.trim().length === 0} fullWidth size="lg" />
    </View>
  );
}
