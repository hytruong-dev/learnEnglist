import { NextResponse } from "next/server";
import {
  getDb,
  getLast7DaysMinutes,
  getProfile,
  getTodayMinutesBySkill,
  listPracticeAttempts,
  listSwSubmissions,
  listVocab,
} from "@/lib/db";
import { ensureHydratedFromCloud, isCloudSyncEnabled } from "@/lib/cloud-store";
import { isGeminiConfigured } from "@/lib/gemini";
import { buildDailyPlan, buildRoadmap } from "@/lib/roadmap";
import { getMasteryStatus } from "@/lib/srs";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    await ensureHydratedFromCloud(false, db);
    const profile = getProfile(db);
    const todayBySkill = getTodayMinutesBySkill(db);
    const dailyPlan = buildDailyPlan(profile.daily_minutes_goal, todayBySkill);
    const roadmap = buildRoadmap(
      profile.starting_level,
      profile.daily_minutes_goal,
      profile.start_date
    );
    const last7Days = getLast7DaysMinutes(db);

    const allVocab = listVocab({}, db);
    const nowIso = new Date().toISOString();
    const dueVocabCount = allVocab.filter(
      (v) => v.next_review_at <= nowIso
    ).length;
    const masteredVocabCount = allVocab.filter(
      (v) => v.repetitions >= 1 || getMasteryStatus(v) === "mastered"
    ).length;

    const todayTotalMinutes = Object.values(todayBySkill).reduce(
      (sum, m) => sum + (m || 0),
      0
    );

    const recentAttempts = listPracticeAttempts(undefined, db).slice(0, 6);
    const recentSpeaking = listSwSubmissions("speaking", db).slice(0, 3);
    const recentWriting = listSwSubmissions("writing", db).slice(0, 3);

    return NextResponse.json({
      profile,
      roadmap,
      dailyPlan,
      todayTotalMinutes,
      last7Days,
      vocabStats: {
        total: allVocab.length,
        due: dueVocabCount,
        mastered: masteredVocabCount,
      },
      recentAttempts,
      recentSpeaking,
      recentWriting,
      aiConfigured: isGeminiConfigured(),
      cloudEnabled: isCloudSyncEnabled(),
    });
  } catch (error) {
    console.error("Dashboard GET error:", error);
    return NextResponse.json(
      { error: "Không thể tải dữ liệu bảng điều khiển." },
      { status: 500 }
    );
  }
}

