import { NextResponse } from "next/server";
import {
  getDb,
  getProfile,
  listPracticeAttempts,
  listSwSubmissions,
  listVocab,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  const payload = {
    exportedAt: new Date().toISOString(),
    app: "TOEIC 650 Studio",
    profile: getProfile(db),
    sessions: db
      .prepare("SELECT * FROM study_sessions ORDER BY created_at DESC")
      .all(),
    vocab: listVocab({}, db),
    practiceAttempts: listPracticeAttempts(undefined, db),
    speakingSubmissions: listSwSubmissions("speaking", db),
    writingSubmissions: listSwSubmissions("writing", db),
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="toeic-650-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}

