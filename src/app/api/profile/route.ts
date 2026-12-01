import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, getProfile, updateProfile } from "@/lib/db";
import { ensureHydratedFromCloud, persistDbToCloud } from "@/lib/cloud-store";
import { getTotalWeeksForLevel } from "@/lib/roadmap";

export const dynamic = "force-dynamic";

const profilePatchSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  starting_level: z.enum(["beginner", "elementary", "intermediate"]).optional(),
  daily_minutes_goal: z.number().int().min(30).max(360).optional(),
  target_lr_score: z.number().int().min(400).max(990).optional(),
  target_speaking_score: z.number().int().min(60).max(200).optional(),
  target_writing_score: z.number().int().min(60).max(200).optional(),
  onboarding_completed: z.number().int().min(0).max(1).optional(),
  target_date: z.string().optional(),
});

export async function GET() {
  const db = getDb();
  await ensureHydratedFromCloud(false, db);
  return NextResponse.json({ profile: getProfile(db) });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = profilePatchSchema.parse(body);
    const db = getDb();
    await ensureHydratedFromCloud(true, db);
    const current = getProfile(db);

    let computedTargetDate = parsed.target_date;
    if (
      !computedTargetDate &&
      (parsed.starting_level || parsed.daily_minutes_goal)
    ) {
      const weeks = getTotalWeeksForLevel(
        parsed.starting_level ?? current.starting_level,
        parsed.daily_minutes_goal ?? current.daily_minutes_goal
      );
      const d = new Date(current.start_date);
      d.setDate(d.getDate() + weeks * 7);
      computedTargetDate = d.toISOString();
    }

    const updated = updateProfile(
      {
        ...parsed,
        ...(computedTargetDate ? { target_date: computedTargetDate } : {}),
      },
      db
    );
    await persistDbToCloud(db);
    return NextResponse.json({ profile: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }
}

