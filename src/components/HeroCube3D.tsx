"use client";

import React, { useState } from "react";
import { playSfx } from "@/lib/fx";

export function HeroCube3D({ currentScore }: { currentScore: number }) {
  const [turbo, setTurbo] = useState(false);

  const handleTap = () => {
    playSfx("pop");
    setTurbo(true);
    window.setTimeout(() => setTurbo(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      title="Chạm để xoay nhanh khối 3D TOEIC 650"
      aria-label="Khối lập phương 3D mục tiêu TOEIC 650 — chạm để tương tác"
      className="cube-scene w-28 h-28 flex items-center justify-center shrink-0 focus:outline-none group"
    >
      <div className={`cube-3d ${turbo ? "is-fast" : ""}`}>
        <div className="cube-face cube-front">
          <span className="text-[10px] uppercase tracking-wider text-teal-100 font-semibold">
            Mục tiêu
          </span>
          <span className="text-2xl font-extrabold font-mono-num leading-none mt-0.5">
            650+
          </span>
        </div>
        <div className="cube-face cube-back">
          <span className="text-[10px] uppercase tracking-wider text-teal-100 font-semibold">
            Hiện tại
          </span>
          <span className="text-xl font-extrabold font-mono-num leading-none mt-0.5">
            {currentScore}
          </span>
        </div>
        <div className="cube-face cube-right">
          <span className="text-xs font-bold">NGHE</span>
          <span className="text-[10px] text-teal-100 mt-0.5">Listening</span>
        </div>
        <div className="cube-face cube-left">
          <span className="text-xs font-bold">NÓI AI</span>
          <span className="text-[10px] text-teal-100 mt-0.5">Speaking</span>
        </div>
        <div className="cube-face cube-top">
          <span className="text-xs font-bold">ĐỌC</span>
          <span className="text-[10px] text-teal-100 mt-0.5">Reading</span>
        </div>
        <div className="cube-face cube-bottom">
          <span className="text-xs font-bold">VIẾT AI</span>
          <span className="text-[10px] text-teal-100 mt-0.5">Writing</span>
        </div>
      </div>
    </button>
  );
}

