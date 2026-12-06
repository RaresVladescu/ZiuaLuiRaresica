import type { Metadata } from "next";

import { AmbientBackground } from "@/components/ambient-background";
import { AppHeader } from "@/components/app-header";
import { MissionView } from "@/components/mission-view";
import { assignMissionToPlayer } from "@/lib/missions";
import { getPlayerWithMission } from "@/lib/players";
import { requirePlayer } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Misiunea ta",
  description: "Misiunea ta secretă pentru seara asta.",
};

export default async function MissionPage() {
  const player = await requirePlayer();
  const data = await getPlayerWithMission(player.id);
  const mission = data?.mission ?? (await assignMissionToPlayer(player.id));
  const score = data?.player.score ?? player.score;

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <AmbientBackground variant="subtle" />

      <div className="relative z-10">
        <AppHeader player={{ ...player, score }} active="misiune" />

        <main
          id="main"
          className="mx-auto w-full max-w-3xl px-4 pb-28 pt-8 sm:px-6 md:pb-16 md:pt-10"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="eyebrow">Sesiunea ta</p>
              <h1 className="mt-2 truncate font-display text-[clamp(1.75rem,5vw,2.4rem)] font-semibold tracking-[-0.035em]">
                Salut, {player.username}.
              </h1>
            </div>

            <div className="shrink-0 rounded-2xl border border-acid/20 bg-acid/[0.06] px-4 py-2.5 text-right">
              <p className="font-display text-2xl font-semibold leading-none text-acid">
                {score}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
                misiuni bifate
              </p>
            </div>
          </div>

          <MissionView initialMission={mission} />
        </main>
      </div>
    </div>
  );
}
