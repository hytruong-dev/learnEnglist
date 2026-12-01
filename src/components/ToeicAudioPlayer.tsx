"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, Loader2 } from "lucide-react";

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
  label = "Trình phát Audio TOEIC",
  compact = false,
}: ToeicAudioPlayerProps) {
  const [rate, setRate] = useState<number>(1.0);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [engine, setEngine] = useState<"idle" | "gemini-tts" | "browser">("idle");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const linesKey = JSON.stringify(lines);

  useEffect(() => {
    stopAll();
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setEngine("idle");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linesKey]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const stopAll = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  };

  const speakWithBrowser = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    setEngine("browser");
    setPlaying(true);

    const voices = window.speechSynthesis.getVoices();
    const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
    const speakers = Array.from(new Set(lines.map((l) => l.speaker)));

    lines.forEach((line, idx) => {
      const utter = new SpeechSynthesisUtterance(line.text);
      utter.lang = "en-US";
      utter.rate = rate;
      if (enVoices.length > 0) {
        const speakerIdx = Math.max(0, speakers.indexOf(line.speaker));
        utter.voice = enVoices[speakerIdx % enVoices.length];
      }
      if (idx === lines.length - 1) {
        utter.onend = () => setPlaying(false);
        utter.onerror = () => setPlaying(false);
      }
      window.speechSynthesis.speak(utter);
    });
  };

  const handlePlayToggle = async () => {
    if (playing) {
      if (engine === "gemini-tts" && audioRef.current) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        stopAll();
      }
      return;
    }

    // Already have cached Gemini audio blob
    if (audioUrl && audioRef.current) {
      audioRef.current.playbackRate = rate;
      await audioRef.current.play();
      setPlaying(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.startsWith("audio/")) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setEngine("gemini-tts");
        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.playbackRate = rate;
            audioRef.current.play().catch(() => {});
            setPlaying(true);
          }
        }, 50);
      } else {
        speakWithBrowser();
      }
    } catch {
      speakWithBrowser();
    } finally {
      setLoading(false);
    }
  };

  const handleRewind5s = () => {
    if (engine === "gemini-tts" && audioRef.current) {
      audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 5);
    } else {
      speakWithBrowser();
    }
  };

  return (
    <div
      className={`rounded-xl border border-teal-200 bg-teal-50/60 ${
        compact ? "p-3" : "p-4"
      } flex flex-wrap items-center justify-between gap-3`}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handlePlayToggle}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold text-sm px-4 py-2.5 transition-colors"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : playing ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          <span>{loading ? "Đang tạo giọng..." : playing ? "Tạm dừng" : "Phát Audio"}</span>
        </button>

        <button
          type="button"
          onClick={handleRewind5s}
          title="Nghe lại"
          className="p-2.5 rounded-xl border border-teal-200 bg-white text-teal-800 hover:bg-teal-100 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="hidden sm:block">
          <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-teal-600" /> {label}
          </p>
          <p className="text-xs text-slate-500">
            {engine === "gemini-tts"
              ? "Giọng Gemini 3.8 TTS (đã lưu cache)"
              : engine === "browser"
                ? "Giọng Web Speech trình duyệt"
                : "Hỗ trợ tua lại & điều chỉnh tốc độ"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {[0.75, 1.0, 1.25].map((speed) => (
          <button
            key={speed}
            type="button"
            onClick={() => setRate(speed)}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono-num font-semibold transition-colors ${
              rate === speed
                ? "bg-teal-700 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {speed}x
          </button>
        ))}
      </div>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setPlaying(false)}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          className="hidden"
        />
      )}
    </div>
  );
}

