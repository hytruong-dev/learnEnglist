import { NextRequest, NextResponse } from "next/server";
import { listPracticeAttempts, listPracticeSets } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const skill = searchParams.get("skill") === "reading" ? "reading" : "listening";
  const partParam = searchParams.get("part");
  const part = partParam ? Number(partParam) : undefined;

  const sets = listPracticeSets(skill, Number.isInteger(part) ? part : undefined);
  const attempts = listPracticeAttempts(skill);

  return NextResponse.json({ sets, attempts });
}

