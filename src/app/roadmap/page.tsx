"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Clock,
  Target,
} from "lucide-react";
import type { RoadmapSummary } from "@/lib/roadmap";
import type { StartingLevel, UserProfile } from "@/lib/types";

const LEVEL_LABELS: Record<StartingLevel, string> = {
  beginner: "Mất gốc / Mới bắt đầu (<300 LR)",
  elementary: "Có nền cơ bản (350–450 LR)",
  intermediate: "Trung bình (500–550 LR)",
};

export default function RoadmapPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapSummary | null>(null);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    const res = await fetch("/api/dashboard", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setProfile(json.profile);
      setRoadmap(json.roadmap);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updatePlanSettings = async (
    level: StartingLevel,
    dailyMinutes: number
  ) => {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          starting_level: level,
          daily_minutes_goal: dailyMinutes,
        }),
      });
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  if (!profile || !roadmap) {
    return <div className="h-64 rounded-2xl bg-slate-200/70 animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-1 rounded-full">
            <Compass className="w-3.5 h-3.5" /> Lộ trình cá nhân hóa 4 kỹ năng
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">
            Hành trình chinh phục TOEIC 650+ (LR & SW)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tổng thời gian dự kiến:{" "}
            <strong className="text-teal-700">
              {roadmap.total_weeks} tuần ({roadmap.estimated_months})
            </strong>{" "}
            với nhịp học {profile.daily_minutes_goal} phút/ngày.
          </p>
        </div>

        {/* Quick Level / Daily Goal Switcher */}
        <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-wrap items-center gap-2">
          <select
            aria-label="Chọn trình độ khởi điểm"
            value={profile.starting_level}
            disabled={saving}
            onChange={(e) =>
              updatePlanSettings(
                e.target.value as StartingLevel,
                profile.daily_minutes_goal
              )
            }
            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800"
          >
            {(Object.keys(LEVEL_LABELS) as StartingLevel[]).map((lvl) => (
              <option key={lvl} value={lvl}>
                {LEVEL_LABELS[lvl]}
              </option>
            ))}
          </select>

          <select
            aria-label="Chọn thời lượng học mỗi ngày"
            value={profile.daily_minutes_goal}
            disabled={saving}
            onChange={(e) =>
              updatePlanSettings(
                profile.starting_level,
                Number(e.target.value)
              )
            }
            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800"
          >
            <option value={120}>2 giờ / ngày (120p)</option>
            <option value={150}>2.5 giờ / ngày (150p)</option>
            <option value={180}>3 giờ / ngày (180p)</option>
          </select>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Tiến độ hiện tại</p>
            <p className="font-bold text-slate-900 font-mono-num">
              Tuần {roadmap.current_week} / {roadmap.total_weeks}
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Cam kết mỗi ngày</p>
            <p className="font-bold text-slate-900 font-mono-num">
              {profile.daily_minutes_goal} phút (~{(profile.daily_minutes_goal / 60).toFixed(1)}h)
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Chuẩn đầu ra 4 kỹ năng</p>
            <p className="font-bold text-slate-900 font-mono-num">
              LR {profile.target_lr_score}+ • S {profile.target_speaking_score}+ • W{" "}
              {profile.target_writing_score}+
            </p>
          </div>
        </div>
      </div>

      {/* 3 Phases Timeline */}
      <div className="space-y-5">
        {roadmap.phases.map((phase) => {
          const isCurrent =
            roadmap.current_week >= phase.start_week &&
            roadmap.current_week <= phase.end_week;
          const isPast = roadmap.current_week > phase.end_week;
          return (
            <section
              key={phase.id}
              className={`rounded-2xl bg-white border p-6 space-y-4 ${
                isCurrent
                  ? "border-teal-500 ring-1 ring-teal-500/30"
                  : "border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isCurrent
                          ? "bg-teal-600 text-white"
                          : isPast
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {phase.weeks_range}
                    </span>
                    {isCurrent && (
                      <span className="text-xs font-semibold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full">
                        Đang học giai đoạn này
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mt-2">
                    {phase.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">{phase.focus_vi}</p>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-right shrink-0">
                  <p className="text-xs text-slate-500">Mục tiêu cuối giai đoạn</p>
                  <p className="text-sm font-bold text-teal-800 font-mono-num">
                    LR {phase.target_lr}
                  </p>
                  <p className="text-xs font-medium text-slate-700 font-mono-num">
                    {phase.target_sw}
                  </p>
                </div>
              </div>

              {/* Milestones */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {phase.milestones.map((m, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-teal-50/50 border border-teal-100 p-3 flex items-start gap-2 text-xs text-slate-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </div>
                ))}
              </div>

              {/* Sample Weekly Breakdown Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold">Mốc tuần</th>
                      <th className="py-2.5 px-3 font-semibold">Chủ điểm</th>
                      <th className="py-2.5 px-3 font-semibold">Listening</th>
                      <th className="py-2.5 px-3 font-semibold">Reading</th>
                      <th className="py-2.5 px-3 font-semibold">Speaking & Writing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {phase.weekly_breakdown.map((w) => (
                      <tr key={w.week} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3 font-mono-num font-semibold text-teal-700 whitespace-nowrap">
                          Tuần {w.week}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          {w.theme}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{w.listening}</td>
                        <td className="py-2.5 px-3 text-slate-600">{w.reading}</td>
                        <td className="py-2.5 px-3 text-slate-600">
                          {w.speaking_writing}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
        >
          Quay lại kế hoạch học hôm nay <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

