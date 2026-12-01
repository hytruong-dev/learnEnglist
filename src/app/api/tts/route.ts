import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function getCacheDir(): string {
  const dir = process.env.VERCEL
    ? path.join("/tmp", "tts-word-cache")
    : path.join(process.cwd(), "data", "audio-cache");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

/**
 * Splits long text into <= 180-char natural chunks so TTS endpoints handle both
 * single words ("work") and full TOEIC paragraphs smoothly.
 */
function splitTextIntoChunks(text: string, maxLen = 180): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length <= maxLen) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        // Hard-wrap very long clause by words
        const words = sentence.split(" ");
        let part = "";
        for (const w of words) {
          if ((part + " " + w).trim().length <= maxLen) {
            part = (part + " " + w).trim();
          } else {
            if (part) chunks.push(part);
            part = w;
          }
        }
        current = part;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function fetchEnglishMp3Buffer(
  text: string,
  slow: boolean
): Promise<Buffer> {
  const chunks = splitTextIntoChunks(text, 180);
  const buffers: Buffer[] = [];

  for (const chunk of chunks) {
    const url = new URL("https://translate.googleapis.com/translate_tts");
    url.searchParams.set("ie", "UTF-8");
    url.searchParams.set("client", "tw-ob");
    url.searchParams.set("tl", "en");
    url.searchParams.set("ttsspeed", slow ? "0.6" : "1");
    url.searchParams.set("q", chunk);

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!res.ok) {
      throw new Error(`TTS upstream returned ${res.status}`);
    }
    const arr = await res.arrayBuffer();
    buffers.push(Buffer.from(arr));
  }

  return Buffer.concat(buffers);
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawText = (searchParams.get("text") || "").trim().slice(0, 1800);
    const rate = Number(searchParams.get("rate") || "1");

    if (!rawText) {
      return NextResponse.json({ error: "Missing text" }, { status: 400 });
    }

    const slow = rate <= 0.8;
    const cacheKey = crypto
      .createHash("sha256")
      .update(`${slow ? "slow" : "norm"}:${rawText}`)
      .digest("hex")
      .slice(0, 24);

    const cachePath = path.join(getCacheDir(), `${cacheKey}.mp3`);
    if (fs.existsSync(cachePath)) {
      const cached = fs.readFileSync(cachePath);
      return new NextResponse(new Uint8Array(cached), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Content-Length": String(cached.length),
          "Accept-Ranges": "bytes",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const mp3Buffer = await fetchEnglishMp3Buffer(rawText, slow);
    try {
      fs.writeFileSync(cachePath, mp3Buffer);
    } catch {
      // Ignore cache write errors if /tmp is full
    }

    return new NextResponse(new Uint8Array(mp3Buffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(mp3Buffer.length),
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("GET /api/tts error:", error);
    return NextResponse.json(
      { error: "Failed to synthesize speech" },
      { status: 502 }
    );
  }
}
