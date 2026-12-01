import { NextRequest, NextResponse } from "next/server";
import {
  applySnapshotToDb,
  ensureHydratedFromCloud,
  exportSnapshotFromDb,
  isCloudSyncEnabled,
  persistDbToCloud,
  type CloudStateSnapshot,
} from "@/lib/cloud-store";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  await ensureHydratedFromCloud(true, db);
  return NextResponse.json({
    cloudEnabled: isCloudSyncEnabled(),
    snapshot: exportSnapshotFromDb(db),
  });
}

export async function PUT(req: NextRequest) {
  try {
    const body = (await req.json()) as { snapshot: CloudStateSnapshot };
    const db = getDb();
    await ensureHydratedFromCloud(true, db);
    if (body?.snapshot) {
      applySnapshotToDb(body.snapshot, db);
      await persistDbToCloud(db);
    }
    return NextResponse.json({
      ok: true,
      cloudEnabled: isCloudSyncEnabled(),
      snapshot: exportSnapshotFromDb(db),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Sync failed" },
      { status: 400 }
    );
  }
}
