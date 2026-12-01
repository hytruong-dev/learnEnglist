"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  Mic,
  Sparkles,
  Square,
  Trash2,
  Send,
} from "lucide-react";
import { SceneIllustration } from "@/components/SceneIllustration";
import { ToeicAudioPlayer } from "@/components/ToeicAudioPlayer";
import { triggerCelebration } from "@/lib/fx";
import { SpeakerButton } from "@/lib/speak";
import type {
  SpeakingEvaluation,
  SpeakingTaskType,
  SwPrompt,
  SwSubmission,
} from "@/lib/types";

const TASK_LABELS: Record<SpeakingTaskType, string> = {
  read_aloud: "Q1–2: Read Aloud",
  describe_picture: "Q3–4: Describe Picture",
  respond_questions: "Q5–7: Respond Questions",
  express_opinion: "Q11: Express Opinion",
};

export default function SpeakingPage() {
  const [prompts, setPrompts] = useState<SwPrompt[]>([]);
  const [submissions, setSubmissions] = useState<SwSubmission[]>([]);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [activePromptId, setActivePromptId] = useState<string>("");

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [optionalTranscript, setOptionalTranscript] = useState("");
  const [voiceBars, setVoiceBars] = useState<number[]>(Array(16).fill(12));
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const visualizerRafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Prep countdown timer
  const [prepLeft, setPrepLeft] = useState<number>(0);
  const [prepActive, setPrepActive] = useState(false);

  // Evaluation
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeakingEvaluation | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);

  // AI prompt generator
  const [showGen, setShowGen] = useState(false);
  const [genTask, setGenTask] = useState<SpeakingTaskType>("express_opinion");
  const [genTopic, setGenTopic] = useState("Làm việc nhóm và giao tiếp nơi công sở");
  const [generating, setGenerating] = useState(false);

  const loadData = useCallback(async () => {
    const res = await fetch("/api/sw?skill=speaking", { cache: "no-store" });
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
    if (!isRecording) return;
    const id = window.setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  useEffect(() => {
    if (!prepActive || prepLeft <= 0) {
      if (prepLeft === 0) setPrepActive(false);
      return;
    }
    const id = window.setInterval(() => setPrepLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [prepActive, prepLeft]);

  const activePrompt =
    prompts.find((p) => p.id === activePromptId) || prompts[0] || null;

  const selectPrompt = (id: string) => {
    setActivePromptId(id);
    setEvaluation(null);
    setEvalError(null);
    setOptionalTranscript("");
    setPrepActive(false);
    setPrepLeft(0);
    clearRecording();
  };

  const clearRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingSeconds(0);
  };

  const startRecording = async () => {
    setMicError(null);
    clearRecording();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      // Live Web Audio frequency visualizer bars
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          audioCtxRef.current = ctx;

          const dataArr = new Uint8Array(analyser.frequencyBinCount);
          const animateBars = () => {
            analyser.getByteFrequencyData(dataArr);
            const bars = Array.from({ length: 16 }, (_, i) => {
              const val = dataArr[i + 1] ?? 0;
              return Math.max(12, Math.min(100, Math.round((val / 255) * 100)));
            });
            setVoiceBars(bars);
            visualizerRafRef.current = window.requestAnimationFrame(animateBars);
          };
          visualizerRafRef.current = window.requestAnimationFrame(animateBars);
        }
      } catch {
        // Ignore visualizer init failure on restricted devices
      }

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        if (visualizerRafRef.current !== null) {
          window.cancelAnimationFrame(visualizerRafRef.current);
          visualizerRafRef.current = null;
        }
        if (audioCtxRef.current) {
          audioCtxRef.current.close().catch(() => {});
          audioCtxRef.current = null;
        }
        setVoiceBars(Array(16).fill(12));
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      setPrepActive(false);
    } catch {
      setMicError(
        "Không thể truy cập micro. Hãy cấp quyền Micro cho trình duyệt hoặc nhập nội dung câu trả lời vào ô bên dưới để AI vẫn chấm được."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleEvaluate = async () => {
    if (!activePrompt) return;
    if (!audioBlob && !optionalTranscript.trim()) {
      setEvalError("Hãy thu âm giọng nói hoặc nhập câu trả lời của bạn trước.");
      return;
    }

    setEvaluating(true);
    setEvalError(null);
    try {
      const formData = new FormData();
      formData.append("promptId", activePrompt.id);
      formData.append("durationSeconds", String(Math.max(15, recordingSeconds)));
      if (optionalTranscript.trim()) {
        formData.append("transcript", optionalTranscript.trim());
      }
      if (audioBlob) {
        formData.append("audio", audioBlob, "speaking-response.webm");
      }

      const res = await fetch("/api/ai/evaluate-speaking", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setEvalError(json.error || "Chấm Speaking thất bại.");
        return;
      }
      setEvaluation(json.evaluation);
      triggerCelebration({
        xp: 35,
        label: `Speaking AI: ${json.evaluation.estimated_score}/200!`,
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
    setEvalError(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "sw_prompt",
          skill: "speaking",
          taskType: genTask,
          topic: genTopic,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setEvalError(json.error || "Không thể tạo đề Speaking.");
        return;
      }
      await loadData();
      if (json.prompt?.id) selectPrompt(json.prompt.id);
      setShowGen(false);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Mic className="w-6 h-6 text-orange-600" /> Phòng luyện Speaking AI
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Thu âm trực tiếp đúng thời gian phòng thi — Gemini 4 Hydrogen nghe âm thanh thực tế để chấm phát âm, ngữ điệu và ngữ pháp (0–200).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-4 py-2.5"
        >
          <Sparkles className="w-4 h-4" /> Tạo đề Speaking mới bằng AI
        </button>
      </div>

      {!aiConfigured && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Chưa cấu hình <code>GEMINI_API_KEY</code> trong <code>.env.local</code>. Bạn vẫn có thể thu âm, luyện bấm giờ, xem phản hồi mẫu và nghe bài mẫu để luyện Shadowing.
          </span>
        </div>
      )}

      {showGen && (
        <form
          onSubmit={handleGeneratePrompt}
          className="rounded-2xl bg-white border border-teal-200 p-5 space-y-3"
        >
          <p className="text-sm font-bold text-slate-900">Tạo đề TOEIC Speaking mới bằng AI</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={genTask}
              onChange={(e) => setGenTask(e.target.value as SpeakingTaskType)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {(Object.keys(TASK_LABELS) as SpeakingTaskType[]).map((k) => (
                <option key={k} value={k}>
                  {TASK_LABELS[k]}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={genTopic}
              onChange={(e) => setGenTopic(e.target.value)}
              className="sm:col-span-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              placeholder="Nhập chủ đề muốn luyện..."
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
                      ? "bg-orange-50/70 border-orange-400"
                      : "bg-white border-slate-200 hover:border-teal-300"
                  }`}
                >
                  <span className="text-[11px] font-bold text-orange-700 uppercase">
                    {TASK_LABELS[p.task_type as SpeakingTaskType] || p.task_type}
                  </span>
                  <p className="font-semibold text-sm text-slate-900 mt-1">
                    {p.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 font-mono-num">
                    Chuẩn bị {p.prep_seconds}s • Nói {p.response_seconds}s
                  </p>
                </button>
              );
            })}
          </div>

          {submissions.length > 0 && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2.5">
              <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-teal-600" /> Lịch sử chấm gần đây
              </p>
              {submissions.slice(0, 5).map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between text-xs border-t border-slate-100 pt-2"
                >
                  <span className="text-slate-600 truncate max-w-[170px]">
                    {new Date(sub.created_at).toLocaleDateString("vi-VN")}
                  </span>
                  <span className="font-mono-num font-bold text-teal-700">
                    {sub.estimated_score}/200
                  </span>
                </div>
              ))}
            </div>
          )}
        </aside>

        {/* Active Speaking Practice Area */}
        {activePrompt && (
          <section className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-orange-50 text-orange-800">
                  {TASK_LABELS[activePrompt.task_type as SpeakingTaskType] ||
                    activePrompt.task_type}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPrepLeft(activePrompt.prep_seconds);
                    setPrepActive(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                >
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  {prepActive
                    ? `Đang chuẩn bị: ${prepLeft}s`
                    : `Bấm giờ chuẩn bị (${activePrompt.prep_seconds}s)`}
                </button>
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

              <div className="rounded-2xl bg-teal-50/50 border border-teal-200/80 p-4 space-y-3">
                <p className="text-sm sm:text-base text-slate-900 whitespace-pre-line leading-relaxed font-medium">
                  {activePrompt.prompt_en}
                </p>
                <div className="flex flex-wrap gap-2">
                  <SpeakerButton
                    text={activePrompt.prompt_en}
                    rate={0.8}
                    label="Nghe đọc mẫu chậm (0.8x)"
                  />
                  <SpeakerButton
                    text={activePrompt.prompt_en}
                    rate={1.0}
                    label="Nghe chuẩn (1x)"
                  />
                </div>
              </div>

              {/* Recorder Controls */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {!isRecording ? (
                      <button
                        type="button"
                        onClick={startRecording}
                        className="btn-3d-orange inline-flex items-center gap-2 rounded-xl text-white font-semibold text-sm px-5 py-3"
                      >
                        <Mic className="w-4 h-4" /> Bắt đầu thu âm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm px-5 py-3 shadow-lg shadow-red-600/30"
                      >
                        <Square className="w-4 h-4" /> Dừng thu âm ({recordingSeconds}s /{" "}
                        {activePrompt.response_seconds}s)
                      </button>
                    )}

                    {audioBlob && !isRecording && (
                      <button
                        type="button"
                        onClick={clearRecording}
                        className="p-2.5 rounded-xl border border-slate-300 bg-white text-slate-600 hover:text-red-600"
                        title="Xóa bản thu"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <span className="text-xs font-mono-num text-slate-500">
                    Giới hạn phòng thi: {activePrompt.response_seconds} giây
                  </span>
                </div>

                {isRecording && (
                  <div
                    aria-label="Sóng âm thanh đang thu trực tiếp"
                    className="h-14 rounded-xl bg-slate-900 px-4 flex items-center justify-center gap-1.5 overflow-hidden"
                  >
                    {voiceBars.map((height, idx) => (
                      <span
                        key={idx}
                        style={{ height: `${height}%` }}
                        className="w-1.5 rounded-full bg-gradient-to-t from-teal-400 via-emerald-300 to-orange-400 transition-all duration-75"
                      />
                    ))}
                  </div>
                )}

                {micError && (
                  <p className="text-xs text-red-600 font-medium">{micError}</p>
                )}

                {audioUrl && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-700">
                      Nghe lại bản thu của bạn ({recordingSeconds}s):
                    </p>
                    <audio controls src={audioUrl} className="w-full h-10" />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">
                    Ghi chú / Bản nháp câu nói (tùy chọn — hữu ích nếu bạn đang không có micro):
                  </label>
                  <textarea
                    rows={2}
                    value={optionalTranscript}
                    onChange={(e) => setOptionalTranscript(e.target.value)}
                    placeholder="Có thể bỏ trống nếu đã thu âm ở trên..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm"
                  />
                </div>

                {evalError && (
                  <p className="text-xs text-red-600 font-medium">{evalError}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={
                      evaluating ||
                      isRecording ||
                      (!audioBlob && !optionalTranscript.trim())
                    }
                    onClick={handleEvaluate}
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
                  >
                    {evaluating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> AI đang nghe & chấm điểm...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" /> Chấm điểm Speaking bằng AI
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* AI Evaluation Panel */}
            {evaluation && (
              <div className="rounded-2xl bg-white border-2 border-teal-500 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase text-teal-700">
                      Kết quả chấm TOEIC Speaking
                    </span>
                    <p className="text-sm text-slate-700 mt-1">
                      {evaluation.summary_vi}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-teal-50 border border-teal-200 px-5 py-3 text-center shrink-0">
                    <p className="text-xs text-teal-700 font-semibold">Điểm ước lượng</p>
                    <p className="text-3xl font-extrabold font-mono-num text-teal-900">
                      {evaluation.estimated_score}
                      <span className="text-sm font-normal text-teal-700">/200</span>
                    </p>
                  </div>
                </div>

                {/* 5-Axis Rubric */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {[
                    { label: "Phát âm", val: evaluation.rubric.pronunciation },
                    { label: "Ngữ điệu", val: evaluation.rubric.intonation_fluency },
                    { label: "Ngữ pháp", val: evaluation.rubric.grammar },
                    { label: "Từ vựng", val: evaluation.rubric.vocabulary },
                    { label: "Đúng trọng tâm", val: evaluation.rubric.relevance },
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

                {/* Transcript */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
                  <p className="text-xs font-bold text-slate-500 uppercase">
                    Nội dung AI nghe được từ bài nói của bạn
                  </p>
                  <p className="text-sm text-slate-800 italic">
                    &ldquo;{evaluation.transcript}&rdquo;
                  </p>
                </div>

                {/* Pronunciation Coaching */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-2">
                    <p className="text-xs font-bold text-emerald-900">Điểm làm tốt</p>
                    <ul className="space-y-1.5 text-xs text-emerald-950">
                      {evaluation.strengths_vi.map((s, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-orange-50/60 border border-orange-200 p-4 space-y-2">
                    <p className="text-xs font-bold text-orange-900">
                      Gợi ý sửa phát âm & ngữ điệu
                    </p>
                    <ul className="space-y-1.5 text-xs text-orange-950 list-disc pl-4">
                      {evaluation.pronunciation_tips_vi.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Grammar Fixes */}
                {evaluation.grammar_fixes.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-700 uppercase">
                      Chỉnh sửa câu nói tự nhiên hơn
                    </p>
                    {evaluation.grammar_fixes.map((fix, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-200 p-3 text-xs space-y-1"
                      >
                        <p className="text-red-700 line-through">{fix.original}</p>
                        <p className="text-emerald-800 font-semibold">
                          → {fix.corrected}
                        </p>
                        <p className="text-slate-600">{fix.reason_vi}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Band 150+ Sample Answer with Audio Shadowing */}
                <div className="rounded-xl bg-teal-50/70 border border-teal-200 p-4 space-y-3">
                  <p className="text-xs font-bold text-teal-900 uppercase">
                    Bài nói mẫu Band 150+ (Nghe & luyện Shadowing)
                  </p>
                  <p className="text-sm text-slate-900 leading-relaxed">
                    {evaluation.sample_answer}
                  </p>
                  <ToeicAudioPlayer
                    compact
                    label="Nghe bài nói mẫu"
                    lines={[{ speaker: "Coach", text: evaluation.sample_answer }]}
                  />
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

