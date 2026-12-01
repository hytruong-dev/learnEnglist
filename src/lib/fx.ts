"use client";

export interface CelebrationPayload {
  xp?: number;
  label?: string;
  confetti?: boolean;
  sound?: "pop" | "flip" | "success" | "celebrate";
}

const EVENT_NAME = "toeic-studio:fx";
const SOUND_PREF_KEY = "toeic-studio-sfx-enabled";

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function isSfxEnabled(): boolean {
  if (typeof window === "undefined") return true;
  const val = window.localStorage.getItem(SOUND_PREF_KEY);
  return val !== "false";
}

export function setSfxEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SOUND_PREF_KEY, enabled ? "true" : "false");
}

/**
 * Lightweight synthesized Web Audio chimes — zero external asset files needed.
 */
export function playSfx(type: "pop" | "flip" | "success" | "celebrate"): void {
  if (!isSfxEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    gainPeak: number,
    wave: OscillatorType = "sine"
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + startOffset + duration
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === "pop") {
    playTone(520, 0, 0.09, 0.08, "triangle");
  } else if (type === "flip") {
    playTone(390, 0, 0.07, 0.06, "sine");
    playTone(540, 0.04, 0.09, 0.06, "sine");
  } else if (type === "success") {
    playTone(523.25, 0, 0.14, 0.09, "triangle"); // C5
    playTone(659.25, 0.09, 0.18, 0.09, "triangle"); // E5
    playTone(783.99, 0.18, 0.26, 0.1, "triangle"); // G5
  } else if (type === "celebrate") {
    playTone(523.25, 0, 0.14, 0.1, "triangle");
    playTone(659.25, 0.08, 0.14, 0.1, "triangle");
    playTone(783.99, 0.16, 0.18, 0.1, "triangle");
    playTone(1046.5, 0.25, 0.36, 0.11, "sine"); // C6 sparkle
  }
}

export function triggerCelebration(payload: CelebrationPayload): void {
  if (typeof window === "undefined") return;
  if (payload.sound) {
    playSfx(payload.sound);
  }
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: payload }));
}

export function subscribeCelebrations(
  handler: (payload: CelebrationPayload) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (ev: Event) => {
    const custom = ev as CustomEvent<CelebrationPayload>;
    if (custom.detail) handler(custom.detail);
  };
  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}

