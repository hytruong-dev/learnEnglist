import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  SEED_PRACTICE_SETS,
  SEED_SW_PROMPTS,
  SEED_VOCAB,
} from "./seed-data.ts";
import type {
  PracticeAttempt,
  PracticeSet,
  SkillType,
  StartingLevel,
  StudySession,
  SwPrompt,
  SwSubmission,
  UserProfile,
  VocabItem,
} from "./types";

let dbInstance: DatabaseSync | null = null;
let currentDbPath: string | null = null;

function getDefaultDbPath(): string {
  if (process.env.VERCEL) {
    return path.join("/tmp", "toeic-studio.db");
  }
  return path.join(process.cwd(), "data", "toeic-studio.db");
}

export function getDb(customPath?: string): DatabaseSync {
  const targetPath = customPath ?? getDefaultDbPath();
  if (dbInstance && currentDbPath === targetPath) {
    return dbInstance;
  }

  if (targetPath !== ":memory:") {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(targetPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initSchema(db);
  seedDatabaseIfNeeded(db);

  dbInstance = db;
  currentDbPath = targetPath;
  return db;
}

export function resetDbForTests(): void {
  if (dbInstance) {
    dbInstance.close();
  }
  dbInstance = null;
  currentDbPath = null;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL DEFAULT 'Học viên TOEIC 650',
      starting_level TEXT NOT NULL DEFAULT 'beginner',
      daily_minutes_goal INTEGER NOT NULL DEFAULT 150,
      target_lr_score INTEGER NOT NULL DEFAULT 650,
      target_speaking_score INTEGER NOT NULL DEFAULT 120,
      target_writing_score INTEGER NOT NULL DEFAULT 120,
      est_listening INTEGER NOT NULL DEFAULT 100,
      est_reading INTEGER NOT NULL DEFAULT 100,
      est_speaking INTEGER NOT NULL DEFAULT 40,
      est_writing INTEGER NOT NULL DEFAULT 40,
      streak_days INTEGER NOT NULL DEFAULT 0,
      last_study_date TEXT,
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      start_date TEXT NOT NULL,
      target_date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      study_date TEXT NOT NULL,
      skill TEXT NOT NULL,
      minutes INTEGER NOT NULL,
      score INTEGER,
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vocab_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT NOT NULL UNIQUE,
      ipa TEXT NOT NULL DEFAULT '',
      part_of_speech TEXT NOT NULL DEFAULT 'word',
      meaning_vi TEXT NOT NULL,
      example_en TEXT NOT NULL DEFAULT '',
      example_vi TEXT NOT NULL DEFAULT '',
      topic TEXT NOT NULL DEFAULT 'Office & HR',
      level_tag TEXT NOT NULL DEFAULT '650 Core',
      ease_factor REAL NOT NULL DEFAULT 2.5,
      interval_days INTEGER NOT NULL DEFAULT 0,
      repetitions INTEGER NOT NULL DEFAULT 0,
      next_review_at TEXT NOT NULL,
      last_reviewed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS practice_sets (
      id TEXT PRIMARY KEY,
      skill TEXT NOT NULL,
      part INTEGER NOT NULL,
      title TEXT NOT NULL,
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'target-650',
      passage_or_context TEXT NOT NULL DEFAULT '',
      transcript_json TEXT NOT NULL DEFAULT '[]',
      questions_json TEXT NOT NULL DEFAULT '[]',
      source TEXT NOT NULL DEFAULT 'seed',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS practice_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      set_id TEXT NOT NULL,
      skill TEXT NOT NULL,
      part INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      total_count INTEGER NOT NULL,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      answers_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sw_prompts (
      id TEXT PRIMARY KEY,
      skill TEXT NOT NULL,
      task_type TEXT NOT NULL,
      title TEXT NOT NULL,
      topic TEXT NOT NULL,
      instructions_vi TEXT NOT NULL,
      prompt_en TEXT NOT NULL,
      keywords_json TEXT NOT NULL DEFAULT '[]',
      prep_seconds INTEGER NOT NULL DEFAULT 30,
      response_seconds INTEGER NOT NULL DEFAULT 60,
      scene_type TEXT,
      sample_answer TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'seed',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sw_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      prompt_id TEXT NOT NULL,
      skill TEXT NOT NULL,
      user_text TEXT NOT NULL,
      estimated_score INTEGER NOT NULL,
      evaluation_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

function seedDatabaseIfNeeded(db: DatabaseSync): void {
  const nowIso = new Date().toISOString();
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 36 * 7);

  // 1. User profile singleton
  const existingProfile = db
    .prepare("SELECT id FROM user_profile WHERE id = 1")
    .get();
  if (!existingProfile) {
    db.prepare(
      `INSERT INTO user_profile (id, name, starting_level, daily_minutes_goal, start_date, target_date)
       VALUES (1, 'Học viên TOEIC 650', 'beginner', 150, ?, ?)`
    ).run(nowIso, targetDate.toISOString());
  }

  // 2. Seed Vocabulary (idempotent by UNIQUE word)
  const insertVocab = db.prepare(`
    INSERT OR IGNORE INTO vocab_items
      (word, ipa, part_of_speech, meaning_vi, example_en, example_vi, topic, level_tag, next_review_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const v of SEED_VOCAB) {
    insertVocab.run(
      v.word,
      v.ipa,
      v.part_of_speech,
      v.meaning_vi,
      v.example_en,
      v.example_vi,
      v.topic,
      v.level_tag,
      nowIso
    );
  }

  // 3. Seed Practice Sets (idempotent by id)
  const insertSet = db.prepare(`
    INSERT OR IGNORE INTO practice_sets
      (id, skill, part, title, topic, difficulty, passage_or_context, transcript_json, questions_json, source, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const s of SEED_PRACTICE_SETS) {
    insertSet.run(
      s.id,
      s.skill,
      s.part,
      s.title,
      s.topic,
      s.difficulty,
      s.passage_or_context,
      JSON.stringify(s.transcript),
      JSON.stringify(s.questions),
      s.source,
      nowIso
    );
  }

  // 4. Seed Speaking & Writing Prompts (idempotent by id)
  const insertSw = db.prepare(`
    INSERT OR IGNORE INTO sw_prompts
      (id, skill, task_type, title, topic, instructions_vi, prompt_en, keywords_json, prep_seconds, response_seconds, scene_type, sample_answer, source, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of SEED_SW_PROMPTS) {
    insertSw.run(
      p.id,
      p.skill,
      p.task_type,
      p.title,
      p.topic,
      p.instructions_vi,
      p.prompt_en,
      JSON.stringify(p.keywords ?? []),
      p.prep_seconds,
      p.response_seconds,
      p.scene_type ?? null,
      p.sample_answer,
      p.source,
      nowIso
    );
  }
}

export function getTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getProfile(db: DatabaseSync = getDb()): UserProfile {
  return db
    .prepare("SELECT * FROM user_profile WHERE id = 1")
    .get() as unknown as UserProfile;
}

export function updateProfile(
  patch: Partial<{
    name: string;
    starting_level: StartingLevel;
    daily_minutes_goal: number;
    target_lr_score: number;
    target_speaking_score: number;
    target_writing_score: number;
    est_listening: number;
    est_reading: number;
    est_speaking: number;
    est_writing: number;
    onboarding_completed: number;
    target_date: string;
  }>,
  db: DatabaseSync = getDb()
): UserProfile {
  const current = getProfile(db);
  const nextLevel = patch.starting_level ?? current.starting_level;

  // When level changes during onboarding, set sensible initial estimates
  let estL = patch.est_listening ?? current.est_listening;
  let estR = patch.est_reading ?? current.est_reading;
  let estS = patch.est_speaking ?? current.est_speaking;
  let estW = patch.est_writing ?? current.est_writing;

  if (
    patch.starting_level &&
    patch.starting_level !== current.starting_level &&
    patch.est_listening === undefined
  ) {
    if (patch.starting_level === "beginner") {
      estL = 135;
      estR = 130;
      estS = 50;
      estW = 55;
    } else if (patch.starting_level === "elementary") {
      estL = 210;
      estR = 200;
      estS = 75;
      estW = 75;
    } else {
      estL = 275;
      estR = 265;
      estS = 95;
      estW = 95;
    }
  }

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
      onboarding_completed = ?,
      target_date = ?
     WHERE id = 1`
  ).run(
    patch.name ?? current.name,
    nextLevel,
    patch.daily_minutes_goal ?? current.daily_minutes_goal,
    patch.target_lr_score ?? current.target_lr_score,
    patch.target_speaking_score ?? current.target_speaking_score,
    patch.target_writing_score ?? current.target_writing_score,
    estL,
    estR,
    estS,
    estW,
    patch.onboarding_completed ?? current.onboarding_completed,
    patch.target_date ?? current.target_date
  );

  return getProfile(db);
}

export function logStudySession(
  input: {
    skill: SkillType;
    minutes: number;
    score?: number | null;
    notes?: string | null;
    study_date?: string;
  },
  db: DatabaseSync = getDb()
): StudySession {
  const studyDate = input.study_date ?? getTodayDateKey();
  const createdAt = new Date().toISOString();
  const minutes = Math.max(1, Math.round(input.minutes));

  const res = db
    .prepare(
      `INSERT INTO study_sessions (study_date, skill, minutes, score, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      studyDate,
      input.skill,
      minutes,
      input.score ?? null,
      input.notes ?? null,
      createdAt
    );

  // Update streak
  const profile = getProfile(db);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getTodayDateKey(yesterday);

  let nextStreak = profile.streak_days;
  if (profile.last_study_date === studyDate) {
    nextStreak = Math.max(1, profile.streak_days);
  } else if (profile.last_study_date === yesterdayKey) {
    nextStreak = profile.streak_days + 1;
  } else {
    nextStreak = 1;
  }

  db.prepare(
    "UPDATE user_profile SET streak_days = ?, last_study_date = ? WHERE id = 1"
  ).run(nextStreak, studyDate);

  return db
    .prepare("SELECT * FROM study_sessions WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as unknown as StudySession;
}

export function getTodayMinutesBySkill(
  db: DatabaseSync = getDb(),
  dateKey: string = getTodayDateKey()
): Partial<Record<SkillType, number>> {
  const rows = db
    .prepare(
      `SELECT skill, SUM(minutes) as total_minutes
       FROM study_sessions
       WHERE study_date = ?
       GROUP BY skill`
    )
    .all(dateKey) as unknown as { skill: SkillType; total_minutes: number }[];

  const map: Partial<Record<SkillType, number>> = {};
  for (const r of rows) {
    map[r.skill] = Number(r.total_minutes) || 0;
  }
  return map;
}

export function getLast7DaysMinutes(
  db: DatabaseSync = getDb()
): { date: string; label: string; minutes: number }[] {
  const days: { date: string; label: string; minutes: number }[] = [];
  const weekdayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const stmt = db.prepare(
    "SELECT COALESCE(SUM(minutes), 0) as mins FROM study_sessions WHERE study_date = ?"
  );

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getTodayDateKey(d);
    const row = stmt.get(key) as unknown as { mins: number };
    days.push({
      date: key,
      label: weekdayNames[d.getDay()],
      minutes: Number(row?.mins) || 0,
    });
  }
  return days;
}

export function listVocab(
  filters?: { topic?: string; dueOnly?: boolean; search?: string },
  db: DatabaseSync = getDb()
): VocabItem[] {
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (filters?.topic && filters.topic !== "all") {
    clauses.push("topic = ?");
    params.push(filters.topic);
  }
  if (filters?.dueOnly) {
    clauses.push("next_review_at <= ?");
    params.push(new Date().toISOString());
  }
  if (filters?.search) {
    clauses.push("(word LIKE ? OR meaning_vi LIKE ?)");
    const like = `%${filters.search}%`;
    params.push(like, like);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  return db
    .prepare(
      `SELECT * FROM vocab_items ${where}
       ORDER BY
         CASE WHEN level_tag = 'Level 0' THEN 0 WHEN level_tag = '500 Foundation' THEN 1 ELSE 2 END ASC,
         next_review_at ASC,
         id ASC`
    )
    .all(...params) as unknown as VocabItem[];
}

export function listPracticeSets(
  skill: "listening" | "reading",
  part?: number,
  db: DatabaseSync = getDb()
): PracticeSet[] {
  const rows = part
    ? (db
        .prepare(
          "SELECT * FROM practice_sets WHERE skill = ? AND part = ? ORDER BY created_at DESC"
        )
        .all(skill, part) as unknown as Record<string, unknown>[])
    : (db
        .prepare(
          "SELECT * FROM practice_sets WHERE skill = ? ORDER BY part ASC, created_at DESC"
        )
        .all(skill) as unknown as Record<string, unknown>[]);

  return rows.map((row) => ({
    id: String(row.id),
    skill: row.skill as "listening" | "reading",
    part: Number(row.part),
    title: String(row.title),
    topic: String(row.topic),
    difficulty: row.difficulty as PracticeSet["difficulty"],
    passage_or_context: String(row.passage_or_context),
    transcript: JSON.parse(String(row.transcript_json || "[]")),
    questions: JSON.parse(String(row.questions_json || "[]")),
    source: row.source as "seed" | "ai",
    created_at: String(row.created_at),
  }));
}

export function savePracticeSet(
  set: PracticeSet,
  db: DatabaseSync = getDb()
): PracticeSet {
  db.prepare(
    `INSERT OR REPLACE INTO practice_sets
     (id, skill, part, title, topic, difficulty, passage_or_context, transcript_json, questions_json, source, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    set.id,
    set.skill,
    set.part,
    set.title,
    set.topic,
    set.difficulty,
    set.passage_or_context,
    JSON.stringify(set.transcript),
    JSON.stringify(set.questions),
    set.source,
    set.created_at
  );
  return set;
}

export function listPracticeAttempts(
  skill?: "listening" | "reading",
  db: DatabaseSync = getDb()
): PracticeAttempt[] {
  if (skill) {
    return db
      .prepare(
        "SELECT * FROM practice_attempts WHERE skill = ? ORDER BY created_at DESC LIMIT 30"
      )
      .all(skill) as unknown as PracticeAttempt[];
  }
  return db
    .prepare("SELECT * FROM practice_attempts ORDER BY created_at DESC LIMIT 30")
    .all() as unknown as PracticeAttempt[];
}

export function listSwPrompts(
  skill: "speaking" | "writing",
  db: DatabaseSync = getDb()
): SwPrompt[] {
  const rows = db
    .prepare("SELECT * FROM sw_prompts WHERE skill = ? ORDER BY created_at DESC")
    .all(skill) as unknown as Record<string, unknown>[];

  return rows.map((row) => ({
    id: String(row.id),
    skill: row.skill as "speaking" | "writing",
    task_type: row.task_type as SwPrompt["task_type"],
    title: String(row.title),
    topic: String(row.topic),
    instructions_vi: String(row.instructions_vi),
    prompt_en: String(row.prompt_en),
    keywords: JSON.parse(String(row.keywords_json || "[]")),
    prep_seconds: Number(row.prep_seconds),
    response_seconds: Number(row.response_seconds),
    scene_type: row.scene_type ? String(row.scene_type) : undefined,
    sample_answer: String(row.sample_answer),
    source: row.source as "seed" | "ai",
    created_at: String(row.created_at),
  }));
}

export function saveSwPrompt(
  prompt: SwPrompt,
  db: DatabaseSync = getDb()
): SwPrompt {
  db.prepare(
    `INSERT OR REPLACE INTO sw_prompts
     (id, skill, task_type, title, topic, instructions_vi, prompt_en, keywords_json, prep_seconds, response_seconds, scene_type, sample_answer, source, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    prompt.id,
    prompt.skill,
    prompt.task_type,
    prompt.title,
    prompt.topic,
    prompt.instructions_vi,
    prompt.prompt_en,
    JSON.stringify(prompt.keywords ?? []),
    prompt.prep_seconds,
    prompt.response_seconds,
    prompt.scene_type ?? null,
    prompt.sample_answer,
    prompt.source,
    prompt.created_at
  );
  return prompt;
}

export function listSwSubmissions(
  skill: "speaking" | "writing",
  db: DatabaseSync = getDb()
): SwSubmission[] {
  return db
    .prepare(
      "SELECT * FROM sw_submissions WHERE skill = ? ORDER BY created_at DESC LIMIT 20"
    )
    .all(skill) as unknown as SwSubmission[];
}
