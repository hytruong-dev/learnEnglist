import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getDb,
  getProfile,
  listSwPrompts,
  logStudySession,
  updateProfile,
} from "@/lib/db";
import { ensureHydratedFromCloud, persistDbToCloud } from "@/lib/cloud-store";
import { evaluateWritingWithAi } from "@/lib/gemini";

export const dynamic = "force-dynamic";

const evalWritingSchema = z.object({
  promptId: z.string().min(1),
  userText: z.string().trim().min(5, "Bài viết quá ngắn để chấm điểm."),
  durationSeconds: z.number().int().min(1).max(7200).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { promptId, userText, durationSeconds = 300 } =
      evalWritingSchema.parse(body);

    const db = getDb();
    await ensureHydratedFromCloud(true, db);
    const prompts = listSwPrompts("writing", db);
    const prompt = prompts.find((p) => p.id === promptId);
    if (!prompt) {
      return NextResponse.json({ error: "Không tìm thấy đề Writing." }, { status: 404 });
    }

    const evaluation = await evaluateWritingWithAi({
      taskType: prompt.task_type,
      promptEn: prompt.prompt_en,
      keywords: prompt.keywords,
      userText,
      sampleAnswer: prompt.sample_answer,
    });

    db.prepare(
      `INSERT INTO sw_submissions (prompt_id, skill, user_text, estimated_score, evaluation_json, created_at)
       VALUES (?, 'writing', ?, ?, ?, ?)`
    ).run(
      promptId,
      userText,
      evaluation.estimated_score,
      JSON.stringify(evaluation),
      new Date().toISOString()
    );

    const profile = getProfile(db);
    const nextWriting = Math.min(
      200,
      Math.round(profile.est_writing * 0.65 + evaluation.estimated_score * 0.35)
    );
    const updatedProfile = updateProfile({ est_writing: nextWriting }, db);

    logStudySession(
      {
        skill: "writing",
        minutes: Math.max(5, Math.round(durationSeconds / 60)),
        score: evaluation.estimated_score,
        notes: `${prompt.title} (${evaluation.estimated_score}/200)`,
      },
      db
    );
    await persistDbToCloud(db);

    return NextResponse.json({ evaluation, profile: updatedProfile });
  } catch (error) {
    console.error("Writing eval error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Lỗi khi chấm bài Writing.",
      },
      { status: 400 }
    );
  }
}

