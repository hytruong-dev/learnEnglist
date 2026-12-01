import os from "node:os";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const interfaces = os.networkInterfaces();
  const addresses: string[] = [];

  for (const list of Object.values(interfaces)) {
    if (!list) continue;
    for (const net of list) {
      if (net.family === "IPv4" && !net.internal) {
        addresses.push(net.address);
      }
    }
  }

  return NextResponse.json({ lanIps: addresses });
}

