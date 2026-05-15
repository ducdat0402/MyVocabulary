import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';

import {
  Screen,
  Text,
  Input,
  Button,
  IconButton,
  Card,
  Chip,
  PronounceButton,
  PexelsImagePicker,
  VoiceRecorder,
  EncodingMeter,
} from '@/ui/components';
import {
  useCreateWordMutation,
  useDeleteWordMutation,
  useUpdateWordMutation,
  useWordQuery,
} from '@/data/queries/wordQueries';
import { useDictionaryQuery, useRelationsQuery } from '@/data/queries/enrichment';
import { scoreEncoding } from '@/domain/cognitive/encoding';
import type { Word } from '@/data/db/schema';
import { ai } from '@/services/ai/gemini';

type WordEditorProps =
  | { mode: 'create'; deckId: string }
  | { mode: 'edit'; wordId: string };

type Form = {
  term: string;
  ipa: string;
  partOfSpeech: string;
  definitionEn: string;
  definitionVi: string;
  userStory: string;
  mnemonic: string;
  imageUrl: string | null;
  audioUserUrl: string | null;
  examples: string[];
  collocations: string[];
};

const empty: Form = {
  term: '',
  ipa: '',
  partOfSpeech: '',
  definitionEn: '',
  definitionVi: '',
  userStory: '',
  mnemonic: '',
  imageUrl: null,
  audioUserUrl: null,
  examples: [],
  collocations: [],
};

const fromWord = (w: Word): Form => ({
  term: w.term,
  ipa: w.ipa ?? '',
  partOfSpeech: w.partOfSpeech ?? '',
  definitionEn: w.definitionEn ?? '',
  definitionVi: w.definitionVi ?? '',
  userStory: w.userStory ?? '',
  mnemonic: w.mnemonic ?? '',
  imageUrl: w.imageUrl ?? null,
  audioUserUrl: w.audioUserUrl ?? null,
  examples: w.examplesJson ? safeJsonArray(w.examplesJson) : [],
  collocations: w.collocationsJson ? safeJsonArray(w.collocationsJson) : [],
});

function safeJsonArray(s: string): string[] {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

export function WordEditor(props: WordEditorProps) {
  const router = useRouter();
  const isEdit = props.mode === 'edit';
  const existing = useWordQuery(isEdit ? props.wordId : undefined);

  const create = useCreateWordMutation();
  const update = useUpdateWordMutation();
  const remove = useDeleteWordMutation();

  const [form, setForm] = useState<Form>(empty);
  const [error, setError] = useState<string | null>(null);
  const [pickedDictionary, setPickedDictionary] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiHint, setAiHint] = useState<string | null>(null);
  const debouncedTerm = useDebounce(form.term, 350);
  const lastAutoFilledFor = useRef<string>('');

  const dictionary = useDictionaryQuery(debouncedTerm);
  const relations = useRelationsQuery(debouncedTerm);

  useEffect(() => {
    if (isEdit && existing.data) {
      setForm(fromWord(existing.data));
      lastAutoFilledFor.current = existing.data.term.toLowerCase();
      setPickedDictionary(true);
    }
  }, [isEdit, existing.data]);

  // Auto-fill blank fields the first time a dictionary entry resolves for a new term.
  useEffect(() => {
    if (!dictionary.data) return;
    const key = debouncedTerm.toLowerCase();
    if (lastAutoFilledFor.current === key) return;
    lastAutoFilledFor.current = key;
    setPickedDictionary(true);
    setForm((f) => {
      const head = dictionary.data!;
      const firstMeaning = head.meanings[0];
      const examples = head.meanings
        .flatMap((m) => m.definitions.map((d) => d.example))
        .filter((e): e is string => !!e)
        .slice(0, 5);
      return {
        ...f,
        ipa: f.ipa.trim() ? f.ipa : (head.ipa ?? ''),
        partOfSpeech: f.partOfSpeech.trim() ? f.partOfSpeech : (firstMeaning?.partOfSpeech ?? ''),
        definitionEn: f.definitionEn.trim()
          ? f.definitionEn
          : (firstMeaning?.definitions[0]?.definition ?? ''),
        examples: f.examples.length ? f.examples : examples,
      };
    });
  }, [dictionary.data, debouncedTerm]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submitting = create.isPending || update.isPending;

  const layers = useMemo(
    () => ({
      hasTerm: !!form.term.trim() && !!form.ipa.trim(),
      hasMeaning: !!form.definitionVi.trim() || !!form.definitionEn.trim(),
      hasPersonalStory: form.userStory.trim().length >= 12,
      hasImage: !!form.imageUrl,
      hasVoice: !!form.audioUserUrl,
      hasMnemonic: form.mnemonic.trim().length >= 8,
      hasContext: form.examples.length > 0,
      hasChunks: form.collocations.length > 0,
    }),
    [form],
  );
  const score = useMemo(() => scoreEncoding(layers), [layers]);

  const onSave = async () => {
    if (!form.term.trim()) {
      setError('Từ vựng cần có từ khóa');
      return;
    }
    setError(null);
    try {
      if (isEdit && existing.data) {
        await update.mutateAsync({
          id: existing.data.id,
          input: {
            deckId: existing.data.deckId,
            term: form.term,
            ipa: form.ipa,
            partOfSpeech: form.partOfSpeech,
            definitionEn: form.definitionEn,
            definitionVi: form.definitionVi,
            userStory: form.userStory,
            mnemonic: form.mnemonic,
            imageUrl: form.imageUrl,
            audioUserUrl: form.audioUserUrl,
            examples: form.examples,
            collocations: form.collocations,
          },
        });
      } else if (props.mode === 'create') {
        await create.mutateAsync({
          deckId: props.deckId,
          term: form.term,
          ipa: form.ipa,
          partOfSpeech: form.partOfSpeech,
          definitionEn: form.definitionEn,
          definitionVi: form.definitionVi,
          userStory: form.userStory,
          mnemonic: form.mnemonic,
          imageUrl: form.imageUrl,
          audioUserUrl: form.audioUserUrl,
          examples: form.examples,
          collocations: form.collocations,
        });
      }
      router.back();
    } catch (e) {
      Alert.alert('Không thể lưu từ', e instanceof Error ? e.message : String(e));
    }
  };

  const onDelete = () => {
    if (!isEdit || !existing.data) return;
    const word = existing.data;
    Alert.alert('Xóa từ?', `"${word.term}" sẽ được chuyển vào thùng rác.`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          await remove.mutateAsync({ id: word.id, deckId: word.deckId });
          router.back();
        },
      },
    ]);
  };

  const onSuggestMnemonic = async () => {
    if (!form.term.trim() || aiBusy) return;
    setAiBusy(true);
    setAiHint(null);
    try {
      const res = await ai.suggestMnemonic({
        term: form.term,
        partOfSpeech: form.partOfSpeech || undefined,
        definition: form.definitionEn || form.definitionVi || undefined,
      });
      setForm((f) => ({ ...f, mnemonic: res.mnemonic }));
      setAiHint(res.reason);
    } catch (e) {
      Alert.alert('AI gợi ý thất bại', e instanceof Error ? e.message : String(e));
    } finally {
      setAiBusy(false);
    }
  };

  const toggleCollocation = (c: string) => {
    setForm((f) => ({
      ...f,
      collocations: f.collocations.includes(c)
        ? f.collocations.filter((x) => x !== c)
        : [...f.collocations, c],
    }));
  };

  const allRelationSuggestions = useMemo(() => {
    const data = relations.data;
    if (!data) return [];
    return Array.from(new Set([...data.collocations, ...data.synonyms, ...data.describedBy])).slice(0, 16);
  }, [relations.data]);

  return (
    <Screen padded={false}>
      <View className="flex-row items-center justify-between px-5 pb-2 pt-4">
        <IconButton icon="close" label="Hủy" onPress={() => router.back()} />
        <Text variant="h3">{isEdit ? 'Sửa từ' : 'Từ mới'}</Text>
        {isEdit ? (
          <IconButton icon="trash-outline" label="Xóa từ" tone="danger" onPress={onDelete} />
        ) : (
          <View className="w-10" />
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 140 }}>
        <Card variant="subtle">
          <EncodingMeter score={score} />
        </Card>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input
              label="Từ khóa"
              required
              value={form.term}
              onChangeText={(v) => set('term', v)}
              autoFocus={!isEdit}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="ephemeral"
              error={error ?? undefined}
            />
          </View>
          {form.term.trim() ? (
            <View className="self-end pb-1">
              <PronounceButton text={form.term} />
            </View>
          ) : null}
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input
              label="Phiên âm IPA"
              value={form.ipa}
              onChangeText={(v) => set('ipa', v)}
              placeholder="ɪˈfemərəl"
              autoCapitalize="none"
              hint={
                dictionary.isFetching && !pickedDictionary
                  ? 'Đang tra từ điển...'
                  : undefined
              }
            />
          </View>
          <View className="w-32">
            <Input
              label="Từ loại"
              value={form.partOfSpeech}
              onChangeText={(v) => set('partOfSpeech', v)}
              placeholder="adj."
              autoCapitalize="none"
            />
          </View>
        </View>

        <Input
          label="Nghĩa tiếng Việt"
          value={form.definitionVi}
          onChangeText={(v) => set('definitionVi', v)}
          placeholder="Tồn tại trong thời gian ngắn"
          multiline
        />

        <Input
          label="Định nghĩa tiếng Anh"
          value={form.definitionEn}
          onChangeText={(v) => set('definitionEn', v)}
          placeholder="Kéo dài trong thời gian rất ngắn"
          multiline
          hint={dictionary.data ? 'Tự điền từ Free Dictionary - bạn có thể sửa tự do.' : undefined}
        />

        {form.examples.length > 0 ? (
          <Card variant="outline">
            <Text variant="caption" tone="muted">
              Câu ví dụ (Học theo ngữ cảnh)
            </Text>
            <View className="mt-2 gap-2">
              {form.examples.map((e, i) => (
                <Text key={i} variant="bodySm" className="italic">
                  &ldquo;{e}&rdquo;
                </Text>
              ))}
            </View>
          </Card>
        ) : null}

        <Card variant="subtle" className="gap-3">
          <View>
            <Text variant="caption" tone="muted">
              Vì sao MV yêu cầu
            </Text>
            <Text variant="h3" className="mt-1">
              Cá nhân hóa ký ức
            </Text>
            <Text tone="muted" className="mt-1">
              Liên tưởng sâu + neo cảm xúc: một câu gắn với trải nghiệm của bạn sẽ nhớ tốt hơn nhiều
              so với câu trong sách.
            </Text>
          </View>
          <Input
            label="Một câu từ chính cuộc sống của bạn"
            value={form.userStory}
            onChangeText={(v) => set('userStory', v)}
            placeholder="Ví dụ: Pháo hoa chỉ lóe lên chốc lát rồi tắt mất."
            multiline
            hint="Hãy gắn với kỷ niệm hoặc cảm xúc. Càng cụ thể càng dễ nhớ."
          />
          <View className="gap-2">
            <View className="flex-row items-center justify-between">
              <Text variant="bodySm" tone="muted">
                Mnemonic (Mẹo ghi nhớ)
              </Text>
              <Button
                title={aiBusy ? 'Đang nghĩ...' : 'AI gợi ý'}
                variant="secondary"
                size="sm"
                onPress={onSuggestMnemonic}
                disabled={!form.term.trim() || aiBusy}
                loading={aiBusy}
              />
            </View>
            <Input
              value={form.mnemonic}
              onChangeText={(v) => set('mnemonic', v)}
              placeholder="Ví dụ: ephem-eral nghe như 'ép-hết-mờ' -> mọi thứ mờ đi rất nhanh."
              multiline
              hint={aiHint ?? undefined}
            />
          </View>
        </Card>

        <Card>
          <PexelsImagePicker
            query={form.term}
            value={form.imageUrl}
            onChange={(url) => set('imageUrl', url)}
          />
        </Card>

        <Card>
          <VoiceRecorder
            value={form.audioUserUrl}
            onChange={(uri) => set('audioUserUrl', uri)}
          />
        </Card>

        {allRelationSuggestions.length > 0 ? (
          <Card variant="outline">
            <Text variant="caption" tone="muted">
              Họ từ / cụm từ đi kèm (Chunking)
            </Text>
            <Text variant="bodySm" tone="subtle" className="mt-1">
              Chạm để gắn vào. Ôn nhóm từ liên quan giúp tạo liên kết trí nhớ nhanh hơn học lẻ từng từ.
            </Text>
            <View className="mt-3 flex-row flex-wrap gap-2">
              {allRelationSuggestions.map((c) => (
                <Chip
                  key={c}
                  label={c}
                  selected={form.collocations.includes(c)}
                  onPress={() => toggleCollocation(c)}
                />
              ))}
            </View>
          </Card>
        ) : null}
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 border-t border-border bg-bg-elevated px-5 py-4">
        <Button
          title={isEdit ? 'Lưu thay đổi' : 'Lưu từ'}
          fullWidth
          size="lg"
          onPress={onSave}
          loading={submitting}
        />
      </View>
    </Screen>
  );
}

function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}
