import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import type {
  PracticeSet,
  SpeakingEvaluation,
  SwPrompt,
  TranscriptLine,
  WritingEvaluation,
} from "./types";

const MODEL_MAIN = "gemini-4-hydrogen";
const MODEL_TTS = "gemini-3.8-flash-lite-tts";

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key.length > 10);
}

function getClient(apiVersion?: "v1" | "v1beta"): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return apiVersion
    ? new GoogleGenAI({ apiKey, apiVersion })
    : new GoogleGenAI({ apiKey });
}

function safeParseJson<T>(raw: string | null | undefined): T {
  if (!raw) {
    throw new Error("Empty response from Gemini API");
  }
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned) as T;
}

const writingEvaluationSchema = {
  type: "object",
  properties: {
    estimated_score: {
      type: "integer",
      description: "Estimated TOEIC Writing score from 0 to 200.",
    },
    rubric: {
      type: "object",
      properties: {
        grammar: { type: "integer" },
        vocabulary: { type: "integer" },
        task_completion: { type: "integer" },
        organization: { type: "integer" },
      },
      required: ["grammar", "vocabulary", "task_completion", "organization"],
    },
    summary_vi: {
      type: "string",
      description: "Concise, encouraging overall evaluation in Vietnamese.",
    },
    strengths_vi: {
      type: "array",
      items: { type: "string" },
    },
    corrections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          original: { type: "string" },
          corrected: { type: "string" },
          reason_vi: { type: "string" },
        },
        required: ["original", "corrected", "reason_vi"],
      },
    },
    upgraded_phrases: {
      type: "array",
      items: {
        type: "object",
        properties: {
          basic: { type: "string" },
          upgraded: { type: "string" },
          note_vi: { type: "string" },
        },
        required: ["basic", "upgraded", "note_vi"],
      },
    },
    sample_rewrite: {
      type: "string",
      description: "A band 150-170 TOEIC Writing model rewrite of the user's answer.",
    },
  },
  required: [
    "estimated_score",
    "rubric",
    "summary_vi",
    "strengths_vi",
    "corrections",
    "upgraded_phrases",
    "sample_rewrite",
  ],
};

export async function evaluateWritingWithAi(params: {
  taskType: string;
  promptEn: string;
  keywords?: string[];
  userText: string;
  sampleAnswer?: string;
}): Promise<WritingEvaluation> {
  if (!isGeminiConfigured()) {
    return buildFallbackWritingEvaluation(params);
  }

  const client = getClient();
  const instruction = `You are an official ETS TOEIC Writing examiner coaching a Vietnamese learner aiming for TOEIC LR 650+ and Writing 120+/200.

Task Type: ${params.taskType}
Prompt:
${params.promptEn}
${params.keywords?.length ? `Required keywords: ${params.keywords.join(", ")}` : ""}

Learner's Submission:
${params.userText}

Evaluate strictly and fairly on the 0-200 TOEIC Writing scale:
- Score rubric sub-metrics from 0 to 100.
- Provide specific line-by-line grammar/word-choice corrections with clear Vietnamese explanations (reason_vi).
- Suggest 2-4 upgraded business English phrases suitable for TOEIC 650+/Writing 130+.
- Write a clean, natural sample_rewrite that preserves the learner's ideas at Band 150-170 level.`;

  const interaction = await client.interactions.create({
    model: MODEL_MAIN,
    input: instruction,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: writingEvaluationSchema,
    },
  });

  const parsed = safeParseJson<WritingEvaluation>(interaction.output_text);
  return {
    ...parsed,
    estimated_score: Math.max(0, Math.min(200, Math.round(parsed.estimated_score))),
    is_demo_fallback: false,
  };
}

function buildFallbackWritingEvaluation(params: {
  taskType: string;
  keywords?: string[];
  userText: string;
  sampleAnswer?: string;
}): WritingEvaluation {
  const words = params.userText.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lower = params.userText.toLowerCase();
  const missingKeywords = (params.keywords ?? []).filter(
    (kw) => !lower.includes(kw.toLowerCase())
  );

  const minExpected =
    params.taskType === "write_sentence"
      ? 8
      : params.taskType === "respond_email"
        ? 70
        : 160;
  const lengthRatio = Math.min(1, wordCount / minExpected);
  const baseScore = Math.round(
    65 + lengthRatio * 65 - missingKeywords.length * 15
  );
  const score = Math.max(30, Math.min(145, baseScore));

  const corrections = [];
  if (missingKeywords.length > 0) {
    corrections.push({
      original: params.userText.slice(0, 80),
      corrected: `Cần bổ sung từ khóa: ${missingKeywords.join(", ")}`,
      reason_vi:
        "Dạng bài Q1–5 yêu cầu sử dụng đủ cả hai từ khóa bắt buộc để đạt điểm tối đa.",
    });
  }
  if (!/[.!?]$/.test(params.userText.trim())) {
    corrections.push({
      original: params.userText.slice(-30),
      corrected: `${params.userText.trim()}.`,
      reason_vi: "Nhớ kết thúc câu bằng dấu chấm câu chuẩn ngữ pháp.",
    });
  }

  return {
    estimated_score: score,
    is_demo_fallback: true,
    rubric: {
      grammar: Math.min(85, Math.round(score / 2) + 12),
      vocabulary: Math.min(82, Math.round(score / 2) + 8),
      task_completion: missingKeywords.length === 0 ? Math.round(lengthRatio * 88) : 55,
      organization: Math.min(84, Math.round(lengthRatio * 80)),
    },
    summary_vi: `Chế độ đánh giá cục bộ (chưa gắn GEMINI_API_KEY): Bài viết dài ${wordCount} từ. ${
      wordCount < minExpected
        ? `Bạn nên mở rộng thêm lên tối thiểu ~${minExpected} từ để đủ ý theo chuẩn TOEIC.`
        : "Độ dài phù hợp với yêu cầu dạng bài."
    } Thêm GEMINI_API_KEY trong file .env.local để AI chấm sửa chi tiết từng lỗi ngữ pháp và văn phong!`,
    strengths_vi: [
      `Hoàn thành bài viết với ${wordCount} từ.`,
      missingKeywords.length === 0
        ? "Đáp ứng đầy đủ điều kiện từ khóa cơ bản."
        : "Đã diễn đạt được ý chính của đề bài.",
    ],
    corrections,
    upgraded_phrases: [
      {
        basic: "sorry for the problem",
        upgraded: "apologize for any inconvenience caused",
        note_vi: "Cụm từ lịch sự chuẩn email doanh nghiệp TOEIC Writing Q6–7.",
      },
      {
        basic: "in my opinion, it is good",
        upgraded: "from my perspective, this approach offers substantial benefits",
        note_vi: "Cách mở bài học thuật giúp nâng band điểm Q8 Opinion Essay.",
      },
    ],
    sample_rewrite:
      params.sampleAnswer ||
      "Please configure GEMINI_API_KEY in .env.local to generate a personalized band-160 rewrite of your response.",
  };
}

const speakingEvaluationSchema = {
  type: "object",
  properties: {
    estimated_score: {
      type: "integer",
      description: "Estimated TOEIC Speaking score from 0 to 200.",
    },
    transcript: {
      type: "string",
      description: "Verbatim transcription of what the learner actually spoke.",
    },
    rubric: {
      type: "object",
      properties: {
        pronunciation: { type: "integer" },
        intonation_fluency: { type: "integer" },
        grammar: { type: "integer" },
        vocabulary: { type: "integer" },
        relevance: { type: "integer" },
      },
      required: [
        "pronunciation",
        "intonation_fluency",
        "grammar",
        "vocabulary",
        "relevance",
      ],
    },
    summary_vi: { type: "string" },
    strengths_vi: { type: "array", items: { type: "string" } },
    pronunciation_tips_vi: { type: "array", items: { type: "string" } },
    grammar_fixes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          original: { type: "string" },
          corrected: { type: "string" },
          reason_vi: { type: "string" },
        },
        required: ["original", "corrected", "reason_vi"],
      },
    },
    sample_answer: { type: "string" },
  },
  required: [
    "estimated_score",
    "transcript",
    "rubric",
    "summary_vi",
    "strengths_vi",
    "pronunciation_tips_vi",
    "grammar_fixes",
    "sample_answer",
  ],
};

export async function evaluateSpeakingWithAi(params: {
  taskType: string;
  promptEn: string;
  audioBase64?: string;
  mimeType?: string;
  fallbackTranscript?: string;
  sampleAnswer?: string;
}): Promise<SpeakingEvaluation> {
  if (!isGeminiConfigured()) {
    return buildFallbackSpeakingEvaluation(params);
  }

  const client = getClient();
  const promptText = `You are an official ETS TOEIC Speaking examiner coaching a Vietnamese learner aiming for Speaking 120+/200.

Task Type: ${params.taskType}
Prompt:
${params.promptEn}

Listen carefully to the learner's audio (or evaluate their transcript if audio is omitted):
1. Transcribe verbatim what the learner actually spoke.
2. Score strictly on the 0-200 TOEIC Speaking scale and 0-100 rubric sub-scores.
3. Give concrete pronunciation & intonation coaching in Vietnamese (focus on common Vietnamese-learner issues like ending sounds -s/-t/-ed, word stress, linking, and rhythm).
4. List grammar/phrasing fixes in Vietnamese.
5. Provide a natural Band 150+ sample_answer suitable for shadowing practice.`;

  const inputParts: Array<
    | { type: "text"; text: string }
    | { type: "audio"; data: string; mime_type: string }
  > = [{ type: "text", text: promptText }];

  if (params.audioBase64 && params.mimeType) {
    inputParts.push({
      type: "audio",
      data: params.audioBase64,
      mime_type: params.mimeType,
    });
  } else if (params.fallbackTranscript) {
    inputParts.push({
      type: "text",
      text: `Learner spoken transcript:\n${params.fallbackTranscript}`,
    });
  }

  const interaction = await client.interactions.create({
    model: MODEL_MAIN,
    input: inputParts,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: speakingEvaluationSchema,
    },
  });

  const parsed = safeParseJson<SpeakingEvaluation>(interaction.output_text);
  return {
    ...parsed,
    estimated_score: Math.max(0, Math.min(200, Math.round(parsed.estimated_score))),
    is_demo_fallback: false,
  };
}

function buildFallbackSpeakingEvaluation(params: {
  fallbackTranscript?: string;
  sampleAnswer?: string;
}): SpeakingEvaluation {
  const spoken =
    params.fallbackTranscript?.trim() ||
    "(Đã ghi nhận bản thu âm — gắn GEMINI_API_KEY trong .env.local để AI nghe trực tiếp và chấm phát âm chuẩn)";

  return {
    estimated_score: 105,
    is_demo_fallback: true,
    transcript: spoken,
    rubric: {
      pronunciation: 68,
      intonation_fluency: 66,
      grammar: 70,
      vocabulary: 68,
      relevance: 74,
    },
    summary_vi:
      "Chế độ đánh giá mẫu (chưa gắn GEMINI_API_KEY): Hệ thống đã nhận bản ghi âm của bạn. Hãy nghe lại bản thu và so sánh với câu trả lời mẫu bên dưới, đồng thời thêm GEMINI_API_KEY vào .env.local để Gemini 4 Hydrogen chấm phát âm, ngữ điệu và nhận diện lời nói trực tiếp!",
    strengths_vi: [
      "Hoàn thành lượt thu âm trong khung thời gian quy định.",
      "Đã bắt đầu luyện phản xạ nói chủ động theo đúng cấu trúc đề TOEIC Speaking.",
    ],
    pronunciation_tips_vi: [
      "Kiểm tra lại các âm cuối (-s, -ed, -t, -k) — đây là lỗi phổ biến nhất khiến người Việt mất điểm ở TOEIC Speaking.",
      "Ngắt nghỉ nhẹ sau dấu phẩy và nhấn mạnh vào danh từ/động từ chính thay vì đọc đều giọng.",
      "Bấm nút 'Nghe bài mẫu' bên dưới và luyện nhại theo (Shadowing) 2–3 lần.",
    ],
    grammar_fixes: [],
    sample_answer:
      params.sampleAnswer ||
      "In my opinion, practicing speaking aloud for fifteen minutes every day builds steady fluency and confidence.",
  };
}

const generatedPracticeSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    topic: { type: "string" },
    passage_or_context: { type: "string" },
    transcript: {
      type: "array",
      items: {
        type: "object",
        properties: {
          speaker: { type: "string" },
          text: { type: "string" },
          translation_vi: { type: "string" },
        },
        required: ["speaker", "text", "translation_vi"],
      },
    },
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          number: { type: "integer" },
          prompt: { type: "string" },
          options: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                text: { type: "string" },
              },
              required: ["label", "text"],
            },
          },
          correct: { type: "string" },
          explanation_vi: { type: "string" },
          key_vocab: { type: "array", items: { type: "string" } },
        },
        required: ["number", "prompt", "options", "correct", "explanation_vi"],
      },
    },
  },
  required: ["title", "topic", "passage_or_context", "transcript", "questions"],
};

export async function generatePracticeSetWithAi(params: {
  skill: "listening" | "reading";
  part: number;
  topic: string;
}): Promise<PracticeSet> {
  if (!isGeminiConfigured()) {
    throw new Error(
      "Chưa cấu hình GEMINI_API_KEY trong file .env.local nên chưa thể tạo đề mới bằng AI."
    );
  }

  const client = getClient();
  const partDesc =
    params.skill === "listening"
      ? `TOEIC Listening Part ${params.part} (${
          params.part === 3
            ? "short office dialogue between Woman and Man with 3 questions"
            : params.part === 4
              ? "short business announcement/talk by Announcer with 3 questions"
              : params.part === 2
                ? "4 Question-Response items (Speaker A asks, Speaker B reads A/B/C)"
                : "3 Photograph description items with Vietnamese scene description in prompt"
        })`
      : `TOEIC Reading Part ${params.part} (${
          params.part === 5
            ? "5 incomplete business sentences testing grammar & vocabulary"
            : params.part === 6
              ? "1 business email/notice with 4 numbered blanks ___(1)___..___(4)___ and 4 questions"
              : "1 authentic business memo/email/article (~180 words) with 4 comprehension questions"
        })`;

  const prompt = `Create an authentic, fresh ${partDesc} targeted at TOEIC 650 difficulty on the workplace topic: "${params.topic}".
Requirements:
- Title in Vietnamese + English clarity (e.g., "Part ${params.part}: ...").
- Every question must have 4 options with labels "A", "B", "C", "D" (for Listening Part 2, set D text to "(Không dùng trong Part 2)").
- Provide clear, helpful Vietnamese explanations (explanation_vi) pointing out grammar rules, keywords, or distractors.
- For Listening sets, populate the transcript array with speaker turns + Vietnamese translation (translation_vi). For Reading sets, return an empty transcript array [].
- Return clean JSON matching the schema.`;

  const interaction = await client.interactions.create({
    model: MODEL_MAIN,
    input: prompt,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: generatedPracticeSchema,
    },
  });

  const data = safeParseJson<{
    title: string;
    topic: string;
    passage_or_context: string;
    transcript: TranscriptLine[];
    questions: PracticeSet["questions"];
  }>(interaction.output_text);

  const id = `ai-${params.skill[0]}-p${params.part}-${Date.now()}`;
  return {
    id,
    skill: params.skill,
    part: params.part,
    title: data.title,
    topic: data.topic || params.topic,
    difficulty: "target-650",
    passage_or_context: data.passage_or_context,
    transcript: data.transcript || [],
    questions: (data.questions || []).map((q, idx) => ({
      ...q,
      id: `${id}-q${idx + 1}`,
      number: q.number || idx + 1,
      correct: (["A", "B", "C", "D"].includes(q.correct)
        ? q.correct
        : "A") as "A" | "B" | "C" | "D",
    })),
    source: "ai",
    created_at: new Date().toISOString(),
  };
}

export async function generateSwPromptWithAi(params: {
  skill: "speaking" | "writing";
  taskType: SwPrompt["task_type"];
  topic: string;
}): Promise<SwPrompt> {
  if (!isGeminiConfigured()) {
    throw new Error(
      "Chưa cấu hình GEMINI_API_KEY trong file .env.local nên chưa thể tạo đề mới bằng AI."
    );
  }

  const client = getClient();
  const schema = {
    type: "object",
    properties: {
      title: { type: "string" },
      instructions_vi: { type: "string" },
      prompt_en: { type: "string" },
      keywords: { type: "array", items: { type: "string" } },
      sample_answer: { type: "string" },
    },
    required: ["title", "instructions_vi", "prompt_en", "sample_answer"],
  };

  const interaction = await client.interactions.create({
    model: MODEL_MAIN,
    input: `Create ONE authentic TOEIC ${params.skill.toUpperCase()} prompt for task_type="${params.taskType}" on workplace topic "${params.topic}" suitable for a learner aiming for TOEIC 650 (SW 120+).
- title: short descriptive title in Vietnamese + English task code.
- instructions_vi: clear Vietnamese task instructions and strategy tips.
- prompt_en: realistic English exam prompt.
- keywords: only populate 2 required keywords if task_type is "write_sentence", otherwise [].
- sample_answer: Band 150-165 model response.`,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema,
    },
  });

  const parsed = safeParseJson<{
    title: string;
    instructions_vi: string;
    prompt_en: string;
    keywords?: string[];
    sample_answer: string;
  }>(interaction.output_text);

  const timingMap: Record<string, { prep: number; resp: number }> = {
    read_aloud: { prep: 45, resp: 45 },
    describe_picture: { prep: 45, resp: 45 },
    respond_questions: { prep: 15, resp: 45 },
    express_opinion: { prep: 30, resp: 60 },
    write_sentence: { prep: 0, resp: 180 },
    respond_email: { prep: 0, resp: 600 },
    opinion_essay: { prep: 0, resp: 1800 },
  };
  const timing = timingMap[params.taskType] ?? { prep: 30, resp: 60 };

  return {
    id: `ai-${params.skill[0]}-${Date.now()}`,
    skill: params.skill,
    task_type: params.taskType,
    title: parsed.title,
    topic: params.topic,
    instructions_vi: parsed.instructions_vi,
    prompt_en: parsed.prompt_en,
    keywords: parsed.keywords ?? [],
    prep_seconds: timing.prep,
    response_seconds: timing.resp,
    sample_answer: parsed.sample_answer,
    source: "ai",
    created_at: new Date().toISOString(),
  };
}

export async function explainQuestionWithAi(params: {
  questionPrompt: string;
  optionsText: string;
  correctAnswer: string;
  userAnswer?: string;
  context?: string;
}): Promise<string> {
  if (!isGeminiConfigured()) {
    return "Chưa cấu hình GEMINI_API_KEY trong `.env.local`. Sau khi thêm key, gia sư AI sẽ phân tích chi tiết ngữ pháp, bẫy câu hỏi và mẹo nhớ nhanh cho từng câu bạn hỏi!";
  }

  const client = getClient();
  const interaction = await client.interactions.create({
    model: MODEL_MAIN,
    input: `Bạn là gia sư luyện thi TOEIC 650+ thân thiện. Hãy giải thích ngắn gọn, dễ hiểu bằng tiếng Việt (3-5 gạch đầu dòng) vì sao đáp án ${params.correctAnswer} đúng và chỉ ra bẫy ở các đáp án sai.
Ngữ cảnh: ${params.context || "(Không có)"}
Câu hỏi: ${params.questionPrompt}
Lựa chọn: ${params.optionsText}
Người học đã chọn: ${params.userAnswer || "(Chưa chọn)"}`,
  });

  return interaction.output_text || "Không nhận được phản hồi từ AI.";
}

export async function enrichVocabWithAi(word: string): Promise<{
  ipa: string;
  part_of_speech: string;
  meaning_vi: string;
  example_en: string;
  example_vi: string;
  topic: string;
}> {
  if (!isGeminiConfigured()) {
    return {
      ipa: "",
      part_of_speech: "word",
      meaning_vi: "(Nhập nghĩa tiếng Việt hoặc gắn GEMINI_API_KEY để tự động điền)",
      example_en: `We used "${word}" in our business meeting.`,
      example_vi: "",
      topic: "Office & HR",
    };
  }

  const client = getClient();
  const schema = {
    type: "object",
    properties: {
      ipa: { type: "string" },
      part_of_speech: { type: "string" },
      meaning_vi: { type: "string" },
      example_en: { type: "string" },
      example_vi: { type: "string" },
      topic: { type: "string" },
    },
    required: [
      "ipa",
      "part_of_speech",
      "meaning_vi",
      "example_en",
      "example_vi",
      "topic",
    ],
  };

  const interaction = await client.interactions.create({
    model: MODEL_MAIN,
    input: `Provide TOEIC 650 business English dictionary metadata for the word/phrase: "${word}".
Choose topic from: "Office & HR", "Meetings & Schedules", "Finance & Contracts", "Travel & Logistics", "Marketing & Customers", "Grammar & Connectors".
Keep meaning_vi concise and natural in Vietnamese. Provide a realistic TOEIC workplace example sentence.`,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema,
    },
  });

  return safeParseJson(interaction.output_text);
}

/**
 * Generates WAV speech via Gemini 3.8 Flash-Lite TTS and caches it locally in data/audio-cache/.
 * Returns null if GEMINI_API_KEY is not configured so client seamlessly uses Web Speech API fallback.
 */
export async function synthesizeToeicAudio(params: {
  lines: { speaker: string; text: string }[];
}): Promise<{ filePath: string; mimeType: string } | null> {
  if (!isGeminiConfigured() || params.lines.length === 0) {
    return null;
  }

  const cacheDir = process.env.VERCEL
    ? path.join("/tmp", "audio-cache")
    : path.join(process.cwd(), "data", "audio-cache");
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(params.lines))
    .digest("hex")
    .slice(0, 20);
  const filePath = path.join(cacheDir, `${hash}.wav`);

  if (fs.existsSync(filePath)) {
    return { filePath, mimeType: "audio/wav" };
  }

  const client = getClient("v1beta");
  const uniqueSpeakers = Array.from(
    new Set(params.lines.map((l) => l.speaker || "Speaker"))
  );

  const voicePool = ["Kore", "Puck", "Aoede", "Charon"];
  const isMultiSpeaker = uniqueSpeakers.length >= 2;

  const speechConfig = isMultiSpeaker
    ? uniqueSpeakers.slice(0, 2).map((speaker, idx) => ({
        speaker,
        voice: voicePool[idx % voicePool.length],
      }))
    : [{ voice: "Kore" }];

  const contentBlocks = params.lines.map((line) => ({
    type: "text" as const,
    text: line.text,
    annotations: [
      {
        type: "speech_metadata" as const,
        ...(isMultiSpeaker
          ? {
              speaker: uniqueSpeakers.slice(0, 2).includes(line.speaker)
                ? line.speaker
                : uniqueSpeakers[0],
            }
          : {}),
        style: "clear, natural business English at standard TOEIC exam pacing",
      },
    ],
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const interaction: any = await (client.interactions as any).create({
    model: MODEL_TTS,
    input: [
      {
        type: "user_input",
        content: contentBlocks,
      },
    ],
    response_format: { type: "audio" },
    generation_config: {
      speech_config: speechConfig,
    },
  });

  const audioBase64: string | undefined = interaction?.output_audio?.data;
  if (!audioBase64) {
    return null;
  }

  fs.writeFileSync(filePath, Buffer.from(audioBase64, "base64"));
  return { filePath, mimeType: interaction.output_audio.mime_type || "audio/wav" };
}

