"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2 } from "lucide-react";

interface AudioLine {
  speaker: string;
  text: string;
}

interface ToeicAudioPlayerProps {
  lines: AudioLine[];
  label?: string;
  compact?: boolean;
}

export function ToeicAudioPlayer({
  lines,
  label = "Nghe bài đọc",
  compact = false,
}: ToeicAudioPlayerProps) {
  const [rate, setRate] = useState<number>(1.0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const combinedText = lines
    .map((l) => l.text.trim())
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlaying(false);
  }, [combinedText]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate > 0.8 ? rate : 1.0;
    }
  }, [rate]);

  const buildSrc = (r: number) =>
    `/api/tts?text=${encodeURIComponent(combinedText.slice(0, 1750))}&rate=${r}`;

  const handlePlayToggle = () => {
    const el = audioRef.current;
    if (!el || !combinedText) return;

    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }

    const targetSrc = buildSrc(rate);
    if (!el.src || !el.src.includes(encodeURIComponent(combinedText.slice(0, 40)))) {
      el.src = targetSrc;
    }
    el.playbackRate = rate > 0.8 ? rate : 1.0;
    setPlaying(true);

    // Synchronous play() inside user tap gesture — works on iOS Safari & Android Chrome
    el.play().catch(() => {
      setPlaying(false);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(combinedText);
        utter.lang = "en-US";
        utter.rate = rate;
        utter.onend = () => setPlaying(false);
        utter.onerror = () => setPlaying(false);
        setPlaying(true);
        window.speechSynthesis.speak(utter);
      }
    });
  };

  const handleRestart = () => {
    const el = audioRef.current;
    if (!el || !combinedText) return;
    el.src = buildSrc(rate);
    el.currentTime = 0;
    el.playbackRate = rate > 0.8 ? rate : 1.0;
    setPlaying(true);
    el.play().catch(() => setPlaying(false));
  };

  return (
    <div
      className={`rounded-2xl border border-teal-200 bg-teal-50/70 ${
        compact ? "p-3" : "p-4"
      } flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={handlePlayToggle}
          className="btn-3d-teal flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl text-white font-bold text-sm min-h-[46px] px-5 py-2.5"
        >
          {playing ? (
            <>
              <Pause className="w-4 h-4 shrink-0" /> Đang phát (Tạm dừng)
            </>
          ) : (
            <>
              <Play className="w-4 h-4 shrink-0" /> {label}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleRestart}
          title="Nghe lại từ đầu"
          aria-label="Nghe lại từ đầu"
          className="min-w-[46px] min-h-[46px] inline-flex items-center justify-center rounded-xl border border-teal-200 bg-white text-teal-800 active:scale-95"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2">
        <span className="text-xs font-medium text-slate-600 inline-flex items-center gap-1 sm:hidden">
          <Volume2 className="w-3.5 h-3.5 text-teal-600" /> Tốc độ nghe:
        </span>
        <div className="flex items-center gap-1.5">
          {[
            { val: 0.75, text: "Chậm 0.75x" },
            { val: 1.0, text: "Chuẩn 1x" },
            { val: 1.2, text: "1.2x" },
          ].map((s) => (
            <button
              key={s.val}
              type="button"
              onClick={() => {
                setRate(s.val);
                if (audioRef.current && playing) {
                  audioRef.current.src = buildSrc(s.val);
                  audioRef.current.play().catch(() => {});
                }
              }}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                rate === s.val
                  ? "bg-teal-700 text-white"
                  : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              {s.text}
            </button>
          ))}
        </div>
      </div>

      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        className="hidden"
      />
    </div>
  );
}
