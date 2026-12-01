import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, logStudySession } from "@/lib/db";
import { ensureHydratedFromCloud, persistDbToCloud } from "@/lib/cloud-store";
import { calculateNextSrs, type ReviewRating } from "@/lib/srs";
import type { VocabItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const reviewSchema = z.object({
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  word: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const vocabId = Number(id);
    if (!Number.isInteger(vocabId)) {
      return NextResponse.json({ error: "ID từ vựng không hợp lệ." }, { status: 400 });
    }

    const body = await req.json();
    const { rating, word } = reviewSchema.parse(body);

    const db = getDb();
    await ensureHydratedFromCloud(true, db);
    const item = (word
      ? db.prepare("SELECT * FROM vocab_items WHERE word = ?").get(word)
      : db.prepare("SELECT * FROM vocab_items WHERE id = ?").get(vocabId)) as unknown as
      | VocabItem
      | undefined;

    if (!item) {
      return NextResponse.json({ error: "Không tìm thấy từ vựng." }, { status: 404 });
    }

    const now = new Date();
    const next = calculateNextSrs(
      {
        ease_factor: item.ease_factor,
        interval_days: item.interval_days,
        repetitions: item.repetitions,
      },
      rating as ReviewRating,
      now
    );

    db.prepare(
      `UPDATE vocab_items
       SET ease_factor = ?, interval_days = ?, repetitions = ?, next_review_at = ?, last_reviewed_at = ?
       WHERE id = ?`
    ).run(
      next.ease_factor,
      next.interval_days,
      next.repetitions,
      next.next_review_at,
      now.toISOString(),
      item.id
    );

    logStudySession({ skill: "vocab", minutes: 1, notes: `SRS review: ${item.word}` }, db);
    await persistDbToCloud(db);

    const updated = db
      .prepare("SELECT * FROM vocab_items WHERE id = ?")
      .get(item.id);
    return NextResponse.json({ item: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Lỗi cập nhật SRS." },
      { status: 400 }
    );
  }
}

