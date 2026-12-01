"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  GraduationCap,
  Headphones,
  Mic,
  PenTool,
} from "lucide-react";
import type {
  DailyBlock,
  StartingLevel,
  UserProfile,
} from "@/lib/types";
import type { RoadmapSummary } from "@/lib/roadmap";
import { triggerCelebration } from "@/lib/fx";

interface DashboardPayload {
  profile: UserProfile;
  roadmap: RoadmapSummary;
  dailyPlan: DailyBlock[];
  todayTotalMinutes: number;
  vocabStats: { total: number; due: number; mastered: number };
}

const LEVEL_OPTIONS: {
  id: StartingLevel;
  title: string;
  estimate: string;
}[] = [
  {
    id: "beginner",
    title: "Học từ con số 0 (Chưa biết gì)",
    estimate: "Lộ trình 8 tháng • Học từ Phát âm & Từ cơ bản",
  },
  {
    id: "elementary",
    title: "Đã có nền cơ bản (350 – 450)",
    estimate: "Lộ trình 4.5 tháng • Học từ vựng & từng Part",
  },
  {
    id: "intermediate",
    title: "Mức trung bình (500 – 550)",
    estimate: "Lộ trình 2.5 tháng • Luyện tốc độ & AI chấm bài",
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
          label: "Sẵn sàng chinh phục TOEIC 650!",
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
      <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
        <div className="h-40 rounded-3xl bg-slate-200/70" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 rounded-2xl bg-slate-200/70" />
          <div className="h-24 rounded-2xl bg-slate-200/70" />
        </div>
        <div className="h-64 rounded-3xl bg-slate-200/70" />
      </div>
    );
  }

  const { profile, roadmap, dailyPlan, todayTotalMinutes, vocabStats } = data;
  const estLR = profile.est_listening + profile.est_reading;
  const todayPct = Math.min(
    100,
    Math.round((todayTotalMinutes / Math.max(1, profile.daily_minutes_goal)) * 100)
  );
  const isBeginnerPhase0 =
    profile.starting_level === "beginner" && roadmap.current_week <= 6;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* First-time Simple Setup */}
      {profile.onboarding_completed === 0 && (
        <section className="rounded-3xl border-2 border-teal-500 bg-white p-5 space-y-4 shadow-sm">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Chọn điểm bắt đầu của bạn
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Chỉ cần chọn 1 lần — bạn có thể đổi lại bất cứ lúc nào ở Cài đặt.
            </p>
          </div>

          <div className="space-y-2.5">
            {LEVEL_OPTIONS.map((opt) => {
              const active = selectedLevel === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedLevel(opt.id)}
                  className={`w-full text-left rounded-2xl p-4 border transition-colors ${
                    active
                      ? "border-teal-600 bg-teal-50 ring-1 ring-teal-600"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <p className="font-bold text-base text-slate-900">{opt.title}</p>
                  <p className="text-xs text-teal-800 font-medium mt-0.5">
                    {opt.estimate}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { mins: 120, label: "2 giờ/ngày" },
              { mins: 150, label: "2.5 giờ/ngày" },
              { mins: 180, label: "3 giờ/ngày" },
            ].map((g) => (
              <button
                key={g.mins}
                type="button"
                onClick={() => setDailyGoal(g.mins)}
                className={`min-h-[44px] rounded-xl text-xs font-bold ${
                  dailyGoal === g.mins
                    ? "bg-teal-600 text-white"
                    : "bg-slate-100 text-slate-700"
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
            className="btn-3d-orange w-full min-h-[52px] rounded-2xl text-white text-base font-bold flex items-center justify-center gap-2"
          >
            {savingOnboarding ? "Đang lưu..." : "Bắt đầu học ngay"}
            <ArrowRight className="w-5 h-5" />
          </button>
        </section>
      )}

      {/* 1. Primary Action Hero Card */}
      <section className="rounded-3xl bg-gradient-to-br from-teal-700 to-emerald-800 text-white p-6 space-y-4 shadow-md">
        <div className="flex items-center justify-between text-xs font-semibold text-teal-100">
          <span>
            Tuần {roadmap.current_week}/{roadmap.total_weeks} ({roadmap.estimated_months})
          </span>
          <Link href="/roadmap" className="underline">
            Xem lộ trình
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold leading-snug">
            {isBeginnerPhase0
              ? "Bước 1: Học Phát Âm & Từ Cơ Bản"
              : "Kế Hoạch Học Hôm Nay"}
          </h1>
          <p className="text-sm text-teal-100 mt-1">
            Đã học hôm nay:{" "}
            <strong className="text-white font-mono-num">
              {todayTotalMinutes} / {profile.daily_minutes_goal} phút
            </strong>
          </p>
        </div>

        <div className="h-3 rounded-full bg-teal-950/50 overflow-hidden">
          <div
            className="h-full bg-orange-400 rounded-full progress-shimmer transition-all"
            style={{ width: `${Math.max(4, todayPct)}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <Link
            href={isBeginnerPhase0 ? "/foundation" : "/vocab"}
            className="btn-3d-orange min-h-[50px] rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2 px-4"
          >
            <GraduationCap className="w-5 h-5 shrink-0" />
            <span>{isBeginnerPhase0 ? "Học Nhập môn (Số 0)" : "Vào học ngay"}</span>
          </Link>

          <Link
            href="/vocab"
            className="btn-3d-surface min-h-[50px] rounded-2xl bg-white text-teal-900 font-bold text-base flex items-center justify-center gap-2 px-4"
          >
            <BookOpen className="w-5 h-5 text-teal-600 shrink-0" />
            <span>Học {vocabStats.due} từ vựng</span>
          </Link>
        </div>
      </section>

      {/* 2. Clean 2x2 Score Overview */}
      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">Nghe & Đọc (LR)</p>
          <p className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">
            {estLR}{" "}
            <span className="text-xs font-normal text-slate-400">
              / {profile.target_lr_score}
            </span>
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">Từ đã thuộc</p>
          <p className="text-2xl font-extrabold font-mono-num text-teal-700 mt-1">
            {vocabStats.mastered}{" "}
            <span className="text-xs font-normal text-slate-400">
              / {vocabStats.total} từ
            </span>
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">Nói AI (Speaking)</p>
          <p className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">
            {profile.est_speaking}{" "}
            <span className="text-xs font-normal text-slate-400">
              / {profile.target_speaking_score}
            </span>
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">Viết AI (Writing)</p>
          <p className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">
            {profile.est_writing}{" "}
            <span className="text-xs font-normal text-slate-400">
              / {profile.target_writing_score}
            </span>
          </p>
        </div>
      </section>

      {/* 3. Simple Step-by-Step Daily Checklist */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 px-1">
          Các phần học mỗi ngày (Chạm để mở)
        </h2>

        {isBeginnerPhase0 && (
          <Link
            href="/foundation"
            className="flex items-center justify-between gap-3 rounded-2xl bg-teal-50 border-2 border-teal-500 p-4 active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-base text-slate-900">
                  0. Nhập môn từ con số 0
                </p>
                <p className="text-xs text-teal-800 font-medium">
                  Phát âm IPA + 6 bài Ngữ pháp dễ hiểu
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-teal-700 shrink-0" />
          </Link>
        )}

        {dailyPlan.map((block) => {
          const done = block.completed_minutes >= block.target_minutes;
          return (
            <Link
              key={block.id}
              href={block.href}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-4 bg-white active:scale-[0.99] transition-transform ${
                done ? "border-emerald-400 bg-emerald-50/30" : "border-slate-200"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                  <SkillIcon skill={block.skill} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-sm sm:text-base text-slate-900 truncate">
                      {block.order}. {block.title}
                    </p>
                    {done && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-mono-num mt-0.5">
                    Đã học {block.completed_minutes}/{block.target_minutes} phút
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-xl bg-teal-50 text-teal-800 text-xs font-bold px-3 py-2">
                Học
              </span>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
