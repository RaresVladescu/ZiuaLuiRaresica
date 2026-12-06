"use server";

import { revalidatePath } from "next/cache";

import { withTransaction } from "@/lib/db";
import { pickRandomMissionWithClient } from "@/lib/missions";
import { getCurrentPlayer } from "@/lib/session";
import type { Mission } from "@/lib/types";

export type MissionActionResult =
  | { ok: true; score: number; mission: Mission }
  | { ok: false; error: string };

const EXPIRED_SESSION = "Sesiunea a expirat. Reîncarcă pagina și intră din nou.";
const CHANGED_MISSION = "Misiunea s-a schimbat între timp. Reîncarcă pagina.";

function isValidMissionId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 100;
}

/**
 * Bifarea misiunii merge pe încredere: aplicația nu poate verifica ce se
 * întâmplă în cameră. Scorul crește doar când jucătorul confirmă explicit.
 */
export async function completeMissionAction(missionId: string): Promise<MissionActionResult> {
  if (!isValidMissionId(missionId)) {
    return { ok: false, error: "Misiune invalidă." };
  }

  const player = await getCurrentPlayer();
  if (!player) return { ok: false, error: EXPIRED_SESSION };

  const result = await withTransaction(async (client): Promise<MissionActionResult> => {
    const { rows } = await client.query<{ current_mission_id: string | null; score: number }>(
      `select current_mission_id, score
         from players
        where id = $1
        for update`,
      [player.id],
    );

    const row = rows[0];
    if (!row) return { ok: false, error: "Contul nu a fost găsit." };
    if (row.current_mission_id !== missionId) {
      return { ok: false, error: CHANGED_MISSION };
    }

    const nextMission = await pickRandomMissionWithClient(client, missionId);

    await client.query(
      `update players
          set score = score + 1,
              current_mission_id = $2,
              last_completed_at = now(),
              updated_at = now()
        where id = $1`,
      [player.id, nextMission.id],
    );

    await client.query(
      `insert into mission_events (player_id, mission_id, action)
       values ($1, $2, 'completed')`,
      [player.id, missionId],
    );

    return { ok: true, score: row.score + 1, mission: nextMission };
  });

  if (result.ok) {
    revalidatePath("/misiune");
    revalidatePath("/clasament");
  }

  return result;
}

export async function skipMissionAction(missionId: string): Promise<MissionActionResult> {
  if (!isValidMissionId(missionId)) {
    return { ok: false, error: "Misiune invalidă." };
  }

  const player = await getCurrentPlayer();
  if (!player) return { ok: false, error: EXPIRED_SESSION };

  const result = await withTransaction(async (client): Promise<MissionActionResult> => {
    const { rows } = await client.query<{ current_mission_id: string | null; score: number }>(
      `select current_mission_id, score
         from players
        where id = $1
        for update`,
      [player.id],
    );

    const row = rows[0];
    if (!row) return { ok: false, error: "Contul nu a fost găsit." };
    if (row.current_mission_id !== missionId) {
      return { ok: false, error: CHANGED_MISSION };
    }

    const nextMission = await pickRandomMissionWithClient(client, missionId);

    await client.query(
      `update players
          set current_mission_id = $2,
              updated_at = now()
        where id = $1`,
      [player.id, nextMission.id],
    );

    await client.query(
      `insert into mission_events (player_id, mission_id, action)
       values ($1, $2, 'skipped')`,
      [player.id, missionId],
    );

    return { ok: true, score: row.score, mission: nextMission };
  });

  if (result.ok) {
    revalidatePath("/misiune");
    revalidatePath("/clasament");
  }

  return result;
}
