/**
 * Datamuse API - https://www.datamuse.com/api/
 *
 * Used for chunking psychology layer:
 * - rel_trg: triggers (words that frequently follow this one - collocations)
 * - rel_jjb: adjectives that describe this noun
 * - ml: means like (synonyms by meaning)
 *
 * No auth, generous free tier (~100k req/day). Cache aggressively.
 */

import { createMMKV } from 'react-native-mmkv';

import { createLogger } from '@/utils/logger';

const log = createLogger('datamuse');
const cache = createMMKV({ id: 'mv-datamuse' });
const ENDPOINT = 'https://api.datamuse.com/words';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 30;

type DatamuseRow = { word: string; score?: number };

export type WordRelations = {
  collocations: string[];
  synonyms: string[];
  describedBy: string[];
};

export async function fetchRelations(term: string): Promise<WordRelations> {
  const key = `rel:${term.trim().toLowerCase()}`;
  const cached = cache.getString(key);
  if (cached) {
    try {
      const parsed = JSON.parse(cached) as { at: number; data: WordRelations };
      if (Date.now() - parsed.at < CACHE_TTL_MS) return parsed.data;
    } catch {
      // continue and refetch
    }
  }

  try {
    const [collocations, synonyms, describedBy] = await Promise.all([
      query({ rel_trg: term, max: 8 }),
      query({ ml: term, max: 8 }),
      query({ rel_jjb: term, max: 8 }),
    ]);
    const data: WordRelations = { collocations, synonyms, describedBy };
    cache.set(key, JSON.stringify({ at: Date.now(), data }));
    return data;
  } catch (e) {
    log.warn('relations failed', e);
    return { collocations: [], synonyms: [], describedBy: [] };
  }
}

async function query(params: Record<string, string | number>): Promise<string[]> {
  const qs = new URLSearchParams(
    Object.entries(params).map(([k, v]) => [k, String(v)]),
  );
  const res = await fetch(`${ENDPOINT}?${qs.toString()}`);
  if (!res.ok) return [];
  const rows = (await res.json()) as DatamuseRow[];
  return rows.map((r) => r.word);
}
