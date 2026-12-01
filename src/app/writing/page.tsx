"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  PenTool,
  Send,
  Sparkles,
} from "lucide-react";
import { SceneIllustration } from "@/components/SceneIllustration";
import { triggerCelebration } from "@/lib/fx";
import type {
  SwPrompt,
  SwSubmission,
  WritingEvaluation,
  WritingTaskType,
} from "@/lib/types";

const WRITING_LABELS: Record<WritingTaskType, string> = {
  write_sentence: "Q1–5: Viết câu + Từ khóa",
  respond_email: "Q6–7: Phản hồi Email",
  opinion_essay: "Q8: Opinion Essay",
};

export default function WritingPage() {
  const [prompts, setPrompts] = useState<SwPrompt[]>([]);
  const [submissions, setSubmissions] = useState<SwSubmission[]>([]);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [activePromptId, setActivePromptId] = useState("");
  const [userText, setUserText] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  // AI prompt generator
  const [showGen, setShowGen] = useState(false);
  const [genTask, setGenTask] = useState<WritingTaskType>("respond_email");
  const [genTopic, setGenTopic] = useState("Xác nhận đơn hàng & xử lý khiếu nại khách hàng");
  const [generating, setGenerating] = useState(false);

  const loadData = useCallback(async () => {
    const res = await fetch("/api/sw?skill=writing", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setPrompts(json.prompts || []);
      setSubmissions(json.submissions || []);
      setAiConfigured(Boolean(json.aiConfigured));
      if ((json.prompts || []).length > 0 && !activePromptId) {
        setActivePromptId(json.prompts[0].id);
      }
    }
  }, [activePromptId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (evaluation) return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [evaluation, activePromptId]);

  const activePrompt =
    prompts.find((p) => p.id === activePromptId) || prompts[0] || null;

  const selectPrompt = (id: string) => {
    setActivePromptId(id);
    setUserText("");
    setEvaluation(null);
    setError(null);
    setElapsedSeconds(0);
  };

  const wordCount = userText.trim()
    ? userText.trim().split(/\s+/).filter(Boolean).length
    : 0;

  const handleEvaluate = async () => {
    if (!activePrompt) return;
    setEvaluating(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/evaluate-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptId: activePrompt.id,
          userText,
          durationSeconds: Math.max(30, elapsedSeconds),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Không thể chấm bài Writing.");
        return;
      }
      setEvaluation(json.evaluation);
      triggerCelebration({
        xp: 35,
        label: `Writing AI: ${json.evaluation.estimated_score}/200!`,
        confetti: true,
        sound: "celebrate",
      });
      await loadData();
    } finally {
      setEvaluating(false);
    }
  };

  const handleGeneratePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "sw_prompt",
          skill: "writing",
          taskType: genTask,
          topic: genTopic,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Không thể tạo đề Writing mới.");
        return;
      }
      await loadData();
      if (json.prompt?.id) selectPrompt(json.prompt.id);
      setShowGen(false);
    } finally {
      setGenerating(false);
    }
  };

  const mm = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const ss = String(elapsedSeconds % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <PenTool className="w-6 h-6 text-emerald-600" /> Phòng luyện Writing
            AI
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Thực hành viết câu Q1–5, Email Q6–7 và Essay Q8 — Gemini AI chấm thang 0–200, sửa lỗi từng câu và gợi ý cách diễn đạt chuẩn công sở.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2.5"
        >
          <Sparkles className="w-4 h-4" /> Tạo đề Writing mới bằng AI
        </button>
      </div>

      {!aiConfigured && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Đang ở chế độ đánh giá cục bộ (chưa gắn <code>GEMINI_API_KEY</code> trong <code>.env.local</code>). Bạn vẫn có thể viết bài, kiểm tra từ khóa, xem bài mẫu Band 150+ và nhận phản hồi nhanh.
          </span>
        </div>
      )}

      {showGen && (
        <form
          onSubmit={handleGeneratePrompt}
          className="rounded-2xl bg-white border border-teal-200 p-5 space-y-3"
        >
          <p className="text-sm font-bold text-slate-900">Tạo đề TOEIC Writing mới bằng AI</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={genTask}
              onChange={(e) => setGenTask(e.target.value as WritingTaskType)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {(Object.keys(WRITING_LABELS) as WritingTaskType[]).map((k) => (
                <option key={k} value={k}>
                  {WRITING_LABELS[k]}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={genTopic}
              onChange={(e) => setGenTopic(e.target.value)}
              className="sm:col-span-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              placeholder="Chủ đề email/essay..."
            />
          </div>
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold px-4 py-2"
            >
              {generating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Tạo đề
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Prompt List */}
        <aside className="lg:col-span-4 space-y-3">
          <div className="space-y-2">
            {prompts.map((p) => {
              const active = activePrompt?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPrompt(p.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-colors ${
                    active
                      ? "bg-emerald-50/70 border-emerald-500"
                      : "bg-white border-slate-200 hover:border-teal-300"
                  }`}
                >
                  <span className="text-[11px] font-bold text-emerald-700 uppercase">
                    {WRITING_LABELS[p.task_type as WritingTaskType] || p.task_type}
                  </span>
                  <p className="font-semibold text-sm text-slate-900 mt-1">
                    {p.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 font-mono-num">
                    Thời lượng chuẩn: {Math.round(p.response_seconds / 60)} phút
                  </p>
                </button>
              );
            })}
          </div>

          {submissions.length > 0 && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2.5">
              <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-teal-600" /> Bài viết đã nộp
              </p>
              {submissions.slice(0, 5).map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between text-xs border-t border-slate-100 pt-2"
                >
                  <span className="text-slate-600">
                    {new Date(sub.created_at).toLocaleDateString("vi-VN")}
                  </span>
                  <span className="font-mono-num font-bold text-emerald-700">
                    {sub.estimated_score}/200
                  </span>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Active Writing Editor & Grading */}
        {activePrompt && (
          <section className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800">
                  {WRITING_LABELS[activePrompt.task_type as WritingTaskType] ||
                    activePrompt.task_type}
                </span>
                <div className="inline-flex items-center gap-3 text-xs font-mono-num text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-teal-600" /> {mm}:{ss} /{" "}
                    {Math.round(activePrompt.response_seconds / 60)}:00
                  </span>
                  <span className="font-semibold text-slate-900">
                    {wordCount} từ
                  </span>
                </div>
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                {activePrompt.title}
              </h2>
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                {activePrompt.instructions_vi}
              </p>

              {activePrompt.scene_type && (
                <SceneIllustration sceneType={activePrompt.scene_type} />
              )}

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {activePrompt.prompt_en}
              </div>

              {/* Required Keywords Checklist for Q1-5 */}
              {activePrompt.keywords && activePrompt.keywords.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    Từ khóa bắt buộc:
                  </span>
                  {activePrompt.keywords.map((kw) => {
                    const included = userText
                      .toLowerCase()
                      .includes(kw.toLowerCase());
                    return (
                      <span
                        key={kw}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono-num font-semibold border ${
                          included
                            ? "bg-emerald-50 border-emerald-400 text-emerald-800"
                            : "bg-slate-100 border-slate-300 text-slate-700"
                        }`}
                      >
                        {included && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {kw}
                      </span>
                    );
                  })}
                </div>
              )}

              <textarea
                rows={activePrompt.task_type === "write_sentence" ? 3 : 10}
                value={userText}
                onChange={(e) => setUserText(e.target.value)}
                placeholder="Nhập bài viết tiếng Anh của bạn tại đây..."
                className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-900 leading-relaxed focus:border-teal-500"
              />

              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  {activePrompt.task_type === "write_sentence"
                    ? "Gợi ý: 1 câu rõ ràng, đủ cả 2 từ khóa."
                    : activePrompt.task_type === "respond_email"
                      ? "Gợi ý: 90–140 từ, lịch sự & trả lời đủ mọi ý."
                      : "Gợi ý: 220–300 từ, chia 4 đoạn rõ ràng."}
                </p>

                <button
                  type="button"
                  disabled={evaluating || userText.trim().length < 5}
                  onClick={handleEvaluate}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
                >
                  {evaluating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> AI đang chấm chữa...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Nộp bài & Chấm AI
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AI Grading Result */}
            {evaluation && (
              <div className="rounded-2xl bg-white border-2 border-emerald-500 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="max-w-xl">
                    <span className="text-xs font-bold uppercase text-emerald-700">
                      Kết quả chấm TOEIC Writing
                    </span>
                    <p className="text-sm text-slate-700 mt-1">
                      {evaluation.summary_vi}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-3 text-center shrink-0">
                    <p className="text-xs text-emerald-700 font-semibold">
                      Điểm ước lượng
                    </p>
                    <p className="text-3xl font-extrabold font-mono-num text-emerald-900">
                      {evaluation.estimated_score}
                      <span className="text-sm font-normal text-emerald-700">
                        /200
                      </span>
                    </p>
                  </div>
                </div>

                {/* 4-Axis Rubric */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { label: "Ngữ pháp", val: evaluation.rubric.grammar },
                    { label: "Từ vựng", val: evaluation.rubric.vocabulary },
                    { label: "Đáp ứng yêu cầu", val: evaluation.rubric.task_completion },
                    { label: "Bố cục & Mạch lạc", val: evaluation.rubric.organization },
                  ].map((r) => (
                    <div
                      key={r.label}
                      className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center"
                    >
                      <p className="text-[11px] text-slate-500">{r.label}</p>
                      <p className="text-lg font-bold font-mono-num text-slate-900 mt-0.5">
                        {r.val}%
                      </p>
                    </div>
                  ))}
                </div>

                {/* Corrections */}
                {evaluation.corrections.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-700 uppercase">
                      Sửa lỗi chi tiết từng câu
                    </p>
                    {evaluation.corrections.map((c, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1 bg-slate-50/50"
                      >
                        <p className="text-red-700 line-through">{c.original}</p>
                        <p className="text-emerald-800 font-semibold">
                          → {c.corrected}
                        </p>
                        <p className="text-slate-600">{c.reason_vi}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upgraded Phrases */}
                {evaluation.upgraded_phrases.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-700 uppercase">
                      Cụm từ công sở giúp nâng band điểm
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {evaluation.upgraded_phrases.map((u, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl bg-teal-50/50 border border-teal-200 p-3 text-xs space-y-1"
                        >
                          <p className="text-slate-500">
                            Cơ bản: <span className="italic">{u.basic}</span>
                          </p>
                          <p className="text-teal-900 font-bold">
                            Nâng cấp: {u.upgraded}
                          </p>
                          <p className="text-slate-600">{u.note_vi}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Band 150+ Model Rewrite */}
                <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-2">
                  <p className="text-xs font-bold text-emerald-900 uppercase">
                    Bài viết mẫu tham khảo (Band 150–170)
                  </p>
                  <p className="text-sm text-slate-900 whitespace-pre-line leading-relaxed">
                    {evaluation.sample_rewrite}
                  </p>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

