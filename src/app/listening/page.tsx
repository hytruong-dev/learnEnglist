"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookmarkPlus,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  Sparkles,
  XCircle,
  MessageSquareText,
} from "lucide-react";
import { ToeicAudioPlayer } from "@/components/ToeicAudioPlayer";
import { triggerCelebration } from "@/lib/fx";
import type { PracticeSet } from "@/lib/types";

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

export default function ListeningPage() {
  const [sets, setSets] = useState<PracticeSet[]>([]);
  const [selectedPart, setSelectedPart] = useState<number>(0); // 0 = all
  const [activeSetId, setActiveSetId] = useState<string>("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [dictationMode, setDictationMode] = useState(false);
  const [dictationText, setDictationText] = useState("");
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [submitting, setSubmitting] = useState(false);

  // AI Generate new set
  const [showGen, setShowGen] = useState(false);
  const [genPart, setGenPart] = useState(3);
  const [genTopic, setGenTopic] = useState("Đặt phòng hội nghị và thay đổi lịch bay");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // AI tutor explanation & saved vocab toast
  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>({});
  const [explainingId, setExplainingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadSets = useCallback(async () => {
    const res = await fetch("/api/practice?skill=listening", { cache: "no-store" });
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

  const filteredSets =
    selectedPart === 0 ? sets : sets.filter((s) => s.part === selectedPart);
  const activeSet =
    filteredSets.find((s) => s.id === activeSetId) || filteredSets[0] || null;

  const selectSet = (id: string) => {
    setActiveSetId(id);
    setAnswers({});
    setResult(null);
    setShowTranscript(false);
    setDictationText("");
    setAiExplanations({});
    setStartedAt(Date.now());
  };

  const handleSubmit = async () => {
    if (!activeSet) return;
    setSubmitting(true);
    try {
      const durationSeconds = Math.max(
        10,
        Math.round((Date.now() - startedAt) / 1000)
      );
      const res = await fetch("/api/practice/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setId: activeSet.id,
          answers,
          durationSeconds,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as SubmitResult;
        setResult(json);
        setShowTranscript(true);
        triggerCelebration({
          xp: Math.max(15, json.correctCount * 10),
          label: `Listening ${json.accuracyPercent}%!`,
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
          skill: "listening",
          part: genPart,
          topic: genTopic,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setGenError(json.error || "Không thể tạo đề mới.");
        return;
      }
      await loadSets();
      if (json.set?.id) {
        selectSet(json.set.id);
      }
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
          context: activeSet.transcript.map((t) => `${t.speaker}: ${t.text}`).join("\n"),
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

  // Compute simple dictation word overlap feedback
  const referenceTranscriptText = activeSet
    ? activeSet.transcript.map((t) => t.text).join(" ")
    : "";
  const dictationAccuracy = (() => {
    if (!dictationText.trim() || !referenceTranscriptText) return null;
    const refWords = referenceTranscriptText
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter(Boolean);
    const userWords = new Set(
      dictationText
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter(Boolean)
    );
    const matched = refWords.filter((w) => userWords.has(w)).length;
    return Math.round((matched / Math.max(1, refWords.length)) * 100);
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Headphones className="w-6 h-6 text-teal-600" /> Phòng luyện Listening
            (Part 1–4)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Luyện nghe chuẩn format TOEIC 650, bật transcript song ngữ và luyện nghe chép chính tả.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2.5 transition-colors"
        >
          <Sparkles className="w-4 h-4" /> Tạo bài nghe mới bằng AI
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
            Sinh đề Listening mới bằng Gemini 4 Hydrogen
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={genPart}
              onChange={(e) => setGenPart(Number(e.target.value))}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value={1}>Part 1 (Mô tả tình huống)</option>
              <option value={2}>Part 2 (Hỏi – Đáp)</option>
              <option value={3}>Part 3 (Hội thoại 2 người)</option>
              <option value={4}>Part 4 (Bài thông báo ngắn)</option>
            </select>
            <input
              type="text"
              required
              value={genTopic}
              onChange={(e) => setGenTopic(e.target.value)}
              placeholder="Chủ đề công sở..."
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
              {generating ? "Đang tạo bài nghe..." : "Tạo ngay"}
            </button>
          </div>
        </form>
      )}

      {/* Part Filter + Set Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[0, 1, 2, 3, 4].map((p) => (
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List of Sets */}
        <aside className="lg:col-span-4 space-y-2.5">
          {filteredSets.map((s) => {
            const active = activeSet?.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => selectSet(s.id)}
                className={`w-full text-left rounded-xl p-4 border transition-colors ${
                  active
                    ? "bg-teal-50/70 border-teal-500"
                    : "bg-white border-slate-200 hover:border-teal-300"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-teal-700">PART {s.part}</span>
                  <span className="text-slate-400">
                    {s.questions.length} câu • {s.source === "ai" ? "AI" : "Chuẩn"}
                  </span>
                </div>
                <p className="font-semibold text-sm text-slate-900 mt-1">
                  {s.title}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{s.topic}</p>
              </button>
            );
          })}
        </aside>

        {/* Active Listening Workspace */}
        {activeSet && (
          <section className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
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

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDictationMode((v) => !v)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      dictationMode
                        ? "bg-orange-50 border-orange-300 text-orange-800"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Nghe chép chính tả
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTranscript((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    {showTranscript ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Ẩn Transcript
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Xem Transcript
                      </>
                    )}
                  </button>
                </div>
              </div>

              <ToeicAudioPlayer
                lines={activeSet.transcript.map((t) => ({
                  speaker: t.speaker,
                  text: t.text,
                }))}
                label={`Audio Part ${activeSet.part}`}
              />

              {/* Optional Dictation Pad */}
              {dictationMode && (
                <div className="rounded-xl bg-orange-50/50 border border-orange-200 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-orange-900">
                      Chế độ Nghe chép chính tả (Dictation — tốc độ 0.75x hoặc 1.0x)
                    </p>
                    {dictationAccuracy !== null && (
                      <span className="text-xs font-mono-num font-bold text-teal-800 bg-white px-2.5 py-0.5 rounded-full border border-teal-200">
                        Khớp từ khóa: {dictationAccuracy}%
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={4}
                    value={dictationText}
                    onChange={(e) => setDictationText(e.target.value)}
                    placeholder="Gõ lại những gì bạn nghe được để luyện tai bắt âm cuối và nối âm..."
                    className="w-full rounded-xl border border-orange-200 bg-white p-3 text-sm"
                  />
                </div>
              )}

              {/* Bilingual Transcript */}
              {showTranscript && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Transcript Song Ngữ Anh – Việt
                  </p>
                  {activeSet.transcript.map((line, idx) => (
                    <div key={idx} className="text-sm space-y-0.5">
                      <p className="text-slate-900">
                        <strong className="text-teal-800">{line.speaker}:</strong>{" "}
                        {line.text}
                      </p>
                      <p className="text-xs text-slate-600 pl-2 border-l-2 border-teal-200">
                        {line.translation_vi}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Questions */}
            <div className="space-y-4">
              {activeSet.questions.map((q) => {
                const chosen = answers[q.id];
                const graded = result?.breakdown.find(
                  (b) => b.questionId === q.id
                );
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3"
                  >
                    <p className="font-semibold text-sm text-slate-900">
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
                            <span className="text-slate-500">Lưu từ mới:</span>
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

              {/* Submit / Result Bar */}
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
                        Điểm ước lượng Listening & nhật ký học hôm nay đã được cập nhật tự động.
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
                      Nộp bài & Xem giải thích
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

