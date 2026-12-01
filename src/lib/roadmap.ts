import type {
  DailyBlock,
  RoadmapPhase,
  SkillType,
  StartingLevel,
} from "./types";

export interface RoadmapSummary {
  total_weeks: number;
  estimated_months: string;
  current_week: number;
  phases: RoadmapPhase[];
}

export function getTotalWeeksForLevel(
  level: StartingLevel,
  dailyMinutes: number
): number {
  // Honest CEFR/ETS guided learning hours:
  // Zero-base -> TOEIC LR 650 + SW 120+ requires ~520-600 active hours:
  //   150m/day (~15h/week) => 36 weeks (~8.5 months)
  //   180m/day (~18h/week) => 30 weeks (~7 months)
  const baseWeeks: Record<StartingLevel, number> = {
    beginner: 36,
    elementary: 20,
    intermediate: 12,
  };
  const factor = dailyMinutes >= 175 ? 0.84 : dailyMinutes <= 125 ? 1.12 : 1;
  return Math.max(8, Math.round(baseWeeks[level] * factor));
}

export function buildDailyPlan(
  dailyMinutesGoal: number,
  completedBySkill: Partial<Record<SkillType, number>>
): DailyBlock[] {
  const total = Math.max(60, Math.min(240, dailyMinutesGoal || 150));

  const vocabMins = Math.round(total * 0.2); // 24 / 30 / 36
  const listeningMins = Math.round(total * 0.28); // 34 / 42 / 50
  const readingMins = Math.round(total * 0.26); // 31 / 39 / 47
  const speakingMins = Math.round(total * 0.13); // 16 / 20 / 23
  const writingMins = Math.max(
    10,
    total - vocabMins - listeningMins - readingMins - speakingMins
  );

  return [
    {
      id: "block-vocab",
      order: 1,
      skill: "vocab",
      title: "Từ vựng SRS & Ngữ pháp cốt lõi",
      subtitle: "Ôn 15–20 thẻ đến hạn + học 10 từ công sở mới",
      target_minutes: vocabMins,
      completed_minutes: completedBySkill.vocab ?? 0,
      href: "/vocab",
      tips_vi: "Đọc to từng câu ví dụ để kích hoạt luôn phản xạ phát âm.",
    },
    {
      id: "block-listening",
      order: 2,
      skill: "listening",
      title: "Listening Part 1–4 & Nghe chép",
      subtitle: "Làm bài theo Part + bật transcript phân tích bẫy",
      target_minutes: listeningMins,
      completed_minutes: completedBySkill.listening ?? 0,
      href: "/listening",
      tips_vi: "Nghe lần 1 tự làm bài, lần 2 nghe lại 1.0x và nhại theo (shadowing).",
    },
    {
      id: "block-reading",
      order: 3,
      skill: "reading",
      title: "Reading Part 5–7 (Tốc độ & Chính xác)",
      subtitle: "Luyện ngữ pháp Part 5 và đọc hiểu email/bài báo",
      target_minutes: readingMins,
      completed_minutes: completedBySkill.reading ?? 0,
      href: "/reading",
      tips_vi: "Giữ nhịp 30 giây/câu Part 5 và lưu ngay từ mới vào sổ SRS.",
    },
    {
      id: "block-speaking",
      order: 4,
      skill: "speaking",
      title: "Speaking (Thu âm & Chấm AI)",
      subtitle: "Luyện Read Aloud, mô tả tranh & trả lời ngắn",
      target_minutes: speakingMins,
      completed_minutes: completedBySkill.speaking ?? 0,
      href: "/speaking",
      tips_vi: "Chú ý âm cuối (ending sounds) và trọng âm từ khi thu âm.",
    },
    {
      id: "block-writing",
      order: 5,
      skill: "writing",
      title: "Writing (Viết câu, Email & Chấm AI)",
      subtitle: "Thực hành viết email công sở hoặc đoạn quan điểm",
      target_minutes: writingMins,
      completed_minutes: completedBySkill.writing ?? 0,
      href: "/writing",
      tips_vi: "Đọc kỹ lỗi AI sửa và chép lại 2–3 cụm từ nâng điểm vào ghi chú.",
    },
  ];
}

export function buildRoadmap(
  level: StartingLevel,
  dailyMinutes: number,
  startDateIso: string
): RoadmapSummary {
  const totalWeeks = getTotalWeeksForLevel(level, dailyMinutes);
  const start = new Date(startDateIso);
  const now = new Date();
  const diffDays = Math.max(
    0,
    Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  );
  const currentWeek = Math.min(totalWeeks, Math.floor(diffDays / 7) + 1);

  const p0End = level === "beginner" ? Math.max(4, Math.round(totalWeeks * 0.18)) : 0;
  const p1Start = p0End + 1;
  const p1End =
    level === "beginner"
      ? Math.max(p1Start + 4, Math.round(totalWeeks * 0.45))
      : Math.max(2, Math.round(totalWeeks * 0.32));
  const p2End = Math.max(p1End + 3, Math.round(totalWeeks * 0.78));

  const phases: RoadmapPhase[] = [];

  if (level === "beginner") {
    phases.push({
      id: "phase-0",
      phase_number: 0,
      title: "Giai đoạn 0: Xóa mù tiếng Anh (Từ con số 0 → A1)",
      weeks_range: `Tuần 1 – Tuần ${p0End}`,
      start_week: 1,
      end_week: p0End,
      target_lr: "250 – 320",
      target_sw: "Đọc đúng IPA & Viết câu đơn",
      focus_vi:
        "Dành riêng cho người chưa biết gì: làm chủ phát âm IPA chuẩn (nhất là âm cuối -s/-t/-ed), 6 bài ngữ pháp nhập môn (To Be, S+V+O, 4 thì cơ bản, giới từ in/on/at), 300–500 từ vựng Level 0 và nghe chậm 0.75x.",
      milestones: [
        "Cổng qua chặng 1: Đọc đúng 20 âm IPA cốt lõi & nhớ 80%+ bộ từ vựng Level 0",
        "Cổng qua chặng 2: Đạt ≥ 85% bài kiểm tra 6 bài Ngữ pháp Nhập môn (/foundation)",
        "Cổng qua chặng 3: Nghe hiểu & đọc trôi chảy 50 câu giao tiếp công sở ngắn",
      ],
      weekly_breakdown: [
        {
          week: 1,
          theme: "Bảng IPA & Cấu trúc câu S + V + O",
          listening: "Nghe chậm 0.75x từng từ Level 0 & câu chào hỏi ngắn",
          reading: "Bài 1–2 Ngữ pháp: To Be, Hiện tại đơn & Tiếp diễn",
          speaking_writing: "Tập đọc chuẩn âm cuối /s/, /t/ & viết 5 câu đơn mỗi ngày",
        },
        {
          week: Math.min(3, p0End),
          theme: "Quá khứ, Tương lai & 4 Từ loại vàng",
          listening: "Nghe câu hỏi Wh- (Who/Where/When) tốc độ 0.75x → 1.0x",
          reading: "Bài 3–4 Ngữ pháp: Quá khứ, Tương lai & Danh/Động/Tính/Trạng",
          speaking_writing: "Đọc to đoạn ngắn 30 từ & viết câu mô tả hoạt động",
        },
        {
          week: p0End,
          theme: "Giới từ IN/ON/AT & Kiểm tra qua chặng A1",
          listening: "Làm quen Part 1–2 cơ bản (đạt ≥ 65%)",
          reading: "Bài 5–6 Ngữ pháp + làm bài Part 5 cơ bản",
          speaking_writing: "Nói giới thiệu bản thân 30s + Viết câu có 2 từ khóa",
        },
      ],
    });
  }

  phases.push(
    {
      id: "phase-1",
      phase_number: 1,
      title: "Giai đoạn 1: Xây nền tảng TOEIC (A1 → A2 / 450 LR)",
      weeks_range: `Tuần ${p1Start} – Tuần ${p1End}`,
      start_week: p1Start,
      end_week: p1End,
      target_lr: level === "beginner" ? "430 – 480" : "500 – 550",
      target_sw: "Speaking 85+ | Writing 85+",
      focus_vi:
        "Mở rộng lên 900+ từ vựng TOEIC bằng SRS, làm chủ Part 1–2, đọc hiểu email ngắn Part 7, luyện Read Aloud & viết câu/email phản hồi cơ bản.",
      milestones: [
        "Cổng qua chặng: Thuộc 800–900 từ vựng SRS (tỷ lệ nhớ > 80%)",
        "Cổng qua chặng: Đạt ≥ 75% độ chính xác Part 1, Part 2 và ngữ pháp Part 5",
        "Cổng qua chặng: Speaking AI ≥ 85/200 & Writing AI ≥ 85/200",
      ],
      weekly_breakdown: [
        {
          week: p1Start,
          theme: "Từ vựng Văn phòng & Part 1–2",
          listening: "Part 1 mô tả hành động & trạng thái + nghe chép câu ngắn",
          reading: "Danh từ, Động từ, Tính từ, Trạng từ nâng cao (Part 5)",
          speaking_writing: "Speaking Read Aloud + Writing Q1–5 câu đơn/ghép",
        },
        {
          week: Math.round((p1Start + p1End) / 2),
          theme: "Câu hỏi gián tiếp & Thì hoàn thành",
          listening: "Part 2 câu hỏi Wh- & câu trả lời gián tiếp",
          reading: "Hiện tại hoàn thành, Câu bị động & Hòa hợp chủ vị (Part 5)",
          speaking_writing: "Mô tả tranh cơ bản Q3–4 + Viết email ngắn 60–80 từ",
        },
        {
          week: p1End,
          theme: "Mệnh đề quan hệ & Đọc Email đơn",
          listening: "Part 2 tốc độ chuẩn + làm quen Part 3 hội thoại ngắn",
          reading: "Giới từ, Liên từ & Đọc hiểu Email đơn Part 7",
          speaking_writing: "Trả lời câu hỏi ngắn Q5–7 + Email phản hồi đủ 3 ý",
        },
      ],
    },
    {
      id: "phase-2",
      phase_number: 2,
      title: "Giai đoạn 2: Chuyên sâu từng Part TOEIC (450 → 600 LR)",
      weeks_range: `Tuần ${p1End + 1} – Tuần ${p2End}`,
      start_week: p1End + 1,
      end_week: p2End,
      target_lr: "580 – 620",
      target_sw: "Speaking 110+ | Writing 110+",
      focus_vi:
        "Bứt tốc Part 3–4 (nghe hội thoại & bài nói dài), làm chủ Part 6–7 (đọc hiểu đa đoạn), dựng khung trả lời chuẩn cho Speaking Q3–11 và Email/Essay Writing.",
      milestones: [
        "Cổng qua chặng: Tích lũy 1.400+ từ vựng TOEIC & collocations doanh nghiệp",
        "Cổng qua chặng: Đạt ≥ 70% độ chính xác Part 3–4 và Part 6–7 (bắt được paraphrasing)",
        "Cổng qua chặng: Speaking AI ≥ 110/200 & Writing AI ≥ 110/200",
      ],
      weekly_breakdown: [
        {
          week: p1End + 1,
          theme: "Hội thoại công sở & Paraphrasing",
          listening: "Part 3 chủ đề Họp hành, Nhân sự, Đặt hàng",
          reading: "Part 6 điền đoạn văn & từ nối logic",
          speaking_writing: "Speaking Q3–4 Describe a Picture + Email Q6–7",
        },
        {
          week: Math.round((p1End + p2End) / 2),
          theme: "Bài nói ngắn & Đọc hiểu thông báo/bài báo",
          listening: "Part 4 Thông báo sân bay, cuộc gọi tự động, hướng dẫn",
          reading: "Part 7 Single Passage (Skimming & Scanning)",
          speaking_writing: "Speaking Q5–7 tốc độ phản xạ + Essay mở bài/thân bài",
        },
        {
          week: p2End,
          theme: "Đọc đoạn kép & Lập luận thuyết phục",
          listening: "Part 3–4 kết hợp tốc độ 1.1x + Shadowing",
          reading: "Part 7 Double Passage liên kết thông tin",
          speaking_writing: "Speaking Q11 Express an Opinion + Writing Q8 Essay",
        },
      ],
    },
    {
      id: "phase-3",
      phase_number: 3,
      title: "Giai đoạn 3: Luyện đề bấm giờ & Chốt chứng chỉ 650+",
      weeks_range: `Tuần ${p2End + 1} – Tuần ${totalWeeks}`,
      start_week: p2End + 1,
      end_week: totalWeeks,
      target_lr: "650 – 720+",
      target_sw: "Speaking 125+ | Writing 130+",
      focus_vi:
        "Thi thử bấm giờ sát phòng thi thật (tạo đề mới liên tục bằng AI), tổng ôn toàn bộ lỗi sai cá nhân, tối ưu phân bổ thời gian Reading và giữ điểm ổn định trên mục tiêu ít nhất 3 bài liên tiếp trước khi đăng ký thi.",
      milestones: [
        "Cổng thi thật: Đạt ổn định ≥ 680 LR (dư biên độ an toàn 30 điểm) trong 3 đề liên tiếp",
        "Cổng thi thật: Speaking AI ổn định ≥ 125/200 (tròn âm cuối, không ngắt quãng)",
        "Cổng thi thật: Writing AI ổn định ≥ 130/200 (không lỗi ngữ pháp căn bản)",
      ],
      weekly_breakdown: [
        {
          week: p2End + 1,
          theme: "Tối ưu tốc độ & Vá lỗ hổng điểm yếu",
          listening: "Luyện đề hỗn hợp Part 1–4 bấm giờ chuẩn",
          reading: "Chiến thuật phân bổ thời gian 75 phút (Part 5–7)",
          speaking_writing: "Luyện toàn bộ format SW + rà soát lỗi AI chỉ ra",
        },
        {
          week: totalWeeks,
          theme: "Tổng duyệt & Sẵn sàng lấy chứng chỉ",
          listening: "Ôn lại các câu hay dính bẫy & nghe giữ tai mỗi ngày",
          reading: "Tổng ôn từ vựng SRS & 50 cấu trúc Part 5 hay ra nhất",
          speaking_writing: "Thi thử 4 kỹ năng trọn vẹn & chuẩn bị tâm lý phòng thi",
        },
      ],
    }
  );

  const monthsNum = Number((totalWeeks / 4.3).toFixed(1));
  return {
    total_weeks: totalWeeks,
    estimated_months: `${monthsNum} tháng`,
    current_week: currentWeek,
    phases,
  };
}
