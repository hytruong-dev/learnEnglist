"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  Mic,
  PenTool,
  Play,
  Pause,
  RotateCcw,
  Settings,
  CheckCircle2,
  X,
  FileText,
  Layers,
} from "lucide-react";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { triggerCelebration } from "@/lib/fx";
import type { SkillType } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/", label: "Hôm nay", icon: LayoutDashboard },
  { href: "/foundation", label: "Nhập môn (Số 0)", icon: GraduationCap },
  { href: "/vocab", label: "Từ vựng", icon: BookOpen },
  { href: "/listening", label: "Luyện Nghe", icon: Headphones },
  { href: "/reading", label: "Luyện Đọc", icon: FileText },
  { href: "/speaking", label: "Luyện Nói AI", icon: Mic },
  { href: "/writing", label: "Luyện Viết AI", icon: PenTool },
  { href: "/roadmap", label: "Lộ trình 650", icon: Compass },
  { href: "/settings", label: "Cài đặt", icon: Settings },
];

const PRACTICE_SKILLS = [
  {
    href: "/listening",
    label: "1. Luyện Nghe (Listening)",
    desc: "Có loa đọc chậm 0.75x & bản dịch tiếng Việt",
    icon: Headphones,
    color: "text-sky-700 bg-sky-50 border-sky-200",
  },
  {
    href: "/reading",
    label: "2. Luyện Đọc (Reading)",
    desc: "Ngữ pháp & đọc hiểu giải thích chi tiết",
    icon: FileText,
    color: "text-indigo-700 bg-indigo-50 border-indigo-200",
  },
  {
    href: "/speaking",
    label: "3. Luyện Nói (Speaking AI)",
    desc: "Nghe mẫu, thu âm & AI sửa phát âm",
    icon: Mic,
    color: "text-orange-700 bg-orange-50 border-orange-200",
  },
  {
    href: "/writing",
    label: "4. Luyện Viết (Writing AI)",
    desc: "Viết câu ngắn, email & AI sửa từng lỗi",
    icon: PenTool,
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
];

function inferSkillFromPath(pathname: string): SkillType {
  if (pathname.startsWith("/listening")) return "listening";
  if (pathname.startsWith("/reading")) return "reading";
  if (pathname.startsWith("/speaking")) return "speaking";
  if (pathname.startsWith("/writing")) return "writing";
  return "vocab";
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [skillsSheetOpen, setSkillsSheetOpen] = useState(false);

  // Desktop sidebar timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [headerMeta, setHeaderMeta] = useState<{
    streak: number;
    todayMinutes: number;
    dailyGoal: number;
  }>({
    streak: 0,
    todayMinutes: 0,
    dailyGoal: 150,
  });

  const refreshHeader = async () => {
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setHeaderMeta({
        streak: data.profile?.streak_days ?? 0,
        todayMinutes: data.todayTotalMinutes ?? 0,
        dailyGoal: data.profile?.daily_minutes_goal ?? 150,
      });
    } catch {
      // Ignore transient network errors
    }
  };

  useEffect(() => {
    refreshHeader();
    setSkillsSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const handleSaveTimerSession = async () => {
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    setTimerRunning(false);
    try {
      const skill = inferSkillFromPath(pathname);
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skill,
          minutes: mins,
          notes: `Phiên tập trung (${mins} phút)`,
        }),
      });
      if (res.ok) {
        setElapsedSeconds(0);
        setSavedNotice(`Đã lưu +${mins} phút`);
        triggerCelebration({
          xp: mins * 5,
          label: `Hoàn thành ${mins} phút học!`,
          confetti: true,
          sound: "celebrate",
        });
        await refreshHeader();
        window.setTimeout(() => setSavedNotice(null), 3000);
      }
    } catch {
      // ignore
    }
  };

  const mm = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const ss = String(elapsedSeconds % 60).padStart(2, "0");
  const isPracticeRoute =
    pathname.startsWith("/listening") ||
    pathname.startsWith("/reading") ||
    pathname.startsWith("/speaking") ||
    pathname.startsWith("/writing");

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      <CelebrationOverlay />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-5 py-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-sm">
            650
          </div>
          <div>
            <p className="font-bold text-slate-900 leading-tight">
              TOEIC 650 Studio
            </p>
            <p className="text-xs text-slate-500">Học từ số 0 • 4 Kỹ năng</p>
          </div>
        </div>

        <nav
          className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
          aria-label="Điều hướng chính"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? "bg-teal-50 text-teal-800 border border-teal-200/70"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-teal-600" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Study Timer */}
        <div className="p-4 border-t border-slate-100">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Đồng hồ học tập</span>
              <span className="font-mono-num font-bold text-teal-700">
                {mm}:{ss}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold py-2 px-2"
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Bấm giờ
                  </>
                )}
              </button>
              {elapsedSeconds >= 10 && (
                <button
                  type="button"
                  onClick={handleSaveTimerSession}
                  className="rounded-lg bg-orange-600 text-white text-xs font-semibold py-2 px-2.5"
                >
                  Lưu
                </button>
              )}
              {elapsedSeconds > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setElapsedSeconds(0);
                  }}
                  aria-label="Đặt lại đồng hồ"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-200"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {savedNotice && (
              <p className="mt-2 text-xs text-teal-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {savedNotice}
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Clean Minimal Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="lg:hidden w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-extrabold text-xs">
              650
            </span>
            <span className="font-extrabold text-slate-900 text-sm sm:text-base">
              TOEIC 650
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-mono-num font-bold text-teal-800">
              {headerMeta.todayMinutes}/{headerMeta.dailyGoal} phút
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span className="font-mono-num">{headerMeta.streak}</span>
            </span>

            <Link
              href="/settings"
              aria-label="Cài đặt"
              className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
            >
              <Settings className="w-5 h-5" />
            </Link>
          </div>
        </header>

        <main
          key={pathname}
          className="flex-1 px-4 py-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-5xl w-full mx-auto animate-enter"
        >
          {children}
        </main>
      </div>

      {/* Mobile 4-Skills Clean Bottom Sheet */}
      {skillsSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/45 flex items-end"
          onClick={() => setSkillsSheetOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 pb-8 space-y-3.5 border-t border-slate-200 animate-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-extrabold text-base text-slate-900">
                Chọn phần Luyện thi
              </p>
              <button
                type="button"
                onClick={() => setSkillsSheetOpen(false)}
                aria-label="Đóng"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full bg-slate-100 text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {PRACTICE_SKILLS.map((sk) => {
                const Icon = sk.icon;
                return (
                  <Link
                    key={sk.href}
                    href={sk.href}
                    onClick={() => setSkillsSheetOpen(false)}
                    className="flex items-center gap-3.5 rounded-2xl border border-slate-200 p-4 active:bg-slate-50"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${sk.color}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-base text-slate-900">
                        {sk.label}
                      </p>
                      <p className="text-xs text-slate-600">{sk.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (5 Big, Clear Tabs) */}
      <nav
        aria-label="Thanh điều hướng di động"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center min-h-[52px] rounded-xl text-xs font-bold ${
              pathname === "/" ? "text-teal-700 bg-teal-50" : "text-slate-500"
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mb-0.5" />
            <span>Hôm nay</span>
          </Link>

          <Link
            href="/foundation"
            className={`flex flex-col items-center justify-center min-h-[52px] rounded-xl text-xs font-bold ${
              pathname.startsWith("/foundation")
                ? "text-teal-700 bg-teal-50"
                : "text-slate-500"
            }`}
          >
            <GraduationCap className="w-5 h-5 mb-0.5" />
            <span>Nhập môn</span>
          </Link>

          <Link
            href="/vocab"
            className={`flex flex-col items-center justify-center min-h-[52px] rounded-xl text-xs font-bold ${
              pathname.startsWith("/vocab")
                ? "text-teal-700 bg-teal-50"
                : "text-slate-500"
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" />
            <span>Từ vựng</span>
          </Link>

          <button
            type="button"
            onClick={() => setSkillsSheetOpen(true)}
            className={`flex flex-col items-center justify-center min-h-[52px] rounded-xl text-xs font-bold ${
              isPracticeRoute || skillsSheetOpen
                ? "text-teal-700 bg-teal-50"
                : "text-slate-500"
            }`}
          >
            <Layers className="w-5 h-5 mb-0.5" />
            <span>Luyện thi</span>
          </button>

          <Link
            href="/roadmap"
            className={`flex flex-col items-center justify-center min-h-[52px] rounded-xl text-xs font-bold ${
              pathname.startsWith("/roadmap")
                ? "text-teal-700 bg-teal-50"
                : "text-slate-500"
            }`}
          >
            <Compass className="w-5 h-5 mb-0.5" />
            <span>Lộ trình</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
