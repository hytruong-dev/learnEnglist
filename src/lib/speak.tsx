"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Volume2 } from "lucide-react";

let sharedAudio: HTMLAudioElement | null = null;
let activeId: string | null = null;
const listeners = new Set<(playingId: string | null) => void>();

function notify(id: string | null) {
  activeId = id;
  listeners.forEach((fn) => fn(id));
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = "auto";
    sharedAudio.addEventListener("ended", () => notify(null));
    sharedAudio.addEventListener("pause", () => {
      if (sharedAudio && sharedAudio.ended) notify(null);
    });
    sharedAudio.addEventListener("error", () => notify(null));
  }
  return sharedAudio;
}

function fallbackBrowserSpeak(text: string, rate: number, id: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    notify(null);
    return;
  }
  try {
    const synth = window.speechSynthesis;
    if (synth.speaking) {
      synth.cancel();
    }
    if (synth.paused) {
      synth.resume();
    }
    const utter = new SpeechSynthesisUtterance(text);
    // Prevent mobile browser garbage-collecting utterance mid-speech
    (window as unknown as { __activeUtter?: SpeechSynthesisUtterance }).__activeUtter =
      utter;
    utter.lang = "en-US";
    utter.rate = Math.max(0.6, Math.min(1.3, rate));
    const voices = synth.getVoices();
    const enVoice =
      voices.find((v) => v.lang === "en-US") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en"));
    if (enVoice) utter.voice = enVoice;

    utter.onend = () => notify(null);
    utter.onerror = () => notify(null);
    notify(id);
    window.setTimeout(() => synth.speak(utter), 30);
  } catch {
    notify(null);
  }
}

export function stopSpeaking(): void {
  if (sharedAudio) {
    sharedAudio.pause();
    sharedAudio.currentTime = 0;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  notify(null);
}

/**
 * Plays spoken English reliably on iPhone Safari, Android Chrome, WebViews, and Desktop.
 * Calls `audio.play()` synchronously inside the user tap gesture pointing to `/api/tts`
 * so mobile autoplay policies never block it!
 */
export function speakEnglish(
  text: string,
  rate = 1.0,
  id = text
): void {
  const cleaned = text.trim();
  if (!cleaned) return;

  // Tapping the same button while playing stops it cleanly
  if (activeId === id && sharedAudio && !sharedAudio.paused) {
    stopSpeaking();
    return;
  }

  const audio = getSharedAudio();
  if (!audio) return;

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  audio.pause();
  const src = `/api/tts?text=${encodeURIComponent(cleaned)}&rate=${rate}`;
  audio.src = src;
  audio.playbackRate = rate > 0.8 ? rate : 1.0;
  notify(id);

  const playPromise = audio.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {
      // Offline fallback to browser speechSynthesis
      fallbackBrowserSpeak(cleaned, rate, id);
    });
  }
}

interface SpeakerButtonProps {
  text: string;
  rate?: number;
  label?: string;
  variant?: "primary" | "soft" | "icon";
  className?: string;
}

export function SpeakerButton({
  text,
  rate = 0.95,
  label = "Nghe phát âm",
  variant = "soft",
  className = "",
}: SpeakerButtonProps) {
  const buttonId = `${text}::${rate}`;
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const fn = (currentId: string | null) => {
      setIsPlaying(currentId === buttonId);
    };
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, [buttonId]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    speakEnglish(text, rate, buttonId);
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border transition-all active:scale-95 ${
          isPlaying
            ? "bg-teal-600 border-teal-600 text-white shadow-md"
            : "bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100"
        } ${className}`}
      >
        {isPlaying ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Volume2 className="w-5 h-5" />
        )}
      </button>
    );
  }

  if (variant === "primary") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`btn-3d-orange inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl text-white font-bold text-sm sm:text-base select-none ${className}`}
      >
        <Volume2 className={`w-5 h-5 shrink-0 ${isPlaying ? "animate-bounce" : ""}`} />
        <span>{isPlaying ? "Đang đọc... (Chạm để dừng)" : label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border font-semibold text-sm transition-all active:scale-95 select-none ${
        isPlaying
          ? "bg-teal-600 border-teal-600 text-white shadow-sm"
          : "bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100"
      } ${className}`}
    >
      <Volume2 className={`w-4 h-4 shrink-0 ${isPlaying ? "animate-bounce" : ""}`} />
      <span>{isPlaying ? "Đang đọc..." : label}</span>
    </button>
  );
}

