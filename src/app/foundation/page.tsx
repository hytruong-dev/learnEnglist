"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  MessageCircle,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  BEGINNER_PHRASES,
  FOUNDATION_GRAMMAR,
  FOUNDATION_IPA,
  type IpaSound,
} from "@/lib/foundation-data";
import { playSfx, triggerCelebration } from "@/lib/fx";

export default function FoundationPage() {
  const [tab, setTab] = useState<"ipa" | "grammar" | "phrases">("ipa");
  const [ipaCategory, setIpaCategory] = useState<
    "all" | "vowels" | "diphthongs" | "consonants"
  >("all");
  const [selectedSound, setSelectedSound] = useState<IpaSound>(FOUNDATION_IPA[0]);
  const [rippleKey, setRippleKey] = useState(0);
  const [speechRate, setSpeechRate] = useState<number>(0.75);

  // Grammar lesson & quiz state
  const [activeLessonId, setActiveLessonId] = useState<string>(
    FOUNDATION_GRAMMAR[0].id
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [checkedLessons, setCheckedLessons] = useState<Record<string, boolean>>({});
  const [loggedMsg, setLoggedMsg] = useState<string | null>(null);

  const speak = (text: string, customRate?: number) => {
    setRippleKey((k) => k + 1);
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = customRate ?? speechRate;
    window.speechSynthesis.speak(utter);
  };

  const logMicroMinutes = async (minutes: number, note: string) => {
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skill: "vocab", minutes, notes: note }),
      });
      if (res.ok) {
        triggerCelebration({
          xp: minutes * 3,
          label: `Hoàn thành +${minutes} phút nhập môn!`,
          confetti: true,
          sound: "celebrate",
        });
        setLoggedMsg(`Đã cộng +${minutes} phút vào mục tiêu hôm nay!`);
        setTimeout(() => setLoggedMsg(null), 2800);
      }
    } catch {
      // ignore
    }
  };

  const filteredIpa =
    ipaCategory === "all"
      ? FOUNDATION_IPA
      : FOUNDATION_IPA.filter((s) => s.category === ipaCategory);

  const activeLesson =
    FOUNDATION_GRAMMAR.find((l) => l.id === activeLessonId) ||
    FOUNDATION_GRAMMAR[0];

  const handleCheckGrammarQuiz = async () => {
    setCheckedLessons((prev) => ({ ...prev, [activeLesson.id]: true }));
    await logMicroMinutes(10, `Hoàn thành ${activeLesson.title}`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-teal-700 text-white p-5 sm:p-6 space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-teal-800/80 text-teal-100 px-3 py-1 rounded-full">
          <GraduationCap className="w-3.5 h-3.5" /> Giai đoạn 0 • Dành cho người học từ con số 0
        </span>
        <h1 className="text-xl sm:text-2xl font-bold">
          Nhập môn Tiếng Anh (IPA • Ngữ pháp căn bản • Câu phản xạ)
        </h1>
        <p className="text-xs sm:text-sm text-teal-100 leading-relaxed">
          Chưa biết gì về tiếng Anh hãy bắt đầu tại đây trong 4–6 tuần đầu. Thiết kế nút bấm lớn tối ưu cho điện thoại — rảnh 5–10 phút là mở ra nghe và luyện ngay!
        </p>
      </div>

      {loggedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs sm:text-sm text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {loggedMsg}
        </div>
      )}

      {/* 3 Big Mobile-friendly Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-slate-200/70 p-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => setTab("ipa")}
          className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-colors flex flex-col sm:flex-row items-center justify-center gap-1.5 ${
            tab === "ipa"
              ? "bg-white text-teal-800 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Volume2 className="w-4 h-4 shrink-0" />
          <span>1. Phát âm IPA</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("grammar")}
          className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-colors flex flex-col sm:flex-row items-center justify-center gap-1.5 ${
            tab === "grammar"
              ? "bg-white text-teal-800 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <BookOpenCheck className="w-4 h-4 shrink-0" />
          <span>2. Ngữ pháp 0→A2</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("phrases")}
          className={`py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-colors flex flex-col sm:flex-row items-center justify-center gap-1.5 ${
            tab === "phrases"
              ? "bg-white text-teal-800 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>3. Câu phản xạ</span>
        </button>
      </div>

      {/* TAB 1: IPA SOUND BOARD */}
      {tab === "ipa" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: "Tất cả (20 âm vàng)" },
                { id: "vowels", label: "Nguyên âm đơn" },
                { id: "diphthongs", label: "Nguyên âm đôi" },
                { id: "consonants", label: "Phụ âm hay sai" },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    setIpaCategory(
                      c.id as "all" | "vowels" | "diphthongs" | "consonants"
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    ipaCategory === c.id
                      ? "bg-slate-900 text-white"
                      : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500">Tốc độ đọc:</span>
              {[0.65, 0.75, 1.0].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSpeechRate(r)}
                  className={`px-2.5 py-1 rounded-lg font-mono-num font-semibold ${
                    speechRate === r
                      ? "bg-teal-600 text-white"
                      : "bg-white border border-slate-200 text-slate-700"
                  }`}
                >
                  {r}x
                </button>
              ))}
            </div>
          </div>

          {/* Active Sound Spotlight Card */}
          <div className="rounded-2xl bg-white border-2 border-teal-500 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  {rippleKey > 0 && (
                    <span
                      key={rippleKey}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-2xl border-2 border-teal-500 animate-ripple-ring pointer-events-none"
                    />
                  )}
                  <div className="relative z-10 w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-50 to-teal-100 border border-teal-300 flex items-center justify-center font-mono-num text-2xl font-extrabold text-teal-800 shadow-sm">
                    {selectedSound.symbol}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-teal-700">
                    Đọc gần giống: {selectedSound.vi_approx}
                  </p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">
                    {selectedSound.example_word}{" "}
                    <span className="text-sm font-mono-num font-normal text-slate-500">
                      {selectedSound.example_ipa}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600">
                    Nghĩa: <strong>{selectedSound.example_vi}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSfx("pop");
                  speak(selectedSound.example_word);
                }}
                className="btn-3d-orange w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl text-white font-semibold text-sm px-5 py-3"
              >
                <Volume2 className="w-4 h-4" /> Nghe phát âm mẫu
              </button>
            </div>

            <div className="rounded-xl bg-teal-50/60 border border-teal-100 p-3.5 text-xs sm:text-sm text-slate-800">
              <strong className="text-teal-900">Cách đặt môi & lưỡi:</strong>{" "}
              {selectedSound.mouth_tip_vi}
            </div>
          </div>

          {/* Tap Grid of IPA Symbols */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
            {filteredIpa.map((sound) => {
              const active = selectedSound.id === sound.id;
              return (
                <button
                  key={sound.id}
                  type="button"
                  onClick={() => {
                    setSelectedSound(sound);
                    speak(sound.example_word);
                  }}
                  className={`rounded-xl border p-3.5 text-left transition-colors min-h-[86px] flex flex-col justify-between ${
                    active
                      ? "bg-teal-50 border-teal-600 ring-1 ring-teal-600"
                      : "bg-white border-slate-200 hover:border-teal-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-lg font-extrabold text-teal-800">
                      {sound.symbol}
                    </span>
                    <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {sound.example_word}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {sound.example_vi}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => logMicroMinutes(10, "Luyện phát âm IPA nhập môn")}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Xác nhận đã luyện IPA (+10 phút)
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: ZERO-BASE GRAMMAR */}
      {tab === "grammar" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Lesson Selector */}
          <div className="lg:col-span-4 flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
            {FOUNDATION_GRAMMAR.map((lesson) => {
              const active = activeLesson.id === lesson.id;
              const done = checkedLessons[lesson.id];
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`shrink-0 w-64 lg:w-full text-left rounded-xl p-3.5 border transition-colors ${
                    active
                      ? "bg-teal-50 border-teal-600"
                      : "bg-white border-slate-200 hover:border-teal-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-teal-700">{lesson.level_label}</span>
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </div>
                  <p className="font-bold text-xs sm:text-sm text-slate-900 mt-1">
                    {lesson.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Lesson Content + Mini Quiz */}
          <div className="lg:col-span-8 space-y-4">
            <article className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800">
                {activeLesson.level_label}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {activeLesson.title}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {activeLesson.summary_vi}
              </p>

              <div className="rounded-xl bg-slate-900 text-teal-300 font-mono-num text-xs sm:text-sm p-3.5 font-semibold">
                Công thức: {activeLesson.formula}
              </div>

              <div className="space-y-3">
                {activeLesson.points_vi.map((pt, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5"
                  >
                    <p className="text-sm font-bold text-slate-900">{pt.heading}</p>
                    <p className="text-xs sm:text-sm text-slate-700">{pt.detail}</p>
                    <div className="pt-1 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-teal-800">
                          {pt.example_en}
                        </p>
                        <p className="text-xs text-slate-500">{pt.example_vi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speak(pt.example_en, 0.85)}
                        aria-label="Nghe câu ví dụ"
                        className="p-2 rounded-lg bg-white border border-slate-200 text-teal-700 shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-orange-50 border border-orange-200 p-3.5 text-xs sm:text-sm text-orange-950">
                <strong>Lưu ý tránh mất điểm:</strong> {activeLesson.common_mistake_vi}
              </div>
            </article>

            {/* Interactive Mini-Quiz */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Kiểm tra hiểu bài ngay ({activeLesson.quiz.length} câu)
              </h3>
              {activeLesson.quiz.map((q, idx) => {
                const selected = quizAnswers[q.id];
                const checked = checkedLessons[activeLesson.id];
                return (
                  <div key={q.id} className="space-y-2.5">
                    <p className="text-sm font-semibold text-slate-900">
                      Câu {idx + 1}: {q.prompt}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const isPicked = selected === opt.label;
                        const isRight = checked && opt.label === q.correct;
                        const isWrong = checked && isPicked && opt.label !== q.correct;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [q.id]: opt.label,
                              }))
                            }
                            className={`text-left rounded-xl border px-3 py-2.5 text-sm font-medium min-h-[44px] ${
                              isRight
                                ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold"
                                : isWrong
                                  ? "bg-red-50 border-red-400 text-red-900"
                                  : isPicked
                                    ? "bg-teal-50 border-teal-600 text-teal-900"
                                    : "bg-white border-slate-200 text-slate-700"
                            }`}
                          >
                            <span className="font-mono-num font-bold mr-1.5">
                              {opt.label}.
                            </span>
                            {opt.text}
                          </button>
                        );
                      })}
                    </div>
                    {checked && (
                      <p
                        className={`text-xs font-medium flex items-start gap-1.5 ${
                          selected === q.correct
                            ? "text-emerald-700"
                            : "text-red-700"
                        }`}
                      >
                        {selected === q.correct ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <span>{q.explanation_vi}</span>
                      </p>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleCheckGrammarQuiz}
                className="w-full sm:w-auto rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5"
              >
                Chấm bài & Lưu tiến độ (+10 phút)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BEGINNER PHRASES SHADOWING */}
      {tab === "phrases" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs sm:text-sm text-slate-600">
              Bấm nút loa để nghe chậm 0.75x rồi đọc to nhại theo ngay trên điện thoại.
            </p>
            <button
              type="button"
              onClick={() => logMicroMinutes(10, "Luyện câu phản xạ sơ cấp")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold px-3.5 py-2"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã luyện xong (+10p)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BEGINNER_PHRASES.map((phrase) => (
              <div
                key={phrase.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                      {phrase.category}
                    </span>
                    <p className="text-sm sm:text-base font-bold text-slate-900 mt-1.5">
                      {phrase.en}
                    </p>
                    <p className="text-xs font-mono-num text-slate-500 mt-0.5">
                      {phrase.ipa}
                    </p>
                    <p className="text-xs sm:text-sm text-teal-800 font-medium mt-1">
                      {phrase.vi}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speak(phrase.en, 0.75)}
                      className="inline-flex items-center gap-1 rounded-xl bg-teal-600 text-white text-xs font-semibold px-3 py-2"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> 0.75x
                    </button>
                    <button
                      type="button"
                      onClick={() => speak(phrase.en, 1.0)}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold px-3 py-2"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> 1.0x
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Step Banner */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-700">
          Sau khi học IPA & Ngữ pháp xong, hãy chuyển qua ôn <strong>30 từ vựng Level 0</strong> để ghi nhớ dài hạn!
        </p>
        <Link
          href="/vocab"
          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5"
        >
          Học từ vựng Level 0 <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

