import "server-only";

import { isMissionCategory } from "./categories";
import { query } from "./db";
import type { AdminData, AdminPlayer, GlobalStats, LeaderboardEntry, Mission, Player } from "./types";

export type PlayerWithPassword = Player & { passwordHash: string };

type PlayerRow = {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  score: number;
  current_mission_id: string | null;
  created_at: Date;
};

function mapPlayer(row: PlayerRow): PlayerWithPassword {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    passwordHash: row.password_hash,
    score: row.score,
    currentMissionId: row.current_mission_id,
    createdAt: row.created_at,
  };
}

const PLAYER_COLUMNS =
  "id, username, email, password_hash, score, current_mission_id, created_at";

export async function findPlayerByEmail(email: string): Promise<PlayerWithPassword | null> {
  const { rows } = await query<PlayerRow>(
    `select ${PLAYER_COLUMNS} from players where lower(email) = lower($1) limit 1`,
    [email],
  );
  return rows[0] ? mapPlayer(rows[0]) : null;
}

export async function findPlayerById(id: string): Promise<PlayerWithPassword | null> {
  const { rows } = await query<PlayerRow>(
    `select ${PLAYER_COLUMNS} from players where id = $1 limit 1`,
    [id],
  );
  return rows[0] ? mapPlayer(rows[0]) : null;
}

export async function insertPlayer(input: {
  username: string;
  email: string;
  passwordHash: string;
}): Promise<Player> {
  const { rows } = await query<PlayerRow>(
    `insert into players (username, email, password_hash)
     values ($1, $2, $3)
     returning ${PLAYER_COLUMNS}`,
    [input.username.trim(), input.email.trim().toLowerCase(), input.passwordHash],
  );
  return mapPlayer(rows[0]);
}

type PlayerMissionRow = PlayerRow & {
  mission_text: string | null;
  mission_category: string | null;
  mission_sort_order: number | null;
};

export async function getPlayerWithMission(
  id: string,
): Promise<{ player: PlayerWithPassword; mission: Mission | null } | null> {
  const { rows } = await query<PlayerMissionRow>(
    `select p.id, p.username, p.email, p.password_hash, p.score,
            p.current_mission_id, p.created_at,
            m.text as mission_text,
            m.category as mission_category,
            m.sort_order as mission_sort_order
       from players p
       left join missions m on m.id = p.current_mission_id
      where p.id = $1
      limit 1`,
    [id],
  );

  const row = rows[0];
  if (!row) return null;

  const mission: Mission | null =
    row.mission_text && row.mission_category
      ? {
          id: row.current_mission_id ?? "",
          text: row.mission_text,
          category: isMissionCategory(row.mission_category) ? row.mission_category : "social",
          sortOrder: row.mission_sort_order ?? 0,
        }
      : null;

  return { player: mapPlayer(row), mission };
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const { rows } = await query<{ id: string; username: string; score: number }>(
    `select id, username, score
       from players
      order by score desc,
               last_completed_at asc nulls last,
               username asc`,
  );

  // Poziții unice: la scor egal contează cine a ajuns primul la acel scor,
  // apoi ordinea alfabetică. Așa eviti mai multe „Locul 1” pe podium.
  return rows.map((row, index) => ({ ...row, rank: index + 1 }));
}

export async function getGlobalStats(): Promise<GlobalStats> {
  const { rows } = await query<{
    players: number;
    completed: number;
    skipped: number;
    missions: number;
  }>(
    `select
       (select count(*) from players)::int as players,
       (select coalesce(sum(score), 0) from players)::int as completed,
       (select count(*) from mission_events where action = 'skipped')::int as skipped,
       (select count(*) from missions)::int as missions`,
  );

  return rows[0] ?? { players: 0, completed: 0, skipped: 0, missions: 0 };
}

type AdminPlayerRow = {
  id: string;
  username: string;
  email: string;
  score: number;
  skips: number;
  created_at: Date;
  current_mission_text: string | null;
  current_mission_category: string | null;
};

export async function getAdminData(): Promise<AdminData> {
  const [playersResult, stats] = await Promise.all([
    query<AdminPlayerRow>(
      `select p.id, p.username, p.email, p.score, p.created_at,
              m.text as current_mission_text,
              m.category as current_mission_category,
              (select count(*) from mission_events e
                where e.player_id = p.id and e.action = 'skipped')::int as skips
         from players p
         left join missions m on m.id = p.current_mission_id
        order by p.score desc, p.username asc`,
    ),
    getGlobalStats(),
  ]);

  const players: AdminPlayer[] = playersResult.rows.map((row) => ({
    id: row.id,
    username: row.username,
    email: row.email,
    score: row.score,
    skips: row.skips,
    createdAt: row.created_at,
    currentMissionText: row.current_mission_text,
    currentMissionCategory: isMissionCategory(row.current_mission_category ?? "")
      ? (row.current_mission_category as AdminPlayer["currentMissionCategory"])
      : null,
  }));

  return { players, stats };
}

export async function getPlayerCount(): Promise<number> {
  const { rows } = await query<{ count: number }>("select count(*)::int as count from players");
  return rows[0]?.count ?? 0;
}
