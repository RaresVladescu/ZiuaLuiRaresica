"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { generatePassword, hashPassword } from "@/lib/auth";
import { query } from "@/lib/db";
import { assignMissionToPlayer } from "@/lib/missions";
import { destroyAdminSession, isAdmin } from "@/lib/session";

export type AdminActionResult =
  | { ok: true; password?: string; score?: number }
  | { ok: false; error: string };

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function adminLogoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin");
}

async function guardAdmin(): Promise<AdminActionResult | null> {
  if (!(await isAdmin())) {
    return { ok: false, error: "Sesiune de admin expirată. Reintră." };
  }
  return null;
}

export async function resetPlayerPasswordAction(playerId: string): Promise<AdminActionResult> {
  const denied = await guardAdmin();
  if (denied) return denied;
  if (!UUID_PATTERN.test(playerId)) return { ok: false, error: "Jucător invalid." };

  const password = generatePassword(10);
  const passwordHash = await hashPassword(password);

  const result = await query(
    `update players
        set password_hash = $2,
            updated_at = now()
      where id = $1`,
    [playerId, passwordHash],
  );

  if (!result.rowCount) return { ok: false, error: "Jucătorul nu a fost găsit." };

  revalidatePath("/admin");
  return { ok: true, password };
}

export async function forceNewMissionAction(playerId: string): Promise<AdminActionResult> {
  const denied = await guardAdmin();
  if (denied) return denied;
  if (!UUID_PATTERN.test(playerId)) return { ok: false, error: "Jucător invalid." };

  const { rows } = await query<{ current_mission_id: string | null }>(
    "select current_mission_id from players where id = $1",
    [playerId],
  );

  if (!rows[0]) return { ok: false, error: "Jucătorul nu a fost găsit." };

  await assignMissionToPlayer(playerId, rows[0].current_mission_id);
  revalidatePath("/admin");
  return { ok: true };
}

export async function subtractPlayerPointsAction(
  playerId: string,
  points: number,
): Promise<AdminActionResult> {
  const denied = await guardAdmin();
  if (denied) return denied;
  if (!UUID_PATTERN.test(playerId)) return { ok: false, error: "Jucător invalid." };
  if (!Number.isInteger(points) || points < 1 || points > 10_000) {
    return { ok: false, error: "Introdu un număr întreg între 1 și 10000." };
  }

  const result = await query<{ score: number }>(
    `update players
        set score = greatest(0, score - $2),
            updated_at = now()
      where id = $1
      returning score`,
    [playerId, points],
  );

  if (!result.rowCount) return { ok: false, error: "Jucătorul nu a fost găsit." };

  revalidatePath("/admin");
  revalidatePath("/clasament");
  return { ok: true, score: result.rows[0]?.score ?? 0 };
}

export async function resetLeaderboardAction(): Promise<AdminActionResult> {
  const denied = await guardAdmin();
  if (denied) return denied;

  await query(
    `update players
        set score = 0,
            last_completed_at = null,
            updated_at = now()`,
  );

  revalidatePath("/admin");
  revalidatePath("/clasament");
  return { ok: true };
}

export async function deletePlayerAction(playerId: string): Promise<AdminActionResult> {
  const denied = await guardAdmin();
  if (denied) return denied;
  if (!UUID_PATTERN.test(playerId)) return { ok: false, error: "Jucător invalid." };

  const result = await query("delete from players where id = $1", [playerId]);
  if (!result.rowCount) return { ok: false, error: "Jucătorul nu a fost găsit." };

  revalidatePath("/admin");
  return { ok: true };
}
