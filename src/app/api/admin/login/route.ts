import { timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";

import { createAdminSession } from "@/lib/session";

export const dynamic = "force-dynamic";

function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}

export async function POST(request: Request) {
  const expected = process.env.ADMIN_CODE;

  if (!expected) {
    return NextResponse.json(
      { error: "ADMIN_CODE nu este setat. Adaugă-l în variabilele de mediu." },
      { status: 500 },
    );
  }

  let code = "";
  try {
    const payload = (await request.json()) as { code?: unknown };
    code = typeof payload.code === "string" ? payload.code : "";
  } catch {
    return NextResponse.json({ error: "Cerere invalidă." }, { status: 400 });
  }

  if (!code || !safeEqual(code, expected)) {
    return NextResponse.json({ error: "Cod greșit. Mai încearcă." }, { status: 401 });
  }

  try {
    await createAdminSession();
  } catch {
    return NextResponse.json(
      { error: "SESSION_SECRET lipsește sau e invalid. Verifică variabilele de mediu." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
