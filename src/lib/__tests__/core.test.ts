import assert from "node:assert/strict";
import { describe, it, afterEach } from "node:test";
import { calculateNextSrs, getMasteryStatus } from "../srs.ts";
import {
  buildDailyPlan,
  buildRoadmap,
  getTotalWeeksForLevel,
} from "../roadmap.ts";
import {
  getDb,
  getProfile,
  getTodayMinutesBySkill,
  listPracticeSets,
  listSwPrompts,
  listVocab,
  logStudySession,
  resetDbForTests,
} from "../db.ts";

describe("SM-2 SRS Algorithm", () => {
  it("increases interval on Good and Easy reviews", () => {
    const base = new Date("2026-12-01T08:00:00.000Z");
    const r1 = calculateNextSrs(
      { ease_factor: 2.5, interval_days: 0, repetitions: 0 },
      3,
      base
    );
    assert.equal(r1.repetitions, 1);
    assert.equal(r1.interval_days, 1);

    const r2 = calculateNextSrs(r1, 3, base);
    assert.equal(r2.repetitions, 2);
    assert.equal(r2.interval_days, 6);

    const r3 = calculateNextSrs(r2, 4, base);
    assert.equal(r3.repetitions, 3);
    assert.ok(r3.interval_days >= 14);
    assert.equal(getMasteryStatus(r3), "mastered");
  });

  it("resets repetitions and lowers ease on Again (rating=1)", () => {
    const base = new Date("2026-12-01T08:00:00.000Z");
    const lapsed = calculateNextSrs(
      { ease_factor: 2.5, interval_days: 15, repetitions: 4 },
      1,
      base
    );
    assert.equal(lapsed.repetitions, 0);
    assert.equal(lapsed.interval_days, 1);
    assert.ok(lapsed.ease_factor < 2.5);
    assert.equal(getMasteryStatus(lapsed), "new");
  });
});

describe("TOEIC 650 Roadmap & Daily Plan Engine", () => {
  it("allocates all 5 daily skill blocks summing closely to daily target", () => {
    for (const goal of [120, 150, 180]) {
      const blocks = buildDailyPlan(goal, { vocab: 15 });
      assert.equal(blocks.length, 5);
      const sum = blocks.reduce((acc, b) => acc + b.target_minutes, 0);
      assert.equal(sum, goal);
      assert.equal(blocks[0].completed_minutes, 15);
    }
  });

  it("scales total weeks based on starting level and daily commitment", () => {
    const beginner150 = getTotalWeeksForLevel("beginner", 150);
    const elem150 = getTotalWeeksForLevel("elementary", 150);
    const inter150 = getTotalWeeksForLevel("intermediate", 150);
    assert.equal(beginner150, 36);
    assert.ok(beginner150 > elem150);
    assert.ok(elem150 > inter150);

    const beginnerRoadmap = buildRoadmap("beginner", 150, new Date().toISOString());
    assert.equal(beginnerRoadmap.phases.length, 4);
    assert.equal(beginnerRoadmap.phases[0].phase_number, 0);
    assert.equal(beginnerRoadmap.phases[0].start_week, 1);
    assert.equal(beginnerRoadmap.phases[3].end_week, beginnerRoadmap.total_weeks);

    const elemRoadmap = buildRoadmap("elementary", 150, new Date().toISOString());
    assert.equal(elemRoadmap.phases.length, 3);
    assert.equal(elemRoadmap.phases[0].start_week, 1);
    assert.equal(elemRoadmap.phases[2].end_week, elemRoadmap.total_weeks);
  });
});

describe("SQLite Persistence & Seeding", () => {
  afterEach(() => {
    resetDbForTests();
  });

  it("initializes schema and seeds full 4-skill starter content idempotently", () => {
    const db = getDb(":memory:");
    const profile = getProfile(db);
    assert.equal(profile.starting_level, "beginner");
    assert.equal(profile.target_lr_score, 650);
    assert.equal(profile.daily_minutes_goal, 150);

    const vocab = listVocab({}, db);
    assert.equal(vocab.length, 90);
    assert.equal(vocab[0].level_tag, "Level 0");

    const listeningSets = listPracticeSets("listening", undefined, db);
    const readingSets = listPracticeSets("reading", undefined, db);
    assert.equal(listeningSets.length, 4);
    assert.equal(readingSets.length, 3);

    const speakingPrompts = listSwPrompts("speaking", db);
    const writingPrompts = listSwPrompts("writing", db);
    assert.equal(speakingPrompts.length, 4);
    assert.equal(writingPrompts.length, 3);

    logStudySession({ skill: "reading", minutes: 25, score: 85 }, db);
    const updatedProfile = getProfile(db);
    assert.equal(updatedProfile.streak_days, 1);

    const todayMins = getTodayMinutesBySkill(db);
    assert.equal(todayMins.reading, 25);
  });
});

