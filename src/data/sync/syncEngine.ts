import { createMMKV } from 'react-native-mmkv';

import { rawDb } from '../db/client';
import { supabase } from '../supabase/client';
import { ALL_SPECS } from './specs';
import { createLogger } from '@/utils/logger';
import type { SyncRunResult, SyncStats, SyncTableSpec } from './types';

const log = createLogger('sync');
const storage = createMMKV({ id: 'mv-sync' });
const LAST_PULLED_AT_KEY = (table: string) => `lastPulledAt:${table}`;

const getLastPulledAt = (table: string) => storage.getNumber(LAST_PULLED_AT_KEY(table)) ?? 0;
const setLastPulledAt = (table: string, ms: number) =>
  storage.set(LAST_PULLED_AT_KEY(table), ms);

const camelToSnake = (s: string) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const snakeToCamel = (s: string) => s.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

const normalize = (v: unknown): unknown => (typeof v === 'boolean' ? (v ? 1 : 0) : v);

function localRowToTyped<T extends Record<string, unknown>>(r: Record<string, unknown>): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(r)) out[snakeToCamel(k)] = v;
  return out as T;
}

async function pushTable<T extends Record<string, unknown>>(
  spec: SyncTableSpec<T>,
  userId: string,
  stats: SyncStats,
): Promise<void> {
  const rows = rawDb.getAllSync<Record<string, unknown>>(
    `SELECT * FROM "${spec.localTable}" WHERE dirty = 1`,
  );
  if (rows.length === 0) return;

  log.debug(`pushing ${rows.length} from ${spec.name}`);

  for (let i = 0; i < rows.length; i += 100) {
    const slice = rows.slice(i, i + 100);
    const payload = slice.map((r) => spec.toRemote(localRowToTyped<T>(r), userId));
    const { error } = await supabase.from(spec.remote).upsert(payload, { onConflict: 'id' });
    if (error) {
      stats.errors += 1;
      log.error(`push ${spec.name} batch failed`, error.message);
      continue;
    }
    const ids = slice.map((r) => String(r.id));
    const placeholders = ids.map(() => '?').join(',');
    rawDb.runSync(
      `UPDATE "${spec.localTable}" SET dirty = 0 WHERE id IN (${placeholders})`,
      ids,
    );
    stats.pushed += ids.length;
  }
}

function applyPulled<T extends Record<string, unknown>>(
  spec: SyncTableSpec<T>,
  rows: Record<string, unknown>[],
  stats: SyncStats,
): void {
  if (rows.length === 0) return;

  let maxTs = getLastPulledAt(spec.name);

  rawDb.withTransactionSync(() => {
    for (const remote of rows) {
      const local = spec.fromRemote(remote);
      const cols = Object.keys(local).filter((c) => c !== 'dirty');
      const colsSnake = cols.map((c) => `"${camelToSnake(c)}"`).join(',');
      const placeholders = cols.map(() => '?').join(',');
      const values = cols.map((c) => normalize((local as Record<string, unknown>)[c]));
      const sql = `INSERT OR REPLACE INTO "${spec.localTable}" (${colsSnake}, dirty) VALUES (${placeholders}, 0)`;
      try {
        rawDb.runSync(sql, values as never);
        stats.pulled += 1;
      } catch (e) {
        stats.errors += 1;
        log.error(`apply ${spec.name} row failed`, e);
        continue;
      }
      const ts = remote[spec.watermark] as string | null;
      if (ts) {
        const ms = new Date(ts).getTime();
        if (ms > maxTs) maxTs = ms;
      }
    }
  });

  setLastPulledAt(spec.name, maxTs);
}

async function pullTable<T extends Record<string, unknown>>(
  spec: SyncTableSpec<T>,
  userId: string,
  stats: SyncStats,
): Promise<void> {
  const since = getLastPulledAt(spec.name);
  const sinceIso = new Date(since).toISOString();

  const { data, error } = await supabase
    .from(spec.remote)
    .select('*')
    .eq('user_id', userId)
    .gt(spec.watermark, sinceIso)
    .order(spec.watermark, { ascending: true })
    .limit(500);

  if (error) {
    stats.errors += 1;
    log.error(`pull ${spec.name} failed`, error.message);
    return;
  }
  applyPulled(spec, data ?? [], stats);
}

let inFlight: Promise<SyncRunResult> | null = null;

export async function runSync(userId: string): Promise<SyncRunResult> {
  if (inFlight) return inFlight;
  inFlight = (async () => {
    const stats: SyncStats = { pushed: 0, pulled: 0, errors: 0 };
    try {
      log.info('sync start');
      // Push first so the server has the latest writes before we pull.
      for (const spec of ALL_SPECS) {
        await pushTable(spec, userId, stats);
      }
      for (const spec of ALL_SPECS) {
        await pullTable(spec, userId, stats);
      }
      log.info('sync done', stats);
      return { ok: stats.errors === 0, stats };
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      log.error('sync threw', message);
      return { ok: false, stats, message };
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

/**
 * Stamp every local row that has no user_id yet with the current user's id and
 * mark them dirty so the next sync uploads them. Run after first sign-in or
 * after `linkIdentity()` resolves to a non-anonymous user.
 */
export function stampLocalUserId(userId: string): void {
  for (const spec of ALL_SPECS) {
    rawDb.runSync(
      `UPDATE "${spec.localTable}" SET user_id = ?, dirty = 1 WHERE user_id IS NULL OR user_id <> ?`,
      [userId, userId],
    );
  }
}

export function clearSyncWatermarks(): void {
  for (const spec of ALL_SPECS) {
    storage.remove(LAST_PULLED_AT_KEY(spec.name));
  }
}
