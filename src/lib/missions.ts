import "server-only";

import type { PoolClient } from "pg";

import { isMissionCategory } from "./categories";
import { query } from "./db";
import type { Mission } from "./types";

type MissionRow = {
  id: string;
  text: string;
  category: string;
  sort_order: number;
};

function mapMission(row: MissionRow): Mission {
  return {
    id: row.id,
    text: row.text,
    category: isMissionCategory(row.category) ? row.category : "social",
    sortOrder: row.sort_order,
  };
}

const MISSION_COLUMNS = "id, text, category, sort_order";

type MissionQuery = (text: string, params?: unknown[]) => Promise<MissionRow[]>;

async function pickRandomMission(
  run: MissionQuery,
  excludeId?: string | null,
): Promise<Mission | null> {
  const first = await run(
    `select ${MISSION_COLUMNS}
       from missions
      where ($1::text is null or id <> $1)
      order by random()
      limit 1`,
    [excludeId ?? null],
  );

  if (first[0]) return mapMission(first[0]);

  // Dacă există o singură misiune în baza de date, o acceptăm și pe aceea.
  const fallback = await run(
    `select ${MISSION_COLUMNS} from missions order by random() limit 1`,
  );

  return fallback[0] ? mapMission(fallback[0]) : null;
}

export async function getRandomMission(excludeId?: string | null): Promise<Mission> {
  const mission = await pickRandomMission(
    async (text, params) => (await query<MissionRow>(text, params)).rows,
    excludeId,
  );
  if (!mission) {
    throw new Error("Nu există misiuni în baza de date. Rulează supabase/schema.sql.");
  }
  return mission;
}

export async function pickRandomMissionWithClient(
  client: PoolClient,
  excludeId?: string | null,
): Promise<Mission> {
  const mission = await pickRandomMission(
    async (text, params) => (await client.query<MissionRow>(text, params)).rows,
    excludeId,
  );
  if (!mission) {
    throw new Error("Nu există misiuni în baza de date. Rulează supabase/schema.sql.");
  }
  return mission;
}

export async function assignMissionToPlayer(
  playerId: string,
  excludeId?: string | null,
): Promise<Mission> {
  const mission = await getRandomMission(excludeId);
  await query(
    `update players
        set current_mission_id = $2,
            updated_at = now()
      where id = $1`,
    [playerId, mission.id],
  );
  return mission;
}
