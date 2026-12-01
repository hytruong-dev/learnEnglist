import { get, put } from "@vercel/blob";
import type { DatabaseSync } from "node:sqlite";
import { getDb, getProfile } from "./db";
import type {
  PracticeAttempt,
  StudySession,
  SwSubmission,
  UserProfile,
  VocabItem,
} from "./types";

const CLOUD_BLOB_PATH = "sync/toeic-650-state-v1.json";

export interface CloudStateSnapshot {
  version: 1;
  updatedAt: string;
  profile: UserProfile;
  vocab: VocabItem[];
  sessions: StudySession[];
  practiceAttempts: PracticeAttempt[];
  swSubmissions: SwSubmission[];
}

let lastPulledMs = 0;

export function isCloudSyncEnabled(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
      (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID)
  );
}

export function exportSnapshotFromDb(
  db: DatabaseSync = getDb()
): CloudStateSnapshot {
  const profile = getProfile(db);
  const vocab = db
    .prepare("SELECT * FROM vocab_items ORDER BY id ASC")
    .all() as unknown as VocabItem[];
  const sessions = db
    .prepare("SELECT * FROM study_sessions ORDER BY id DESC LIMIT 200")
    .all() as unknown as StudySession[];
  const practiceAttempts = db
    .prepare("SELECT * FROM practice_attempts ORDER BY id DESC LIMIT 100")
    .all() as unknown as PracticeAttempt[];
  const swSubmissions = db
    .prepare("SELECT * FROM sw_submissions ORDER BY id DESC LIMIT 60")
    .all() as unknown as SwSubmission[];

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    profile,
    vocab,
    sessions,
    practiceAttempts,
    swSubmissions,
  };
}

export function applySnapshotToDb(
  snapshot: CloudStateSnapshot,
  db: DatabaseSync = getDb()
): void {
  if (!snapshot || snapshot.version !== 1) return;

  db.exec("BEGIN;");
  try {
    if (snapshot.profile) {
      const p = snapshot.profile;
      db.prepare(
        `UPDATE user_profile SET
          name = ?,
          starting_level = ?,
          daily_minutes_goal = ?,
          target_lr_score = ?,
          target_speaking_score = ?,
          target_writing_score = ?,
          est_listening = ?,
          est_reading = ?,
          est_speaking = ?,
          est_writing = ?,
          streak_days = ?,
          last_study_date = ?,
          onboarding_completed = ?,
          start_date = ?,
          target_date = ?
         WHERE id = 1`
      ).run(
        p.name,
        p.starting_level,
        p.daily_minutes_goal,
        p.target_lr_score,
        p.target_speaking_score,
        p.target_writing_score,
        p.est_listening,
        p.est_reading,
        p.est_speaking,
        p.est_writing,
        p.streak_days,
        p.last_study_date,
        p.onboarding_completed,
        p.start_date,
        p.target_date
      );
    }

    if (Array.isArray(snapshot.vocab)) {
      const upsertVocab = db.prepare(`
        INSERT INTO vocab_items
          (word, ipa, part_of_speech, meaning_vi, example_en, example_vi, topic, level_tag, ease_factor, interval_days, repetitions, next_review_at, last_reviewed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(word) DO UPDATE SET
          ipa = COALESCE(NULLIF(excluded.ipa, ''), vocab_items.ipa),
          meaning_vi = COALESCE(NULLIF(excluded.meaning_vi, ''), vocab_items.meaning_vi),
          example_en = COALESCE(NULLIF(excluded.example_en, ''), vocab_items.example_en),
          example_vi = COALESCE(NULLIF(excluded.example_vi, ''), vocab_items.example_vi),
          ease_factor = CASE
            WHEN excluded.last_reviewed_at IS NOT NULL AND (vocab_items.last_reviewed_at IS NULL OR excluded.last_reviewed_at >= vocab_items.last_reviewed_at)
            THEN excluded.ease_factor ELSE vocab_items.ease_factor END,
          interval_days = CASE
            WHEN excluded.last_reviewed_at IS NOT NULL AND (vocab_items.last_reviewed_at IS NULL OR excluded.last_reviewed_at >= vocab_items.last_reviewed_at)
            THEN excluded.interval_days ELSE vocab_items.interval_days END,
          repetitions = CASE
            WHEN excluded.last_reviewed_at IS NOT NULL AND (vocab_items.last_reviewed_at IS NULL OR excluded.last_reviewed_at >= vocab_items.last_reviewed_at)
            THEN excluded.repetitions ELSE vocab_items.repetitions END,
          next_review_at = CASE
            WHEN excluded.last_reviewed_at IS NOT NULL AND (vocab_items.last_reviewed_at IS NULL OR excluded.last_reviewed_at >= vocab_items.last_reviewed_at)
            THEN excluded.next_review_at ELSE vocab_items.next_review_at END,
          last_reviewed_at = CASE
            WHEN excluded.last_reviewed_at IS NOT NULL AND (vocab_items.last_reviewed_at IS NULL OR excluded.last_reviewed_at >= vocab_items.last_reviewed_at)
            THEN excluded.last_reviewed_at ELSE vocab_items.last_reviewed_at END
      `);

      for (const v of snapshot.vocab) {
        upsertVocab.run(
          v.word,
          v.ipa || "",
          v.part_of_speech || "word",
          v.meaning_vi,
          v.example_en || "",
          v.example_vi || "",
          v.topic || "Office & HR",
          v.level_tag || "650 Core",
          v.ease_factor ?? 2.5,
          v.interval_days ?? 0,
          v.repetitions ?? 0,
          v.next_review_at,
          v.last_reviewed_at ?? null
        );
      }
    }

    if (Array.isArray(snapshot.sessions)) {
      db.exec("DELETE FROM study_sessions;");
      const insertSession = db.prepare(
        `INSERT INTO study_sessions (study_date, skill, minutes, score, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      for (const s of [...snapshot.sessions].reverse()) {
        insertSession.run(
          s.study_date,
          s.skill,
          s.minutes,
          s.score ?? null,
          s.notes ?? null,
          s.created_at
        );
      }
    }

    if (Array.isArray(snapshot.practiceAttempts)) {
      db.exec("DELETE FROM practice_attempts;");
      const insertAttempt = db.prepare(
        `INSERT INTO practice_attempts
         (set_id, skill, part, correct_count, total_count, duration_seconds, answers_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const a of [...snapshot.practiceAttempts].reverse()) {
        insertAttempt.run(
          a.set_id,
          a.skill,
          a.part,
          a.correct_count,
          a.total_count,
          a.duration_seconds,
          a.answers_json,
          a.created_at
        );
      }
    }

    if (Array.isArray(snapshot.swSubmissions)) {
      db.exec("DELETE FROM sw_submissions;");
      const insertSw = db.prepare(
        `INSERT INTO sw_submissions
         (prompt_id, skill, user_text, estimated_score, evaluation_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      for (const sub of [...snapshot.swSubmissions].reverse()) {
        insertSw.run(
          sub.prompt_id,
          sub.skill,
          sub.user_text,
          sub.estimated_score,
          sub.evaluation_json,
          sub.created_at
        );
      }
    }

    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}

/**
 * Pulls latest permanent Cloud snapshot into local SQLite (bypassing CDN cache)
 * so every Vercel Serverless Lambda instance sees identical up-to-date progress.
 */
export async function ensureHydratedFromCloud(
  force = false,
  db: DatabaseSync = getDb()
): Promise<boolean> {
  if (!isCloudSyncEnabled()) return false;
  if (!force && Date.now() - lastPulledMs < 1200) {
    return true;
  }

  try {
    const res = await get(CLOUD_BLOB_PATH, {
      access: "private",
      useCache: false,
    });
    lastPulledMs = Date.now();
    if (!res || res.statusCode !== 200 || !res.stream) {
      return false;
    }
    const raw = await new Response(res.stream).text();
    const parsed = JSON.parse(raw) as CloudStateSnapshot;
    applySnapshotToDb(parsed, db);
    return true;
  } catch {
    return false;
  }
}

/**
 * Persists current SQLite snapshot permanently to Vercel Private Blob.
 */
export async function persistDbToCloud(
  db: DatabaseSync = getDb()
): Promise<boolean> {
  if (!isCloudSyncEnabled()) return false;
  try {
    const snapshot = exportSnapshotFromDb(db);
    await put(CLOUD_BLOB_PATH, JSON.stringify(snapshot), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    lastPulledMs = Date.now();
    return true;
  } catch (err) {
    console.error("Cloud persist error:", err);
    return false;
  }
}
