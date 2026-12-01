import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { savePracticeSet, saveSwPrompt } from "@/lib/db";
import {
  explainQuestionWithAi,
  generatePracticeSetWithAi,
  generateSwPromptWithAi,
} from "@/lib/gemini";

export const dynamic = "force-dynamic";

const generateRequestSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("practice_set"),
    skill: z.enum(["listening", "reading"]),
    part: z.number().int().min(1).max(7),
    topic: z.string().trim().min(2).max(100),
  }),
  z.object({
    mode: z.literal("sw_prompt"),
    skill: z.enum(["speaking", "writing"]),
    taskType: z.enum([
      "read_aloud",
      "describe_picture",
      "respond_questions",
      "express_opinion",
      "write_sentence",
      "respond_email",
      "opinion_essay",
    ]),
    topic: z.string().trim().min(2).max(100),
  }),
  z.object({
    mode: z.literal("explain"),
    questionPrompt: z.string().min(1),
    optionsText: z.string().min(1),
    correctAnswer: z.string().min(1),
    userAnswer: z.string().optional(),
    context: z.string().optional(),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = generateRequestSchema.parse(body);

    if (parsed.mode === "practice_set") {
      const created = await generatePracticeSetWithAi({
        skill: parsed.skill,
        part: parsed.part,
        topic: parsed.topic,
      });
      savePracticeSet(created);
      return NextResponse.json({ set: created }, { status: 201 });
    }

    if (parsed.mode === "sw_prompt") {
      const created = await generateSwPromptWithAi({
        skill: parsed.skill,
        taskType: parsed.taskType,
        topic: parsed.topic,
      });
      saveSwPrompt(created);
      return NextResponse.json({ prompt: created }, { status: 201 });
    }

    const explanation = await explainQuestionWithAi(parsed);
    return NextResponse.json({ explanation });
  } catch (error) {
    console.error("AI generate error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Không thể thực hiện yêu cầu AI.",
      },
      { status: 400 }
    );
  }
}

