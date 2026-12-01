export type StartingLevel = "beginner" | "elementary" | "intermediate";

export type SkillType =
  | "vocab"
  | "listening"
  | "reading"
  | "speaking"
  | "writing";

export interface UserProfile {
  id: number;
  name: string;
  starting_level: StartingLevel;
  daily_minutes_goal: number;
  target_lr_score: number;
  target_speaking_score: number;
  target_writing_score: number;
  est_listening: number;
  est_reading: number;
  est_speaking: number;
  est_writing: number;
  streak_days: number;
  last_study_date: string | null;
  onboarding_completed: number;
  start_date: string;
  target_date: string;
}

export interface StudySession {
  id: number;
  study_date: string;
  skill: SkillType;
  minutes: number;
  score: number | null;
  notes: string | null;
  created_at: string;
}

export interface VocabItem {
  id: number;
  word: string;
  ipa: string;
  part_of_speech: string;
  meaning_vi: string;
  example_en: string;
  example_vi: string;
  topic: string;
  level_tag: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_at: string;
  last_reviewed_at: string | null;
}

export interface PracticeQuestion {
  id: string;
  number: number;
  prompt: string;
  options: { label: "A" | "B" | "C" | "D"; text: string }[];
  correct: "A" | "B" | "C" | "D";
  explanation_vi: string;
  key_vocab?: string[];
}

export interface TranscriptLine {
  speaker: string;
  text: string;
  translation_vi: string;
}

export interface PracticeSet {
  id: string;
  skill: "listening" | "reading";
  part: number; // 1-4 listening, 5-7 reading
  title: string;
  topic: string;
  difficulty: "foundation" | "target-650" | "stretch";
  passage_or_context: string;
  transcript: TranscriptLine[];
  questions: PracticeQuestion[];
  source: "seed" | "ai";
  created_at: string;
}

export interface PracticeAttempt {
  id: number;
  set_id: string;
  skill: "listening" | "reading";
  part: number;
  correct_count: number;
  total_count: number;
  duration_seconds: number;
  answers_json: string;
  created_at: string;
}

export type SpeakingTaskType =
  | "read_aloud"
  | "describe_picture"
  | "respond_questions"
  | "express_opinion";

export type WritingTaskType =
  | "write_sentence"
  | "respond_email"
  | "opinion_essay";

export interface SwPrompt {
  id: string;
  skill: "speaking" | "writing";
  task_type: SpeakingTaskType | WritingTaskType;
  title: string;
  topic: string;
  instructions_vi: string;
  prompt_en: string;
  keywords?: string[];
  prep_seconds: number;
  response_seconds: number;
  scene_type?: string;
  sample_answer: string;
  source: "seed" | "ai";
  created_at: string;
}

export interface WritingCorrection {
  original: string;
  corrected: string;
  reason_vi: string;
}

export interface WritingEvaluation {
  estimated_score: number; // 0-200
  is_demo_fallback?: boolean;
  rubric: {
    grammar: number; // 0-100
    vocabulary: number; // 0-100
    task_completion: number; // 0-100
    organization: number; // 0-100
  };
  summary_vi: string;
  strengths_vi: string[];
  corrections: WritingCorrection[];
  upgraded_phrases: { basic: string; upgraded: string; note_vi: string }[];
  sample_rewrite: string;
}

export interface SpeakingEvaluation {
  estimated_score: number; // 0-200
  is_demo_fallback?: boolean;
  transcript: string;
  rubric: {
    pronunciation: number; // 0-100
    intonation_fluency: number; // 0-100
    grammar: number; // 0-100
    vocabulary: number; // 0-100
    relevance: number; // 0-100
  };
  summary_vi: string;
  strengths_vi: string[];
  pronunciation_tips_vi: string[];
  grammar_fixes: WritingCorrection[];
  sample_answer: string;
}

export interface SwSubmission {
  id: number;
  prompt_id: string;
  skill: "speaking" | "writing";
  user_text: string;
  estimated_score: number;
  evaluation_json: string;
  created_at: string;
}

export interface DailyBlock {
  id: string;
  order: number;
  skill: SkillType;
  title: string;
  subtitle: string;
  target_minutes: number;
  completed_minutes: number;
  href: string;
  tips_vi: string;
}

export interface RoadmapPhase {
  id: string;
  phase_number: number;
  title: string;
  weeks_range: string;
  start_week: number;
  end_week: number;
  target_lr: string;
  target_sw: string;
  focus_vi: string;
  milestones: string[];
  weekly_breakdown: {
    week: number;
    theme: string;
    listening: string;
    reading: string;
    speaking_writing: string;
  }[];
}

