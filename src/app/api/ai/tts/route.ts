import fs from "node:fs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { synthesizeToeicAudio } from "@/lib/gemini";

export const dynamic = "force-dynamic";

const ttsSchema = z.object({
  lines: z
    .array(
      z.object({
        speaker: z.string().default("Speaker"),
        text: z.string().min(1).max(2000),
      })
    )
    .min(1)
    .max(20),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { lines } = ttsSchema.parse(body);

    const audio = await synthesizeToeicAudio({ lines });
    if (!audio) {
      return NextResponse.json({ fallback: true }, { status: 200 });
    }

    const fileBytes = fs.readFileSync(audio.filePath);
    return new NextResponse(fileBytes, {
      status: 200,
      headers: {
        "Content-Type": audio.mimeType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("TTS synthesis error:", error);
    return NextResponse.json({ fallback: true }, { status: 200 });
  }
}

