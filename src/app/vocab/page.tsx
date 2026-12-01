"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Eye,
  Loader2,
  Plus,
  Search,
} from "lucide-react";
import {
  calculateNextSrs,
  getMasteryStatus,
  type ReviewRating,
} from "@/lib/srs";
import { triggerCelebration } from "@/lib/fx";
import { SpeakerButton } from "@/lib/speak";
import type { VocabItem } from "@/lib/types";

const LOCAL_VOCAB_KEY = "toeic-650-vocab-cache-v2";
const ROUND_SIZE = 15;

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

function levelPriority(tag: string): number {
  if (tag === "Level 0") return 0;
  if (tag === "500 Foundation") return 1;
  return 2;
}

function sortVocabForStudy(list: VocabItem[]): VocabItem[] {
  return [...list].sort((a, b) => {
    const lp = levelPriority(a.level_tag) - levelPriority(b.level_tag);
    if (lp !== 0) return lp;
    const t = a.next_review_at.localeCompare(b.next_review_at);
    if (t !== 0) return t;
    return a.id - b.id;
  });
}

function mergeLocalAndServerVocab(
  localList: VocabItem[],
  serverList: VocabItem[]
): VocabItem[] {
  const byWord = new Map<string, VocabItem>();
  for (const s of serverList) {
    byWord.set(s.word.toLowerCase(), s);
  }
  for (const l of localList) {
    const key = l.word.toLowerCase();
    const existing = byWord.get(key);
    if (!existing) {
      byWord.set(key, l);
    } else if (
      l.last_reviewed_at &&
      (!existing.last_reviewed_at ||
        l.last_reviewed_at > existing.last_reviewed_at)
    ) {
      byWord.set(key, {
        ...existing,
        ease_factor: l.ease_factor,
        interval_days: l.interval_days,
        repetitions: l.repetitions,
        next_review_at: l.next_review_at,
        last_reviewed_at: l.last_reviewed_at,
      });
    }
  }
  return sortVocabForStudy(Array.from(byWord.values()));
}

function getDueVocab(list: VocabItem[], nowIso = new Date().toISOString()): VocabItem[] {
  return sortVocabForStudy(list).filter((v) => v.next_review_at <= nowIso);
}

export default function VocabPage() {
  const [items, setItems] = useState<VocabItem[]>([]);
  const [roundQueue, setRoundQueue] = useState<VocabItem[]>([]);
  const [roundTotal, setRoundTotal] = useState<number>(0);
  const [roundDone, setRoundDone] = useState<number>(0);
  const [retryingWords, setRetryingWords] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [syncState, setSyncState] = useState<"synced" | "syncing">("synced");

  const [mode, setMode] = useState<"flashcard" | "library">("flashcard");
  const [revealed, setRevealed] = useState(false);
  const [topic, setTopic] = useState("all");
  const [search, setSearch] = useState("");

  // Add new word form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWord, setNewWord] = useState("");
  const [newMeaning, setNewMeaning] = useState("");
  const [addingWord, setAddingWord] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const saveToLocal = (nextList: VocabItem[]) => {
    try {
      window.localStorage.setItem(LOCAL_VOCAB_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage quota errors
    }
  };

  const startNewRoundFromList = useCallback((vocabList: VocabItem[]) => {
    const due = getDueVocab(vocabList);
    const batch = due.slice(0, ROUND_SIZE);
    setRoundQueue(batch);
    setRoundTotal(batch.length);
    setRoundDone(0);
    setRetryingWords({});
    setRevealed(false);
  }, []);

  // Hydrate instantly from localStorage, then sync once with Cloud server
  useEffect(() => {
    let cancelled = false;
    let cachedList: VocabItem[] = [];

    try {
      const raw = window.localStorage.getItem(LOCAL_VOCAB_KEY);
      if (raw) {
        cachedList = JSON.parse(raw) as VocabItem[];
        if (cachedList.length > 0) {
          setItems(cachedList);
          startNewRoundFromList(cachedList);
          setLoading(false);
        }
      }
    } catch {
      // ignore invalid cache
    }

    (async () => {
      try {
        const res = await fetch("/api/vocab", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const json = await res.json();
        const serverItems: VocabItem[] = json.items || [];
        const merged = mergeLocalAndServerVocab(cachedList, serverItems);
        setItems(merged);
        saveToLocal(merged);
        // Only initialize roundQueue if we didn't already start studying from cache
        if (cachedList.length === 0) {
          startNewRoundFromList(merged);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [startNewRoundFromList]);

  const activeCard = roundQueue[0] || null;

  /**
   * 0ms Instant Optimistic Rating + Background Cloud Sync!
   * - Rating 2/3/4 ("Hơi khó" / "Đã nhớ" / "Quá dễ"): Schedules +1..+4 days ahead & removes from today's round immediately.
   * - Rating 1 ("Chưa nhớ"): Pushes word to the BACK of the current 15-word round so it never repeats back-to-back!
   */
  const handleRate = (rating: ReviewRating) => {
    if (!activeCard) return;

    const now = new Date();
    const srsNext = calculateNextSrs(
      {
        ease_factor: activeCard.ease_factor,
        interval_days: activeCard.interval_days,
        repetitions: activeCard.repetitions,
      },
      rating,
      now
    );

    const updatedCard: VocabItem = {
      ...activeCard,
      ease_factor: srsNext.ease_factor,
      interval_days: srsNext.interval_days,
      repetitions: srsNext.repetitions,
      next_review_at: srsNext.next_review_at,
      last_reviewed_at: now.toISOString(),
    };

    const nextItems = items.map((v) =>
      v.word === activeCard.word ? updatedCard : v
    );
    setItems(nextItems);
    saveToLocal(nextItems);
    setRevealed(false);

    if (rating === 1) {
      // Forgotten: move to the END of the current round so user sees other words first
      setRetryingWords((prev) => ({ ...prev, [activeCard.word]: true }));
      setRoundQueue((prev) => [...prev.slice(1), updatedCard]);
      triggerCelebration({
        label: "Đưa xuống cuối lượt để ôn lại!",
        sound: "pop",
      });
    } else {
      // Remembered: remove from round completely!
      const nextDone = roundDone + 1;
      const remainingInRound = roundQueue.length - 1;
      setRoundDone(nextDone);
      setRoundQueue((prev) => prev.slice(1));

      triggerCelebration({
        xp: rating === 4 ? 15 : 10,
        label:
          remainingInRound === 0
            ? `Hoàn thành trọn vẹn ${roundTotal} từ!`
            : rating === 4
              ? "Nhớ rất tốt (hẹn 4 ngày sau)!"
              : "Đã nhớ (hẹn ngày mai ôn)!",
        confetti: remainingInRound === 0 || nextDone % 5 === 0,
        sound: remainingInRound === 0 ? "celebrate" : "success",
      });
    }

    // Persist asynchronously to permanent Vercel Cloud Storage in background
    setSyncState("syncing");
    fetch(`/api/vocab/${activeCard.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, word: activeCard.word }),
    })
      .catch(() => {})
      .finally(() => setSyncState("synced"));
  };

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
        const json = await res.json();
        if (json.item) {
          const updated = mergeLocalAndServerVocab(items, [
            ...items,
            json.item as VocabItem,
          ]);
          setItems(updated);
          saveToLocal(updated);
        }
        setNewWord("");
        setNewMeaning("");
        setShowAddForm(false);
        setToast("Đã thêm từ mới & đồng bộ Cloud!");
        setTimeout(() => setToast(null), 3000);
      }
    } finally {
      setAddingWord(false);
    }
  };

  const totalDueRemaining = getDueVocab(items).length;
  const learnedCount = items.filter((v) => v.repetitions >= 1).length;

  const filteredItems = items.filter((v) => {
    const matchTopic = topic === "all" || v.topic === topic;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      v.word.toLowerCase().includes(q) ||
      v.meaning_vi.toLowerCase().includes(q);
    return matchTopic && matchQuery;
  });

  if (loading) {
    return (
      <div className="max-w-xl mx-auto space-y-4 animate-pulse">
        <div className="h-16 rounded-2xl bg-slate-200/70" />
        <div className="h-80 rounded-3xl bg-slate-200/70" />
      </div>
    );
  }

  const roundProgressPct =
    roundTotal > 0 ? Math.min(100, Math.round((roundDone / roundTotal) * 100)) : 100;

  return (
    <div className="max-w-xl mx-auto space-y-4">
      {/* Top Header with Cloud Sync Indicator */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Học Từ Vựng
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
              <Cloud className="w-3 h-3 text-teal-600" />
              {syncState === "syncing" ? "Đang lưu Cloud..." : "Đã lưu Cloud"}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Đã học qua:{" "}
            <strong className="text-teal-700 font-mono-num">
              {learnedCount}/{items.length} từ
            </strong>{" "}
            • Còn cần ôn:{" "}
            <strong className="text-orange-600 font-mono-num">
              {totalDueRemaining}
            </strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-teal-600 text-white text-xs sm:text-sm font-bold px-3.5 py-2 shrink-0"
        >
          <Plus className="w-4 h-4" /> Thêm từ
        </button>
      </div>

      {/* Mode Switch */}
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
          Học theo lượt ({roundQueue.length})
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

      {/* FLASHCARD 15-WORD ROUND MODE */}
      {mode === "flashcard" && (
        <div className="space-y-4">
          {!activeCard ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-teal-600 mx-auto" />
              <h2 className="text-xl font-extrabold text-slate-900">
                {roundTotal > 0
                  ? `Tuyệt vời! Bạn vừa hoàn thành xong lượt ${roundTotal} từ!`
                  : "Bạn đã ôn hết toàn bộ từ cần học hôm nay!"}
              </h2>
              <p className="text-sm text-slate-600">
                {totalDueRemaining > 0
                  ? `Các từ vừa thuộc đã được hẹn ngày mai/4 ngày sau mới hỏi lại. Bạn còn ${totalDueRemaining} từ mới nếu muốn học thêm lượt tiếp theo.`
                  : "Toàn bộ từ đã được lưu lên Cloud và hẹn lịch nhắc ôn vào những ngày tới."}
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-1">
                {totalDueRemaining > 0 && (
                  <button
                    type="button"
                    onClick={() => startNewRoundFromList(items)}
                    className="btn-3d-orange min-h-[50px] rounded-2xl text-white text-base font-bold px-6 py-3 inline-flex items-center justify-center gap-2"
                  >
                    Học tiếp lượt mới ({Math.min(ROUND_SIZE, totalDueRemaining)} từ)
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMode("library")}
                  className="btn-3d-teal min-h-[50px] rounded-2xl text-white text-sm font-bold px-6 py-3"
                >
                  Xem danh sách từ ({items.length})
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 15-Word Round Progress Bar */}
              <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700">
                    Tiến độ lượt này:{" "}
                    <span className="text-teal-700 font-mono-num">
                      {roundDone} / {roundTotal} từ
                    </span>
                  </span>
                  {retryingWords[activeCard.word] && (
                    <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700">
                      Ôn lại từ chưa nhớ
                    </span>
                  )}
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-teal-600 rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(5, roundProgressPct)}%` }}
                  />
                </div>
              </div>

              {/* Single Solid Card */}
              <div
                key={`${activeCard.word}-${retryingWords[activeCard.word] ? "retry" : "first"}`}
                className="rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm space-y-5 animate-enter"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 font-bold">
                    {activeCard.topic}
                  </span>
                  <span className="font-mono-num text-slate-400">
                    Còn {roundQueue.length} thẻ trong lượt
                  </span>
                </div>

                {/* Big Word + Speaker */}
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

                  <div className="pt-2 flex justify-center">
                    <SpeakerButton
                      text={activeCard.word}
                      rate={0.9}
                      variant="primary"
                      label="Nghe đọc từ này"
                      className="w-full sm:w-auto"
                    />
                  </div>
                </div>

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
                    onClick={() => handleRate(1)}
                    className="btn-3d-surface min-h-[58px] rounded-2xl border border-red-200 bg-red-50 text-red-800 px-3 py-2.5 text-center"
                  >
                    <p className="text-base font-bold">Chưa nhớ</p>
                    <p className="text-xs opacity-80">Hỏi lại cuối lượt 15 từ</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate(2)}
                    className="btn-3d-surface min-h-[58px] rounded-2xl border border-amber-200 bg-amber-50 text-amber-900 px-3 py-2.5 text-center"
                  >
                    <p className="text-base font-bold">Hơi khó</p>
                    <p className="text-xs opacity-80">Hẹn ngày mai ôn lại</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate(3)}
                    className="btn-3d-teal min-h-[58px] rounded-2xl text-white px-3 py-2.5 text-center"
                  >
                    <p className="text-base font-bold">Đã nhớ</p>
                    <p className="text-xs text-teal-100">Qua từ mới (+10 XP)</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate(4)}
                    className="btn-3d-orange min-h-[58px] rounded-2xl text-white px-3 py-2.5 text-center"
                  >
                    <p className="text-base font-bold">Quá dễ</p>
                    <p className="text-xs text-orange-100">4 ngày sau mới hỏi</p>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* WORD LIBRARY LIST */}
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
            {filteredItems.map((item) => {
              const status = getMasteryStatus(item);
              return (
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
                      {item.repetitions > 0 && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          {status === "mastered"
                            ? "Thành thạo"
                            : `Hẹn ${item.interval_days}d`}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-teal-800">
                      {item.meaning_vi}
                    </p>
                  </div>

                  <SpeakerButton
                    text={item.word}
                    rate={0.9}
                    variant="icon"
                    label={`Nghe từ ${item.word}`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
