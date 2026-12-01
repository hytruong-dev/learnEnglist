"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { subscribeCelebrations } from "@/lib/fx";

interface FloatingBadge {
  id: number;
  xp?: number;
  label?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  life: number;
  maxLife: number;
}

const CONFETTI_COLORS = [
  "#0D9488",
  "#14B8A6",
  "#EA580C",
  "#F59E0B",
  "#6366F1",
  "#10B981",
];

export function CelebrationOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const [badges, setBadges] = useState<FloatingBadge[]>([]);

  useEffect(() => {
    const spawnConfetti = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);

      const origins = [
        { x: w * 0.25, y: h * 0.55 },
        { x: w * 0.5, y: h * 0.45 },
        { x: w * 0.75, y: h * 0.55 },
      ];

      for (const origin of origins) {
        for (let i = 0; i < 24; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
          const speed = 5 + Math.random() * 8.5;
          particlesRef.current.push({
            x: origin.x,
            y: origin.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2,
            size: 5 + Math.random() * 5,
            color:
              CONFETTI_COLORS[
                Math.floor(Math.random() * CONFETTI_COLORS.length)
              ],
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.28,
            life: 0,
            maxLife: 65 + Math.random() * 35,
          });
        }
      }

      if (rafRef.current === null) {
        const tick = () => {
          const c = canvasRef.current;
          const ctx = c?.getContext("2d");
          if (!c || !ctx) {
            rafRef.current = null;
            return;
          }
          ctx.clearRect(0, 0, c.width, c.height);

          const remaining: Particle[] = [];
          for (const p of particlesRef.current) {
            p.life += 1;
            if (p.life >= p.maxLife) continue;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.24; // gravity
            p.vx *= 0.99;
            p.rotation += p.vr;

            const alpha = Math.max(0, 1 - p.life / p.maxLife);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
            ctx.restore();
            remaining.push(p);
          }

          particlesRef.current = remaining;
          if (remaining.length > 0) {
            rafRef.current = window.requestAnimationFrame(tick);
          } else {
            ctx.clearRect(0, 0, c.width, c.height);
            rafRef.current = null;
          }
        };
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const unsubscribe = subscribeCelebrations((payload) => {
      if (payload.confetti) {
        spawnConfetti();
      }
      if (payload.xp || payload.label) {
        const id = Date.now() + Math.random();
        setBadges((prev) => [...prev.slice(-3), { id, ...payload }]);
        window.setTimeout(() => {
          setBadges((prev) => prev.filter((b) => b.id !== id));
        }, 1900);
      }
    });

    return () => {
      unsubscribe();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full" />

      {badges.map((b) => (
        <div
          key={b.id}
          className="fixed left-1/2 top-24 animate-xp-float inline-flex items-center gap-2 rounded-full bg-slate-900/95 text-white px-4 py-2 shadow-xl border border-teal-400/50 text-xs sm:text-sm font-bold"
        >
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          {b.xp ? (
            <span className="text-teal-300 font-mono-num">+{b.xp} XP</span>
          ) : null}
          {b.label ? <span>{b.label}</span> : null}
        </div>
      ))}
    </div>
  );
}

