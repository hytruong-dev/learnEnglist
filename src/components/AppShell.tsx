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
  Sparkles,
  CheckCircle2,
  X,
  FileText,
  Layers,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import {
  isSfxEnabled,
  playSfx,
  setSfxEnabled,
  triggerCelebration,
} from "@/lib/fx";
import type { SkillType } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/foundation", label: "Nhập môn (0→A1)", icon: GraduationCap },
  { href: "/roadmap", label: "Lộ trình 650", icon: Compass },
  { href: "/vocab", label: "Từ vựng SRS", icon: BookOpen },
  { href: "/listening", label: "Listening", icon: Headphones },
  { href: "/reading", label: "Reading", icon: FileText },
  { href: "/speaking", label: "Speaking AI", icon: Mic },
  { href: "/writing", label: "Writing AI", icon: PenTool },
  { href: "/settings", label: "Cài đặt", icon: Settings },
];

const PRACTICE_SKILLS = [
  {
    href: "/listening",
    label: "Listening (Part 1–4)",
    desc: "Nghe theo Part & chép chính tả",
    icon: Headphones,
    color: "text-sky-600 bg-sky-50",
  },
  {
    href: "/reading",
    label: "Reading (Part 5–7)",
    desc: "Ngữ pháp & đọc hiểu bấm giờ",
    icon: FileText,
    color: "text-indigo-600 bg-indigo-50",
  },
  {
    href: "/speaking",
    label: "Speaking AI",
    desc: "Thu âm & chấm phát âm 0–200",
    icon: Mic,
    color: "text-orange-600 bg-orange-50",
  },
  {
    href: "/writing",
    label: "Writing AI",
    desc: "Viết câu, Email & sửa lỗi chi tiết",
    icon: PenTool,
    color: "text-emerald-600 bg-emerald-50",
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
  const [sfxOn, setSfxOn] = useState(true);

  useEffect(() => {
    setSfxOn(isSfxEnabled());
  }, []);

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    setSfxEnabled(next);
    if (next) playSfx("pop");
  };

  // Study timer accessible on both desktop sidebar and mobile top bar
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [headerMeta, setHeaderMeta] = useState<{
    streak: number;
    todayMinutes: number;
    dailyGoal: number;
    aiConfigured: boolean;
  }>({
    streak: 0,
    todayMinutes: 0,
    dailyGoal: 150,
    aiConfigured: false,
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
        aiConfigured: Boolean(data.aiConfigured),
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
        setSavedNotice(`+${mins}p`);
        triggerCelebration({
          xp: mins * 5,
          label: `Hoàn thành ${mins} phút tập trung!`,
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
  const progressPct = Math.min(
    100,
    Math.round((headerMeta.todayMinutes / Math.max(1, headerMeta.dailyGoal)) * 100)
  );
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
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-sm tracking-tight">
            650
          </div>
          <div>
            <p className="font-bold text-slate-900 leading-tight">
              TOEIC 650 Studio
            </p>
            <p className="text-xs text-slate-500">Từ số 0 • 4 Kỹ năng AI</p>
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
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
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

        {/* Sidebar Study Timer Card */}
        <div className="p-4 border-t border-slate-100 space-y-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Đồng hồ học tập</span>
              <span className="font-mono-num font-semibold text-teal-700">
                {mm}:{ss}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium py-1.5 px-2 transition-colors"
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Bắt đầu
                  </>
                )}
              </button>
              {elapsedSeconds >= 10 && (
                <button
                  type="button"
                  onClick={handleSaveTimerSession}
                  className="inline-flex items-center justify-center rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium py-1.5 px-2.5 transition-colors"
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
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {savedNotice && (
              <p className="mt-2 text-xs text-teal-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Đã lưu {savedNotice}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-xs px-1">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Sparkles
                className={`w-3.5 h-3.5 ${
                  headerMeta.aiConfigured ? "text-teal-600" : "text-amber-500"
                }`}
              />
              {headerMeta.aiConfigured ? "Gemini AI sẵn sàng" : "AI chế độ Demo"}
            </span>
            <Link
              href="/settings"
              className="text-teal-700 hover:underline font-medium"
            >
              Cấu hình
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Bar (Mobile-optimized with 1-tap Study Timer) */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-3.5 sm:px-6 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link href="/" className="lg:hidden flex items-center gap-2 shrink-0">
              <span className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
                650
              </span>
            </Link>
            <div className="hidden sm:flex items-center gap-3 text-xs text-slate-600">
              <span>Mục tiêu hôm nay:</span>
              <div className="w-28 h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-teal-600 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="font-mono-num font-semibold text-slate-900">
                {headerMeta.todayMinutes}/{headerMeta.dailyGoal}p
              </span>
            </div>
            <div className="sm:hidden text-xs font-mono-num font-bold text-slate-800">
              {headerMeta.todayMinutes}/{headerMeta.dailyGoal}p
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile Compact Timer Pill */}
            <div className="lg:hidden flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2 py-1">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                aria-label={timerRunning ? "Tạm dừng đồng hồ" : "Bắt đầu bấm giờ học"}
                className="inline-flex items-center gap-1 text-xs font-mono-num font-bold text-teal-800 px-1"
              >
                {timerRunning ? (
                  <Pause className="w-3.5 h-3.5 text-teal-700" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-teal-700" />
                )}
                <span>{mm}:{ss}</span>
              </button>
              {elapsedSeconds >= 10 && (
                <button
                  type="button"
                  onClick={handleSaveTimerSession}
                  className="rounded-full bg-orange-600 text-white text-[11px] font-bold px-2 py-0.5"
                >
                  Lưu
                </button>
              )}
              {savedNotice && (
                <span className="text-[11px] font-bold text-emerald-700">
                  {savedNotice}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={toggleSfx}
              aria-label={sfxOn ? "Tắt âm thanh hiệu ứng" : "Bật âm thanh hiệu ứng"}
              title={sfxOn ? "Đang bật âm thanh hiệu ứng" : "Đã tắt âm thanh hiệu ứng"}
              className={`p-2 rounded-lg transition-colors ${
                sfxOn
                  ? "text-teal-700 bg-teal-50/70 hover:bg-teal-100"
                  : "text-slate-400 hover:bg-slate-100"
              }`}
            >
              {sfxOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-semibold">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span className="font-mono-num">{headerMeta.streak}</span>
            </div>

            <Link
              href="/settings"
              aria-label="Cài đặt"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </header>

        <main
          key={pathname}
          className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-6xl w-full mx-auto animate-enter"
        >
          {children}
        </main>
      </div>

      {/* Mobile 4-Skills Bottom Sheet */}
      {skillsSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] flex items-end"
          onClick={() => setSkillsSheetOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 pb-8 space-y-4 border-t border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-base text-slate-900">
                  Chọn kỹ năng luyện thi TOEIC
                </p>
                <p className="text-xs text-slate-500">
                  Luyện từng phần Nghe – Đọc – Nói – Viết có AI chấm chữa
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSkillsSheetOpen(false)}
                aria-label="Đóng"
                className="p-2 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {PRACTICE_SKILLS.map((sk) => {
                const Icon = sk.icon;
                return (
                  <Link
                    key={sk.href}
                    href={sk.href}
                    onClick={() => setSkillsSheetOpen(false)}
                    className="flex items-center gap-3.5 rounded-2xl border border-slate-200 p-3.5 hover:border-teal-400 active:bg-slate-50"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${sk.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {sk.label}
                      </p>
                      <p className="text-xs text-slate-500">{sk.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Thumb-Friendly Bottom Navigation Bar (5 Tabs) */}
      <nav
        aria-label="Thanh điều hướng di động"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl min-h-[48px] text-[11px] font-semibold ${
              pathname === "/" ? "text-teal-700 bg-teal-50/70" : "text-slate-500"
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mb-0.5" />
            <span>Hôm nay</span>
          </Link>

          <Link
            href="/foundation"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl min-h-[48px] text-[11px] font-semibold ${
              pathname.startsWith("/foundation")
                ? "text-teal-700 bg-teal-50/70"
                : "text-slate-500"
            }`}
          >
            <GraduationCap className="w-5 h-5 mb-0.5" />
            <span>Nhập môn</span>
          </Link>

          <Link
            href="/vocab"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl min-h-[48px] text-[11px] font-semibold ${
              pathname.startsWith("/vocab")
                ? "text-teal-700 bg-teal-50/70"
                : "text-slate-500"
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" />
            <span>Từ vựng</span>
          </Link>

          <button
            type="button"
            onClick={() => setSkillsSheetOpen(true)}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl min-h-[48px] text-[11px] font-semibold ${
              isPracticeRoute || skillsSheetOpen
                ? "text-teal-700 bg-teal-50/70"
                : "text-slate-500"
            }`}
          >
            <Layers className="w-5 h-5 mb-0.5" />
            <span>4 Kỹ năng</span>
          </button>

          <Link
            href="/roadmap"
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl min-h-[48px] text-[11px] font-semibold ${
              pathname.startsWith("/roadmap")
                ? "text-teal-700 bg-teal-50/70"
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
