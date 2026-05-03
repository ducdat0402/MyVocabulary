/**
 * Sync engine contracts.
 *
 * Each table that is synced declares a SyncTableSpec describing how to map
 * between the local Drizzle row and the remote PostgREST shape.
 *
 * Conflict policy: last-write-wins by `updated_at` (unix ms locally,
 * timestamptz remotely). Tombstones via `deleted_at`.
 *
 * Push order respects FK dependencies: profile -> deck -> word -> review_log
 * etc. Pull order is the same.
 */

import type { SQLiteTable } from 'drizzle-orm/sqlite-core';

export type SyncDirection = 'push' | 'pull' | 'both';

export type SyncTableSpec<TRow extends Record<string, unknown> = Record<string, unknown>> = {
  /** Logical name used for sync_queue rows and logs. */
  name: string;
  /** Local Drizzle table reference. */
  table: SQLiteTable;
  /** Physical local SQLite table name (matches schema.ts). */
  localTable: string;
  /** Remote PostgREST table name. */
  remote: string;
  /** Order in which to apply this table during sync (lower runs first). */
  order: number;
  /** Remote column used as the high-watermark to detect new pull rows. */
  watermark: string;
  /** Convert a local row to the JSON Supabase expects. */
  toRemote: (row: TRow, userId: string) => Record<string, unknown>;
  /** Convert a Supabase row back to local-row shape. */
  fromRemote: (row: Record<string, unknown>) => TRow;
};

export type SyncStats = {
  pushed: number;
  pulled: number;
  errors: number;
};

export type SyncRunResult = {
  ok: boolean;
  stats: SyncStats;
  message?: string;
};
