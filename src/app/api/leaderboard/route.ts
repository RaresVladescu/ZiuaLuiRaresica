import { NextResponse } from "next/server";

import { getGlobalStats, getLeaderboard } from "@/lib/players";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [players, stats] = await Promise.all([getLeaderboard(), getGlobalStats()]);

    return NextResponse.json(
      { players, stats },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
