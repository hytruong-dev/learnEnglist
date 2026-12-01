import type { PracticeSet, SwPrompt } from "./types";

export interface SeedVocab {
  word: string;
  ipa: string;
  part_of_speech: string;
  meaning_vi: string;
  example_en: string;
  example_vi: string;
  topic: string;
  level_tag: string;
}

export const SEED_VOCAB: SeedVocab[] = [
  // Level 0: Nhập môn (30 ultra-basic high-frequency words for complete beginners)
  {
    word: "work",
    ipa: "/wɜːk/",
    part_of_speech: "verb / noun",
    meaning_vi: "làm việc, công việc",
    example_en: "I work in an office from Monday to Friday.",
    example_vi: "Tôi làm việc ở văn phòng từ thứ Hai đến thứ Sáu.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "office",
    ipa: "/ˈɒf.ɪs/",
    part_of_speech: "noun",
    meaning_vi: "văn phòng",
    example_en: "Our office is on the third floor.",
    example_vi: "Văn phòng của chúng tôi ở tầng ba.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "meeting",
    ipa: "/ˈmiː.tɪŋ/",
    part_of_speech: "noun",
    meaning_vi: "cuộc họp",
    example_en: "We have a short meeting at 9:00 A.M.",
    example_vi: "Chúng tôi có một cuộc họp ngắn lúc 9 giờ sáng.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "schedule",
    ipa: "/ˈʃedʒ.uːl/",
    part_of_speech: "noun / verb",
    meaning_vi: "lịch trình, lên lịch",
    example_en: "Please check your schedule for tomorrow.",
    example_vi: "Vui lòng kiểm tra lịch trình của bạn cho ngày mai.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "manager",
    ipa: "/ˈmæn.ɪ.dʒər/",
    part_of_speech: "noun",
    meaning_vi: "người quản lý",
    example_en: "Our manager is very helpful.",
    example_vi: "Quản lý của chúng tôi rất hay giúp đỡ.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "team",
    ipa: "/tiːm/",
    part_of_speech: "noun",
    meaning_vi: "nhóm, đội ngũ",
    example_en: "Our team works well together.",
    example_vi: "Nhóm của chúng tôi làm việc cùng nhau rất tốt.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "email",
    ipa: "/ˈiː.meɪl/",
    part_of_speech: "noun / verb",
    meaning_vi: "thư điện tử, gửi email",
    example_en: "I will send you an email this afternoon.",
    example_vi: "Tôi sẽ gửi cho bạn một email chiều nay.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "send",
    ipa: "/send/",
    part_of_speech: "verb",
    meaning_vi: "gửi đi",
    example_en: "Please send the file before noon.",
    example_vi: "Vui lòng gửi tệp trước buổi trưa.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "check",
    ipa: "/tʃek/",
    part_of_speech: "verb",
    meaning_vi: "kiểm tra",
    example_en: "Let me check the price for you.",
    example_vi: "Để tôi kiểm tra giá giúp bạn.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "report",
    ipa: "/rɪˈpɔːt/",
    part_of_speech: "noun / verb",
    meaning_vi: "báo cáo",
    example_en: "She finished the monthly report today.",
    example_vi: "Cô ấy đã hoàn thành báo cáo tháng hôm nay.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "customer",
    ipa: "/ˈkʌs.tə.mər/",
    part_of_speech: "noun",
    meaning_vi: "khách hàng",
    example_en: "The customer asked about the delivery time.",
    example_vi: "Khách hàng đã hỏi về thời gian giao hàng.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "order",
    ipa: "/ˈɔː.dər/",
    part_of_speech: "noun / verb",
    meaning_vi: "đơn hàng, đặt hàng",
    example_en: "We received your online order yesterday.",
    example_vi: "Chúng tôi đã nhận đơn hàng trực tuyến của bạn hôm qua.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "price",
    ipa: "/praɪs/",
    part_of_speech: "noun",
    meaning_vi: "giá cả",
    example_en: "The price includes free shipping.",
    example_vi: "Giá đã bao gồm miễn phí vận chuyển.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "pay",
    ipa: "/peɪ/",
    part_of_speech: "verb",
    meaning_vi: "trả tiền, thanh toán",
    example_en: "You can pay by credit card or cash.",
    example_vi: "Bạn có thể thanh toán bằng thẻ tín dụng hoặc tiền mặt.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "arrive",
    ipa: "/əˈraɪv/",
    part_of_speech: "verb",
    meaning_vi: "đến nơi",
    example_en: "The train will arrive at 7:30 A.M.",
    example_vi: "Chuyến tàu sẽ đến lúc 7 giờ 30 sáng.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "confirm",
    ipa: "/kənˈfɜːm/",
    part_of_speech: "verb",
    meaning_vi: "xác nhận",
    example_en: "Please confirm your hotel booking by phone.",
    example_vi: "Vui lòng xác nhận đặt phòng khách sạn qua điện thoại.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "book",
    ipa: "/bʊk/",
    part_of_speech: "verb / noun",
    meaning_vi: "đặt trước (vé/phòng), quyển sách",
    example_en: "I need to book a flight to Hanoi.",
    example_vi: "Tôi cần đặt một chuyến bay tới Hà Nội.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "call",
    ipa: "/kɔːl/",
    part_of_speech: "verb / noun",
    meaning_vi: "gọi điện, cuộc gọi",
    example_en: "Please call me when you arrive.",
    example_vi: "Vui lòng gọi cho tôi khi bạn đến nơi.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "help",
    ipa: "/help/",
    part_of_speech: "verb / noun",
    meaning_vi: "giúp đỡ",
    example_en: "Thank you very much for your help.",
    example_vi: "Cảm ơn rất nhiều vì sự giúp đỡ của bạn.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "plan",
    ipa: "/plæn/",
    part_of_speech: "noun / verb",
    meaning_vi: "kế hoạch, lên kế hoạch",
    example_en: "We have a clear plan for next week.",
    example_vi: "Chúng tôi có một kế hoạch rõ ràng cho tuần tới.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "start",
    ipa: "/stɑːt/",
    part_of_speech: "verb",
    meaning_vi: "bắt đầu",
    example_en: "The class starts at 7:00 P.M.",
    example_vi: "Lớp học bắt đầu lúc 7 giờ tối.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "finish",
    ipa: "/ˈfɪn.ɪʃ/",
    part_of_speech: "verb",
    meaning_vi: "hoàn thành, kết thúc",
    example_en: "We will finish this project on Friday.",
    example_vi: "Chúng tôi sẽ hoàn thành dự án này vào thứ Sáu.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "wait",
    ipa: "/weɪt/",
    part_of_speech: "verb",
    meaning_vi: "chờ đợi",
    example_en: "Please wait in the lobby for five minutes.",
    example_vi: "Vui lòng chờ ở sảnh trong năm phút.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "open",
    ipa: "/ˈəʊ.pən/",
    part_of_speech: "adj / verb",
    meaning_vi: "mở cửa, đang mở",
    example_en: "The bank is open until 4:30 P.M.",
    example_vi: "Ngân hàng mở cửa đến 4 giờ 30 chiều.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "close",
    ipa: "/kləʊz/",
    part_of_speech: "verb",
    meaning_vi: "đóng cửa",
    example_en: "The shop closes early on Sundays.",
    example_vi: "Cửa hàng đóng cửa sớm vào Chủ nhật.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "ask",
    ipa: "/ɑːsk/",
    part_of_speech: "verb",
    meaning_vi: "hỏi, yêu cầu",
    example_en: "You can ask the reception desk for a map.",
    example_vi: "Bạn có thể hỏi quầy lễ tân xin bản đồ.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "answer",
    ipa: "/ˈɑːn.sər/",
    part_of_speech: "verb / noun",
    meaning_vi: "trả lời, câu trả lời",
    example_en: "She answered all my questions clearly.",
    example_vi: "Cô ấy đã trả lời mọi câu hỏi của tôi rất rõ ràng.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "ready",
    ipa: "/ˈred.i/",
    part_of_speech: "adj",
    meaning_vi: "sẵn sàng",
    example_en: "Your coffee and receipt are ready.",
    example_vi: "Cà phê và hóa đơn của bạn đã sẵn sàng.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "busy",
    ipa: "/ˈbɪz.i/",
    part_of_speech: "adj",
    meaning_vi: "bận rộn",
    example_en: "Monday mornings are always busy at work.",
    example_vi: "Sáng thứ Hai lúc nào cũng bận rộn ở chỗ làm.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },
  {
    word: "important",
    ipa: "/ɪmˈpɔː.tənt/",
    part_of_speech: "adj",
    meaning_vi: "quan trọng",
    example_en: "Daily practice is very important for learning English.",
    example_vi: "Luyện tập mỗi ngày rất quan trọng để học tiếng Anh.",
    topic: "Level 0: Nhập môn",
    level_tag: "Level 0",
  },

  // Office & HR (10)
  {
    word: "accommodate",
    ipa: "/əˈkɒm.ə.deɪt/",
    part_of_speech: "verb",
    meaning_vi: "đáp ứng, sắp xếp chỗ ở / nhu cầu",
    example_en: "The conference hall can accommodate up to 300 guests.",
    example_vi: "Hội trường có thể chứa tối đa 300 khách mời.",
    topic: "Office & HR",
    level_tag: "650 Core",
  },
  {
    word: "mandatory",
    ipa: "/ˈmæn.də.tər.i/",
    part_of_speech: "adj",
    meaning_vi: "bắt buộc",
    example_en: "Attendance at the safety training session is mandatory for all new staff.",
    example_vi: "Tham dự buổi đào tạo an toàn là bắt buộc đối với toàn bộ nhân viên mới.",
    topic: "Office & HR",
    level_tag: "650 Core",
  },
  {
    word: "recruit",
    ipa: "/rɪˈkruːt/",
    part_of_speech: "verb",
    meaning_vi: "tuyển dụng",
    example_en: "Our HR department plans to recruit five software engineers this quarter.",
    example_vi: "Phòng nhân sự dự định tuyển năm kỹ sư phần mềm trong quý này.",
    topic: "Office & HR",
    level_tag: "500 Foundation",
  },
  {
    word: "probation",
    ipa: "/prəˈbeɪ.ʃən/",
    part_of_speech: "noun",
    meaning_vi: "thời gian thử việc",
    example_en: "New employees receive health benefits after completing a two-month probation period.",
    example_vi: "Nhân viên mới được hưởng bảo hiểm sau khi hoàn thành hai tháng thử việc.",
    topic: "Office & HR",
    level_tag: "650 Core",
  },
  {
    word: "supervisor",
    ipa: "/ˈsuː.pə.vaɪ.zər/",
    part_of_speech: "noun",
    meaning_vi: "người giám sát, quản lý trực tiếp",
    example_en: "Please submit your leave request to your supervisor at least one week in advance.",
    example_vi: "Vui lòng gửi đơn xin nghỉ phép cho quản lý trực tiếp trước ít nhất một tuần.",
    topic: "Office & HR",
    level_tag: "500 Foundation",
  },
  {
    word: "eligible",
    ipa: "/ˈel.ɪ.dʒə.bəl/",
    part_of_speech: "adj",
    meaning_vi: "đủ điều kiện",
    example_en: "Full-time workers are eligible for the annual performance bonus.",
    example_vi: "Nhân viên toàn thời gian đủ điều kiện nhận thưởng hiệu suất cuối năm.",
    topic: "Office & HR",
    level_tag: "650 Core",
  },
  {
    word: "delegate",
    ipa: "/ˈdel.ɪ.ɡeɪt/",
    part_of_speech: "verb",
    meaning_vi: "ủy quyền, giao phó nhiệm vụ",
    example_en: "Effective managers know how to delegate routine tasks to their team.",
    example_vi: "Người quản lý hiệu quả biết cách giao phó các công việc thường ngày cho nhóm.",
    topic: "Office & HR",
    level_tag: "650 Core",
  },
  {
    word: "appraisal",
    ipa: "/əˈpreɪ.zəl/",
    part_of_speech: "noun",
    meaning_vi: "sự đánh giá (hiệu suất/tài sản)",
    example_en: "Annual performance appraisals will take place in the first week of December.",
    example_vi: "Đánh giá hiệu suất hàng năm sẽ diễn ra vào tuần đầu tháng 12.",
    topic: "Office & HR",
    level_tag: "650 Core",
  },
  {
    word: "commute",
    ipa: "/kəˈmjuːt/",
    part_of_speech: "verb",
    meaning_vi: "đi lại hàng ngày (từ nhà đến chỗ làm)",
    example_en: "Many employees commute to the downtown office by train.",
    example_vi: "Nhiều nhân viên đi tàu đến văn phòng ở trung tâm thành phố mỗi ngày.",
    topic: "Office & HR",
    level_tag: "500 Foundation",
  },
  {
    word: "implement",
    ipa: "/ˈɪm.plɪ.ment/",
    part_of_speech: "verb",
    meaning_vi: "triển khai, áp dụng",
    example_en: "The company will implement a flexible working hours policy next month.",
    example_vi: "Công ty sẽ áp dụng chính sách giờ làm linh hoạt vào tháng tới.",
    topic: "Office & HR",
    level_tag: "650 Core",
  },

  // Meetings & Schedules (10)
  {
    word: "agenda",
    ipa: "/əˈdʒen.də/",
    part_of_speech: "noun",
    meaning_vi: "chương trình nghị sự, nội dung cuộc họp",
    example_en: "Could you distribute the meeting agenda before 9:00 A.M.?",
    example_vi: "Bạn có thể phát chương trình cuộc họp trước 9 giờ sáng được không?",
    topic: "Meetings & Schedules",
    level_tag: "500 Foundation",
  },
  {
    word: "postpone",
    ipa: "/pəʊstˈpəʊn/",
    part_of_speech: "verb",
    meaning_vi: "trì hoãn, dời lịch",
    example_en: "We had to postpone the product launch due to a supply delay.",
    example_vi: "Chúng tôi buộc phải dời lịch ra mắt sản phẩm do chậm nguồn cung.",
    topic: "Meetings & Schedules",
    level_tag: "500 Foundation",
  },
  {
    word: "reschedule",
    ipa: "/ˌriːˈʃedʒ.uːl/",
    part_of_speech: "verb",
    meaning_vi: "sắp xếp lại lịch hẹn",
    example_en: "Ms. Park asked to reschedule our client call to Thursday afternoon.",
    example_vi: "Cô Park đề nghị dời cuộc gọi với khách hàng sang chiều thứ Năm.",
    topic: "Meetings & Schedules",
    level_tag: "500 Foundation",
  },
  {
    word: "tentative",
    ipa: "/ˈten.tə.tɪv/",
    part_of_speech: "adj",
    meaning_vi: "dự kiến, tạm thời (chưa chốt)",
    example_en: "Here is the tentative schedule for the annual leadership summit.",
    example_vi: "Đây là lịch trình dự kiến cho hội nghị lãnh đạo thường niên.",
    topic: "Meetings & Schedules",
    level_tag: "650 Core",
  },
  {
    word: "unanimous",
    ipa: "/juːˈnæn.ɪ.məs/",
    part_of_speech: "adj",
    meaning_vi: "nhất trí hoàn toàn",
    example_en: "The board reached a unanimous decision to expand into Southeast Asia.",
    example_vi: "Hội đồng quản trị đã nhất trí hoàn toàn việc mở rộng sang Đông Nam Á.",
    topic: "Meetings & Schedules",
    level_tag: "650 Core",
  },
  {
    word: "adjourn",
    ipa: "/əˈdʒɜːn/",
    part_of_speech: "verb",
    meaning_vi: "tạm nghỉ, kết thúc cuộc họp",
    example_en: "Let us adjourn the meeting now and reconvene after lunch.",
    example_vi: "Hãy tạm kết thúc cuộc họp bây giờ và họp lại sau bữa trưa.",
    topic: "Meetings & Schedules",
    level_tag: "650 Core",
  },
  {
    word: "minutes",
    ipa: "/ˈmɪn.ɪts/",
    part_of_speech: "noun (plural)",
    meaning_vi: "biên bản cuộc họp",
    example_en: "Daniel took detailed minutes during the quarterly budget review.",
    example_vi: "Daniel đã ghi biên bản chi tiết trong buổi rà soát ngân sách quý.",
    topic: "Meetings & Schedules",
    level_tag: "650 Core",
  },
  {
    word: "venue",
    ipa: "/ˈven.juː/",
    part_of_speech: "noun",
    meaning_vi: "địa điểm tổ chức sự kiện",
    example_en: "The Riverside Hotel was chosen as the venue for the trade fair.",
    example_vi: "Khách sạn Riverside được chọn làm địa điểm tổ chức hội chợ thương mại.",
    topic: "Meetings & Schedules",
    level_tag: "650 Core",
  },
  {
    word: "promptly",
    ipa: "/ˈprɒmpt.li/",
    part_of_speech: "adv",
    meaning_vi: "đúng giờ, ngay lập tức",
    example_en: "The webinar will begin promptly at 2:00 P.M.",
    example_vi: "Hội thảo trực tuyến sẽ bắt đầu đúng 2 giờ chiều.",
    topic: "Meetings & Schedules",
    level_tag: "650 Core",
  },
  {
    word: "collaborate",
    ipa: "/kəˈlæb.ə.reɪt/",
    part_of_speech: "verb",
    meaning_vi: "hợp tác, cộng tác",
    example_en: "Designers will collaborate closely with the marketing team on the new campaign.",
    example_vi: "Đội thiết kế sẽ hợp tác chặt chẽ với phòng marketing cho chiến dịch mới.",
    topic: "Meetings & Schedules",
    level_tag: "500 Foundation",
  },

  // Finance & Contracts (10)
  {
    word: "invoice",
    ipa: "/ˈɪn.vɔɪs/",
    part_of_speech: "noun",
    meaning_vi: "hóa đơn thanh toán",
    example_en: "Please settle the attached invoice within thirty days of receipt.",
    example_vi: "Vui lòng thanh toán hóa đơn đính kèm trong vòng 30 ngày kể từ khi nhận.",
    topic: "Finance & Contracts",
    level_tag: "500 Foundation",
  },
  {
    word: "reimburse",
    ipa: "/ˌriː.ɪmˈbɜːs/",
    part_of_speech: "verb",
    meaning_vi: "hoàn tiền, bồi hoàn chi phí",
    example_en: "The firm will reimburse employees for all approved travel expenses.",
    example_vi: "Công ty sẽ hoàn lại cho nhân viên mọi chi phí công tác đã được duyệt.",
    topic: "Finance & Contracts",
    level_tag: "650 Core",
  },
  {
    word: "negotiate",
    ipa: "/nəˈɡəʊ.ʃi.eɪt/",
    part_of_speech: "verb",
    meaning_vi: "đàm phán, thương lượng",
    example_en: "We are negotiating a three-year contract with our primary supplier.",
    example_vi: "Chúng tôi đang đàm phán hợp đồng ba năm với nhà cung cấp chính.",
    topic: "Finance & Contracts",
    level_tag: "500 Foundation",
  },
  {
    word: "revenue",
    ipa: "/ˈrev.ən.juː/",
    part_of_speech: "noun",
    meaning_vi: "doanh thu",
    example_en: "Annual revenue rose by 14 percent following the launch of our online store.",
    example_vi: "Doanh thu hàng năm tăng 14% sau khi khai trương cửa hàng trực tuyến.",
    topic: "Finance & Contracts",
    level_tag: "650 Core",
  },
  {
    word: "allocate",
    ipa: "/ˈæl.ə.keɪt/",
    part_of_speech: "verb",
    meaning_vi: "phân bổ (ngân sách, nguồn lực)",
    example_en: "Management decided to allocate more funds to research and development.",
    example_vi: "Ban lãnh đạo quyết định phân bổ thêm ngân sách cho nghiên cứu và phát triển.",
    topic: "Finance & Contracts",
    level_tag: "650 Core",
  },
  {
    word: "clause",
    ipa: "/klɔːz/",
    part_of_speech: "noun",
    meaning_vi: "điều khoản (trong hợp đồng)",
    example_en: "Our legal advisor reviewed every clause of the lease agreement.",
    example_vi: "Cố vấn pháp lý của chúng tôi đã xem xét mọi điều khoản trong hợp đồng thuê.",
    topic: "Finance & Contracts",
    level_tag: "650 Core",
  },
  {
    word: "expenditure",
    ipa: "/ɪkˈspen.dɪ.tʃər/",
    part_of_speech: "noun",
    meaning_vi: "khoản chi tiêu, kinh phí",
    example_en: "We need to reduce office expenditure without affecting productivity.",
    example_vi: "Chúng ta cần cắt giảm chi phí văn phòng mà không ảnh hưởng năng suất.",
    topic: "Finance & Contracts",
    level_tag: "650 Core",
  },
  {
    word: "audit",
    ipa: "/ˈɔː.dɪt/",
    part_of_speech: "noun",
    meaning_vi: "kiểm toán, rà soát tài chính",
    example_en: "An external accounting firm completed the financial audit last Friday.",
    example_vi: "Một công ty kế toán độc lập đã hoàn thành cuộc kiểm toán tài chính thứ Sáu tuần trước.",
    topic: "Finance & Contracts",
    level_tag: "650 Core",
  },
  {
    word: "renewal",
    ipa: "/rɪˈnjuː.əl/",
    part_of_speech: "noun",
    meaning_vi: "sự gia hạn (hợp đồng/đăng ký)",
    example_en: "Customers receive a 10% discount upon early subscription renewal.",
    example_vi: "Khách hàng nhận ưu đãi 10% khi gia hạn gói đăng ký sớm.",
    topic: "Finance & Contracts",
    level_tag: "650 Core",
  },
  {
    word: "discrepancy",
    ipa: "/dɪˈskrep.ən.si/",
    part_of_speech: "noun",
    meaning_vi: "sự chênh lệch, sai khác",
    example_en: "The accountant noticed a slight discrepancy in the shipping figures.",
    example_vi: "Kế toán viên phát hiện một sự chênh lệch nhỏ trong số liệu vận chuyển.",
    topic: "Finance & Contracts",
    level_tag: "650 Core",
  },

  // Travel & Logistics (10)
  {
    word: "itinerary",
    ipa: "/aɪˈtɪn.ər.ər.i/",
    part_of_speech: "noun",
    meaning_vi: "lịch trình chuyến đi",
    example_en: "The travel agency emailed the updated itinerary for your Singapore trip.",
    example_vi: "Công ty du lịch đã gửi email lịch trình cập nhật cho chuyến đi Singapore của bạn.",
    topic: "Travel & Logistics",
    level_tag: "650 Core",
  },
  {
    word: "shipment",
    ipa: "/ˈʃɪp.mənt/",
    part_of_speech: "noun",
    meaning_vi: "lô hàng vận chuyển",
    example_en: "Your shipment of electronic components is scheduled to arrive tomorrow morning.",
    example_vi: "Lô hàng linh kiện điện tử của bạn dự kiến đến vào sáng mai.",
    topic: "Travel & Logistics",
    level_tag: "500 Foundation",
  },
  {
    word: "inventory",
    ipa: "/ˈɪn.vən.tər.i/",
    part_of_speech: "noun",
    meaning_vi: "hàng tồn kho, bảng kiểm kê",
    example_en: "Warehouse staff conduct a full inventory check at the end of every quarter.",
    example_vi: "Nhân viên kho tiến hành kiểm kê toàn bộ hàng tồn vào cuối mỗi quý.",
    topic: "Travel & Logistics",
    level_tag: "650 Core",
  },
  {
    word: "expedite",
    ipa: "/ˈek.spə.daɪt/",
    part_of_speech: "verb",
    meaning_vi: "đẩy nhanh tiến độ, xúc tiến",
    example_en: "We paid an extra fee to expedite delivery of the urgent parts.",
    example_vi: "Chúng tôi trả thêm phí để đẩy nhanh việc giao các linh kiện khẩn cấp.",
    topic: "Travel & Logistics",
    level_tag: "650 Core",
  },
  {
    word: "customs",
    ipa: "/ˈkʌs.təmz/",
    part_of_speech: "noun",
    meaning_vi: "hải quan",
    example_en: "International parcels may be delayed while clearing customs.",
    example_vi: "Bưu kiện quốc tế có thể bị trễ trong lúc thông quan hải quan.",
    topic: "Travel & Logistics",
    level_tag: "500 Foundation",
  },
  {
    word: "merchandise",
    ipa: "/ˈmɜː.tʃən.daɪs/",
    part_of_speech: "noun",
    meaning_vi: "hàng hóa buôn bán",
    example_en: "Damaged merchandise can be exchanged within fourteen days with a receipt.",
    example_vi: "Hàng hóa bị hư hỏng có thể đổi trong vòng 14 ngày kèm hóa đơn.",
    topic: "Travel & Logistics",
    level_tag: "650 Core",
  },
  {
    word: "depart",
    ipa: "/dɪˈpɑːt/",
    part_of_speech: "verb",
    meaning_vi: "khởi hành",
    example_en: "The shuttle bus departs from the main terminal every twenty minutes.",
    example_vi: "Xe buýt trung chuyển khởi hành từ nhà ga chính cứ mỗi 20 phút.",
    topic: "Travel & Logistics",
    level_tag: "500 Foundation",
  },
  {
    word: "complimentary",
    ipa: "/ˌkɒm.plɪˈmen.tər.i/",
    part_of_speech: "adj",
    meaning_vi: "miễn phí (dịch vụ tặng kèm)",
    example_en: "Hotel guests enjoy complimentary breakfast and high-speed Wi-Fi.",
    example_vi: "Khách lưu trú tại khách sạn được miễn phí bữa sáng và Wi-Fi tốc độ cao.",
    topic: "Travel & Logistics",
    level_tag: "650 Core",
  },
  {
    word: "dispatch",
    ipa: "/dɪˈspætʃ/",
    part_of_speech: "verb",
    meaning_vi: "gửi đi, điều phối giao hàng",
    example_en: "Orders placed before noon are dispatched on the same business day.",
    example_vi: "Đơn hàng đặt trước buổi trưa sẽ được gửi đi trong cùng ngày làm việc.",
    topic: "Travel & Logistics",
    level_tag: "650 Core",
  },
  {
    word: "inconvenience",
    ipa: "/ˌɪn.kənˈviː.ni.əns/",
    part_of_speech: "noun",
    meaning_vi: "sự bất tiện",
    example_en: "We sincerely apologize for any inconvenience caused by the elevator maintenance.",
    example_vi: "Chúng tôi thành thật xin lỗi vì mọi bất tiện do việc bảo trì thang máy gây ra.",
    topic: "Travel & Logistics",
    level_tag: "500 Foundation",
  },

  // Marketing & Customers (10)
  {
    word: "promotional",
    ipa: "/prəˈməʊ.ʃən.əl/",
    part_of_speech: "adj",
    meaning_vi: "thuộc về quảng bá, khuyến mãi",
    example_en: "Our team designed promotional brochures for the upcoming expo.",
    example_vi: "Nhóm chúng tôi đã thiết kế tờ rơi quảng bá cho triển lãm sắp tới.",
    topic: "Marketing & Customers",
    level_tag: "500 Foundation",
  },
  {
    word: "warranty",
    ipa: "/ˈwɒr.ən.ti/",
    part_of_speech: "noun",
    meaning_vi: "phiếu / chế độ bảo hành",
    example_en: "Every laptop comes with a two-year manufacturer warranty.",
    example_vi: "Mỗi máy tính xách tay đều đi kèm bảo hành nhà sản xuất hai năm.",
    topic: "Marketing & Customers",
    level_tag: "650 Core",
  },
  {
    word: "inquiry",
    ipa: "/ɪnˈkwaɪə.ri/",
    part_of_speech: "noun",
    meaning_vi: "yêu cầu hỏi thông tin, thắc mắc",
    example_en: "Customer service aims to respond to every email inquiry within 24 hours.",
    example_vi: "Bộ phận chăm sóc khách hàng đặt mục tiêu trả lời mọi email thắc mắc trong 24 giờ.",
    topic: "Marketing & Customers",
    level_tag: "500 Foundation",
  },
  {
    word: "competitive",
    ipa: "/kəmˈpet.ɪ.tɪv/",
    part_of_speech: "adj",
    meaning_vi: "có tính cạnh tranh",
    example_en: "We offer competitive pricing without compromising product quality.",
    example_vi: "Chúng tôi cung cấp mức giá cạnh tranh mà không làm giảm chất lượng sản phẩm.",
    topic: "Marketing & Customers",
    level_tag: "500 Foundation",
  },
  {
    word: "endorse",
    ipa: "/ɪnˈdɔːs/",
    part_of_speech: "verb",
    meaning_vi: "chứng thực, đại diện quảng bá",
    example_en: "A well-known athlete was hired to endorse the new running shoes.",
    example_vi: "Một vận động viên nổi tiếng được thuê để quảng bá dòng giày chạy mới.",
    topic: "Marketing & Customers",
    level_tag: "650 Core",
  },
  {
    word: "feedback",
    ipa: "/ˈfiːd.bæk/",
    part_of_speech: "noun",
    meaning_vi: "ý kiến phản hồi",
    example_en: "User feedback helped us simplify the checkout process.",
    example_vi: "Phản hồi của người dùng giúp chúng tôi đơn giản hóa quy trình thanh toán.",
    topic: "Marketing & Customers",
    level_tag: "500 Foundation",
  },
  {
    word: "retain",
    ipa: "/rɪˈteɪn/",
    part_of_speech: "verb",
    meaning_vi: "giữ chân (khách hàng/nhân tài), giữ lại",
    example_en: "Loyalty rewards are an effective way to retain repeat customers.",
    example_vi: "Ưu đãi khách hàng thân thiết là cách hiệu quả để giữ chân khách mua lại.",
    topic: "Marketing & Customers",
    level_tag: "650 Core",
  },
  {
    word: "demographic",
    ipa: "/ˌdem.əˈɡræf.ɪk/",
    part_of_speech: "noun/adj",
    meaning_vi: "nhân khẩu học, nhóm đối tượng khách hàng",
    example_en: "The campaign specifically targets the young professional demographic.",
    example_vi: "Chiến dịch nhắm cụ thể vào nhóm khách hàng người đi làm trẻ.",
    topic: "Marketing & Customers",
    level_tag: "650 Core",
  },
  {
    word: "refundable",
    ipa: "/rɪˈfʌn.də.bəl/",
    part_of_speech: "adj",
    meaning_vi: "có thể hoàn tiền",
    example_en: "Please note that discounted event tickets are non-refundable.",
    example_vi: "Xin lưu ý rằng vé sự kiện giảm giá không được hoàn tiền.",
    topic: "Marketing & Customers",
    level_tag: "650 Core",
  },
  {
    word: "outperform",
    ipa: "/ˌaʊt.pəˈfɔːm/",
    part_of_speech: "verb",
    meaning_vi: "vượt trội hơn về hiệu quả/doanh số",
    example_en: "Our compact speaker outperformed rival models in independent lab tests.",
    example_vi: "Mẫu loa nhỏ gọn của chúng tôi vượt trội hơn các mẫu đối thủ trong thử nghiệm độc lập.",
    topic: "Marketing & Customers",
    level_tag: "650 Core",
  },

  // Grammar & Connectors (10)
  {
    word: "nevertheless",
    ipa: "/ˌnev.ə.ðəˈles/",
    part_of_speech: "adv",
    meaning_vi: "tuy nhiên, dù vậy",
    example_en: "The deadline was tight; nevertheless, the team delivered the report on time.",
    example_vi: "Thời hạn rất gấp; tuy nhiên, cả nhóm vẫn nộp báo cáo đúng hạn.",
    topic: "Grammar & Connectors",
    level_tag: "650 Core",
  },
  {
    word: "whereas",
    ipa: "/weərˈæz/",
    part_of_speech: "conj",
    meaning_vi: "trong khi đó (đối lập)",
    example_en: "Online sales rose sharply, whereas in-store traffic remained steady.",
    example_vi: "Doanh số trực tuyến tăng mạnh, trong khi lượng khách tại cửa hàng giữ nguyên.",
    topic: "Grammar & Connectors",
    level_tag: "650 Core",
  },
  {
    word: "provided that",
    ipa: "/prəˈvaɪ.dɪd ðæt/",
    part_of_speech: "conj",
    meaning_vi: "miễn là, với điều kiện là",
    example_en: "You may work remotely provided that you attend the Monday briefing.",
    example_vi: "Bạn có thể làm việc từ xa miễn là tham dự buổi họp giao ban sáng thứ Hai.",
    topic: "Grammar & Connectors",
    level_tag: "650 Core",
  },
  {
    word: "consequently",
    ipa: "/ˈkɒn.sɪ.kwənt.li/",
    part_of_speech: "adv",
    meaning_vi: "do đó, kết quả là",
    example_en: "Raw material costs increased; consequently, retail prices were adjusted.",
    example_vi: "Chi phí nguyên liệu tăng; do đó, giá bán lẻ đã được điều chỉnh.",
    topic: "Grammar & Connectors",
    level_tag: "650 Core",
  },
  {
    word: "prior to",
    ipa: "/ˈpraɪ.ər tuː/",
    part_of_speech: "prep",
    meaning_vi: "trước khi (+ danh từ/V-ing)",
    example_en: "Please back up all files prior to installing the system update.",
    example_vi: "Vui lòng sao lưu toàn bộ tệp trước khi cài đặt bản cập nhật hệ thống.",
    topic: "Grammar & Connectors",
    level_tag: "650 Core",
  },
  {
    word: "regardless of",
    ipa: "/rɪˈɡɑːd.ləs əv/",
    part_of_speech: "prep",
    meaning_vi: "bất kể, không phân biệt",
    example_en: "All applicants are evaluated fairly regardless of their background.",
    example_vi: "Mọi ứng viên được đánh giá công bằng bất kể xuất thân của họ.",
    topic: "Grammar & Connectors",
    level_tag: "650 Core",
  },
  {
    word: "in accordance with",
    ipa: "/ɪn əˈkɔː.dəns wɪð/",
    part_of_speech: "prep phrase",
    meaning_vi: "tuân theo, phù hợp với (quy định)",
    example_en: "All safety checks were performed in accordance with local regulations.",
    example_vi: "Mọi kiểm tra an toàn đều được thực hiện tuân theo quy định địa phương.",
    topic: "Grammar & Connectors",
    level_tag: "650 Core",
  },
  {
    word: "furthermore",
    ipa: "/ˌfɜː.ðəˈmɔːr/",
    part_of_speech: "adv",
    meaning_vi: "hơn nữa, ngoài ra",
    example_en: "The new software is faster; furthermore, it requires less training.",
    example_vi: "Phần mềm mới nhanh hơn; hơn nữa, nó đòi hỏi ít thời gian đào tạo hơn.",
    topic: "Grammar & Connectors",
    level_tag: "500 Foundation",
  },
  {
    word: "on behalf of",
    ipa: "/ɒn bɪˈhɑːf əv/",
    part_of_speech: "prep phrase",
    meaning_vi: "thay mặt cho",
    example_en: "On behalf of the entire company, I welcome you to our annual dinner.",
    example_vi: "Thay mặt toàn thể công ty, tôi chào mừng quý vị đến dự tiệc thường niên.",
    topic: "Grammar & Connectors",
    level_tag: "650 Core",
  },
  {
    word: "substantially",
    ipa: "/səbˈstæn.ʃəl.i/",
    part_of_speech: "adv",
    meaning_vi: "đáng kể, một cách rõ rệt",
    example_en: "Energy consumption fell substantially after LED lighting was installed.",
    example_vi: "Lượng tiêu thụ điện giảm đáng kể sau khi lắp đặt đèn LED.",
    topic: "Grammar & Connectors",
    level_tag: "650 Core",
  },
];

export const SEED_PRACTICE_SETS: Omit<PracticeSet, "created_at">[] = [
  // LISTENING PART 1
  {
    id: "seed-l-part1-01",
    skill: "listening",
    part: 1,
    title: "Part 1: Văn phòng & Môi trường làm việc",
    topic: "Office & Daily Scenes",
    difficulty: "foundation",
    passage_or_context:
      "Nghe mô tả tình huống (Part 1 TOEIC) và chọn câu mô tả đúng nhất với ngữ cảnh cho trước.",
    transcript: [
      {
        speaker: "Narrator",
        text: "Question 1. A: A woman is arranging folders on a shelf. B: A woman is presenting charts to a seated group. C: A woman is locking the conference room door. D: A woman is carrying boxes up the stairs.",
        translation_vi:
          "Câu 1. A: Một phụ nữ đang xếp tập hồ sơ lên kệ. B: Một phụ nữ đang thuyết trình biểu đồ trước nhóm người ngồi. C: Một phụ nữ đang khóa cửa phòng họp. D: Một phụ nữ đang bê thùng lên cầu thang.",
      },
      {
        speaker: "Narrator",
        text: "Question 2. A: Several laptops have been stacked in a corner. B: Some chairs are being repaired by a technician. C: Documents and coffee cups are spread across a table. D: The curtains have been pulled tightly shut.",
        translation_vi:
          "Câu 2. A: Nhiều laptop được xếp chồng ở góc phòng. B: Một vài chiếc ghế đang được kỹ thuật viên sửa. C: Tài liệu và cốc cà phê trải trên mặt bàn. D: Rèm cửa đã được kéo kín.",
      },
      {
        speaker: "Narrator",
        text: "Question 3. A: Customers are boarding a commuter train. B: A clerk is handing a receipt to a shopper. C: Workers are sweeping the sidewalk outside a cafe. D: Packages are being loaded onto a delivery van.",
        translation_vi:
          "Câu 3. A: Hành khách đang lên tàu đi làm. B: Nhân viên thu ngân đang đưa hóa đơn cho khách mua hàng. C: Công nhân đang quét vỉa hè ngoài quán cà phê. D: Các kiện hàng đang được chất lên xe tải giao hàng.",
      },
    ],
    questions: [
      {
        id: "l1-q1",
        number: 1,
        prompt:
          "[Ngữ cảnh ảnh] Trong phòng họp sáng đèn, một nữ quản lý đứng cạnh màn hình chiếu biểu đồ doanh thu trong khi 4 đồng nghiệp đang ngồi nghe.",
        options: [
          { label: "A", text: "Statement (A)" },
          { label: "B", text: "Statement (B)" },
          { label: "C", text: "Statement (C)" },
          { label: "D", text: "Statement (D)" },
        ],
        correct: "B",
        explanation_vi:
          "Đáp án B: 'A woman is presenting charts to a seated group' khớp chính xác với cảnh thuyết trình biểu đồ trước nhóm đồng nghiệp đang ngồi.",
        key_vocab: ["presenting charts", "seated group"],
      },
      {
        id: "l1-q2",
        number: 2,
        prompt:
          "[Ngữ cảnh ảnh] Một bàn họp lớn không có người; trên bàn có nhiều tập tài liệu mở sẵn cùng vài cốc cà phê, cửa sổ kính mở sáng.",
        options: [
          { label: "A", text: "Statement (A)" },
          { label: "B", text: "Statement (B)" },
          { label: "C", text: "Statement (C)" },
          { label: "D", text: "Statement (D)" },
        ],
        correct: "C",
        explanation_vi:
          "Đáp án C: 'Documents and coffee cups are spread across a table' mô tả đúng trạng thái vật thể trên bàn (lưu ý bẫy bị động tiếp diễn 'are being repaired' ở câu B thường sai khi không có người).",
        key_vocab: ["spread across", "stacked"],
      },
      {
        id: "l1-q3",
        number: 3,
        prompt:
          "[Ngữ cảnh ảnh] Tại bến bốc hàng phía sau nhà kho, hai nhân viên kho đang nâng các thùng carton đặt vào khoang sau một chiếc xe tải giao hàng.",
        options: [
          { label: "A", text: "Statement (A)" },
          { label: "B", text: "Statement (B)" },
          { label: "C", text: "Statement (C)" },
          { label: "D", text: "Statement (D)" },
        ],
        correct: "D",
        explanation_vi:
          "Đáp án D: 'Packages are being loaded onto a delivery van' sử dụng thì hiện tại tiếp diễn bị động diễn tả hành động đang chất hàng lên xe.",
        key_vocab: ["loaded onto", "delivery van"],
      },
    ],
    source: "seed",
  },

  // LISTENING PART 2
  {
    id: "seed-l-part2-01",
    skill: "listening",
    part: 2,
    title: "Part 2: Hỏi – Đáp nhanh (Wh- & Câu trả lời gián tiếp)",
    topic: "Schedules & Requests",
    difficulty: "target-650",
    passage_or_context:
      "Nghe từng câu hỏi và 3 phương án trả lời (A, B, C). Trong TOEIC 650+, chú ý các câu trả lời gián tiếp rất hay xuất hiện!",
    transcript: [
      {
        speaker: "Speaker A",
        text: "Question 1. Where will the quarterly marketing workshop be held?",
        translation_vi: "Câu 1. Hội thảo marketing hàng quý sẽ được tổ chức ở đâu?",
      },
      {
        speaker: "Speaker B",
        text: "A: Next Tuesday afternoon. B: In Conference Room B on the fourth floor. C: About thirty participants signed up.",
        translation_vi:
          "A: Chiều thứ Ba tuần tới. B: Tại Phòng họp B trên tầng 4. C: Khoảng 30 người tham gia đã đăng ký.",
      },
      {
        speaker: "Speaker A",
        text: "Question 2. Have you finalized the travel budget for the Tokyo conference yet?",
        translation_vi: "Câu 2. Bạn đã chốt ngân sách công tác cho hội nghị Tokyo chưa?",
      },
      {
        speaker: "Speaker B",
        text: "A: I am still waiting for hotel quotes. B: Yes, the flight departed on time. C: To the main branch downtown.",
        translation_vi:
          "A: Tôi vẫn đang chờ báo giá khách sạn. B: Vâng, chuyến bay khởi hành đúng giờ. C: Tới chi nhánh chính ở trung tâm.",
      },
      {
        speaker: "Speaker A",
        text: "Question 3. Would you like me to reserve a projector for your client presentation?",
        translation_vi: "Câu 3. Bạn có muốn tôi đặt trước máy chiếu cho buổi thuyết trình khách hàng không?",
      },
      {
        speaker: "Speaker B",
        text: "A: The presentation was very informative. B: That would be really helpful, thank you. C: At the reception desk.",
        translation_vi:
          "A: Buổi thuyết trình rất giàu thông tin. B: Điều đó sẽ rất hữu ích, cảm ơn bạn. C: Tại quầy lễ tân.",
      },
      {
        speaker: "Speaker A",
        text: "Question 4. Why was the delivery of office chairs delayed?",
        translation_vi: "Câu 4. Tại sao đợt giao ghế văn phòng bị trì hoãn?",
      },
      {
        speaker: "Speaker B",
        text: "A: Please have a seat over there. B: Ask David—he handled the order. C: Twelve ergonomic chairs.",
        translation_vi:
          "A: Mời ngồi ở đằng kia. B: Hỏi David đi—anh ấy xử lý đơn hàng đó. C: Mười hai chiếc ghế công thái học.",
      },
    ],
    questions: [
      {
        id: "l2-q1",
        number: 1,
        prompt: "Question 1: Choose the best response (A, B, or C).",
        options: [
          { label: "A", text: "Response (A)" },
          { label: "B", text: "Response (B)" },
          { label: "C", text: "Response (C)" },
          { label: "D", text: "(Không dùng trong Part 2)" },
        ],
        correct: "B",
        explanation_vi:
          "Câu hỏi 'Where' hỏi địa điểm → Đáp án B ('In Conference Room B on the fourth floor') trả lời trực tiếp địa điểm.",
        key_vocab: ["be held", "quarterly"],
      },
      {
        id: "l2-q2",
        number: 2,
        prompt: "Question 2: Choose the best response (A, B, or C).",
        options: [
          { label: "A", text: "Response (A)" },
          { label: "B", text: "Response (B)" },
          { label: "C", text: "Response (C)" },
          { label: "D", text: "(Không dùng trong Part 2)" },
        ],
        correct: "A",
        explanation_vi:
          "Câu trả lời gián tiếp kinh điển của TOEIC Part 2: 'Have you finalized... yet?' → 'I am still waiting for hotel quotes' (ngụ ý là chưa xong). Câu B lặp từ bẫy 'flight/travel'.",
        key_vocab: ["finalize", "quotes"],
      },
      {
        id: "l2-q3",
        number: 3,
        prompt: "Question 3: Choose the best response (A, B, or C).",
        options: [
          { label: "A", text: "Response (A)" },
          { label: "B", text: "Response (B)" },
          { label: "C", text: "Response (C)" },
          { label: "D", text: "(Không dùng trong Part 2)" },
        ],
        correct: "B",
        explanation_vi:
          "'Would you like me to...?' là lời đề nghị giúp đỡ → B ('That would be really helpful, thank you') là cách nhận lời tự nhiên. Câu A lặp từ bẫy 'presentation'.",
        key_vocab: ["reserve", "projector"],
      },
      {
        id: "l2-q4",
        number: 4,
        prompt: "Question 4: Choose the best response (A, B, or C).",
        options: [
          { label: "A", text: "Response (A)" },
          { label: "B", text: "Response (B)" },
          { label: "C", text: "Response (C)" },
          { label: "D", text: "(Không dùng trong Part 2)" },
        ],
        correct: "B",
        explanation_vi:
          "Dạng câu trả lời 'chuyển người phụ trách' cực phổ biến ở TOEIC 650+: 'Ask David—he handled the order'. Câu A và C dùng bẫy từ liên quan ('seat', 'chairs').",
        key_vocab: ["delayed", "handle an order"],
      },
    ],
    source: "seed",
  },

  // LISTENING PART 3
  {
    id: "seed-l-part3-01",
    skill: "listening",
    part: 3,
    title: "Part 3: Hội thoại xử lý lỗi giao hàng & đổi lịch họp",
    topic: "Logistics & Office Coordination",
    difficulty: "target-650",
    passage_or_context:
      "Nghe đoạn hội thoại giữa hai đồng nghiệp (Rachel và Mark) và trả lời 3 câu hỏi trắc nghiệm. Đọc trước câu hỏi trước khi bấm phát audio!",
    transcript: [
      {
        speaker: "Woman",
        text: "Hi Mark, did the printed brochures for Friday's trade show arrive yet? The courier promised delivery before noon.",
        translation_vi:
          "Chào Mark, các tờ rơi in cho hội chợ thương mại thứ Sáu đã tới chưa? Bên chuyển phát hứa giao trước buổi trưa.",
      },
      {
        speaker: "Man",
        text: "Actually, I just got off the phone with the print shop. Half of the boxes were sent to our old warehouse address by mistake.",
        translation_vi:
          "Thực ra tôi vừa gọi xong cho xưởng in. Một nửa số thùng bị gửi nhầm sang địa chỉ kho cũ của chúng ta.",
      },
      {
        speaker: "Woman",
        text: "Oh no, we need at least five hundred copies at the booth by eight o'clock Friday morning. Can they resend them today?",
        translation_vi:
          "Ôi không, chúng ta cần ít nhất 500 bản ở gian hàng trước 8 giờ sáng thứ Sáu. Họ có thể gửi lại hôm nay không?",
      },
      {
        speaker: "Man",
        text: "They offered to send a courier to retrieve the boxes and bring them straight to the exhibition hall tomorrow afternoon, at no extra charge. I will email the venue coordinator to let her know.",
        translation_vi:
          "Họ đề nghị cử nhân viên giao nhận đi lấy lại các thùng đó và mang thẳng tới sảnh triển lãm chiều mai, không tính thêm phí. Tôi sẽ gửi email báo cho điều phối viên địa điểm biết.",
      },
    ],
    questions: [
      {
        id: "l3-q1",
        number: 1,
        prompt: "What are the speakers preparing for?",
        options: [
          { label: "A", text: "A warehouse inspection" },
          { label: "B", text: "A trade show" },
          { label: "C", text: "A staff orientation" },
          { label: "D", text: "An office relocation" },
        ],
        correct: "B",
        explanation_vi:
          "Ngay câu đầu tiên, người phụ nữ hỏi về 'printed brochures for Friday's trade show'.",
        key_vocab: ["brochures", "trade show"],
      },
      {
        id: "l3-q2",
        number: 2,
        prompt: "What problem does the man mention?",
        options: [
          { label: "A", text: "The printing quality is too low." },
          { label: "B", text: "The shipping fee increased unexpectedly." },
          { label: "C", text: "Part of the order was delivered to the wrong location." },
          { label: "D", text: "The courier lost the invoice." },
        ],
        correct: "C",
        explanation_vi:
          "Người đàn ông nói: 'Half of the boxes were sent to our old warehouse address by mistake' → Paraphrase thành 'Part of the order was delivered to the wrong location'.",
        key_vocab: ["by mistake", "warehouse"],
      },
      {
        id: "l3-q3",
        number: 3,
        prompt: "What will the man do next?",
        options: [
          { label: "A", text: "Drive to the old warehouse himself" },
          { label: "B", text: "Cancel the contract with the print shop" },
          { label: "C", text: "Contact the venue coordinator by email" },
          { label: "D", text: "Design new digital brochures" },
        ],
        correct: "C",
        explanation_vi:
          "Câu cuối cùng của người đàn ông: 'I will email the venue coordinator to let her know' → khớp đáp án C.",
        key_vocab: ["retrieve", "venue coordinator", "at no extra charge"],
      },
    ],
    source: "seed",
  },

  // LISTENING PART 4
  {
    id: "seed-l-part4-01",
    skill: "listening",
    part: 4,
    title: "Part 4: Thông báo nội bộ về hệ thống thẻ nhân viên mới",
    topic: "Company Announcement",
    difficulty: "target-650",
    passage_or_context:
      "Nghe bài thông báo ngắn từ bộ phận Vận hành và trả lời 3 câu hỏi sau.",
    transcript: [
      {
        speaker: "Announcer",
        text: "Good morning everyone. Before we wrap up today's staff meeting, I have a quick announcement from Building Operations.",
        translation_vi:
          "Chào buổi sáng mọi người. Trước khi kết thúc buổi họp nhân viên hôm nay, tôi có một thông báo nhanh từ bộ phận Vận hành Tòa nhà.",
      },
      {
        speaker: "Announcer",
        text: "Starting Monday, May 12, our headquarters will upgrade to a new contactless security badge system to speed up entry during morning rush hours.",
        translation_vi:
          "Từ thứ Hai ngày 12 tháng 5, trụ sở chính sẽ nâng cấp lên hệ thống thẻ an ninh không chạm mới nhằm đẩy nhanh việc ra vào vào giờ cao điểm buổi sáng.",
      },
      {
        speaker: "Announcer",
        text: "All staff members should visit the security desk in the main lobby before Friday at 4:00 P.M. to have a new photo taken and collect their updated card.",
        translation_vi:
          "Tất cả nhân viên vui lòng ghé bàn an ninh ở sảnh chính trước 4 giờ chiều thứ Sáu để chụp ảnh mới và nhận thẻ cập nhật.",
      },
      {
        speaker: "Announcer",
        text: "Please remember to bring your current badge so it can be deactivated. If you are traveling on business this week, simply submit a temporary pass request through the HR portal.",
        translation_vi:
          "Vui lòng nhớ mang theo thẻ hiện tại để hủy kích hoạt. Nếu tuần này bạn đi công tác, chỉ cần gửi yêu cầu thẻ tạm qua cổng thông tin Nhân sự.",
      },
    ],
    questions: [
      {
        id: "l4-q1",
        number: 1,
        prompt: "What is the main purpose of the announcement?",
        options: [
          { label: "A", text: "To introduce a new building security system" },
          { label: "B", text: "To announce extended office hours" },
          { label: "C", text: "To recruit security staff for the lobby" },
          { label: "D", text: "To reschedule the staff meeting" },
        ],
        correct: "A",
        explanation_vi:
          "Bài nói thông báo về việc nâng cấp lên 'a new contactless security badge system' bắt đầu từ 12/5.",
        key_vocab: ["contactless", "security badge", "upgrade"],
      },
      {
        id: "l4-q2",
        number: 2,
        prompt: "What are employees asked to do before Friday at 4:00 P.M.?",
        options: [
          { label: "A", text: "Update their passwords on the HR portal" },
          { label: "B", text: "Go to the lobby security desk for a new card" },
          { label: "C", text: "Park in the rear garage during rush hour" },
          { label: "D", text: "Mail their old ID cards to headquarters" },
        ],
        correct: "B",
        explanation_vi:
          "'All staff members should visit the security desk in the main lobby before Friday at 4:00 P.M. to have a new photo taken and collect their updated card.'",
        key_vocab: ["main lobby", "collect", "deactivate"],
      },
      {
        id: "l4-q3",
        number: 3,
        prompt: "Who should use the HR portal?",
        options: [
          { label: "A", text: "Newly hired interns" },
          { label: "B", text: "External visitors" },
          { label: "C", text: "Employees who are away on business trips" },
          { label: "D", text: "Building Operations managers" },
        ],
        correct: "C",
        explanation_vi:
          "Câu cuối nêu rõ: 'If you are traveling on business this week, simply submit a temporary pass request through the HR portal.'",
        key_vocab: ["temporary pass", "traveling on business"],
      },
    ],
    source: "seed",
  },

  // READING PART 5
  {
    id: "seed-r-part5-01",
    skill: "reading",
    part: 5,
    title: "Part 5: Ngữ pháp & Từ loại trọng tâm TOEIC 650 (8 câu)",
    topic: "Grammar & Business Vocabulary",
    difficulty: "target-650",
    passage_or_context:
      "Chọn đáp án đúng nhất (A, B, C, hoặc D) để hoàn thiện câu. Cố gắng hoàn thành 8 câu trong vòng 4 phút (~30 giây/câu).",
    transcript: [],
    questions: [
      {
        id: "r5-q1",
        number: 1,
        prompt:
          "All travel expense reports must be submitted _______ the accounting department by the last Friday of each month.",
        options: [
          { label: "A", text: "to" },
          { label: "B", text: "at" },
          { label: "C", text: "with" },
          { label: "D", text: "over" },
        ],
        correct: "A",
        explanation_vi:
          "Cấu trúc cố định: submit something TO someone/department (nộp cái gì cho ai/phòng ban nào).",
        key_vocab: ["submit to", "expense report"],
      },
      {
        id: "r5-q2",
        number: 2,
        prompt:
          "Ms. Chen spoke _______ during the investor briefing, which reassured everyone about the merger.",
        options: [
          { label: "A", text: "confident" },
          { label: "B", text: "confidence" },
          { label: "C", text: "confidently" },
          { label: "D", text: "confiding" },
        ],
        correct: "C",
        explanation_vi:
          "Sau nội động từ 'spoke' cần một trạng từ (adverb) để bổ nghĩa cho cách thức nói → 'confidently' (một cách tự tin).",
        key_vocab: ["reassure", "merger"],
      },
      {
        id: "r5-q3",
        number: 3,
        prompt:
          "_______ the heavy rain this morning, the outdoor charity marathon started on schedule.",
        options: [
          { label: "A", text: "Although" },
          { label: "B", text: "Despite" },
          { label: "C", text: "Even" },
          { label: "D", text: "However" },
        ],
        correct: "B",
        explanation_vi:
          "'the heavy rain this morning' là một cụm danh từ (Noun Phrase), không phải mệnh đề (S+V), nên phải dùng giới từ chỉ sự tương phản 'Despite'. ('Although' đi với mệnh đề).",
        key_vocab: ["despite", "on schedule"],
      },
      {
        id: "r5-q4",
        number: 4,
        prompt:
          "The newly installed air-conditioning system operates much more _______ than the previous unit.",
        options: [
          { label: "A", text: "efficient" },
          { label: "B", text: "efficiency" },
          { label: "C", text: "efficiently" },
          { label: "D", text: "efficiencies" },
        ],
        correct: "C",
        explanation_vi:
          "Cấu trúc so sánh hơn với động từ thường 'operates' + 'more + adv + than' → cần trạng từ 'efficiently'.",
        key_vocab: ["operates", "efficiently"],
      },
      {
        id: "r5-q5",
        number: 5,
        prompt:
          "Customers who purchase the extended warranty are _______ for free annual maintenance checks.",
        options: [
          { label: "A", text: "eligible" },
          { label: "B", text: "capable" },
          { label: "C", text: "reliable" },
          { label: "D", text: "responsive" },
        ],
        correct: "A",
        explanation_vi:
          "Cụm tính từ cực hay ra trong TOEIC: 'be eligible for + N' (đủ điều kiện nhận quyền lợi gì). 'capable' đi với 'of'.",
        key_vocab: ["eligible for", "extended warranty"],
      },
      {
        id: "r5-q6",
        number: 6,
        prompt:
          "By the time the regional director arrives next Monday, the IT team _______ the server migration.",
        options: [
          { label: "A", text: "completes" },
          { label: "B", text: "completed" },
          { label: "C", text: "will have completed" },
          { label: "D", text: "is completing" },
        ],
        correct: "C",
        explanation_vi:
          "Cấu trúc thì tương lai hoàn thành: 'By the time + S + V (hiện tại đơn), S + will have + V3/ed' (tính tới lúc giám đốc khu vực đến, đội IT sẽ đã hoàn thành xong).",
        key_vocab: ["by the time", "migration"],
      },
      {
        id: "r5-q7",
        number: 7,
        prompt:
          "Please review the revised contract carefully and return a _______ copy to our legal office.",
        options: [
          { label: "A", text: "sign" },
          { label: "B", text: "signed" },
          { label: "C", text: "signing" },
          { label: "D", text: "signature" },
        ],
        correct: "B",
        explanation_vi:
          "Trước danh từ 'copy' cần quá khứ phân từ đóng vai trò tính từ mang nghĩa bị động: 'a signed copy' (bản sao đã được ký).",
        key_vocab: ["revised contract", "signed copy"],
      },
      {
        id: "r5-q8",
        number: 8,
        prompt:
          "To _______ delivery of the spare parts, the supplier used an overnight air-freight service.",
        options: [
          { label: "A", text: "expedite" },
          { label: "B", text: "hesitate" },
          { label: "C", text: "fluctuate" },
          { label: "D", text: "terminate" },
        ],
        correct: "A",
        explanation_vi:
          "Dựa vào ngữ cảnh 'dùng dịch vụ vận tải hàng không qua đêm' → mục đích là để 'expedite' (đẩy nhanh) việc giao linh kiện.",
        key_vocab: ["expedite", "spare parts", "air-freight"],
      },
    ],
    source: "seed",
  },

  // READING PART 6
  {
    id: "seed-r-part6-01",
    skill: "reading",
    part: 6,
    title: "Part 6: Email thông báo bảo trì hệ thống đặt phòng",
    topic: "Internal IT Notice",
    difficulty: "target-650",
    passage_or_context: `To: All Greenfield Consulting Staff
From: IT Support Desk
Date: April 14
Subject: Scheduled Upgrade to Room Booking Portal

Dear Colleagues,

This Saturday, April 18, from 8:00 A.M. to 2:00 P.M., the IT department will perform a scheduled upgrade on our internal room booking portal. The update is designed to improve page loading speed and fix several minor calendar syncing errors.

During this six-hour window, the portal will be temporarily ___(1)___. ___(2)___. Any meetings already confirmed before Saturday morning will remain unaffected and will automatically appear in the upgraded interface.

If you need to reserve a conference room for Monday morning, please submit your request ___(3)___ Friday at 5:00 P.M. For urgent assistance over the weekend, employees can contact the on-call technician at extension 4402.

We appreciate your patience and ___(4)___ as we work to improve our office tools.

Best regards,
IT Support Desk`,
    transcript: [],
    questions: [
      {
        id: "r6-q1",
        number: 1,
        prompt: "Blank (1): During this six-hour window, the portal will be temporarily _______.",
        options: [
          { label: "A", text: "unavailable" },
          { label: "B", text: "unavailability" },
          { label: "C", text: "availably" },
          { label: "D", text: "available" },
        ],
        correct: "A",
        explanation_vi:
          "Sau 'will be temporarily' cần một tính từ. Trong thời gian bảo trì hệ thống sẽ tạm thời không truy cập được → 'unavailable'.",
        key_vocab: ["temporarily unavailable", "scheduled upgrade"],
      },
      {
        id: "r6-q2",
        number: 2,
        prompt: "Blank (2): Choose the sentence that best fits the context.",
        options: [
          { label: "A", text: "Please bring your laptop charger to the annual picnic." },
          { label: "B", text: "As a result, staff will not be able to create or modify bookings during those hours." },
          { label: "C", text: "The new cafeteria menu will also launch next month." },
          { label: "D", text: "Our previous office was located near the train station." },
        ],
        correct: "B",
        explanation_vi:
          "Câu trước nói cổng đặt phòng tạm không truy cập được → Câu B dùng 'As a result' giải thích hệ quả trực tiếp (không thể tạo hoặc sửa lịch đặt phòng trong khung giờ đó).",
        key_vocab: ["modify bookings", "unaffected"],
      },
      {
        id: "r6-q3",
        number: 3,
        prompt: "Blank (3): ...please submit your request _______ Friday at 5:00 P.M.",
        options: [
          { label: "A", text: "since" },
          { label: "B", text: "prior to" },
          { label: "C", text: "among" },
          { label: "D", text: "during" },
        ],
        correct: "B",
        explanation_vi:
          "Chỉ hạn chót trước một mốc thời gian: 'prior to Friday at 5:00 P.M.' (= before).",
        key_vocab: ["prior to", "on-call technician"],
      },
      {
        id: "r6-q4",
        number: 4,
        prompt: "Blank (4): We appreciate your patience and _______ as we work to improve...",
        options: [
          { label: "A", text: "cooperate" },
          { label: "B", text: "cooperative" },
          { label: "C", text: "cooperation" },
          { label: "D", text: "cooperatively" },
        ],
        correct: "C",
        explanation_vi:
          "Cấu trúc song song với liên từ 'and': 'your patience (N) and cooperation (N)'.",
        key_vocab: ["appreciate", "cooperation"],
      },
    ],
    source: "seed",
  },

  // READING PART 7
  {
    id: "seed-r-part7-01",
    skill: "reading",
    part: 7,
    title: "Part 7: Đọc hiểu thông báo tuyển dụng & chính sách làm việc linh hoạt",
    topic: "Company Policy & Notice",
    difficulty: "target-650",
    passage_or_context: `NOTICE TO ALL HARBORVIEW LOGISTICS EMPLOYEES
Date: October 3
Subject: Launch of Hybrid Work Pilot Program

Beginning November 1, Harborview Logistics will launch a three-month Hybrid Work Pilot Program for eligible administrative and customer-support teams. Under this arrangement, participating employees may work remotely up to two days per week—specifically on Tuesdays and Thursdays—while attending the downtown headquarters on Mondays, Wednesdays, and Fridays.

To participate, employees must have completed at least six months of continuous service with the company and obtain written approval from their department supervisor by October 20. Staff members whose duties require physical presence at our port warehouse or shipping counters are not included in this initial phase.

Harborview will provide each approved participant with a one-time stipend of $250 to upgrade home-office equipment such as ergonomic chairs, external monitors, or noise-canceling headsets. Receipts must be uploaded to the Finance Portal no later than December 15 to qualify for reimbursement.

At the end of January, Human Resources will distribute a feedback survey and review productivity metrics before deciding whether to make the hybrid schedule permanent.`,
    transcript: [],
    questions: [
      {
        id: "r7-q1",
        number: 1,
        prompt: "What is the main purpose of the notice?",
        options: [
          { label: "A", text: "To announce the relocation of the port warehouse" },
          { label: "B", text: "To explain the rules of a trial remote-work policy" },
          { label: "C", text: "To advertise open customer-support positions" },
          { label: "D", text: "To remind staff about an upcoming office renovation" },
        ],
        correct: "B",
        explanation_vi:
          "Thông báo giới thiệu 'three-month Hybrid Work Pilot Program' (Pilot = trial/thử nghiệm) cùng các quy định tham gia.",
        key_vocab: ["pilot program", "hybrid work", "eligible"],
      },
      {
        id: "r7-q2",
        number: 2,
        prompt: "On which days are participating employees allowed to work from home?",
        options: [
          { label: "A", text: "Mondays and Fridays" },
          { label: "B", text: "Tuesdays and Thursdays" },
          { label: "C", text: "Wednesdays and Fridays" },
          { label: "D", text: "Any two days of their choice" },
        ],
        correct: "B",
        explanation_vi:
          "Đoạn 1 nêu rõ: 'specifically on Tuesdays and Thursdays'. (Bẫy D 'any two days' là sai vì công ty quy định cụ thể thứ 3 và thứ 5).",
        key_vocab: ["specifically", "arrangement"],
      },
      {
        id: "r7-q3",
        number: 3,
        prompt: "Who is NOT eligible for the initial phase of the program?",
        options: [
          { label: "A", text: "Administrative staff with one year of service" },
          { label: "B", text: "Customer-support representatives" },
          { label: "C", text: "Employees who work on-site at the port warehouse" },
          { label: "D", text: "Staff who submit supervisor approval by October 18" },
        ],
        correct: "C",
        explanation_vi:
          "Đoạn 2: 'Staff members whose duties require physical presence at our port warehouse or shipping counters are not included in this initial phase.'",
        key_vocab: ["physical presence", "initial phase"],
      },
      {
        id: "r7-q4",
        number: 4,
        prompt: "What must approved participants do to receive the $250 stipend?",
        options: [
          { label: "A", text: "Order equipment directly from the IT department" },
          { label: "B", text: "Complete a feedback survey in January" },
          { label: "C", text: "Submit purchase receipts online by December 15" },
          { label: "D", text: "Attend a home-office safety workshop" },
        ],
        correct: "C",
        explanation_vi:
          "Đoạn 3: 'Receipts must be uploaded to the Finance Portal no later than December 15 to qualify for reimbursement.'",
        key_vocab: ["stipend", "reimbursement", "no later than"],
      },
    ],
    source: "seed",
  },
];

export const SEED_SW_PROMPTS: Omit<SwPrompt, "created_at">[] = [
  // SPEAKING PROMPTS
  {
    id: "seed-s-readaloud-01",
    skill: "speaking",
    task_type: "read_aloud",
    title: "Q1–2: Read a Text Aloud (Thông báo sân bay & chuyến bay)",
    topic: "Travel Announcement",
    instructions_vi:
      "Bạn có 45 giây chuẩn bị và 45 giây đọc to đoạn văn dưới đây. Tập trung phát âm rõ âm cuối (-s, -ed, -t), ngắt nghỉ đúng dấu phẩy và nhấn trọng âm từ khóa.",
    prompt_en:
      "Good afternoon, passengers. Welcome aboard Pacific Air flight 408 to Osaka. Before takeoff, please make sure your seat belts are fastened, your tray tables are folded away, and all carry-on luggage is stored securely under the seat in front of you. Today's flight time will be approximately four hours and twenty minutes, and complimentary refreshments will be served shortly after we reach cruising altitude.",
    prep_seconds: 45,
    response_seconds: 45,
    sample_answer:
      "Good afternoon, passengers. [pause] Welcome aboard Pacific Air flight 408 to Osaka. Before takeoff, please make sure your seat belts are fastened, your tray tables are folded away, and all carry-on luggage is stored securely under the seat in front of you.",
    source: "seed",
  },
  {
    id: "seed-s-picture-01",
    skill: "speaking",
    task_type: "describe_picture",
    title: "Q3–4: Describe a Picture (Buổi họp nhóm tại văn phòng)",
    topic: "Office Meeting",
    instructions_vi:
      "Chuẩn bị 45 giây và mô tả khung cảnh bên dưới trong 30–45 giây theo công thức: Tổng quan (Where/Who) → Hành động nhân vật chính (Present Continuous) → Đồ vật/Bối cảnh xung quanh → Nhận xét không khí.",
    prompt_en:
      "Describe the office collaboration scene shown in the illustration in as much detail as possible.",
    prep_seconds: 45,
    response_seconds: 45,
    scene_type: "office_meeting",
    sample_answer:
      "This picture shows a small business meeting in a bright, modern office. Around a wooden conference table, three colleagues are collaborating on a project. On the left, a woman wearing a teal blazer is pointing at a growth chart on a large whiteboard while explaining key figures. Two coworkers seated at the table are taking notes on their laptops and notebooks. On the table, there are coffee mugs, printed reports, and a tablet. Overall, the atmosphere looks focused and productive.",
    source: "seed",
  },
  {
    id: "seed-s-respond-01",
    skill: "speaking",
    task_type: "respond_questions",
    title: "Q5–7: Respond to Questions (Thói quen mua sắm & làm việc)",
    topic: "Workplace & Daily Habits",
    instructions_vi:
      "Giả sử một công ty nghiên cứu thị trường đang phỏng vấn bạn qua điện thoại. Trả lời đầy đủ, rõ ý cả 3 câu hỏi sau trong vòng 45 giây (ưu tiên trả lời trực tiếp + 1 lý do + 1 ví dụ ngắn).",
    prompt_en:
      "1. How often do you shop online for office supplies or personal items?\n2. What factor matters most to you when choosing an online store?\n3. Would you recommend online shopping to older family members? Why or why not?",
    prep_seconds: 15,
    response_seconds: 45,
    sample_answer:
      "First, I shop online about twice a month, mainly for electronics, books, and desk accessories because it saves commuting time. Second, the most important factor for me is verified customer reviews along with a clear return policy, since they ensure product reliability. Finally, yes, I would recommend online shopping to older family members, as long as someone helps them use trusted platforms, because home delivery is very convenient for heavy items.",
    source: "seed",
  },
  {
    id: "seed-s-opinion-01",
    skill: "speaking",
    task_type: "express_opinion",
    title: "Q11: Express an Opinion (Làm việc từ xa hay tại văn phòng?)",
    topic: "Remote Work",
    instructions_vi:
      "Bạn có 30 giây lập dàn ý và 60 giây trình bày quan điểm cá nhân theo khung: Nêu lập trường rõ ràng → Lý do 1 + ví dụ → Lý do 2 + ví dụ → Kết luận ngắn.",
    prompt_en:
      "Some companies require employees to work in the office five days a week, while others allow remote work several days a week. Which arrangement do you think is better for both employees and companies? Give specific reasons and examples to support your opinion.",
    prep_seconds: 30,
    response_seconds: 60,
    sample_answer:
      "In my opinion, allowing employees to work remotely a few days a week—known as a hybrid schedule—is much better for both workers and companies. First, it saves hours of daily commuting, which reduces stress and helps employees focus better on deep work. For example, when I work from home twice a week, I finish detailed reports much faster without office distractions. Second, coming into the office on the remaining days still preserves strong teamwork and face-to-face brainstorming. Therefore, a flexible hybrid model creates higher productivity and better job satisfaction.",
    source: "seed",
  },

  // WRITING PROMPTS
  {
    id: "seed-w-sentence-01",
    skill: "writing",
    task_type: "write_sentence",
    title: "Q1–5: Viết câu theo tình huống & 2 từ khóa bắt buộc",
    topic: "Office & Business Grammar",
    instructions_vi:
      "Viết 01 câu tiếng Anh hoàn chỉnh, đúng ngữ pháp, sử dụng CHÍNH XÁC cả hai từ khóa gợi ý (có thể chia thì/số nhiều phù hợp) để mô tả tình huống: Một nữ nhân viên lễ tân đang kiểm tra hộ chiếu của vị khách đứng tại quầy khách sạn.",
    prompt_en:
      "Write ONE grammatically correct sentence describing the scene (a hotel receptionist checking a guest's passport at the front desk) using BOTH required words.",
    keywords: ["receptionist", "while"],
    prep_seconds: 0,
    response_seconds: 180,
    scene_type: "hotel_checkin",
    sample_answer:
      "The receptionist is checking the guest's passport while the traveler waits patiently at the front desk.",
    source: "seed",
  },
  {
    id: "seed-w-email-01",
    skill: "writing",
    task_type: "respond_email",
    title: "Q6–7: Phản hồi Email khách hàng (Yêu cầu đổi lịch giao hàng)",
    topic: "Customer Support Email",
    instructions_vi:
      "Đọc email khách hàng và viết email phản hồi (khoảng 90–140 từ, tối đa 10 phút). BẮT BUỘC đáp ứng đủ 3 yêu cầu: (1) Xin lỗi và xác nhận đã nhận yêu cầu, (2) Đề xuất khung giờ giao hàng mới cụ thể, (3) Hỏi thêm 1 thông tin cần thiết để xác nhận giao hàng.",
    prompt_en: `From: Linda Morales <l.morales@brightspace.com>
To: Customer Support <support@nordicdesk.com>
Subject: Delivery Change for Order #ND-8842

Hello,

I ordered six adjustable office desks from your company last week (Order #ND-8842), and the delivery is currently scheduled for Thursday morning at 9:00 A.M. Unfortunately, our building elevator will be under maintenance all day Thursday, so we will not be able to receive large furniture.

Could we move the delivery to Friday instead? Also, please let me know if there is any extra fee for rescheduling.

Thank you,
Linda Morales

---
DIRECTIONS: Respond to the email as a Customer Support Specialist at NordicDesk. In your email, apologize for the inconvenience, propose a new delivery time on Friday (and answer her question about the fee), and ask ONE question to confirm delivery details.`,
    prep_seconds: 0,
    response_seconds: 600,
    sample_answer: `Dear Ms. Morales,

Thank you for contacting NordicDesk regarding Order #ND-8842. We completely understand the situation with your building's elevator maintenance and apologize for any inconvenience caused by having to adjust the delivery schedule.

We would be happy to reschedule the delivery of your six adjustable desks to Friday between 10:00 A.M. and 12:00 P.M. Please rest assured that there is no extra fee for rescheduling since you notified us more than 24 hours in advance.

To ensure a smooth handover, could you please confirm the phone number of the on-site contact person who will sign for the shipment on Friday?

We look forward to your reply.

Best regards,
Customer Support Specialist
NordicDesk`,
    source: "seed",
  },
  {
    id: "seed-w-essay-01",
    skill: "writing",
    task_type: "opinion_essay",
    title: "Q8: Opinion Essay (Đào tạo kỹ năng mềm vs kỹ năng chuyên môn)",
    topic: "Career & Training",
    instructions_vi:
      "Viết bài luận khoảng 220–300 từ (trong 30 phút) nêu rõ quan điểm của bạn. Bố cục chuẩn TOEIC Writing Q8: Mở bài (nêu rõ lập trường) → Thân bài 1 (Lý do 1 + Ví dụ) → Thân bài 2 (Lý do 2 + Ví dụ) → Kết bài (tóm tắt lại quan điểm).",
    prompt_en:
      "Some employers prefer to hire job candidates who already have strong technical skills, while others prefer candidates with strong communication and teamwork skills who can be trained on technical tasks later. Which approach do you think is better for a company? Give specific reasons and examples to support your opinion.",
    prep_seconds: 0,
    response_seconds: 1800,
    sample_answer: `In today's fast-changing workplace, hiring the right talent is essential for long-term success. While technical expertise is undeniably valuable, I believe companies benefit more by prioritizing candidates who possess strong communication and teamwork skills and training them on specific technical tools later.

First, technical tools and software evolve rapidly, whereas interpersonal abilities remain valuable across every role. A new employee can learn a company's accounting platform or project-management system within a few weeks through structured onboarding. However, teaching someone how to listen actively, resolve conflicts respectfully, and collaborate under pressure takes years. For example, at many technology firms, junior hires who communicate clearly with clients often grow faster than highly technical specialists who struggle to work with teammates.

Second, strong communicators improve overall team efficiency and workplace morale. Projects rarely fail because of a lack of individual technical knowledge; more often, delays happen because requirements were misunderstood or updates were not shared on time. When team members ask thoughtful questions and explain complex ideas simply, mistakes decrease and deadlines are met more consistently.

In conclusion, although a baseline level of job knowledge is necessary, hiring candidates with excellent communication and teamwork skills is a wiser investment. Technical procedures can be taught efficiently, while collaborative employees strengthen the entire organization.`,
    source: "seed",
  },
];

