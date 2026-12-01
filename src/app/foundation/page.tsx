"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  BEGINNER_PHRASES,
  FOUNDATION_GRAMMAR,
  FOUNDATION_IPA,
  type IpaSound,
} from "@/lib/foundation-data";
import { triggerCelebration } from "@/lib/fx";
import { SpeakerButton, speakEnglish } from "@/lib/speak";

export default function FoundationPage() {
  const [tab, setTab] = useState<"ipa" | "grammar" | "phrases">("ipa");
  const [selectedSound, setSelectedSound] = useState<IpaSound>(FOUNDATION_IPA[0]);
  const [rippleKey, setRippleKey] = useState(0);

  // Grammar lesson & quiz state
  const [activeLessonId, setActiveLessonId] = useState<string>(
    FOUNDATION_GRAMMAR[0].id
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [checkedLessons, setCheckedLessons] = useState<Record<string, boolean>>({});
  const [loggedMsg, setLoggedMsg] = useState<string | null>(null);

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
          label: `Hoàn thành +${minutes} phút!`,
          confetti: true,
          sound: "celebrate",
        });
        setLoggedMsg(`Đã lưu +${minutes} phút học hôm nay!`);
        setTimeout(() => setLoggedMsg(null), 2800);
      }
    } catch {
      // ignore
    }
  };

  const activeLesson =
    FOUNDATION_GRAMMAR.find((l) => l.id === activeLessonId) ||
    FOUNDATION_GRAMMAR[0];

  const handleCheckGrammarQuiz = async () => {
    setCheckedLessons((prev) => ({ ...prev, [activeLesson.id]: true }));
    await logMicroMinutes(10, `Hoàn thành ${activeLesson.title}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Clean Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Nhập Môn Từ Số 0
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Học phát âm, ngữ pháp cơ bản và mẫu câu giao tiếp ngắn có tiếng Việt giải thích dễ hiểu.
        </p>
      </div>

      {loggedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {loggedMsg}
        </div>
      )}

      {/* 3 Big Clear Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-200/80 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setTab("ipa")}
          className={`min-h-[46px] rounded-xl text-xs sm:text-sm font-bold ${
            tab === "ipa"
              ? "bg-white text-teal-800 shadow-xs"
              : "text-slate-600"
          }`}
        >
          1. Phát âm
        </button>
        <button
          type="button"
          onClick={() => setTab("grammar")}
          className={`min-h-[46px] rounded-xl text-xs sm:text-sm font-bold ${
            tab === "grammar"
              ? "bg-white text-teal-800 shadow-xs"
              : "text-slate-600"
          }`}
        >
          2. Ngữ pháp
        </button>
        <button
          type="button"
          onClick={() => setTab("phrases")}
          className={`min-h-[46px] rounded-xl text-xs sm:text-sm font-bold ${
            tab === "phrases"
              ? "bg-white text-teal-800 shadow-xs"
              : "text-slate-600"
          }`}
        >
          3. Mẫu câu
        </button>
      </div>

      {/* TAB 1: IPA PRONUNCIATION */}
      {tab === "ipa" && (
        <div className="space-y-4">
          {/* Active Sound Card */}
          <div className="rounded-3xl bg-white border-2 border-teal-500 p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                {rippleKey > 0 && (
                  <span
                    key={rippleKey}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl border-2 border-teal-500 animate-ripple-ring pointer-events-none"
                  />
                )}
                <div className="relative z-10 w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center font-mono-num text-2xl font-extrabold text-teal-800">
                  {selectedSound.symbol}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-teal-700">
                  Đọc gần giống: {selectedSound.vi_approx}
                </p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {selectedSound.example_word}{" "}
                  <span className="text-sm font-mono-num font-normal text-slate-500">
                    {selectedSound.example_ipa}
                  </span>
                </p>
                <p className="text-sm text-slate-600">
                  Nghĩa: <strong>{selectedSound.example_vi}</strong>
                </p>
              </div>
            </div>

            <SpeakerButton
              text={selectedSound.example_word}
              rate={0.8}
              variant="primary"
              label={`Nghe đọc mẫu "${selectedSound.example_word}"`}
              className="w-full"
            />

            <div className="rounded-2xl bg-teal-50/70 border border-teal-100 p-3.5 text-sm text-slate-800 leading-relaxed">
              <strong className="text-teal-900">Cách đọc:</strong>{" "}
              {selectedSound.mouth_tip_vi}
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-500 px-1">
            Chạm vào bất kỳ ô âm nào dưới đây để nghe đọc ngay:
          </p>

          {/* 2-Column Mobile Grid of IPA Sounds */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {FOUNDATION_IPA.map((sound) => {
              const active = selectedSound.id === sound.id;
              return (
                <button
                  key={sound.id}
                  type="button"
                  onClick={() => {
                    setSelectedSound(sound);
                    setRippleKey((k) => k + 1);
                    speakEnglish(sound.example_word, 0.8, `ipa-${sound.id}`);
                  }}
                  className={`rounded-2xl border p-3.5 text-left min-h-[84px] flex flex-col justify-between active:scale-95 transition-all ${
                    active
                      ? "bg-teal-50 border-teal-600 ring-1 ring-teal-600"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xl font-extrabold text-teal-800">
                      {sound.symbol}
                    </span>
                    <Volume2 className="w-4 h-4 text-teal-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {sound.example_word}
                    </p>
                    <p className="text-xs text-slate-500">{sound.example_vi}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => logMicroMinutes(10, "Luyện phát âm IPA")}
            className="btn-3d-teal w-full min-h-[48px] rounded-2xl text-white text-sm font-bold"
          >
            Hoàn thành buổi tập phát âm (+10 phút)
          </button>
        </div>
      )}

      {/* TAB 2: SIMPLE GRAMMAR */}
      {tab === "grammar" && (
        <div className="space-y-4">
          {/* Compact Horizontal Pill Selector */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {FOUNDATION_GRAMMAR.map((lesson) => {
              const active = activeLesson.id === lesson.id;
              const done = checkedLessons[lesson.id];
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`shrink-0 min-h-[42px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 border ${
                    active
                      ? "bg-teal-600 border-teal-600 text-white"
                      : "bg-white border-slate-200 text-slate-700"
                  }`}
                >
                  <span>Bài {lesson.order}</span>
                  {done && <CheckCircle2 className="w-4 h-4" />}
                </button>
              );
            })}
          </div>

          <article className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              {activeLesson.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {activeLesson.summary_vi}
            </p>

            <div className="rounded-2xl bg-slate-900 text-teal-300 font-mono-num text-sm p-3.5 font-bold">
              {activeLesson.formula}
            </div>

            <div className="space-y-3">
              {activeLesson.points_vi.map((pt, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2"
                >
                  <p className="text-sm font-bold text-slate-900">{pt.heading}</p>
                  <p className="text-sm text-slate-700">{pt.detail}</p>
                  <div className="pt-1 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-teal-800">
                        {pt.example_en}
                      </p>
                      <p className="text-xs text-slate-600">{pt.example_vi}</p>
                    </div>
                    <SpeakerButton
                      text={pt.example_en}
                      rate={0.85}
                      variant="icon"
                      label="Nghe câu ví dụ"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-orange-50 border border-orange-200 p-3.5 text-sm text-orange-950">
              <strong>Hay nhầm:</strong> {activeLesson.common_mistake_vi}
            </div>
          </article>

          {/* 1-Column Easy Mobile Quiz */}
          <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Bài tập áp dụng nhanh
            </h3>
            {activeLesson.quiz.map((q, idx) => {
              const selected = quizAnswers[q.id];
              const checked = checkedLessons[activeLesson.id];
              return (
                <div key={q.id} className="space-y-2.5">
                  <p className="text-sm sm:text-base font-bold text-slate-900">
                    Câu {idx + 1}: {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const isPicked = selected === opt.label;
                      const isRight = checked && opt.label === q.correct;
                      const isWrong =
                        checked && isPicked && opt.label !== q.correct;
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
                          className={`text-left rounded-xl border px-4 min-h-[48px] text-sm font-semibold flex items-center gap-2 ${
                            isRight
                              ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                              : isWrong
                                ? "bg-red-50 border-red-400 text-red-900"
                                : isPicked
                                  ? "bg-teal-50 border-teal-600 text-teal-900"
                                  : "bg-white border-slate-200 text-slate-800"
                          }`}
                        >
                          <span className="font-mono-num font-bold">
                            {opt.label}.
                          </span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                  {checked && (
                    <p
                      className={`text-xs sm:text-sm font-medium flex items-start gap-1.5 ${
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
              className="btn-3d-teal w-full min-h-[48px] rounded-2xl text-white text-sm font-bold"
            >
              Chấm bài & Lưu tiến độ (+10 phút)
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: BEGINNER PHRASES */}
      {tab === "phrases" && (
        <div className="space-y-3">
          {BEGINNER_PHRASES.map((phrase) => (
            <div
              key={phrase.id}
              className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3"
            >
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                {phrase.category}
              </span>
              <p className="text-base font-extrabold text-slate-900">
                {phrase.en}
              </p>
              <p className="text-sm font-medium text-teal-800">{phrase.vi}</p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <SpeakerButton
                  text={phrase.en}
                  rate={0.75}
                  label="Nghe chậm"
                  className="w-full"
                />
                <SpeakerButton
                  text={phrase.en}
                  rate={1.0}
                  label="Nghe chuẩn"
                  className="w-full"
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => logMicroMinutes(10, "Luyện mẫu câu giao tiếp cơ bản")}
            className="btn-3d-teal w-full min-h-[48px] rounded-2xl text-white text-sm font-bold"
          >
            Hoàn thành luyện câu (+10 phút)
          </button>
        </div>
      )}

      <Link
        href="/vocab"
        className="btn-3d-orange w-full min-h-[50px] rounded-2xl text-white text-sm font-bold flex items-center justify-center gap-2"
      >
        Chuyển sang học 30 từ vựng cơ bản <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
