import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getDb,
  getProfile,
  getTodayMinutesBySkill,
  logStudySession,
} from "@/lib/db";
import { ensureHydratedFromCloud, persistDbToCloud } from "@/lib/cloud-store";

export const dynamic = "force-dynamic";

const sessionSchema = z.object({
  skill: z.enum(["vocab", "listening", "reading", "speaking", "writing"]),
  minutes: z.number().min(1).max(300),
  score: z.number().int().nullable().optional(),
  notes: z.string().max(240).nullable().optional(),
});

export async function GET() {
  const db = getDb();
  await ensureHydratedFromCloud(false, db);
  const rows = db
    .prepare("SELECT * FROM study_sessions ORDER BY created_at DESC LIMIT 30")
    .all();
  return NextResponse.json({ sessions: rows });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = sessionSchema.parse(body);
    const db = getDb();
    await ensureHydratedFromCloud(true, db);
    const session = logStudySession(parsed, db);
    await persistDbToCloud(db);
    const profile = getProfile(db);
    const todayBySkill = getTodayMinutesBySkill(db);
    return NextResponse.json({ session, profile, todayBySkill });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể lưu phiên học." },
      { status: 400 }
    );
  }
}

