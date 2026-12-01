# learnEnglist — TOEIC 650 Studio (4 Kỹ Năng Tích Hợp AI)

Web app tự học tiếng Anh cá nhân từ con số 0 đến mục tiêu **TOEIC Listening & Reading 650+ và Speaking & Writing 120+/200**, tối ưu Mobile-First (PWA) cho việc học mọi lúc trên điện thoại kèm hiệu ứng 3D sinh động.

## Tính năng chính
- **Giai đoạn 0 — Nhập môn từ con số 0 (`/foundation`):** Bảng 20 âm IPA vàng có hướng dẫn đặt môi/lưỡi tiếng Việt + sóng âm lan tỏa, 6 bài ngữ pháp căn bản (0→A2) kèm bài tập chấm ngay và câu phản xạ nghe chậm `0.75x`.
- **Lộ trình 4 giai đoạn có cổng kiểm tra (`/roadmap`):** 30–36 tuần (2.5–3 giờ/ngày) chia 5 chặng học mỗi ngày.
- **Từ vựng SRS SM-2 với thẻ lật 3D 180° (`/vocab`):** 90 từ vựng khởi tạo (ưu tiên 30 từ Level 0 trước), tự động giãn lịch ôn thông minh và thêm từ mới có AI tự điền IPA + ví dụ.
- **Phòng luyện 4 kỹ năng tích hợp Gemini AI (`/listening`, `/reading`, `/speaking`, `/writing`):**
  - Chấm phát âm **Speaking** trực tiếp từ file ghi âm (`gemini-4-hydrogen`) + sóng giọng nói thời gian thực.
  - Chấm chữa chi tiết từng câu **Writing** + gợi ý cụm từ nâng band điểm.
  - Sinh đề TOEIC mới không giới hạn và tạo giọng đọc TTS (`gemini-3.8-flash-lite-tts`).

## Chạy cục bộ
```bash
npm install
# Tạo file .env.local với GEMINI_API_KEY=...
npm run dev
```

