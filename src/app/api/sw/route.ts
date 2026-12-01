import { NextRequest, NextResponse } from "next/server";
import { listSwPrompts, listSwSubmissions } from "@/lib/db";
import { isGeminiConfigured } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const skill = searchParams.get("skill") === "writing" ? "writing" : "speaking";

  const prompts = listSwPrompts(skill);
  const submissions = listSwSubmissions(skill);

  return NextResponse.json({
    prompts,
    submissions,
    aiConfigured: isGeminiConfigured(),
  });
}

