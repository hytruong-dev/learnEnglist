import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getDb,
  getProfile,
  logStudySession,
  updateProfile,
} from "@/lib/db";
import { ensureHydratedFromCloud, persistDbToCloud } from "@/lib/cloud-store";
import type { PracticeQuestion } from "@/lib/types";

export const dynamic = "force-dynamic";

const submitSchema = z.object({
  setId: z.string().min(1),
  answers: z.record(z.string(), z.string()),
  durationSeconds: z.number().int().min(1).max(7200).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { setId, answers, durationSeconds = 180 } = submitSchema.parse(body);

    const db = getDb();
    await ensureHydratedFromCloud(true, db);
    const row = db
      .prepare("SELECT * FROM practice_sets WHERE id = ?")
      .get(setId) as unknown as Record<string, unknown> | undefined;

    if (!row) {
      return NextResponse.json({ error: "Không tìm thấy bài tập." }, { status: 404 });
    }

    const skill = row.skill as "listening" | "reading";
    const part = Number(row.part);
    const questions = JSON.parse(
      String(row.questions_json || "[]")
    ) as PracticeQuestion[];

    let correctCount = 0;
    const breakdown = questions.map((q) => {
      const selected = answers[q.id] || "";
      const isCorrect = selected === q.correct;
      if (isCorrect) correctCount += 1;
      return {
        questionId: q.id,
        selected,
        correct: q.correct,
        isCorrect,
        explanation_vi: q.explanation_vi,
      };
    });

    const totalCount = questions.length || 1;
    const accuracy = correctCount / totalCount;

    db.prepare(
      `INSERT INTO practice_attempts
       (set_id, skill, part, correct_count, total_count, duration_seconds, answers_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      setId,
      skill,
      part,
      correctCount,
      totalCount,
      durationSeconds,
      JSON.stringify(answers),
      new Date().toISOString()
    );

    // Smoothly blend estimated Listening or Reading score toward performance (0..495)
    const profile = getProfile(db);
    const impliedSectionScore = Math.round(115 + accuracy * 340);
    const nextListening =
      skill === "listening"
        ? Math.min(495, Math.round(profile.est_listening * 0.75 + impliedSectionScore * 0.25))
        : profile.est_listening;
    const nextReading =
      skill === "reading"
        ? Math.min(495, Math.round(profile.est_reading * 0.75 + impliedSectionScore * 0.25))
        : profile.est_reading;

    const updatedProfile = updateProfile(
      { est_listening: nextListening, est_reading: nextReading },
      db
    );

    const loggedMinutes = Math.max(3, Math.round(durationSeconds / 60));
    logStudySession(
      {
        skill,
        minutes: loggedMinutes,
        score: Math.round(accuracy * 100),
        notes: `${String(row.title)} (${correctCount}/${totalCount})`,
      },
      db
    );
    await persistDbToCloud(db);

    return NextResponse.json({
      correctCount,
      totalCount,
      accuracyPercent: Math.round(accuracy * 100),
      breakdown,
      profile: updatedProfile,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể nộp bài." },
      { status: 400 }
    );
  }
}

