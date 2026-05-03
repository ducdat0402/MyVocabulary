/**
 * Pexels API - https://www.pexels.com/api/
 *
 * Free, requires API key. Stored in EXPO_PUBLIC_PEXELS_API_KEY (since the
 * key is per-app and Pexels recommends client-side use). For higher security
 * and rate-limiting, Phase 6 may move this to a Supabase Edge Function.
 *
 * Used for the Dual Coding psychology layer - we suggest ~6 photos for the
 * user to pick from, rather than auto-attaching one. That choice itself is
 * an act of elaboration.
 */

import { createMMKV } from 'react-native-mmkv';

import { createLogger } from '@/utils/logger';

const log = createLogger('pexels');
const cache = createMMKV({ id: 'mv-pexels' });
const ENDPOINT = 'https://api.pexels.com/v1/search';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7;

const apiKey = process.env.EXPO_PUBLIC_PEXELS_API_KEY ?? '';

export type PexelsPhoto = {
  id: number;
  url: string;
  preview: string;
  alt: string;
  photographer: string;
};

type RawPhoto = {
  id: number;
  alt?: string;
  photographer?: string;
  src: { small: string; medium: string; large: string };
};

export async function searchPhotos(query: string, count = 6): Promise<PexelsPhoto[]> {
  if (!apiKey) {
    log.warn('Pexels API key not configured (EXPO_PUBLIC_PEXELS_API_KEY)');
    return [];
  }
  const key = `photos:${query.trim().toLowerCase()}:${count}`;
  const cached = cache.getString(key);
  if (cached) {
    try {
      const parsed = JSON.parse(cached) as { at: number; data: PexelsPhoto[] };
      if (Date.now() - parsed.at < CACHE_TTL_MS) return parsed.data;
    } catch {
      // refetch on bad cache
    }
  }

  try {
    const url = `${ENDPOINT}?query=${encodeURIComponent(query)}&per_page=${count}&orientation=square`;
    const res = await fetch(url, { headers: { Authorization: apiKey } });
    if (!res.ok) {
      log.warn('Pexels HTTP', res.status);
      return [];
    }
    const json = (await res.json()) as { photos?: RawPhoto[] };
    const photos: PexelsPhoto[] =
      json.photos?.map((p) => ({
        id: p.id,
        url: p.src.large,
        preview: p.src.medium,
        alt: p.alt ?? query,
        photographer: p.photographer ?? '',
      })) ?? [];
    cache.set(key, JSON.stringify({ at: Date.now(), data: photos }));
    return photos;
  } catch (e) {
    log.warn('Pexels failed', e);
    return [];
  }
}
