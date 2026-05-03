import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Screen, Text, Input, Button, IconButton, ColorSwatch } from '@/ui/components';
import { DECK_COLORS } from '@/domain/cognitive/deckColors';
import {
  useCreateDeckMutation,
  useDeckQuery,
  useUpdateDeckMutation,
} from '@/data/queries/deckQueries';

export type DeckEditorProps =
  | { mode: 'create' }
  | { mode: 'edit'; deckId: string };

export function DeckEditor(props: DeckEditorProps) {
  const router = useRouter();
  const isEdit = props.mode === 'edit';

  const existing = useDeckQuery(isEdit ? props.deckId : undefined);
  const create = useCreateDeckMutation();
  const update = useUpdateDeckMutation();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<string>(DECK_COLORS[0]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isEdit && existing.data) {
      setName(existing.data.name);
      setDescription(existing.data.description ?? '');
      setColor(existing.data.color);
    }
  }, [isEdit, existing.data]);

  const submitting = create.isPending || update.isPending;

  const onSave = async () => {
    if (!name.trim()) {
      setError('Deck needs a name');
      return;
    }
    setError(null);
    try {
      if (isEdit) {
        await update.mutateAsync({
          id: props.deckId,
          patch: { name, description, color },
        });
        router.back();
      } else {
        const deck = await create.mutateAsync({ name, description, color });
        router.replace(`/deck/${deck.id}`);
      }
    } catch (e) {
      Alert.alert('Could not save deck', e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <Screen scroll>
      <View className="flex-row items-center justify-between pb-3">
        <IconButton icon="close" label="Cancel" onPress={() => router.back()} />
        <Text variant="h3">{isEdit ? 'Edit deck' : 'New deck'}</Text>
        <View className="w-10" />
      </View>

      <View className="gap-5">
        <Input
          label="Name"
          required
          autoFocus={!isEdit}
          value={name}
          onChangeText={setName}
          placeholder="e.g. IELTS Writing - High Frequency"
          error={error ?? undefined}
        />
        <Input
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="What kind of words live here?"
          multiline
          hint="Optional. Use it to remind your future self why this deck exists."
        />
        <View className="gap-2">
          <Text variant="bodySm" tone="muted">
            Color
          </Text>
          <ColorSwatch value={color} onChange={setColor} />
        </View>

        <View className="mt-4">
          <Button
            title={isEdit ? 'Save changes' : 'Create deck'}
            onPress={onSave}
            loading={submitting}
            fullWidth
            size="lg"
          />
        </View>
      </View>
    </Screen>
  );
}
