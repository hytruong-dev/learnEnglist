"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Loader2,
  Plus,
  Search,
} from "lucide-react";
import { getMasteryStatus } from "@/lib/srs";
import { triggerCelebration } from "@/lib/fx";
import { SpeakerButton } from "@/lib/speak";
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
  const [revealed, setRevealed] = useState(false);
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
          const nextCount = reviewedCount + 1;
          setReviewedCount(nextCount);
          triggerCelebration({
            xp: rating >= 3 ? 10 : 5,
            label: rating >= 3 ? "Đã ghi nhớ!" : undefined,
            confetti: nextCount % 5 === 0 || dueQueue.length <= 1,
            sound: rating >= 3 ? "success" : "pop",
          });
          setRevealed(false);
          await loadVocab();
        }
      } finally {
        setSubmittingReview(false);
      }
    },
    [activeCard, submittingReview, loadVocab, reviewedCount, dueQueue.length]
  );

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
        setToast("Đã thêm từ mới vào danh sách học!");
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
    <div className="max-w-xl mx-auto space-y-4">
      {/* Simple Top Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Học Từ Vựng
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Cần học hôm nay:{" "}
            <strong className="text-orange-600 font-mono-num">
              {dueQueue.length} từ
            </strong>{" "}
            • Đã thuộc: <strong>{masteredCount}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-teal-600 text-white text-xs sm:text-sm font-bold px-3.5 py-2"
        >
          <Plus className="w-4 h-4" /> Thêm từ
        </button>
      </div>

      {/* Mode Switch (2 Big Tabs) */}
      <div className="grid grid-cols-2 gap-1.5 bg-slate-200/80 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setMode("flashcard")}
          className={`min-h-[44px] rounded-xl text-sm font-bold transition-colors ${
            mode === "flashcard"
              ? "bg-white text-teal-800 shadow-xs"
              : "text-slate-600"
          }`}
        >
          Học thẻ ({dueQueue.length})
        </button>
        <button
          type="button"
          onClick={() => setMode("library")}
          className={`min-h-[44px] rounded-xl text-sm font-bold transition-colors ${
            mode === "library"
              ? "bg-white text-teal-800 shadow-xs"
              : "text-slate-600"
          }`}
        >
          Danh sách ({items.length})
        </button>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {toast}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleAddWord}
          className="rounded-2xl bg-white border border-teal-300 p-4 space-y-3"
        >
          <p className="text-sm font-bold text-slate-900">
            Thêm từ tiếng Anh muốn học
          </p>
          <input
            type="text"
            required
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder="Nhập từ tiếng Anh (ví dụ: ticket, hotel...)"
            className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-base"
          />
          <input
            type="text"
            value={newMeaning}
            onChange={(e) => setNewMeaning(e.target.value)}
            placeholder="Nghĩa tiếng Việt (bỏ trống AI sẽ tự điền)"
            className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-base"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="flex-1 min-h-[44px] rounded-xl bg-slate-100 text-sm font-semibold text-slate-700"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={addingWord}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 text-white text-sm font-bold"
            >
              {addingWord && <Loader2 className="w-4 h-4 animate-spin" />}
              Lưu từ
            </button>
          </div>
        </form>
      )}

      {/* SIMPLE, ZERO-OVERLAP MOBILE FLASHCARD */}
      {mode === "flashcard" && (
        <div className="space-y-4">
          {!activeCard ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-teal-600 mx-auto" />
              <h2 className="text-xl font-bold text-slate-900">
                Bạn đã học xong toàn bộ từ hôm nay!
              </h2>
              <p className="text-sm text-slate-600">
                Hệ thống đã hẹn lịch nhắc ôn lại vào các ngày tới để bạn không bị quên.
              </p>
              <button
                type="button"
                onClick={() => setMode("library")}
                className="btn-3d-teal min-h-[48px] rounded-2xl text-white text-sm font-bold px-6 py-3"
              >
                Xem danh sách {items.length} từ
              </button>
            </div>
          ) : (
            <>
              <div
                key={activeCard.id}
                className="rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm space-y-5 animate-enter"
              >
                {/* Topic & Counter */}
                <div className="flex items-center justify-between text-xs">
                  <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 font-bold">
                    {activeCard.topic}
                  </span>
                  <span className="font-mono-num text-slate-500">
                    Còn {dueQueue.length} từ
                  </span>
                </div>

                {/* Big Word + IPA + Guaranteed Working Speaker Button */}
                <div className="text-center py-3 space-y-3">
                  <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                    {activeCard.word}
                  </h2>

                  <div className="flex items-center justify-center gap-2 text-base">
                    {activeCard.ipa && (
                      <span className="font-mono-num text-teal-700 font-semibold">
                        {activeCard.ipa}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
                      {activeCard.part_of_speech}
                    </span>
                  </div>

                  {/* GIANT SPEAKER BUTTON - Easy to tap with 1 thumb */}
                  <div className="pt-2 flex justify-center gap-2">
                    <SpeakerButton
                      text={activeCard.word}
                      rate={0.9}
                      variant="primary"
                      label="Nghe đọc từ này"
                      className="w-full sm:w-auto"
                    />
                  </div>
                </div>

                {/* Meaning & Example Section */}
                {!revealed ? (
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="btn-3d-teal w-full min-h-[52px] rounded-2xl text-white font-bold text-base inline-flex items-center justify-center gap-2"
                  >
                    <Eye className="w-5 h-5" /> Chạm để xem nghĩa tiếng Việt
                  </button>
                ) : (
                  <div className="border-t border-slate-200 pt-5 space-y-4 animate-enter">
                    <div className="text-center">
                      <p className="text-xs uppercase font-bold text-slate-400">
                        Nghĩa tiếng Việt
                      </p>
                      <p className="text-2xl font-extrabold text-teal-800 mt-1">
                        {activeCard.meaning_vi}
                      </p>
                    </div>

                    {activeCard.example_en && (
                      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-sm sm:text-base font-semibold text-slate-900">
                            {activeCard.example_en}
                          </p>
                          {activeCard.example_vi && (
                            <p className="text-xs sm:text-sm text-slate-600">
                              {activeCard.example_vi}
                            </p>
                          )}
                        </div>
                        <SpeakerButton
                          text={activeCard.example_en}
                          rate={0.9}
                          variant="icon"
                          label="Nghe câu ví dụ"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 2x2 Large Thumb Rating Buttons */}
              {revealed && (
                <div className="grid grid-cols-2 gap-2.5 animate-enter">
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleRate(1)}
                    className="btn-3d-surface min-h-[56px] rounded-2xl border border-red-200 bg-red-50 text-red-800 px-3 py-2.5 text-center"
                  >
                    <p className="text-base font-bold">Chưa nhớ</p>
                    <p className="text-xs opacity-80">Học lại sau 10 phút</p>
                  </button>
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleRate(2)}
                    className="btn-3d-surface min-h-[56px] rounded-2xl border border-amber-200 bg-amber-50 text-amber-900 px-3 py-2.5 text-center"
                  >
                    <p className="text-base font-bold">Hơi khó</p>
                    <p className="text-xs opacity-80">Ngày mai ôn lại</p>
                  </button>
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleRate(3)}
                    className="btn-3d-teal min-h-[56px] rounded-2xl text-white px-3 py-2.5 text-center"
                  >
                    <p className="text-base font-bold">Đã nhớ</p>
                    <p className="text-xs text-teal-100">+10 XP</p>
                  </button>
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => handleRate(4)}
                    className="btn-3d-orange min-h-[56px] rounded-2xl text-white px-3 py-2.5 text-center"
                  >
                    <p className="text-base font-bold">Quá dễ</p>
                    <p className="text-xs text-orange-100">+15 XP</p>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SIMPLE WORD LIST MODE */}
      {mode === "library" && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm từ tiếng Anh hoặc tiếng Việt..."
              className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl border border-slate-200 bg-white text-base"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                  topic === t
                    ? "bg-teal-600 text-white"
                    : "bg-white border border-slate-200 text-slate-700"
                }`}
              >
                {t === "all" ? "Tất cả" : t}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-extrabold text-slate-900">
                      {item.word}
                    </span>
                    <span className="text-xs font-mono-num text-teal-700">
                      {item.ipa}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-teal-800">
                    {item.meaning_vi}
                  </p>
                  {item.example_en && (
                    <p className="text-xs text-slate-500 truncate">
                      {item.example_en}
                    </p>
                  )}
                </div>

                <SpeakerButton
                  text={item.word}
                  rate={0.9}
                  variant="icon"
                  label={`Nghe từ ${item.word}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
