import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  getProfile,
  listSwPrompts,
  logStudySession,
  updateProfile,
} from "@/lib/db";
import { ensureHydratedFromCloud, persistDbToCloud } from "@/lib/cloud-store";
import { evaluateSpeakingWithAi } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const promptId = String(formData.get("promptId") || "");
    const fallbackTranscript = String(formData.get("transcript") || "");
    const durationSeconds = Number(formData.get("durationSeconds") || 60);
    const audioFile = formData.get("audio");

    const db = getDb();
    await ensureHydratedFromCloud(true, db);
    const prompts = listSwPrompts("speaking", db);
    const prompt = prompts.find((p) => p.id === promptId);
    if (!prompt) {
      return NextResponse.json(
        { error: "Không tìm thấy đề Speaking." },
        { status: 404 }
      );
    }

    let audioBase64: string | undefined;
    let mimeType: string | undefined;

    if (audioFile && audioFile instanceof Blob && audioFile.size > 0) {
      const arrayBuffer = await audioFile.arrayBuffer();
      audioBase64 = Buffer.from(arrayBuffer).toString("base64");
      // Normalize codec parameters (e.g., "audio/webm;codecs=opus" -> "audio/webm")
      mimeType = (audioFile.type || "audio/webm").split(";")[0];
    }

    if (!audioBase64 && !fallbackTranscript.trim()) {
      return NextResponse.json(
        { error: "Vui lòng ghi âm hoặc nhập nội dung câu trả lời trước khi chấm." },
        { status: 400 }
      );
    }

    const evaluation = await evaluateSpeakingWithAi({
      taskType: prompt.task_type,
      promptEn: prompt.prompt_en,
      audioBase64,
      mimeType,
      fallbackTranscript,
      sampleAnswer: prompt.sample_answer,
    });

    db.prepare(
      `INSERT INTO sw_submissions (prompt_id, skill, user_text, estimated_score, evaluation_json, created_at)
       VALUES (?, 'speaking', ?, ?, ?, ?)`
    ).run(
      promptId,
      evaluation.transcript || fallbackTranscript || "(Audio response)",
      evaluation.estimated_score,
      JSON.stringify(evaluation),
      new Date().toISOString()
    );

    const profile = getProfile(db);
    const nextSpeaking = Math.min(
      200,
      Math.round(profile.est_speaking * 0.65 + evaluation.estimated_score * 0.35)
    );
    const updatedProfile = updateProfile({ est_speaking: nextSpeaking }, db);

    logStudySession(
      {
        skill: "speaking",
        minutes: Math.max(3, Math.round(durationSeconds / 60)),
        score: evaluation.estimated_score,
        notes: `${prompt.title} (${evaluation.estimated_score}/200)`,
      },
      db
    );
    await persistDbToCloud(db);

    return NextResponse.json({ evaluation, profile: updatedProfile });
  } catch (error) {
    console.error("Speaking eval error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Lỗi khi chấm bài Speaking.",
      },
      { status: 400 }
    );
  }
}

