/**
 * Free Dictionary API client - https://dictionaryapi.dev
 *
 * Returns shape:
 *   {
 *     word: string,
 *     phonetic?: string,
 *     phonetics: [{ text?: string, audio?: string }],
 *     meanings: [{
 *       partOfSpeech: string,
 *       definitions: [{ definition: string, example?: string }],
 *       synonyms: string[],
 *       antonyms: string[],
 *     }]
 *   }
 *
 * The API has no auth and no rate-limit doc, so we keep calls debounced and
 * cache by lowercased term in MMKV.
 */

import { createMMKV } from 'react-native-mmkv';

import { createLogger } from '@/utils/logger';

const log = createLogger('dictionary');
const cache = createMMKV({ id: 'mv-dictionary' });

const ENDPOINT = 'https://api.dictionaryapi.dev/api/v2/entries/en';

export type DictMeaning = {
  partOfSpeech: string;
  definitions: { definition: string; example?: string }[];
  synonyms?: string[];
  antonyms?: string[];
};

export type DictResult = {
  word: string;
  ipa: string | null;
  audio: string | null;
  meanings: DictMeaning[];
};

const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7;

export async function lookupWord(term: string): Promise<DictResult | null> {
  const key = `dict:${term.trim().toLowerCase()}`;
  const cached = cache.getString(key);
  if (cached) {
    try {
      const parsed = JSON.parse(cached) as { at: number; data: DictResult | null };
      if (Date.now() - parsed.at < CACHE_TTL_MS) return parsed.data;
    } catch {
      // fallthrough - bad cache, refetch.
    }
  }

  try {
    const url = `${ENDPOINT}/${encodeURIComponent(term.trim())}`;
    const res = await fetch(url);
    if (!res.ok) {
      cache.set(key, JSON.stringify({ at: Date.now(), data: null }));
      return null;
    }
    const json = (await res.json()) as RawEntry[];
    const data = parse(json);
    cache.set(key, JSON.stringify({ at: Date.now(), data }));
    return data;
  } catch (e) {
    log.warn('lookup failed', e);
    return null;
  }
}

type RawEntry = {
  word: string;
  phonetic?: string;
  phonetics?: { text?: string; audio?: string }[];
  meanings?: {
    partOfSpeech: string;
    definitions: { definition: string; example?: string }[];
    synonyms?: string[];
    antonyms?: string[];
  }[];
};

function parse(entries: RawEntry[]): DictResult | null {
  if (!entries || entries.length === 0) return null;
  const head = entries[0]!;
  const ipaFromText = head.phonetic
    ?? head.phonetics?.find((p) => p.text)?.text
    ?? null;
  const ipa = ipaFromText ? ipaFromText.replace(/^\/|\/$/g, '') : null;
  const audio = head.phonetics?.find((p) => p.audio)?.audio || null;

  const meanings: DictMeaning[] = [];
  for (const entry of entries) {
    if (!entry.meanings) continue;
    for (const m of entry.meanings) {
      meanings.push({
        partOfSpeech: m.partOfSpeech,
        definitions: m.definitions.slice(0, 3),
        synonyms: m.synonyms?.slice(0, 8),
        antonyms: m.antonyms?.slice(0, 8),
      });
    }
  }

  return {
    word: head.word,
    ipa,
    audio,
    meanings,
  };
}
