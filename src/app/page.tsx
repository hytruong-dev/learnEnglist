"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  GraduationCap,
  Headphones,
  Mic,
  PenTool,
  Smartphone,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import type {
  DailyBlock,
  StartingLevel,
  UserProfile,
} from "@/lib/types";
import type { RoadmapSummary } from "@/lib/roadmap";
import { HeroCube3D } from "@/components/HeroCube3D";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { triggerCelebration } from "@/lib/fx";

interface DashboardPayload {
  profile: UserProfile;
  roadmap: RoadmapSummary;
  dailyPlan: DailyBlock[];
  todayTotalMinutes: number;
  last7Days: { date: string; label: string; minutes: number }[];
  vocabStats: { total: number; due: number; mastered: number };
  aiConfigured: boolean;
}

const LEVEL_OPTIONS: {
  id: StartingLevel;
  title: string;
  desc: string;
  estimate: string;
}[] = [
  {
    id: "beginner",
    title: "Từ con số 0 / Chưa biết gì (Khuyên chọn)",
    desc: "Bắt đầu từ Giai đoạn 0: học bảng IPA, 6 bài ngữ pháp căn bản và từ vựng Level 0.",
    estimate: "~7 – 8.5 tháng (2.5–3h/ngày)",
  },
  {
    id: "elementary",
    title: "Có nền cơ bản (350 – 450 LR)",
    desc: "Bứt tốc từ vựng công sở, kỹ năng nghe Part 3–4 và viết/nói có khung.",
    estimate: "~4.5 – 5 tháng (2.5h/ngày)",
  },
  {
    id: "intermediate",
    title: "Trung bình (500 – 550 LR)",
    desc: "Tối ưu tốc độ đọc Part 5–7, luyện sâu Speaking & Writing 120+.",
    estimate: "~2.5 – 3 tháng (2.5h/ngày)",
  },
];

function SkillIcon({ skill }: { skill: DailyBlock["skill"] }) {
  switch (skill) {
    case "vocab":
      return <BookOpen className="w-5 h-5 text-teal-600" />;
    case "listening":
      return <Headphones className="w-5 h-5 text-sky-600" />;
    case "reading":
      return <FileText className="w-5 h-5 text-indigo-600" />;
    case "speaking":
      return <Mic className="w-5 h-5 text-orange-600" />;
    case "writing":
      return <PenTool className="w-5 h-5 text-emerald-600" />;
  }
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  // Onboarding state (defaults to complete beginner)
  const [selectedLevel, setSelectedLevel] = useState<StartingLevel>("beginner");
  const [dailyGoal, setDailyGoal] = useState<number>(150);
  const [savingOnboarding, setSavingOnboarding] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as DashboardPayload;
        setData(json);
        setSelectedLevel(json.profile.starting_level);
        setDailyGoal(json.profile.daily_minutes_goal);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCompleteOnboarding = async () => {
    setSavingOnboarding(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          starting_level: selectedLevel,
          daily_minutes_goal: dailyGoal,
          onboarding_completed: 1,
        }),
      });
      if (res.ok) {
        triggerCelebration({
          xp: 50,
          label: "Khởi động hành trình TOEIC 650!",
          confetti: true,
          sound: "celebrate",
        });
        await loadDashboard();
      }
    } finally {
      setSavingOnboarding(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-slate-200/70" />
      </div>
    );
  }

  const { profile, roadmap, dailyPlan, todayTotalMinutes, last7Days, vocabStats } = data;
  const estLR = profile.est_listening + profile.est_reading;
  const lrProgress = Math.min(100, Math.round((estLR / profile.target_lr_score) * 100));
  const maxDayMins = Math.max(
    profile.daily_minutes_goal,
    ...last7Days.map((d) => d.minutes),
    60
  );

  return (
    <div className="space-y-6">
      {/* Onboarding Setup Card if first time */}
      {profile.onboarding_completed === 0 && (
        <section className="rounded-2xl border-2 border-teal-500 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" /> Thiết lập lộ trình cá nhân
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
                Chào mừng bạn đến với TOEIC 650 Studio!
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Chọn trình độ hiện tại và thời lượng học mỗi ngày (2–3 tiếng) để hệ thống tự tính số tuần và lịch học 4 kỹ năng cho bạn.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {LEVEL_OPTIONS.map((opt) => {
              const active = selectedLevel === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedLevel(opt.id)}
                  className={`text-left rounded-xl p-4 border transition-colors ${
                    active
                      ? "border-teal-600 bg-teal-50/70 ring-1 ring-teal-600"
                      : "border-slate-200 hover:border-teal-300 bg-white"
                  }`}
                >
                  <p className="font-semibold text-sm text-slate-900">{opt.title}</p>
                  <p className="text-xs text-slate-600 mt-1">{opt.desc}</p>
                  <p className="text-xs font-semibold text-teal-700 mt-2">
                    Dự kiến: {opt.estimate}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-slate-700">
                Thời gian học mỗi ngày:
              </span>
              {[
                { mins: 120, label: "2 giờ (120p)" },
                { mins: 150, label: "2.5 giờ (150p)" },
                { mins: 180, label: "3 giờ (180p)" },
              ].map((g) => (
                <button
                  key={g.mins}
                  type="button"
                  onClick={() => setDailyGoal(g.mins)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    dailyGoal === g.mins
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={savingOnboarding}
              onClick={handleCompleteOnboarding}
              className="btn-3d-orange inline-flex items-center gap-2 rounded-xl text-white text-sm font-semibold px-5 py-2.5"
            >
              {savingOnboarding ? "Đang tạo lộ trình..." : "Bắt đầu lộ trình TOEIC 650"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Hero Header with Interactive 3D Rotating TOEIC Cube */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-700 via-teal-700 to-emerald-800 text-white p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5 shadow-lg shadow-teal-900/15">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-teal-400/20 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -bottom-14 w-48 h-48 rounded-full bg-orange-400/15 blur-2xl"
        />

        <div className="relative z-10 flex items-center gap-5">
          <HeroCube3D currentScore={estLR} />
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-100 bg-teal-900/50 border border-teal-400/30 px-3 py-1 rounded-full">
              <Compass className="w-3.5 h-3.5" />
              Tuần {roadmap.current_week} / {roadmap.total_weeks} • Dự kiến{" "}
              {roadmap.estimated_months}
            </div>
            <h1 className="text-xl sm:text-3xl font-bold tracking-tight">
              Luyện thi TOEIC 650 — 4 Kỹ Năng
            </h1>
            <p className="text-xs sm:text-sm text-teal-100 max-w-xl">
              Mục tiêu hôm nay:{" "}
              <strong className="text-white font-mono-num">
                {todayTotalMinutes} / {profile.daily_minutes_goal} phút
              </strong>{" "}
              • Bạn đang có{" "}
              <strong className="text-white font-mono-num">{vocabStats.due}</strong>{" "}
              từ vựng đến hạn ôn SRS. (Chạm khối 3D để xoay nhanh!)
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2.5 shrink-0">
          <Link
            href="/foundation"
            className="btn-3d-orange inline-flex items-center gap-2 rounded-xl text-white text-sm font-semibold px-4 py-2.5"
          >
            <GraduationCap className="w-4 h-4" /> Nhập môn từ số 0
          </Link>
          <Link
            href="/vocab"
            className="btn-3d-surface inline-flex items-center gap-2 rounded-xl bg-white text-teal-800 hover:bg-teal-50 text-sm font-semibold px-4 py-2.5"
          >
            <BookOpen className="w-4 h-4" /> Ôn {vocabStats.due} từ SRS
          </Link>
        </div>
      </section>

      {/* Mobile Micro-Study Quick Strip (5-10 min sessions anytime) */}
      <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-teal-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Rảnh 5 – 10 phút trên điện thoại? Học nhanh ngay:
            </h2>
          </div>
          <Link
            href="/settings"
            className="text-xs font-semibold text-teal-700 hover:underline shrink-0"
          >
            Cài lên ĐT
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <Link
            href="/foundation"
            className="rounded-xl border border-teal-200 bg-teal-50/60 hover:bg-teal-100/70 p-3 space-y-1 transition-colors"
          >
            <span className="text-[11px] font-bold text-teal-700">10 PHÚT • SỐ 0</span>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              Nghe IPA & Ngữ pháp gốc
            </p>
          </Link>
          <Link
            href="/vocab"
            className="rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/60 p-3 space-y-1 transition-colors"
          >
            <span className="text-[11px] font-bold text-indigo-700">5 PHÚT • LEVEL 0</span>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              Lật 10 thẻ từ vựng cơ bản
            </p>
          </Link>
          <Link
            href="/listening"
            className="rounded-xl border border-sky-200 bg-sky-50/50 hover:bg-sky-100/60 p-3 space-y-1 transition-colors"
          >
            <span className="text-[11px] font-bold text-sky-700">10 PHÚT • NGHE 0.75x</span>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              Nghe 1 đoạn ngắn Part 1–2
            </p>
          </Link>
          <Link
            href="/speaking"
            className="rounded-xl border border-orange-200 bg-orange-50/50 hover:bg-orange-100/60 p-3 space-y-1 transition-colors"
          >
            <span className="text-[11px] font-bold text-orange-700">5 PHÚT • THU ÂM</span>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              Đọc to 1 đoạn & AI chấm âm
            </p>
          </Link>
        </div>
      </section>

      {/* 4 Interactive 3D Tilt KPI Score Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Tilt3DCard className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Ước lượng LR</span>
            <Target className="w-4 h-4 text-teal-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {estLR}
            </span>
            <span className="text-xs text-slate-500 font-mono-num">
              / {profile.target_lr_score}
            </span>
          </div>
          <div className="mt-3 h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full progress-shimmer"
              style={{ width: `${lrProgress}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono-num">
            L: {profile.est_listening} • R: {profile.est_reading}
          </p>
        </Tilt3DCard>

        <Tilt3DCard className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Speaking AI</span>
            <Mic className="w-4 h-4 text-orange-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {profile.est_speaking}
            </span>
            <span className="text-xs text-slate-500 font-mono-num">
              / {profile.target_speaking_score}
            </span>
          </div>
          <div className="mt-3 h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full progress-shimmer"
              style={{
                width: `${Math.min(
                  100,
                  Math.round(
                    (profile.est_speaking / profile.target_speaking_score) * 100
                  )
                )}%`,
              }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Thang ETS 0–200 (mục tiêu 120+)
          </p>
        </Tilt3DCard>

        <Tilt3DCard className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Writing AI</span>
            <PenTool className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {profile.est_writing}
            </span>
            <span className="text-xs text-slate-500 font-mono-num">
              / {profile.target_writing_score}
            </span>
          </div>
          <div className="mt-3 h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full progress-shimmer"
              style={{
                width: `${Math.min(
                  100,
                  Math.round(
                    (profile.est_writing / profile.target_writing_score) * 100
                  )
                )}%`,
              }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Thang ETS 0–200 (mục tiêu 120+)
          </p>
        </Tilt3DCard>

        <Tilt3DCard className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Từ vựng SRS</span>
            <BookOpen className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold font-mono-num text-slate-900">
              {vocabStats.mastered}
            </span>
            <span className="text-xs text-slate-500 font-mono-num">
              / {vocabStats.total} từ
            </span>
          </div>
          <p className="text-xs text-orange-700 font-semibold mt-3">
            {vocabStats.due} thẻ cần ôn hôm nay
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Thuật toán lặp lại ngắt quãng SM-2
          </p>
        </Tilt3DCard>
      </section>

      {/* Main Grid: Daily Study Plan + 7-day Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily 2-3h Plan */}
        <section className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Kế hoạch học hôm nay ({profile.daily_minutes_goal} phút)
              </h2>
              <p className="text-xs text-slate-500">
                Hoàn thành đều 5 chặng mỗi ngày để phát triển đồng bộ Nghe – Nói – Đọc – Viết.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono-num font-semibold text-teal-700 bg-teal-50 px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5" /> {todayTotalMinutes}/
              {profile.daily_minutes_goal}p
            </span>
          </div>

          <div className="space-y-3">
            {dailyPlan.map((block) => {
              const done = block.completed_minutes >= block.target_minutes;
              const pct = Math.min(
                100,
                Math.round((block.completed_minutes / block.target_minutes) * 100)
              );
              return (
                <Link
                  key={block.id}
                  href={block.href}
                  className={`block rounded-xl border p-4 transition-colors ${
                    done
                      ? "border-teal-200 bg-teal-50/40"
                      : "border-slate-200 hover:border-teal-400 hover:bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                        <SkillIcon skill={block.skill} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm text-slate-900">
                            {block.order}. {block.title}
                          </h3>
                          {done && (
                            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {block.subtitle}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Mẹo: {block.tips_vi}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0">
                      <span className="font-mono-num text-xs font-semibold text-slate-900">
                        {block.completed_minutes}/{block.target_minutes}p
                      </span>
                      <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                        Học ngay <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 7-day Progress + AI Status */}
        <div className="space-y-6">
          <section className="rounded-2xl bg-white border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Nhịp độ 7 ngày qua
                </h2>
                <p className="text-xs text-slate-500">Số phút học ghi nhận mỗi ngày</p>
              </div>
              <TrendingUp className="w-4 h-4 text-teal-600" />
            </div>

            <div className="h-44 flex items-end justify-between gap-2 pt-4">
              {last7Days.map((day) => {
                const heightPct = Math.max(
                  6,
                  Math.round((day.minutes / maxDayMins) * 100)
                );
                const metGoal = day.minutes >= profile.daily_minutes_goal;
                return (
                  <div
                    key={day.date}
                    className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <span className="text-[11px] font-mono-num text-slate-500">
                      {day.minutes > 0 ? `${day.minutes}p` : "0"}
                    </span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-lg transition-all ${
                          metGoal
                            ? "bg-teal-600"
                            : day.minutes > 0
                              ? "bg-teal-300"
                              : "bg-slate-100"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles
                className={`w-4 h-4 ${
                  data.aiConfigured ? "text-teal-600" : "text-amber-500"
                }`}
              />
              <h2 className="text-sm font-bold text-slate-900">
                Trợ lý chấm thi Gemini AI
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {data.aiConfigured
                ? "GEMINI_API_KEY đã được kích hoạt. Bạn có thể thu âm Speaking để chấm phát âm, nộp Writing sửa chi tiết từng câu, tạo đề TOEIC mới và nghe giọng TTS tự nhiên."
                : "Đang chạy chế độ Demo cục bộ. Hãy thêm GEMINI_API_KEY vào file .env.local để bật chấm phát âm Speaking, sửa bài Writing chuyên sâu và tạo đề mới không giới hạn."}
            </p>
            <div className="flex gap-2">
              <Link
                href="/speaking"
                className="flex-1 text-center rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold py-2 transition-colors"
              >
                Luyện Speaking
              </Link>
              <Link
                href="/writing"
                className="flex-1 text-center rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-800 text-xs font-semibold py-2 transition-colors"
              >
                Luyện Writing
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
