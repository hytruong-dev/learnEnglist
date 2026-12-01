import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, listVocab } from "@/lib/db";
import { ensureHydratedFromCloud, persistDbToCloud } from "@/lib/cloud-store";
import { enrichVocabWithAi } from "@/lib/gemini";

export const dynamic = "force-dynamic";

const createVocabSchema = z.object({
  word: z.string().trim().min(1).max(80),
  ipa: z.string().optional(),
  part_of_speech: z.string().optional(),
  meaning_vi: z.string().optional(),
  example_en: z.string().optional(),
  example_vi: z.string().optional(),
  topic: z.string().optional(),
  autoEnrich: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const db = getDb();
  await ensureHydratedFromCloud(false, db);
  const { searchParams } = new URL(req.url);
  const topic = searchParams.get("topic") || undefined;
  const dueOnly = searchParams.get("due") === "true";
  const search = searchParams.get("q") || undefined;

  const items = listVocab({ topic, dueOnly, search }, db);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createVocabSchema.parse(body);
    const db = getDb();
    await ensureHydratedFromCloud(true, db);

    let ipa = parsed.ipa ?? "";
    let pos = parsed.part_of_speech ?? "word";
    let meaning = parsed.meaning_vi ?? "";
    let exEn = parsed.example_en ?? "";
    let exVi = parsed.example_vi ?? "";
    let topic = parsed.topic ?? "Office & HR";

    if (parsed.autoEnrich || !meaning.trim()) {
      try {
        const enriched = await enrichVocabWithAi(parsed.word);
        ipa = ipa || enriched.ipa;
        pos = parsed.part_of_speech || enriched.part_of_speech;
        meaning = meaning || enriched.meaning_vi;
        exEn = exEn || enriched.example_en;
        exVi = exVi || enriched.example_vi;
        topic = parsed.topic || enriched.topic;
      } catch {
        meaning = meaning || "(Tự bổ sung nghĩa tiếng Việt)";
      }
    }

    const nowIso = new Date().toISOString();
    const res = db
      .prepare(
        `INSERT INTO vocab_items
         (word, ipa, part_of_speech, meaning_vi, example_en, example_vi, topic, level_tag, next_review_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Custom', ?)
         ON CONFLICT(word) DO UPDATE SET
           ipa = COALESCE(NULLIF(excluded.ipa, ''), vocab_items.ipa),
           meaning_vi = COALESCE(NULLIF(excluded.meaning_vi, ''), vocab_items.meaning_vi),
           example_en = COALESCE(NULLIF(excluded.example_en, ''), vocab_items.example_en),
           example_vi = COALESCE(NULLIF(excluded.example_vi, ''), vocab_items.example_vi)`
      )
      .run(parsed.word, ipa, pos, meaning, exEn, exVi, topic, nowIso);

    const saved = db
      .prepare("SELECT * FROM vocab_items WHERE word = ?")
      .get(parsed.word);
    await persistDbToCloud(db);
    return NextResponse.json(
      { item: saved, id: Number(res.lastInsertRowid) },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể thêm từ vựng." },
      { status: 400 }
    );
  }
}

