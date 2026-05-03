import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { cssInterop } from 'nativewind';

import { searchPhotos, type PexelsPhoto } from '@/data/api/pexels';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

cssInterop(Pressable, { className: 'style' });
cssInterop(View, { className: 'style' });
cssInterop(Image, { className: 'style' });

type Props = {
  query: string;
  value: string | null;
  onChange: (url: string | null) => void;
};

/**
 * Dual Coding: we surface 6 Pexels suggestions plus a device-photo fallback.
 * The act of CHOOSING (not auto-attaching) deepens encoding.
 */
export function PexelsImagePicker({ query, value, onChange }: Props) {
  const { colors } = useTheme();
  const [photos, setPhotos] = useState<PexelsPhoto[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!query.trim()) {
      setPhotos([]);
      return undefined;
    }
    setLoading(true);
    searchPhotos(query, 8).then((p) => {
      if (cancelled) return;
      setPhotos(p);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [query]);

  const pickFromDevice = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0]) {
      onChange(result.assets[0].uri);
    }
  };

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text variant="bodySm" tone="muted">
          Pick an image (Dual Coding)
        </Text>
        {value ? (
          <Pressable onPress={() => onChange(null)} className="px-2 py-1 active:opacity-70">
            <Text variant="bodySm" tone="primary">
              Clear
            </Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Pressable
          onPress={pickFromDevice}
          className="h-24 w-24 items-center justify-center rounded-md border border-dashed border-border bg-bg-subtle"
        >
          <Ionicons name="image-outline" size={24} color={colors.fgMuted} />
          <Text variant="bodySm" tone="muted" className="mt-1">
            Upload
          </Text>
        </Pressable>

        {loading ? (
          <View className="h-24 w-24 items-center justify-center rounded-md bg-bg-subtle">
            <ActivityIndicator />
          </View>
        ) : null}

        {photos.map((p) => {
          const selected = value === p.url;
          return (
            <Pressable
              key={p.id}
              onPress={() => onChange(p.url)}
              className={`h-24 w-24 overflow-hidden rounded-md border-2 ${
                selected ? 'border-primary' : 'border-transparent'
              }`}
            >
              <Image source={{ uri: p.preview }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
            </Pressable>
          );
        })}
      </ScrollView>

      {value ? (
        <View className="overflow-hidden rounded-md">
          <Image source={{ uri: value }} style={{ width: '100%', aspectRatio: 1 }} contentFit="cover" />
        </View>
      ) : null}
    </View>
  );
}
