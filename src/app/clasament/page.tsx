import type { Metadata } from "next";

import { AmbientBackground } from "@/components/ambient-background";
import { AppHeader } from "@/components/app-header";
import { LeaderboardView } from "@/components/leaderboard-view";
import { PublicHeader } from "@/components/public-header";
import { getGlobalStats, getLeaderboard } from "@/lib/players";
import { getCurrentPlayer } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clasament live",
  description: "Cine a bifat cele mai multe misiuni în seara asta.",
};

export default async function LeaderboardPage() {
  const [player, players, stats] = await Promise.all([
    getCurrentPlayer(),
    getLeaderboard(),
    getGlobalStats(),
  ]);

  const freshPlayer = player
    ? players.find((entry) => entry.id === player.id)
    : undefined;

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <AmbientBackground variant="subtle" />

      <div className="relative z-10">
        {player ? (
          <AppHeader
            player={{ ...player, score: freshPlayer?.score ?? player.score }}
            active="clasament"
          />
        ) : (
          <PublicHeader isLoggedIn={false} />
        )}

        <main
          id="main"
          className="mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 md:pb-16 md:pt-10"
        >
          <LeaderboardView
            initialPlayers={players}
            initialStats={stats}
            currentPlayerId={player?.id ?? ""}
          />
        </main>
      </div>
    </div>
  );
}
