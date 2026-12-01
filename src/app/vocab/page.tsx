"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Volume2,
  Loader2,
} from "lucide-react";
import { getMasteryStatus } from "@/lib/srs";
import { playSfx, triggerCelebration } from "@/lib/fx";
import type { VocabItem } from "@/lib/types";

const TOPICS = [
  "all",
  "Level 0: Nhập môn",
  "Office & HR",
  "Meetings & Schedules",
  "Finance & Contracts",
  "Travel & Logistics",
  "Marketing & Customers",
  "Grammar & Connectors",
];

export default function VocabPage() {
  const [items, setItems] = useState<VocabItem[]>([]);
  const [dueQueue, setDueQueue] = useState<VocabItem[]>([]);
  const [mode, setMode] = useState<"flashcard" | "library">("flashcard");
  const [flipped, setFlipped] = useState(false);
  const [topic, setTopic] = useState("all");
  const [search, setSearch] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  // Add new word form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWord, setNewWord] = useState("");
  const [newMeaning, setNewMeaning] = useState("");
  const [addingWord, setAddingWord] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadVocab = useCallback(async () => {
    const [allRes, dueRes] = await Promise.all([
      fetch("/api/vocab", { cache: "no-store" }),
      fetch("/api/vocab?due=true", { cache: "no-store" }),
    ]);
    if (allRes.ok) {
      const json = await allRes.json();
      setItems(json.items || []);
    }
    if (dueRes.ok) {
      const json = await dueRes.json();
      setDueQueue(json.items || []);
    }
  }, []);

  useEffect(() => {
    loadVocab();
  }, [loadVocab]);

  const activeCard = dueQueue[0] || null;

  const speakWord = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  const handleRate = useCallback(
    async (rating: 1 | 2 | 3 | 4) => {
      if (!activeCard || submittingReview) return;
      setSubmittingReview(true);
      try {
        const res = await fetch(`/api/vocab/${activeCard.id}/review`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rating }),
        });
        if (res.ok) {
          const nextReviewed = reviewedCount + 1;
          setReviewedCount(nextReviewed);
          const xpEarned = rating === 4 ? 15 : rating === 3 ? 10 : 5;
          triggerCelebration({
            xp: xpEarned,
            label:
              rating === 4
                ? "Nhớ siêu nhanh!"
                : rating === 3
                  ? "Chuẩn SM-2!"
                  : undefined,
            confetti: nextReviewed % 5 === 0 || dueQueue.length <= 1,
            sound: rating >= 3 ? "success" : "pop",
          });
          setFlipped(false);
          await loadVocab();
        }
      } finally {
        setSubmittingReview(false);
      }
    },
    [activeCard, submittingReview, loadVocab, reviewedCount, dueQueue.length]
  );

  // Keyboard shortcuts for smooth daily SRS practice
  useEffect(() => {
    if (mode !== "flashcard" || showAddForm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        playSfx("flip");
        setFlipped((f) => !f);
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        handleRate(Number(e.key) as 1 | 2 | 3 | 4);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, flipped, showAddForm, handleRate]);

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim()) return;
    setAddingWord(true);
    try {
      const res = await fetch("/api/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: newWord.trim(),
          meaning_vi: newMeaning.trim() || undefined,
          autoEnrich: true,
        }),
      });
      if (res.ok) {
        setNewWord("");
        setNewMeaning("");
        setShowAddForm(false);
        setToast("Đã lưu từ mới vào bộ thẻ SRS!");
        setTimeout(() => setToast(null), 3000);
        await loadVocab();
      }
    } finally {
      setAddingWord(false);
    }
  };

  const masteredCount = items.filter(
    (v) => getMasteryStatus(v) === "mastered"
  ).length;
  const learningCount = items.filter(
    (v) => getMasteryStatus(v) === "learning"
  ).length;

  const filteredItems = items.filter((v) => {
    const matchTopic = topic === "all" || v.topic === topic;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      v.word.toLowerCase().includes(q) ||
      v.meaning_vi.toLowerCase().includes(q);
    return matchTopic && matchQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Từ vựng TOEIC 650 (Lặp lại ngắt quãng SRS)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Cần ôn hôm nay:{" "}
            <strong className="text-orange-700 font-mono-num">
              {dueQueue.length} thẻ
            </strong>{" "}
            • Thành thạo:{" "}
            <strong className="text-teal-700 font-mono-num">
              {masteredCount}/{items.length}
            </strong>{" "}
            • Đang nhớ:{" "}
            <strong className="text-slate-900 font-mono-num">
              {learningCount}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
            <button
              type="button"
              onClick={() => setMode("flashcard")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === "flashcard"
                  ? "bg-white text-slate-900"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Ôn Flashcard ({dueQueue.length})
            </button>
            <button
              type="button"
              onClick={() => setMode("library")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === "library"
                  ? "bg-white text-slate-900"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Kho từ ({items.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2.5 transition-colors"
          >
            <Plus className="w-4 h-4" /> Thêm từ mới
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 text-sm text-teal-800 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-600" /> {toast}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleAddWord}
          className="rounded-2xl bg-white border border-teal-200 p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Sparkles className="w-4 h-4 text-teal-600" /> Thêm từ vựng vào bộ thẻ SRS
          </div>
          <p className="text-xs text-slate-500">
            Chỉ cần nhập từ tiếng Anh — nếu bỏ trống nghĩa, hệ thống sẽ tự nhờ AI điền phiên âm IPA, nghĩa tiếng Việt và câu ví dụ công sở.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="Ví dụ: reimbursement, streamline, prior to..."
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              value={newMeaning}
              onChange={(e) => setNewMeaning(e.target.value)}
              placeholder="Nghĩa tiếng Việt (có thể để trống để AI tự điền)"
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={addingWord}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
            >
              {addingWord && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {addingWord ? "Đang xử lý..." : "Lưu vào SRS"}
            </button>
          </div>
        </form>
      )}

      {/* FLASHCARD REVIEW MODE */}
      {mode === "flashcard" && (
        <div className="max-w-2xl mx-auto space-y-4">
          {!activeCard ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-teal-600 mx-auto" />
              <h2 className="text-xl font-bold text-slate-900">
                Xuất sắc! Bạn đã ôn hết thẻ đến hạn hôm nay.
              </h2>
              <p className="text-sm text-slate-600">
                Hệ thống SM-2 đã xếp lịch ôn tiếp theo tối ưu trí nhớ dài hạn. Bạn có thể chuyển sang Kho từ hoặc luyện Listening/Reading ngay.
              </p>
              <button
                type="button"
                onClick={() => setMode("library")}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5 mt-2"
              >
                <BookOpen className="w-4 h-4" /> Xem toàn bộ kho từ
              </button>
            </div>
          ) : (
            <>
              {/* True 3D Flip Perspective Flashcard */}
              <div className="perspective-1200">
                <div
                  className={`flip-card-inner min-h-[360px] ${
                    flipped ? "is-flipped" : ""
                  }`}
                >
                  {/* FRONT FACE (English Word) */}
                  <div
                    onClick={() => {
                      playSfx("flip");
                      setFlipped(true);
                    }}
                    className="flip-card-face absolute inset-0 rounded-3xl bg-gradient-to-br from-white via-white to-teal-50/70 border-2 border-slate-200 hover:border-teal-400 shadow-lg shadow-slate-900/5 p-6 sm:p-8 flex flex-col justify-between cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="px-3 py-1 rounded-full bg-teal-50 border border-teal-200/70 text-teal-800 font-semibold">
                        {activeCard.topic}
                      </span>
                      <span className="font-mono-num">
                        Còn lại: {dueQueue.length} thẻ • Lần ôn:{" "}
                        {activeCard.repetitions}
                      </span>
                    </div>

                    <div className="text-center my-6 space-y-3">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                        Chạm vào thẻ để lật 3D
                      </p>
                      <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                        {activeCard.word}
                      </h2>
                      <div className="flex items-center justify-center gap-2.5 text-sm text-slate-600">
                        {activeCard.ipa && (
                          <span className="font-mono-num text-teal-700 font-medium">
                            {activeCard.ipa}
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-xs font-medium">
                          {activeCard.part_of_speech}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakWord(activeCard.word);
                          }}
                          aria-label="Nghe phát âm từ vựng"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Nghe
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playSfx("flip");
                          setFlipped(true);
                        }}
                        className="btn-3d-teal inline-flex items-center gap-2 rounded-xl text-white text-sm font-semibold px-6 py-3"
                      >
                        <RotateCw className="w-4 h-4" /> Lật thẻ xem nghĩa (Space)
                      </button>
                    </div>
                  </div>

                  {/* BACK FACE (Meaning + TOEIC Context) */}
                  <div className="flip-card-face flip-card-back absolute inset-0 rounded-3xl bg-gradient-to-br from-teal-50/70 via-white to-white border-2 border-teal-500 shadow-xl shadow-teal-900/10 p-6 sm:p-8 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-bold text-slate-900 text-sm">
                        {activeCard.word}{" "}
                        <span className="font-mono-num font-normal text-teal-700">
                          {activeCard.ipa}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playSfx("flip");
                          setFlipped(false);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-teal-700"
                      >
                        <RotateCw className="w-3.5 h-3.5" /> Lật lại
                      </button>
                    </div>

                    <div className="my-4 space-y-4">
                      <div className="text-center">
                        <span className="text-[11px] uppercase tracking-wider font-bold text-teal-600">
                          Nghĩa tiếng Việt
                        </span>
                        <p className="text-2xl sm:text-3xl font-extrabold text-teal-900 mt-1">
                          {activeCard.meaning_vi}
                        </p>
                      </div>

                      {activeCard.example_en && (
                        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm sm:text-base font-medium text-slate-900">
                              &ldquo;{activeCard.example_en}&rdquo;
                            </p>
                            <button
                              type="button"
                              onClick={() => speakWord(activeCard.example_en)}
                              aria-label="Nghe câu ví dụ"
                              className="p-2 rounded-xl bg-white border border-slate-200 text-teal-700 hover:bg-teal-50 shrink-0"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                          {activeCard.example_vi && (
                            <p className="text-xs sm:text-sm text-slate-600">
                              {activeCard.example_vi}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <p className="text-center text-xs text-slate-500">
                      Chọn mức độ nhớ bên dưới (hoặc bấm phím 1 – 4) để lên lịch ôn SM-2
                    </p>
                  </div>
                </div>
              </div>

              {/* Tactile 3D SM-2 Rating Buttons */}
              {flipped && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 animate-enter">
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleRate(1)}
                    className="btn-3d-surface rounded-2xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 p-3 text-center"
                  >
                    <p className="text-sm font-bold">1. Quên</p>
                    <p className="text-[11px] opacity-80">Ôn sau 10 phút</p>
                  </button>
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleRate(2)}
                    className="btn-3d-surface rounded-2xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 p-3 text-center"
                  >
                    <p className="text-sm font-bold">2. Khó</p>
                    <p className="text-[11px] opacity-80">Ôn lại sớm</p>
                  </button>
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleRate(3)}
                    className="btn-3d-teal rounded-2xl text-white p-3 text-center"
                  >
                    <p className="text-sm font-bold">3. Nhớ tốt</p>
                    <p className="text-[11px] text-teal-100">+10 XP • Chuẩn SM-2</p>
                  </button>
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleRate(4)}
                    className="btn-3d-orange rounded-2xl text-white p-3 text-center"
                  >
                    <p className="text-sm font-bold">4. Rất dễ</p>
                    <p className="text-[11px] text-orange-100">+15 XP • Giãn xa</p>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* VOCAB LIBRARY MODE */}
      {mode === "library" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm từ tiếng Anh hoặc nghĩa tiếng Việt..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    topic === t
                      ? "bg-teal-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {t === "all" ? "Tất cả" : t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredItems.map((item) => {
              const status = getMasteryStatus(item);
              return (
                <div
                  key={item.id}
                  className="rounded-xl bg-white border border-slate-200 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {item.word}
                        </span>
                        <span className="text-xs font-mono-num text-teal-700">
                          {item.ipa}
                        </span>
                        <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          {item.part_of_speech}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-teal-800 mt-0.5">
                        {item.meaning_vi}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakWord(item.word)}
                        aria-label={`Nghe phát âm ${item.word}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-teal-50 hover:text-teal-700"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          status === "mastered"
                            ? "bg-emerald-100 text-emerald-800"
                            : status === "learning"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {status === "mastered"
                          ? "Thành thạo"
                          : status === "learning"
                            ? `Ôn ${item.interval_days}d`
                            : "Mới"}
                      </span>
                    </div>
                  </div>
                  {item.example_en && (
                    <p className="text-xs text-slate-600 italic">
                      {item.example_en}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

