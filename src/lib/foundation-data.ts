export interface IpaSound {
  id: string;
  symbol: string;
  category: "vowels" | "diphthongs" | "consonants";
  vi_approx: string;
  mouth_tip_vi: string;
  example_word: string;
  example_ipa: string;
  example_vi: string;
}

export interface FoundationGrammarLesson {
  id: string;
  order: number;
  title: string;
  level_label: string;
  summary_vi: string;
  formula: string;
  points_vi: { heading: string; detail: string; example_en: string; example_vi: string }[];
  common_mistake_vi: string;
  quiz: {
    id: string;
    prompt: string;
    options: { label: "A" | "B" | "C" | "D"; text: string }[];
    correct: "A" | "B" | "C" | "D";
    explanation_vi: string;
  }[];
}

export interface BeginnerPhrase {
  id: string;
  category: string;
  en: string;
  ipa: string;
  vi: string;
}

export const FOUNDATION_IPA: IpaSound[] = [
  // Key Vowels (8)
  {
    id: "ipa-i-long",
    symbol: "/iː/",
    category: "vowels",
    vi_approx: "i kéo dài",
    mouth_tip_vi: "Kéo khóe miệng sang hai bên như đang cười, phát âm 'i' kéo dài.",
    example_word: "meeting",
    example_ipa: "/ˈmiː.tɪŋ/",
    example_vi: "cuộc họp",
  },
  {
    id: "ipa-i-short",
    symbol: "/ɪ/",
    category: "vowels",
    vi_approx: "i ngắn (hơi lai ê)",
    mouth_tip_vi: "Thả lỏng miệng, phát âm cực ngắn và dứt khoát (khác hẳn /iː/ dài).",
    example_word: "office",
    example_ipa: "/ˈɒf.ɪs/",
    example_vi: "văn phòng",
  },
  {
    id: "ipa-ae",
    symbol: "/æ/",
    category: "vowels",
    vi_approx: "a bẹt (giữa a và e)",
    mouth_tip_vi: "Mở rộng miệng như sắp nói 'a' nhưng phát ra âm 'e', hạ thấp cằm.",
    example_word: "manager",
    example_ipa: "/ˈmæn.ɪ.dʒər/",
    example_vi: "quản lý",
  },
  {
    id: "ipa-schwa",
    symbol: "/ə/",
    category: "vowels",
    vi_approx: "ơ ngắn rất nhẹ",
    mouth_tip_vi: "Âm phổ biến nhất tiếng Anh! Thả lỏng hoàn toàn môi lưỡi, đọc thật nhẹ không nhấn.",
    example_word: "confirm",
    example_ipa: "/kənˈfɜːm/",
    example_vi: "xác nhận",
  },
  {
    id: "ipa-er-long",
    symbol: "/ɜː/",
    category: "vowels",
    vi_approx: "ơ kéo dài + cong lưỡi",
    mouth_tip_vi: "Tròn nhẹ môi, phát âm 'ơ' kéo dài (giọng Mỹ hơi uốn đầu lưỡi vào trong).",
    example_word: "work",
    example_ipa: "/wɜːk/",
    example_vi: "làm việc",
  },
  {
    id: "ipa-u-long",
    symbol: "/uː/",
    category: "vowels",
    vi_approx: "u kéo dài",
    mouth_tip_vi: "Chu tròn môi ra phía trước, kéo dài âm 'u'.",
    example_word: "schedule",
    example_ipa: "/ˈʃedʒ.uːl/",
    example_vi: "lịch trình",
  },
  {
    id: "ipa-or-long",
    symbol: "/ɔː/",
    category: "vowels",
    vi_approx: "o kéo dài sâu",
    mouth_tip_vi: "Tròn môi vừa phải, kéo âm 'o' từ cổ họng ra.",
    example_word: "order",
    example_ipa: "/ˈɔː.dər/",
    example_vi: "đơn hàng",
  },
  {
    id: "ipa-up",
    symbol: "/ʌ/",
    category: "vowels",
    vi_approx: "ă ngắn gọn",
    mouth_tip_vi: "Mở miệng vừa, đọc nhanh và dứt khoát như âm 'â/ă' tiếng Việt.",
    example_word: "budget",
    example_ipa: "/ˈbʌdʒ.ɪt/",
    example_vi: "ngân sách",
  },

  // Diphthongs (4)
  {
    id: "ipa-ei",
    symbol: "/eɪ/",
    category: "diphthongs",
    vi_approx: "ây (e lướt sang i)",
    mouth_tip_vi: "Bắt đầu bằng âm 'e' rồi khép dần sang 'i', không đọc thành 'ê' phẳng.",
    example_word: "email",
    example_ipa: "/ˈiː.meɪl/",
    example_vi: "thư điện tử",
  },
  {
    id: "ipa-ai",
    symbol: "/aɪ/",
    category: "diphthongs",
    vi_approx: "ai",
    mouth_tip_vi: "Mở miệng rộng ở 'a' rồi khép nhanh về 'i'.",
    example_word: "price",
    example_ipa: "/praɪs/",
    example_vi: "giá cả",
  },
  {
    id: "ipa-ou",
    symbol: "/əʊ/",
    category: "diphthongs",
    vi_approx: "âu (ơ/ô lướt sang u)",
    mouth_tip_vi: "Đọc 'ô' rồi chu môi tròn lại ở cuối như 'u', rất hay gặp trong tiếng Anh.",
    example_word: "phone",
    example_ipa: "/fəʊn/",
    example_vi: "điện thoại",
  },
  {
    id: "ipa-au",
    symbol: "/aʊ/",
    category: "diphthongs",
    vi_approx: "ao",
    mouth_tip_vi: "Mở miệng rộng 'a' rồi chu môi dần sang 'u'.",
    example_word: "account",
    example_ipa: "/əˈkaʊnt/",
    example_vi: "tài khoản",
  },

  // Critical Consonants for Vietnamese Learners (8)
  {
    id: "ipa-th-unvoiced",
    symbol: "/θ/",
    category: "consonants",
    vi_approx: "th thổi hơi (không rung)",
    mouth_tip_vi: "Đặt nhẹ đầu lưỡi giữa hai hàm răng rồi thổi hơi ra (KHÔNG đọc thành 'thờ' tiếng Việt).",
    example_word: "thank",
    example_ipa: "/θæŋk/",
    example_vi: "cảm ơn",
  },
  {
    id: "ipa-th-voiced",
    symbol: "/ð/",
    category: "consonants",
    vi_approx: "đ/d thổi hơi (có rung cổ)",
    mouth_tip_vi: "Đặt đầu lưỡi giữa hai hàm răng giống /θ/ nhưng làm rung dây thanh quản.",
    example_word: "this",
    example_ipa: "/ðɪs/",
    example_vi: "cái này",
  },
  {
    id: "ipa-sh",
    symbol: "/ʃ/",
    category: "consonants",
    vi_approx: "s nặng (như suỵt)",
    mouth_tip_vi: "Chu tròn môi ra trước, đẩy hơi mạnh tạo tiếng 'shhh' êm.",
    example_word: "shipment",
    example_ipa: "/ˈʃɪp.mənt/",
    example_vi: "lô hàng",
  },
  {
    id: "ipa-tsh",
    symbol: "/tʃ/",
    category: "consonants",
    vi_approx: "ch bật hơi",
    mouth_tip_vi: "Chu môi giống /ʃ/, chạm đầu lưỡi lên lợi trên rồi bật hơi dứt khoát.",
    example_word: "check",
    example_ipa: "/tʃek/",
    example_vi: "kiểm tra",
  },
  {
    id: "ipa-d3",
    symbol: "/dʒ/",
    category: "consonants",
    vi_approx: "gi/ch có rung cổ",
    mouth_tip_vi: "Vị trí miệng y hệt /tʃ/ nhưng rung mạnh ở cổ họng.",
    example_word: "project",
    example_ipa: "/ˈprɒdʒ.ekt/",
    example_vi: "dự án",
  },
  {
    id: "ipa-p",
    symbol: "/p/",
    category: "consonants",
    vi_approx: "p bật hơi mạnh",
    mouth_tip_vi: "Mím chặt hai môi rồi bật luồng hơi mạnh ra (đặt tay trước miệng phải thấy gió).",
    example_word: "pay",
    example_ipa: "/peɪ/",
    example_vi: "thanh toán",
  },
  {
    id: "ipa-s-end",
    symbol: "/-s, -z/",
    category: "consonants",
    vi_approx: "âm đuôi s/z (Cực quan trọng!)",
    mouth_tip_vi: "Người Việt hay quên âm cuối! Luôn xì nhẹ hơi cuối từ số nhiều hoặc ngôi thứ 3.",
    example_word: "reports",
    example_ipa: "/rɪˈpɔːts/",
    example_vi: "các báo cáo",
  },
  {
    id: "ipa-t-end",
    symbol: "/-t, -d/",
    category: "consonants",
    vi_approx: "âm đuôi t/d (Quá khứ -ed)",
    mouth_tip_vi: "Chạm đầu lưỡi lên lợi trên và bật nhẹ cuối từ để phân biệt 'work' và 'worked'.",
    example_word: "sent",
    example_ipa: "/sent/",
    example_vi: "đã gửi",
  },
];

export const FOUNDATION_GRAMMAR: FoundationGrammarLesson[] = [
  {
    id: "gram-01",
    order: 1,
    title: "Bài 1: Cấu trúc câu cơ bản & Động từ To Be",
    level_label: "Tuần 1 • Mức 0",
    summary_vi:
      "Mọi câu tiếng Anh đều cần tối thiểu Chủ ngữ (S) + Động từ (V). Khi câu chưa có động từ hành động (ăn, đi, gửi...), ta BẮT BUỘC dùng động từ To Be (am / is / are).",
    formula: "S + am / is / are + Danh từ / Tính từ / Nơi chốn",
    points_vi: [
      {
        heading: "1. Chia To Be theo chủ ngữ",
        detail: "I → am | He / She / It / Số ít → is | You / We / They / Số nhiều → are.",
        example_en: "She is a new manager. / The reports are ready.",
        example_vi: "Cô ấy là quản lý mới. / Các báo cáo đã sẵn sàng.",
      },
      {
        heading: "2. Câu phủ định & Câu hỏi",
        detail: "Thêm 'not' sau am/is/are để phủ định; đảo am/is/are lên đầu câu để hỏi.",
        example_en: "Is the office open today? — No, it is not open.",
        example_vi: "Văn phòng hôm nay có mở cửa không? — Không, nó không mở.",
      },
    ],
    common_mistake_vi:
      "Lỗi người Việt hay gặp: 'She very busy' (thiếu động từ). Đúng phải là: 'She IS very busy'.",
    quiz: [
      {
        id: "g1-q1",
        prompt: "Mr. Nam _______ our sales director.",
        options: [
          { label: "A", text: "am" },
          { label: "B", text: "is" },
          { label: "C", text: "are" },
          { label: "D", text: "be" },
        ],
        correct: "B",
        explanation_vi: "'Mr. Nam' là chủ ngữ số ít (ngôi thứ 3) nên dùng 'is'.",
      },
      {
        id: "g1-q2",
        prompt: "All meeting rooms _______ on the third floor.",
        options: [
          { label: "A", text: "is" },
          { label: "B", text: "am" },
          { label: "C", text: "are" },
          { label: "D", text: "be" },
        ],
        correct: "C",
        explanation_vi: "'All meeting rooms' là số nhiều (có -s) nên dùng 'are'.",
      },
    ],
  },
  {
    id: "gram-02",
    order: 2,
    title: "Bài 2: Thì Hiện tại đơn & Hiện tại tiếp diễn",
    level_label: "Tuần 1–2 • Mức 0",
    summary_vi:
      "Hiện tại đơn nói về thói quen, lịch cố định, sự thật. Hiện tại tiếp diễn nói về hành động ĐANG xảy ra ngay lúc nói (cực hay gặp ở TOEIC Listening Part 1 & Speaking mô tả tranh!).",
    formula: "HTĐ: S + V(s/es)  |  HTTD: S + am/is/are + V-ing",
    points_vi: [
      {
        heading: "1. Hiện tại đơn (thói quen / lịch trình)",
        detail: "Chủ ngữ số ít (He/She/It) thêm -s/-es vào động từ. Dấu hiệu: every day, usually, always.",
        example_en: "The bus arrives at 8:00 A.M. every morning.",
        example_vi: "Xe buýt đến lúc 8 giờ sáng mỗi ngày.",
      },
      {
        heading: "2. Hiện tại tiếp diễn (đang diễn ra)",
        detail: "Dùng am/is/are + V-ing. Dấu hiệu: now, at the moment, hoặc khi mô tả ảnh có người đang làm gì.",
        example_en: "A woman is checking her email at the desk.",
        example_vi: "Một phụ nữ đang kiểm tra email tại bàn làm việc.",
      },
    ],
    common_mistake_vi:
      "Đừng quên thêm -s cho động từ khi chủ ngữ là số ít ('He work' ❌ → 'He works' ✅).",
    quiz: [
      {
        id: "g2-q1",
        prompt: "Our store _______ at 9:00 A.M. every day.",
        options: [
          { label: "A", text: "open" },
          { label: "B", text: "opens" },
          { label: "C", text: "opening" },
          { label: "D", text: "are open" },
        ],
        correct: "B",
        explanation_vi: "'every day' là hiện tại đơn; chủ ngữ 'Our store' số ít nên thêm -s → 'opens'.",
      },
      {
        id: "g2-q2",
        prompt: "Look! The technician _______ the printer right now.",
        options: [
          { label: "A", text: "fixes" },
          { label: "B", text: "fixed" },
          { label: "C", text: "is fixing" },
          { label: "D", text: "fix" },
        ],
        correct: "C",
        explanation_vi: "Có 'Look!' và 'right now' → hành động đang diễn ra → dùng 'is fixing'.",
      },
    ],
  },
  {
    id: "gram-03",
    order: 3,
    title: "Bài 3: Quá khứ đơn & Tương lai đơn (Kể lại & Lên lịch)",
    level_label: "Tuần 2–3 • Mức A1",
    summary_vi:
      "Trong TOEIC, 70% email và hội thoại xoay quanh chuyện đã xảy ra hôm qua (Quá khứ đơn) và kế hoạch tuần tới (Tương lai đơn).",
    formula: "QKĐ: S + V2/V-ed  |  TLĐ: S + will + V(nguyên mẫu)",
    points_vi: [
      {
        heading: "1. Quá khứ đơn (đã xong trong quá khứ)",
        detail: "Dấu hiệu: yesterday, last week/month, ago, in 2024. Phủ định dùng did not + V nguyên mẫu.",
        example_en: "We sent the invoice yesterday afternoon.",
        example_vi: "Chúng tôi đã gửi hóa đơn chiều hôm qua.",
      },
      {
        heading: "2. Tương lai đơn (kế hoạch / lời hứa)",
        detail: "Dấu hiệu: tomorrow, next week, soon. Sau 'will' động từ LUÔN nguyên mẫu (không chia -s/-ed).",
        example_en: "I will call the client tomorrow morning.",
        example_vi: "Tôi sẽ gọi cho khách hàng vào sáng mai.",
      },
    ],
    common_mistake_vi:
      "Sau 'will' hoặc 'did not' KHÔNG chia động từ ('will goes' ❌ → 'will go' ✅; 'did not sent' ❌ → 'did not send' ✅).",
    quiz: [
      {
        id: "g3-q1",
        prompt: "The delivery team _______ the boxes last Friday.",
        options: [
          { label: "A", text: "deliver" },
          { label: "B", text: "delivered" },
          { label: "C", text: "will deliver" },
          { label: "D", text: "delivering" },
        ],
        correct: "B",
        explanation_vi: "'last Friday' là mốc quá khứ đã kết thúc → dùng quá khứ đơn 'delivered'.",
      },
      {
        id: "g3-q2",
        prompt: "Ms. Lan will _______ the final schedule next Monday.",
        options: [
          { label: "A", text: "confirm" },
          { label: "B", text: "confirms" },
          { label: "C", text: "confirmed" },
          { label: "D", text: "confirming" },
        ],
        correct: "A",
        explanation_vi: "Sau động từ khuyết thiếu 'will' luôn là động từ nguyên mẫu → 'confirm'.",
      },
    ],
  },
  {
    id: "gram-04",
    order: 4,
    title: "Bài 4: 4 Từ loại vàng trong TOEIC (Danh – Động – Tính – Trạng)",
    level_label: "Tuần 3–4 • Mức A1–A2",
    summary_vi:
      "Nắm chắc vị trí 4 từ loại này giúp bạn ăn chắc ngay 30–40% số câu Reading Part 5 mà thậm chí chưa cần dịch hết cả câu!",
    formula: "Mạo từ (a/an/the) + [Trạng từ] + [Tính từ] + DANH TỪ",
    points_vi: [
      {
        heading: "1. Tính từ đứng TRƯỚC Danh từ (ngược tiếng Việt!)",
        detail: "Tiếng Việt nói 'báo cáo mới', tiếng Anh đảo lại: 'new report'.",
        example_en: "We need a clear plan for the project.",
        example_vi: "Chúng ta cần một kế hoạch rõ ràng cho dự án.",
      },
      {
        heading: "2. Trạng từ (thường đuôi -ly) bổ nghĩa cho Động từ",
        detail: "Hỏi 'làm việc như thế nào?' → dùng trạng từ (quickly, carefully, politely).",
        example_en: "Please read the email carefully.",
        example_vi: "Vui lòng đọc email một cách cẩn thận.",
      },
    ],
    common_mistake_vi:
      "Hay nhầm tính từ và trạng từ sau động từ thường ('speak clear' ❌ → 'speak clearly' ✅).",
    quiz: [
      {
        id: "g4-q1",
        prompt: "The company hired an _______ assistant.",
        options: [
          { label: "A", text: "experience" },
          { label: "B", text: "experienced" },
          { label: "C", text: "experiencing" },
          { label: "D", text: "experiences" },
        ],
        correct: "B",
        explanation_vi: "Trước danh từ 'assistant' cần tính từ mô tả 'có kinh nghiệm' → 'experienced'.",
      },
      {
        id: "g4-q2",
        prompt: "Please check the figures _______ before sending the file.",
        options: [
          { label: "A", text: "careful" },
          { label: "B", text: "care" },
          { label: "C", text: "carefully" },
          { label: "D", text: "carefulness" },
        ],
        correct: "C",
        explanation_vi: "Bổ nghĩa cho động từ 'check' (kiểm tra như thế nào?) → cần trạng từ 'carefully'.",
      },
    ],
  },
  {
    id: "gram-05",
    order: 5,
    title: "Bài 5: Bộ ba giới từ IN / ON / AT (Thời gian & Địa điểm)",
    level_label: "Tuần 4–5 • Mức A2",
    summary_vi:
      "Quy tắc 'Kim tự tháp ngược' siêu dễ nhớ: IN (lớn/rộng) → ON (vừa/ngày/bề mặt) → AT (nhỏ/giờ cụ thể/điểm cụ thể).",
    formula: "IN (tháng, năm, thành phố) → ON (thứ, ngày, mặt bàn) → AT (giờ, địa chỉ cụ thể)",
    points_vi: [
      {
        heading: "1. Giới từ thời gian",
        detail: "AT 9:00 A.M. (giờ) | ON Monday / May 5 (thứ, ngày) | IN May / 2026 / the morning (tháng, năm, buổi).",
        example_en: "The meeting is on Tuesday at 10:00 A.M. in October.",
        example_vi: "Cuộc họp diễn ra vào thứ Ba lúc 10 giờ sáng trong tháng 10.",
      },
      {
        heading: "2. Giới từ nơi chốn",
        detail: "AT the front desk (điểm) | ON the second floor / the table (tầng, bề mặt) | IN the office / Hanoi (bên trong, thành phố).",
        example_en: "Wait at the reception desk on the first floor.",
        example_vi: "Hãy chờ tại quầy lễ tân ở tầng một.",
      },
    ],
    common_mistake_vi:
      "Thường nhầm 'in Monday' ❌ → Luôn nhớ mọi Thứ và Ngày cụ thể đều dùng ON ('on Monday', 'on May 10').",
    quiz: [
      {
        id: "g5-q1",
        prompt: "The workshop will start _______ 2:30 P.M.",
        options: [
          { label: "A", text: "in" },
          { label: "B", text: "on" },
          { label: "C", text: "at" },
          { label: "D", text: "to" },
        ],
        correct: "C",
        explanation_vi: "Trước giờ cụ thể (2:30 P.M.) luôn dùng 'at'.",
      },
      {
        id: "g5-q2",
        prompt: "Her office is _______ the fifth floor.",
        options: [
          { label: "A", text: "in" },
          { label: "B", text: "on" },
          { label: "C", text: "at" },
          { label: "D", text: "by" },
        ],
        correct: "B",
        explanation_vi: "Chỉ tầng lầu luôn dùng 'on the ... floor'.",
      },
    ],
  },
  {
    id: "gram-06",
    order: 6,
    title: "Bài 6: Câu hỏi Wh- (Nền tảng ăn điểm Listening Part 2)",
    level_label: "Tuần 5–6 • Mức A2",
    summary_vi:
      "Chỉ cần nghe đúng 1 từ đầu tiên của câu hỏi trong Part 2 là bạn đã loại được ngay 50–70% đáp án bẫy!",
    formula: "Who (Ai) | Where (Ở đâu) | When (Khi nào) | Why (Tại sao) | How (Như thế nào)",
    points_vi: [
      {
        heading: "1. Bắt từ khóa trả lời tương ứng",
        detail: "Who → tên người / chức vụ | Where → phòng / địa điểm | When → giờ / ngày / tuần | Why → because / to + V.",
        example_en: "Where is the conference? — In Room 204.",
        example_vi: "Hội nghị ở đâu? — Ở Phòng 204.",
      },
      {
        heading: "2. Phân biệt How long / How often / How much",
        detail: "How long (bao lâu → 2 hours) | How often (tần suất → twice a week) | How much (giá tiền → $50).",
        example_en: "How long is the flight? — About three hours.",
        example_vi: "Chuyến bay kéo dài bao lâu? — Khoảng ba tiếng.",
      },
    ],
    common_mistake_vi:
      "Người mới hay nghe nhầm 'Where' (ở đâu) với 'When' (khi nào) — hãy luyện nghe thật kỹ 2 từ này ở tốc độ 0.75x trước!",
    quiz: [
      {
        id: "g6-q1",
        prompt: "Question: 'When will the new catalog be printed?' — Best answer:",
        options: [
          { label: "A", text: "At the downtown print shop." },
          { label: "B", text: "By next Wednesday." },
          { label: "C", text: "Mr. Tanaka designed it." },
          { label: "D", text: "Yes, five hundred copies." },
        ],
        correct: "B",
        explanation_vi: "'When' hỏi thời gian → 'By next Wednesday' (trước thứ Tư tuần tới) là đáp án chính xác.",
      },
    ],
  },
];

export const BEGINNER_PHRASES: BeginnerPhrase[] = [
  {
    id: "bp-1",
    category: "Chào hỏi & Giới thiệu",
    en: "Good morning. My name is Minh, and I work in the sales department.",
    ipa: "/ɡʊd ˈmɔː.nɪŋ maɪ neɪm ɪz mɪn ænd aɪ wɜːk ɪn ðə seɪlz dɪˈpɑːt.mənt/",
    vi: "Chào buổi sáng. Tên tôi là Minh, và tôi làm việc ở phòng kinh doanh.",
  },
  {
    id: "bp-2",
    category: "Chào hỏi & Giới thiệu",
    en: "Nice to meet you. How can I help you today?",
    ipa: "/naɪs tuː miːt juː haʊ kæn aɪ help juː təˈdeɪ/",
    vi: "Rất vui được gặp bạn. Hôm nay tôi có thể giúp gì cho bạn?",
  },
  {
    id: "bp-3",
    category: "Lịch hẹn & Cuộc họp",
    en: "The meeting starts at ten o'clock in Room B.",
    ipa: "/ðə ˈmiː.tɪŋ stɑːts æt ten əˈklɒk ɪn ruːm biː/",
    vi: "Cuộc họp bắt đầu lúc 10 giờ tại Phòng B.",
  },
  {
    id: "bp-4",
    category: "Lịch hẹn & Cuộc họp",
    en: "Could we move the meeting to tomorrow afternoon?",
    ipa: "/kʊd wiː muːv ðə ˈmiː.tɪŋ tuː təˈmɒr.əʊ ˌɑːf.təˈnuːn/",
    vi: "Chúng ta có thể dời cuộc họp sang chiều mai được không?",
  },
  {
    id: "bp-5",
    category: "Email & Công việc",
    en: "I will send you the report before five o'clock.",
    ipa: "/aɪ wɪl send juː ðə rɪˈpɔːt bɪˈfɔː faɪv əˈklɒk/",
    vi: "Tôi sẽ gửi báo cáo cho bạn trước 5 giờ.",
  },
  {
    id: "bp-6",
    category: "Email & Công việc",
    en: "Please let me know if you have any questions.",
    ipa: "/pliːz let miː nəʊ ɪf juː hæv ˈen.i ˈkwes.tʃənz/",
    vi: "Vui lòng cho tôi biết nếu bạn có bất kỳ câu hỏi nào.",
  },
  {
    id: "bp-7",
    category: "Đặt hàng & Khách hàng",
    en: "Your order will arrive within three business days.",
    ipa: "/jɔːr ˈɔː.dər wɪl əˈraɪv wɪˈðɪn θriː ˈbɪz.nɪs deɪz/",
    vi: "Đơn hàng của bạn sẽ đến trong vòng ba ngày làm việc.",
  },
  {
    id: "bp-8",
    category: "Đặt hàng & Khách hàng",
    en: "Thank you for calling. Please hold for a moment.",
    ipa: "/θæŋk juː fɔː ˈkɔː.lɪŋ pliːz həʊld fɔːr ə ˈməʊ.mənt/",
    vi: "Cảm ơn đã gọi đến. Vui lòng giữ máy trong giây lát.",
  },
];

