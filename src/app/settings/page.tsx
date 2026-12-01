"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  KeyRound,
  Save,
  Settings,
  Smartphone,
  Sparkles,
} from "lucide-react";
import type { StartingLevel, UserProfile } from "@/lib/types";

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [lanIps, setLanIps] = useState<string[]>([]);
  const [port, setPort] = useState("3005");
  const [name, setName] = useState("");
  const [level, setLevel] = useState<StartingLevel>("beginner");
  const [dailyGoal, setDailyGoal] = useState(150);
  const [targetLR, setTargetLR] = useState(650);
  const [targetS, setTargetS] = useState(120);
  const [targetW, setTargetW] = useState(120);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.port) {
      setPort(window.location.port);
    }
    fetch("/api/network-info", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setLanIps(j.lanIps || []))
      .catch(() => {});

    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.profile) {
          setProfile(json.profile);
          setName(json.profile.name);
          setLevel(json.profile.starting_level);
          setDailyGoal(json.profile.daily_minutes_goal);
          setTargetLR(json.profile.target_lr_score);
          setTargetS(json.profile.target_speaking_score);
          setTargetW(json.profile.target_writing_score);
        }
        setAiConfigured(Boolean(json.aiConfigured));
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          starting_level: level,
          daily_minutes_goal: dailyGoal,
          target_lr_score: targetLR,
          target_speaking_score: targetS,
          target_writing_score: targetW,
          onboarding_completed: 1,
        }),
      });
      if (res.ok) {
        setSavedMsg("Đã lưu cài đặt lộ trình thành công!");
        setTimeout(() => setSavedMsg(null), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  if (!profile) {
    return <div className="h-64 rounded-2xl bg-slate-200/70 animate-pulse" />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="w-6 h-6 text-teal-600" /> Cài đặt lộ trình & Hệ thống
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Tùy chỉnh mục tiêu học tập, kiểm tra kết nối Gemini AI và sao lưu dữ liệu học của bạn.
        </p>
      </div>

      {/* Profile Settings Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-slate-900">Hồ sơ & Mục tiêu TOEIC</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Tên hiển thị</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Trình độ khởi điểm</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as StartingLevel)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              <option value="beginner">Mất gốc / Mới bắt đầu (&lt; 300 LR)</option>
              <option value="elementary">Có nền cơ bản (350 – 450 LR)</option>
              <option value="intermediate">Trung bình (500 – 550 LR)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Mục tiêu thời gian mỗi ngày (phút)
            </label>
            <input
              type="number"
              min={30}
              max={360}
              step={15}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono-num"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Mục tiêu Listening & Reading (max 990)
            </label>
            <input
              type="number"
              min={450}
              max={990}
              step={10}
              value={targetLR}
              onChange={(e) => setTargetLR(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono-num"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Mục tiêu Speaking (max 200)
            </label>
            <input
              type="number"
              min={60}
              max={200}
              step={10}
              value={targetS}
              onChange={(e) => setTargetS(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono-num"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Mục tiêu Writing (max 200)
            </label>
            <input
              type="number"
              min={60}
              max={200}
              step={10}
              value={targetW}
              onChange={(e) => setTargetW(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono-num"
            />
          </div>
        </div>

        {savedMsg && (
          <p className="text-xs font-semibold text-teal-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {savedMsg}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5"
          >
            <Save className="w-4 h-4" /> {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      </form>

      {/* Mobile PWA Access Card */}
      <section className="rounded-2xl bg-white border border-teal-200 p-6 space-y-3">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-teal-600" /> Học trên điện thoại mọi lúc (PWA)
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Ứng dụng đã được tối ưu giao diện một tay và hỗ trợ cài đặt ra màn hình chính (như app native trên iPhone & Android).
        </p>

        <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-4 text-xs text-slate-800 space-y-2">
          <p className="font-bold text-teal-900">
            Cách 1: Mở nhanh khi điện thoại và máy tính dùng chung Wi-Fi
          </p>
          {lanIps.length > 0 ? (
            <div className="space-y-1">
              {lanIps.map((ip) => (
                <p key={ip} className="font-mono-num font-bold text-teal-800 bg-white border border-teal-200 rounded-lg px-3 py-1.5 inline-block mr-2">
                  http://{ip}:{port}
                </p>
              ))}
            </div>
          ) : (
            <p className="font-mono-num text-slate-600">
              http://&lt;IP-máy-tính&gt;:{port}
            </p>
          )}
          <ul className="list-disc pl-4 space-y-1 text-slate-700">
            <li>
              <strong>iPhone (Safari):</strong> Mở link trên → bấm nút <strong>Chia sẻ (Share)</strong> → <strong>Thêm vào MH chính (Add to Home Screen)</strong>.
            </li>
            <li>
              <strong>Android (Chrome):</strong> Mở link trên → bấm menu <strong>⋮</strong> → <strong>Cài đặt ứng dụng / Thêm vào màn hình chính</strong>.
            </li>
          </ul>
          <p className="text-[11px] text-slate-600 pt-1">
            <strong>Lưu ý về Micro khi luyện Speaking trên điện thoại:</strong> Trình duyệt điện thoại yêu cầu <code>HTTPS</code> để bật ghi âm khi truy cập qua IP mạng nội bộ. Nếu muốn dùng cả 4G ngoài đường + bật Micro trực tiếp trên điện thoại, bạn có thể đưa app lên <strong>Vercel (miễn phí, có sẵn HTTPS)</strong>!
          </p>
        </div>
      </section>

      {/* Gemini API Key Status Card */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-teal-600" /> Trạng thái Gemini AI
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
              aiConfigured
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {aiConfigured ? "Đã kích hoạt (Live AI)" : "Chế độ Demo (Chưa có Key)"}
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Ứng dụng sử dụng <strong>Gemini 4 Hydrogen</strong> để chấm phát âm Speaking từ file ghi âm, sửa bài Writing chi tiết và sinh đề TOEIC mới; dùng <strong>Gemini 3.8 Flash-Lite TTS</strong> tạo giọng đọc có lưu cache.
        </p>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 space-y-1.5">
          <p className="font-semibold text-slate-900">Cách kích hoạt trên máy của bạn:</p>
          <ol className="list-decimal pl-4 space-y-1">
            <li>
              Tạo API key miễn phí tại{" "}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-teal-700 underline font-medium"
              >
                aistudio.google.com/apikey
              </a>
            </li>
            <li>
              Tạo file <code>.env.local</code> ở thư mục gốc dự án (tham khảo <code>.env.example</code>) với dòng:
              <pre className="mt-1 rounded-lg bg-slate-900 text-teal-300 p-2 font-mono-num">
                GEMINI_API_KEY=AIza...
              </pre>
            </li>
            <li>Khởi động lại server (<code>npm run dev</code>).</li>
          </ol>
        </div>
      </section>

      {/* Backup Card */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Sao lưu dữ liệu học tập</h2>
          <p className="text-xs text-slate-600 mt-1">
            Tải về toàn bộ tiến độ SRS, điểm số và lịch sử làm bài dưới dạng file JSON (CSDL gốc nằm tại <code>data/toeic-studio.db</code>).
          </p>
        </div>
        <a
          href="/api/backup"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold px-4 py-2.5"
        >
          <Download className="w-4 h-4 text-teal-600" /> Tải bản sao lưu (.json)
        </a>
      </section>
    </div>
  );
}

