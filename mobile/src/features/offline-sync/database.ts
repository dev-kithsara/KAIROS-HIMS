// src/features/offline-sync/database.ts
import * as SQLite from "expo-sqlite";
import { StaffConfigData } from "@/features/incident-report/types";
import { QueuedIncidentSubmission, SavedIncidentDraft } from "./types";

const DB_NAME = "kairos_offline.db";
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;

        CREATE TABLE IF NOT EXISTS incident_drafts (
          user_id INTEGER PRIMARY KEY NOT NULL,
          payload TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS submission_queue (
          id TEXT PRIMARY KEY NOT NULL,
          user_id INTEGER NOT NULL,
          payload TEXT NOT NULL,
          retry_count INTEGER NOT NULL DEFAULT 0,
          last_error TEXT,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS cached_config (
          key TEXT PRIMARY KEY NOT NULL,
          payload TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

// ── Draft Operations ──────────────────────────────────────────────────

export async function saveDraftToDb(draft: SavedIncidentDraft): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO incident_drafts (user_id, payload, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       payload = excluded.payload,
       updated_at = excluded.updated_at`,
    draft.userId,
    JSON.stringify(draft),
    draft.updatedAt,
  );
}

export async function loadDraftFromDb(
  userId: number,
): Promise<SavedIncidentDraft | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ payload: string }>(
    "SELECT payload FROM incident_drafts WHERE user_id = ?",
    userId,
  );
  if (!row) return null;
  try {
    return JSON.parse(row.payload) as SavedIncidentDraft;
  } catch {
    return null;
  }
}

export async function clearDraftFromDb(userId: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM incident_drafts WHERE user_id = ?", userId);
}

// ── Submission Queue Operations ───────────────────────────────────────

export async function enqueueSubmissionInDb(
  item: QueuedIncidentSubmission,
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO submission_queue (id, user_id, payload, retry_count, last_error, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    item.id,
    item.userId,
    JSON.stringify(item),
    item.retryCount,
    item.lastError,
    item.createdAt,
  );
}

export async function getQueuedSubmissionsFromDb(
  userId: number,
): Promise<QueuedIncidentSubmission[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    payload: string;
    retry_count: number;
    last_error: string | null;
  }>(
    "SELECT payload, retry_count, last_error FROM submission_queue WHERE user_id = ? ORDER BY created_at ASC",
    userId,
  );

  const items: QueuedIncidentSubmission[] = [];
  for (const row of rows) {
    try {
      const parsed = JSON.parse(row.payload) as QueuedIncidentSubmission;
      items.push({
        ...parsed,
        retryCount: row.retry_count,
        lastError: row.last_error,
      });
    } catch {
      // Skip malformed row
    }
  }
  return items;
}

export async function markQueueItemFailedInDb(
  id: string,
  errorMessage: string,
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE submission_queue
     SET retry_count = retry_count + 1, last_error = ?
     WHERE id = ?`,
    errorMessage,
    id,
  );
}

export async function removeQueueItemFromDb(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM submission_queue WHERE id = ?", id);
}

// ── Cached Reporting Config (Offline Dropdowns!) ──────────────────────

export async function saveStaffConfigCache(
  config: StaffConfigData,
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO cached_config (key, payload, updated_at)
     VALUES ('staff_config', ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       payload = excluded.payload,
       updated_at = excluded.updated_at`,
    JSON.stringify(config),
    new Date().toISOString(),
  );
}

export async function loadStaffConfigCache(): Promise<StaffConfigData | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ payload: string }>(
    "SELECT payload FROM cached_config WHERE key = 'staff_config'",
  );
  if (!row) return null;
  try {
    return JSON.parse(row.payload) as StaffConfigData;
  } catch {
    return null;
  }
}
