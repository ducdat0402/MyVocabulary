import { Platform } from 'react-native';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';

import * as schema from './schema';

/**
 * expo-sqlite on web uses wa-sqlite + SharedArrayBuffer; sync open often hits
 * "Sync operation timeout" in the worker. MV is offline-first on device — web
 * is intentionally unsupported for the local DB (use Expo Go / dev build).
 */
export const isSqliteAvailable = Platform.OS !== 'web';

const sqlite: SQLiteDatabase = isSqliteAvailable
  ? openDatabaseSync('mv.db', { enableChangeListener: true })
  : ({} as SQLiteDatabase);

if (isSqliteAvailable) {
  sqlite.execSync('PRAGMA journal_mode = WAL;');
  sqlite.execSync('PRAGMA foreign_keys = ON;');
}

export const db = isSqliteAvailable
  ? drizzle(sqlite, { schema, logger: __DEV__ })
  : (null as unknown as ReturnType<typeof drizzle<typeof schema>>);

export const rawDb = isSqliteAvailable ? sqlite : (null as unknown as SQLiteDatabase);

export type DB = typeof db;
