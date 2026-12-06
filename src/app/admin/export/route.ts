import { NextResponse } from "next/server";

import { getAdminData } from "@/lib/players";
import { isAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

function escapeCsv(value: unknown): string {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { players } = await getAdminData();
  const header = ["username", "email", "score", "skips", "current_mission", "created_at"];

  const rows = players.map((player) =>
    [
      player.username,
      player.email,
      player.score,
      player.skips,
      player.currentMissionText ?? "",
      new Date(player.createdAt).toISOString(),
    ]
      .map(escapeCsv)
      .join(","),
  );

  const csv = `\uFEFF${[header.join(","), ...rows].join("\r\n")}`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ziualuiraresica-jucatori.csv"',
      "Cache-Control": "no-store",
    },
  });
}
