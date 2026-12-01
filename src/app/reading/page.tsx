"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookmarkPlus,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MessageSquareText,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { PracticeSet } from "@/lib/types";
import { triggerCelebration } from "@/lib/fx";

interface SubmitResult {
  correctCount: number;
  totalCount: number;
  accuracyPercent: number;
  breakdown: {
    questionId: string;
    selected: string;
    correct: string;
    isCorrect: boolean;
    explanation_vi: string;
  }[];
}

export default function ReadingPage() {
  const [sets, setSets] = useState<PracticeSet[]>([]);
  const [selectedPart, setSelectedPart] = useState<number>(0);
  const [activeSetId, setActiveSetId] = useState<string>("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // AI Generate
  const [showGen, setShowGen] = useState(false);
  const [genPart, setGenPart] = useState(5);
  const [genTopic, setGenTopic] = useState("Hợp đồng mua sắm & chính sách nhân sự");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>({});
  const [explainingId, setExplainingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadSets = useCallback(async () => {
    const res = await fetch("/api/practice?skill=reading", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      const loaded: PracticeSet[] = json.sets || [];
      setSets(loaded);
      if (loaded.length > 0 && !activeSetId) {
        setActiveSetId(loaded[0].id);
      }
    }
  }, [activeSetId]);

  useEffect(() => {
    loadSets();
  }, [loadSets]);

  useEffect(() => {
    if (result) return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [result, activeSetId]);

  const filteredSets =
    selectedPart === 0 ? sets : sets.filter((s) => s.part === selectedPart);
  const activeSet =
    filteredSets.find((s) => s.id === activeSetId) || filteredSets[0] || null;

  const selectSet = (id: string) => {
    setActiveSetId(id);
    setAnswers({});
    setResult(null);
    setElapsedSeconds(0);
    setAiExplanations({});
  };

  const handleSubmit = async () => {
    if (!activeSet) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/practice/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setId: activeSet.id,
          answers,
          durationSeconds: Math.max(10, elapsedSeconds),
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as SubmitResult;
        setResult(json);
        triggerCelebration({
          xp: Math.max(15, json.correctCount * 10),
          label: `Reading ${json.accuracyPercent}%!`,
          confetti: json.accuracyPercent >= 65,
          sound: json.accuracyPercent >= 65 ? "celebrate" : "success",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateSet = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setGenError(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "practice_set",
          skill: "reading",
          part: genPart,
          topic: genTopic,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setGenError(json.error || "Không thể tạo đề Reading mới.");
        return;
      }
      await loadSets();
      if (json.set?.id) selectSet(json.set.id);
      setShowGen(false);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveVocab = async (word: string) => {
    const res = await fetch("/api/vocab", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word, autoEnrich: true }),
    });
    if (res.ok) {
      setToast(`Đã lưu "${word}" vào sổ từ SRS!`);
      setTimeout(() => setToast(null), 2500);
    }
  };

  const handleExplainQuestion = async (q: PracticeSet["questions"][number]) => {
    if (!activeSet) return;
    setExplainingId(q.id);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "explain",
          questionPrompt: q.prompt,
          optionsText: q.options.map((o) => `${o.label}. ${o.text}`).join(" | "),
          correctAnswer: q.correct,
          userAnswer: answers[q.id],
          context: activeSet.passage_or_context,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setAiExplanations((prev) => ({ ...prev, [q.id]: json.explanation }));
      }
    } finally {
      setExplainingId(null);
    }
  };

  const mm = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const ss = String(elapsedSeconds % 60).padStart(2, "0");
  const isPassagePart = activeSet && (activeSet.part === 6 || activeSet.part === 7);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-teal-600" /> Phòng luyện Reading
            (Part 5–7)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Rèn tốc độ ngữ pháp Part 5 (~30s/câu) và kỹ năng Skimming/Scanning cho email & bài báo Part 6–7.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2.5 transition-colors"
        >
          <Sparkles className="w-4 h-4" /> Tạo đề Reading mới bằng AI
        </button>
      </div>

      {toast && (
        <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 text-sm text-teal-800 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-600" /> {toast}
        </div>
      )}

      {showGen && (
        <form
          onSubmit={handleGenerateSet}
          className="rounded-2xl bg-white border border-teal-200 p-5 space-y-3"
        >
          <p className="text-sm font-bold text-slate-900">
            Sinh bài Reading mới chuẩn TOEIC 650 bằng Gemini AI
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={genPart}
              onChange={(e) => setGenPart(Number(e.target.value))}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value={5}>Part 5 (Ngữ pháp & Từ loại)</option>
              <option value={6}>Part 6 (Hoàn thành đoạn văn)</option>
              <option value={7}>Part 7 (Đọc hiểu Email/Thông báo)</option>
            </select>
            <input
              type="text"
              required
              value={genTopic}
              onChange={(e) => setGenTopic(e.target.value)}
              placeholder="Chủ đề đọc hiểu..."
              className="sm:col-span-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          {genError && <p className="text-xs text-red-600 font-medium">{genError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowGen(false)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={generating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2"
            >
              {generating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {generating ? "Đang tạo đề..." : "Tạo ngay"}
            </button>
          </div>
        </form>
      )}

      {/* Part Tabs & Set Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[0, 5, 6, 7].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setSelectedPart(p)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                selectedPart === p
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {p === 0 ? "Tất cả Part" : `Part ${p}`}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs font-mono-num font-semibold text-slate-700">
          <Clock className="w-3.5 h-3.5 text-teal-600" /> {mm}:{ss}
        </div>
      </div>

      {/* Horizontal Set Pills */}
      <div className="flex flex-wrap gap-2">
        {filteredSets.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => selectSet(s.id)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
              activeSet?.id === s.id
                ? "bg-teal-50 border-teal-500 text-teal-900"
                : "bg-white border-slate-200 text-slate-600 hover:border-teal-300"
            }`}
          >
            Part {s.part}: {s.title.replace(/^Part \d:\s*/i, "")}
          </button>
        ))}
      </div>

      {/* Active Reading Workspace */}
      {activeSet && (
        <div
          className={`grid grid-cols-1 ${
            isPassagePart ? "lg:grid-cols-12" : ""
          } gap-6 items-start`}
        >
          {/* Passage Panel for Part 6 & 7 */}
          {isPassagePart && (
            <article className="lg:col-span-6 lg:sticky lg:top-20 rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                  Part {activeSet.part} • {activeSet.topic}
                </span>
                <span className="text-xs text-slate-400">Đọc kỹ từ khóa & mốc thời gian</span>
              </div>
              <h2 className="text-base font-bold text-slate-900">
                {activeSet.title}
              </h2>
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-5 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {activeSet.passage_or_context}
              </div>
            </article>
          )}

          {/* Questions Panel */}
          <div className={isPassagePart ? "lg:col-span-6 space-y-4" : "space-y-4"}>
            {!isPassagePart && (
              <div className="rounded-2xl bg-white border border-slate-200 p-5">
                <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                  Part {activeSet.part} • {activeSet.topic}
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-2">
                  {activeSet.title}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  {activeSet.passage_or_context}
                </p>
              </div>
            )}

            {activeSet.questions.map((q) => {
              const chosen = answers[q.id];
              const graded = result?.breakdown.find((b) => b.questionId === q.id);
              return (
                <div
                  key={q.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3"
                >
                  <p className="font-semibold text-sm text-slate-900 leading-relaxed">
                    Câu {q.number}. {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const isSelected = chosen === opt.label;
                      const isCorrectOpt = graded && opt.label === q.correct;
                      const isWrongSelected =
                        graded && isSelected && opt.label !== q.correct;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          disabled={Boolean(result)}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: opt.label }))
                          }
                          className={`text-left rounded-xl border px-3.5 py-2.5 text-sm flex items-start gap-2.5 transition-colors ${
                            isCorrectOpt
                              ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold"
                              : isWrongSelected
                                ? "bg-red-50 border-red-400 text-red-900"
                                : isSelected
                                  ? "bg-teal-50 border-teal-600 text-teal-900 font-medium"
                                  : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <span className="font-mono-num font-bold text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                            {opt.label}
                          </span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {graded && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 font-bold ${
                            graded.isCorrect
                              ? "text-emerald-700"
                              : "text-red-700"
                          }`}
                        >
                          {graded.isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Chính xác!
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" /> Đáp án đúng:{" "}
                              {graded.correct}
                            </>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleExplainQuestion(q)}
                          disabled={explainingId === q.id}
                          className="inline-flex items-center gap-1 text-teal-700 hover:underline font-semibold"
                        >
                          <MessageSquareText className="w-3.5 h-3.5" />
                          {explainingId === q.id
                            ? "Đang hỏi AI..."
                            : "Hỏi gia sư AI"}
                        </button>
                      </div>
                      <p className="text-slate-700 leading-relaxed">
                        {graded.explanation_vi}
                      </p>
                      {q.key_vocab && q.key_vocab.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-slate-500">Lưu vào SRS:</span>
                          {q.key_vocab.map((w) => (
                            <button
                              key={w}
                              type="button"
                              onClick={() => handleSaveVocab(w)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-teal-200 text-teal-800 hover:bg-teal-50 font-medium"
                            >
                              <BookmarkPlus className="w-3 h-3" /> {w}
                            </button>
                          ))}
                        </div>
                      )}
                      {aiExplanations[q.id] && (
                        <div className="mt-2 rounded-lg bg-teal-50/70 border border-teal-200 p-3 text-slate-800 whitespace-pre-line">
                          {aiExplanations[q.id]}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Submit Bar */}
            <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              {result ? (
                <>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Kết quả:{" "}
                      <span className="text-teal-700 font-mono-num">
                        {result.correctCount}/{result.totalCount} (
                        {result.accuracyPercent}%)
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      Thời gian làm: {mm}:{ss} • Đã cập nhật điểm ước lượng Reading.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectSet(activeSet.id)}
                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5"
                  >
                    Làm lại bài này
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs text-slate-600">
                    Đã chọn{" "}
                    <strong className="font-mono-num text-slate-900">
                      {Object.keys(answers).length}/{activeSet.questions.length}
                    </strong>{" "}
                    câu hỏi
                  </p>
                  <button
                    type="button"
                    disabled={submitting || Object.keys(answers).length === 0}
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Nộp bài & Chấm điểm
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

