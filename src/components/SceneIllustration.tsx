"use client";

import React from "react";

export function SceneIllustration({ sceneType }: { sceneType?: string }) {
  if (sceneType === "office_meeting") {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 overflow-hidden">
        <svg
          viewBox="0 0 640 320"
          className="w-full h-auto max-h-64 rounded-lg"
          role="img"
          aria-label="Minh họa buổi họp văn phòng có nữ quản lý trình bày biểu đồ trên bảng trắng trước hai đồng nghiệp ngồi bên bàn họp"
        >
          {/* Room background */}
          <rect width="640" height="320" fill="#F0FDFA" />
          <rect x="0" y="220" width="640" height="100" fill="#E2E8F0" />
          {/* Window */}
          <rect x="440" y="30" width="160" height="130" rx="6" fill="#E0F2FE" stroke="#94A3B8" strokeWidth="3" />
          <line x1="520" y1="30" x2="520" y2="160" stroke="#94A3B8" strokeWidth="2" />
          <line x1="440" y1="95" x2="600" y2="95" stroke="#94A3B8" strokeWidth="2" />
          {/* Whiteboard */}
          <rect x="45" y="32" width="240" height="135" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="4" />
          <line x1="70" y1="140" x2="260" y2="140" stroke="#94A3B8" strokeWidth="2" />
          <line x1="70" y1="55" x2="70" y2="140" stroke="#94A3B8" strokeWidth="2" />
          <rect x="92" y="105" width="24" height="35" fill="#99F6E4" />
          <rect x="132" y="85" width="24" height="55" fill="#14B8A6" />
          <rect x="172" y="68" width="24" height="72" fill="#0D9488" />
          <polyline points="85,115 144,82 184,65 240,52" fill="none" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="240" cy="52" r="5" fill="#EA580C" />

          {/* Standing Presenter (Woman in teal blazer) */}
          <circle cx="295" cy="100" r="20" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M277 95 Q295 72 313 95" fill="#334155" />
          <path d="M270 124 L320 124 L328 212 L262 212 Z" fill="#0D9488" />
          <line x1="274" y1="138" x2="225" y2="105" stroke="#0F766E" strokeWidth="8" strokeLinecap="round" />
          <line x1="225" y1="105" x2="195" y2="85" stroke="#475569" strokeWidth="3" strokeLinecap="round" />

          {/* Conference Table */}
          <polygon points="150,210 540,210 580,285 110,285" fill="#D97706" opacity="0.22" />
          <rect x="150" y="206" width="390" height="18" rx="4" fill="#B45309" />
          <rect x="180" y="224" width="14" height="65" fill="#78350F" />
          <rect x="496" y="224" width="14" height="65" fill="#78350F" />

          {/* Seated Colleague 1 */}
          <circle cx="385" cy="146" r="18" fill="#FED7AA" stroke="#1E293B" strokeWidth="2" />
          <path d="M362 170 L408 170 L414 206 L356 206 Z" fill="#334155" />
          {/* Laptop 1 */}
          <polygon points="348,206 392,206 385,184 342,184" fill="#475569" />

          {/* Seated Colleague 2 */}
          <circle cx="485" cy="148" r="18" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M462 172 L508 172 L514 206 L456 206 Z" fill="#1D4ED8" />
          {/* Notebook & Coffee Cup */}
          <rect x="430" y="196" width="36" height="10" rx="2" fill="#FFFFFF" stroke="#64748B" />
          <rect x="295" y="190" width="14" height="16" rx="2" fill="#FFFFFF" stroke="#64748B" />
          <rect x="210" y="195" width="52" height="11" rx="2" fill="#FFFFFF" stroke="#94A3B8" />
        </svg>
        <p className="text-xs text-slate-500 mt-2 text-center">
          Khung cảnh minh họa: Phòng họp công sở hiện đại (Whiteboard, biểu đồ, 3 nhân sự, laptop, tài liệu & cốc cà phê)
        </p>
      </div>
    );
  }

  if (sceneType === "hotel_checkin") {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 overflow-hidden">
        <svg
          viewBox="0 0 640 280"
          className="w-full h-auto max-h-56 rounded-lg"
          role="img"
          aria-label="Minh họa quầy lễ tân khách sạn: nhân viên lễ tân đang kiểm tra hộ chiếu trong khi vị khách đứng chờ kèm vali"
        >
          <rect width="640" height="280" fill="#F8FAFC" />
          <rect x="0" y="200" width="640" height="80" fill="#E2E8F0" />
          {/* Hotel Sign */}
          <rect x="210" y="26" width="220" height="44" rx="8" fill="#0F766E" />
          <text x="320" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700">
            FRONT DESK • RECEPTION
          </text>

          {/* Receptionist behind counter */}
          <circle cx="230" cy="118" r="20" fill="#FED7AA" stroke="#1E293B" strokeWidth="2" />
          <path d="M204 144 L256 144 L262 185 L198 185 Z" fill="#0D9488" />
          {/* Passport in hand */}
          <rect x="262" y="158" width="24" height="18" rx="2" fill="#1E3A8A" />
          <line x1="266" y1="167" x2="282" y2="167" stroke="#FACC15" strokeWidth="2" />

          {/* Reception Counter */}
          <rect x="120" y="182" width="240" height="72" rx="6" fill="#0F172A" />
          <rect x="115" y="176" width="250" height="12" rx="3" fill="#CBD5E1" />
          {/* Monitor on desk */}
          <rect x="148" y="142" width="44" height="30" rx="3" fill="#475569" />
          <rect x="166" y="172" width="8" height="6" fill="#334155" />

          {/* Guest standing with suitcase */}
          <circle cx="430" cy="108" r="20" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <path d="M404 134 L456 134 L462 204 L398 204 Z" fill="#475569" />
          <rect x="410" y="204" width="14" height="50" fill="#1E293B" />
          <rect x="436" y="204" width="14" height="50" fill="#1E293B" />
          {/* Suitcase */}
          <rect x="488" y="175" width="46" height="72" rx="6" fill="#EA580C" />
          <rect x="502" y="146" width="18" height="29" fill="none" stroke="#334155" strokeWidth="3" />
          <circle cx="498" cy="250" r="5" fill="#1E293B" />
          <circle cx="524" cy="250" r="5" fill="#1E293B" />
        </svg>
        <p className="text-xs text-slate-500 mt-2 text-center">
          Khung cảnh minh họa: Nhân viên lễ tân kiểm tra hộ chiếu tại quầy khách sạn trong khi khách đứng chờ
        </p>
      </div>
    );
  }

  return null;
}

