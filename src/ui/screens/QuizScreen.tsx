import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

import {
  Screen,
  Text,
  Button,
  IconButton,
  Card,
  EmptyState,
  QuizPrompt,
} from '@/ui/components';
import { buildSession, gradeFeynman, gradeSpeak, gradeTyping } from '@/domain/quiz/engine';
import type { Question } from '@/domain/quiz/types';
import { listDueWords, recordReview } from '@/domain/srs/scheduler';
import { reviewLogRepository, wordRepository } from '@/data/repositories';
import { ai } from '@/services/ai/gemini';

type Phase = 'prompt' | 'feedback' | 'done';

type StepResult = {
  question: Question;
  answer: string;
  correct: boolean;
  quality: number;
  feedback?: string;
};

export function QuizScreen({ deckId }: { deckId: string | null }) {
  const router = useRouter();

  const pool = useQuery({
    queryKey: ['quiz', 'pool', deckId ?? 'all'],
    queryFn: async () => {
      // Prefer SRS-due words; fall back to a fresh pool when nothing is due
      // so users can always practice.
      const due = listDueWords(deckId, 30);
      if (due.length > 0) return due;
      return reviewLogRepository.pickStudyPool(deckId ?? undefined, 30);
    },
  });

  const session = useMemo(
    () => (pool.data && pool.data.length > 0 ? buildSession(pool.data, { size: 12 }) : null),
    [pool.data],
  );

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [phase, setPhase] = useState<Phase>('prompt');
  const [last, setLast] = useState<StepResult | null>(null);
  const [results, setResults] = useState<StepResult[]>([]);

  const current = session?.questions[index] ?? null;

  const onSubmit = useCallback(async () => {
    if (!current) return;

    let outcome;
    if (current.mode === 'feynman') {
      // First grade locally for fast feedback...
      outcome = gradeFeynman(current, answer);
      // ...then upgrade with the AI grader if it's available. We fire-and-show:
      // show local feedback immediately so the user isn't blocked, and patch
      // the result when AI returns.
      const word = await wordRepository.getById(current.wordId).catch(() => null);
      ai.gradeFeynman({
        term: current.answer,
        definition: word?.definitionEn ?? word?.definitionVi ?? undefined,
        explanation: answer,
      })
        .then((ai) => {
          setLast((prev) => {
            if (!prev || prev.question.id !== current.id) return prev;
            const next: StepResult = {
              ...prev,
              correct: ai.score >= 3,
              quality: ai.score,
              feedback: ai.feedback +
                (ai.missingPoints?.length ? `\nMissing: ${ai.missingPoints.join(', ')}` : ''),
            };
            return next;
          });
          // Update SRS with AI grade.
          recordReview({
            wordId: current.wordId,
            quality: ai.score,
            quizType: 'feynman',
          }).catch(() => {});
        })
        .catch(() => {});
    } else if (current.mode === 'speak') outcome = gradeSpeak(current, answer);
    else outcome = gradeTyping(current, answer);

    Haptics.notificationAsync(
      outcome.correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
    );

    const step: StepResult = {
      question: current,
      answer,
      correct: outcome.correct,
      quality: outcome.quality,
      feedback: outcome.feedback,
    };
    setLast(step);
    setResults((r) => [...r, step]);

    if (current.mode !== 'feynman') {
      try {
        await recordReview({
          wordId: current.wordId,
          quality: outcome.quality,
          quizType: current.mode,
        });
      } catch {
        // logging failures shouldn't crash a session
      }
    }

    setPhase('feedback');
  }, [current, answer]);

  const onContinue = () => {
    if (!session) return;
    if (index + 1 >= session.questions.length) {
      setPhase('done');
      return;
    }
    setIndex((i) => i + 1);
    setAnswer('');
    setLast(null);
    setPhase('prompt');
  };

  const onExit = () => router.back();

  useEffect(() => {
    setIndex(0);
    setAnswer('');
    setPhase('prompt');
    setLast(null);
    setResults([]);
  }, [session?.id]);

  if (pool.isLoading) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator />
        </View>
      </Screen>
    );
  }

  if (!session || session.questions.length === 0) {
    return (
      <Screen>
        <View className="flex-row items-center justify-between pb-3">
          <IconButton icon="close" label="Thoát quiz" onPress={onExit} />
          <View className="w-10" />
        </View>
        <EmptyState
          icon="leaf-outline"
          title="Chưa có gì để ôn"
          description="Hãy thêm vài từ trước - bộ quiz sẽ lấy từ các bộ từ của bạn. Mã hóa càng sâu càng mở nhiều dạng câu hỏi."
          action={<Button title="Quay lại" onPress={onExit} />}
        />
      </Screen>
    );
  }

  if (phase === 'done') {
    const correct = results.filter((r) => r.correct).length;
    return (
      <Screen scroll>
        <View className="flex-row items-center justify-between pb-2">
          <IconButton icon="close" label="Thoát quiz" onPress={onExit} />
          <View className="w-10" />
        </View>
        <View className="gap-4">
          <Text variant="caption" tone="muted">
            Hoàn thành phiên ôn
          </Text>
          <Text variant="display">
            {correct}/{results.length}
          </Text>
          <Text tone="muted">
            Tỉ lệ gợi nhớ của bạn là {Math.round((correct / Math.max(1, results.length)) * 100)}%.
            SRS sẽ dùng kết quả này để lên lịch ôn cho từng từ.
          </Text>
          <View className="gap-2">
            {results.map((r, i) => (
              <Card key={r.question.id} variant={r.correct ? 'subtle' : 'outline'}>
                <View className="flex-row items-center justify-between">
                  <Text variant="bodyLg" className="font-semibold">
                    {i + 1}. {r.question.answer}
                  </Text>
                  <Text variant="bodySm" tone={r.correct ? 'success' : 'danger'}>
                    {r.correct ? 'Đúng' : 'Sai'}
                  </Text>
                </View>
                <Text variant="bodySm" tone="muted" className="mt-1">
                  Trả lời của bạn: {r.answer || '(trống)'}
                </Text>
              </Card>
            ))}
          </View>
          <Button title="Xong" onPress={onExit} fullWidth size="lg" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <View className="flex-row items-center justify-between px-5 pb-2 pt-4">
        <IconButton icon="close" label="Thoát quiz" onPress={onExit} />
        <Text variant="bodySm" tone="muted">
          {index + 1} / {session.questions.length}
        </Text>
        <View className="w-10" />
      </View>

      <View className="px-5 pb-3">
        <View className="h-1.5 w-full overflow-hidden rounded-pill bg-bg-subtle">
          <View
            className="h-1.5 rounded-pill bg-primary"
            style={{ width: `${((index + (phase === 'feedback' ? 1 : 0)) / session.questions.length) * 100}%` }}
          />
        </View>
      </View>

      <View className="flex-1 px-5">
        {current ? (
          <QuizPrompt
            question={current}
            value={answer}
            onChange={setAnswer}
            onSubmit={onSubmit}
            disabled={phase === 'feedback'}
          />
        ) : null}

        {phase === 'feedback' && last ? (
          <View className="mt-6 gap-2">
            <Card variant={last.correct ? 'subtle' : 'outline'}>
              <Text variant="h3" tone={last.correct ? 'success' : 'danger'}>
                {last.correct ? 'Chính xác' : 'Chưa đúng'}
              </Text>
              <Text className="mt-1">
                Đáp án:{' '}
                <Text className="font-semibold">{last.question.answer}</Text>
              </Text>
              {last.feedback ? (
                <Text variant="bodySm" tone="muted" className="mt-1">
                  {last.feedback}
                </Text>
              ) : null}
            </Card>
            <Button title="Tiếp tục" onPress={onContinue} fullWidth size="lg" />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
