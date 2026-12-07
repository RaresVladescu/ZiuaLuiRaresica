"use client";

import { useCallback, useEffect, useState } from "react";
import { Crown, Medal, RefreshCw } from "lucide-react";

import { PlayerAvatar } from "@/components/player-avatar";
import type { GlobalStats, LeaderboardEntry } from "@/lib/types";
import { clamp, cn } from "@/lib/utils";

type Connection = "live" | "stale";

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="flex size-8 items-center justify-center rounded-full bg-acid text-[#0b0d05] shadow-[0_0_20px_#d9ff5740]">
        <Crown className="size-4" />
      </span>
    );
  }

  if (rank === 2) {
    return (
      <span className="flex size-8 items-center justify-center rounded-full bg-[#d8d8d0]/15 text-[#d8d8d0]">
        <Medal className="size-4" />
      </span>
    );
  }

  if (rank === 3) {
    return (
      <span className="flex size-8 items-center justify-center rounded-full bg-[#d9a06b]/15 text-[#d9a06b]">
        <Medal className="size-4" />
      </span>
    );
  }

  return (
    <span className="flex size-8 items-center justify-center font-display text-sm font-semibold text-faint">
      {rank}
    </span>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card px-4 py-4 text-center sm:px-5">
      <p className="font-display text-2xl font-semibold leading-none text-ink sm:text-3xl">
        {value}
      </p>
      <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-faint sm:text-[10px]">
        {label}
      </p>
    </div>
  );
}

export function LeaderboardView({
  initialPlayers,
  initialStats,
  currentPlayerId,
}: {
  initialPlayers: LeaderboardEntry[];
  initialStats: GlobalStats;
  currentPlayerId: string;
}) {
  const [players, setPlayers] = useState(initialPlayers);
  const [stats, setStats] = useState(initialStats);
  const [connection, setConnection] = useState<Connection>("live");

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/leaderboard", { cache: "no-store" });
      if (response.status === 401) {
        window.location.assign("/login");
        return;
      }
      if (!response.ok) {
        setConnection("stale");
        return;
      }
      const data = (await response.json()) as {
        players: LeaderboardEntry[];
        stats: GlobalStats;
      };
      setPlayers(data.players);
      setStats(data.stats);
      setConnection("live");
    } catch {
      setConnection("stale");
    }
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }, 10_000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [refresh]);

  const topScore = players[0]?.score ?? 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="eyebrow">Clasament live</span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em]",
                connection === "live"
                  ? "border-acid/25 bg-acid/10 text-acid"
                  : "border-ember/25 bg-ember/10 text-ember",
              )}
            >
              <span className="relative flex size-1.5" aria-hidden="true">
                {connection === "live" ? (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-acid/70" />
                ) : null}
                <span
                  className={cn(
                    "relative inline-flex size-1.5 rounded-full",
                    connection === "live" ? "bg-acid" : "bg-ember",
                  )}
                />
              </span>
              {connection === "live" ? "live" : "reconectare"}
            </span>
          </div>
          <h1 className="mt-2 font-display text-[clamp(2rem,5.5vw,3.25rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-balance">
            Cine e cel mai periculos?
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Scorul se face pe încredere. Gloria e reală. Actualizarea se face automat,
            la fiecare 10 secunde.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          className="icon-btn"
          aria-label="Reîncarcă clasamentul"
          title="Reîncarcă"
        >
          <RefreshCw className="size-4" />
        </button>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard label="jucători" value={stats.players} />
        <StatCard label="misiuni bifate" value={stats.completed} />
        <StatCard label="skip-uri" value={stats.skipped} />
      </div>

      {players.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="font-display text-2xl font-semibold">Încă nimeni pe listă.</p>
          <p className="mt-2 text-sm text-muted">Fii primul care intră în joc.</p>
        </div>
      ) : (
        <div className="card mt-6 overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/5 px-4 py-4 sm:px-5">
            <p className="text-sm font-semibold">De la locul 1 la ultimul</p>
            <span className="text-[11px] text-faint">
              {players.length} {players.length === 1 ? "jucător" : "jucători"}
            </span>
          </div>

          <ul className="divide-y divide-white/5">
            {players.map((entry) => {
              const isYou = entry.id === currentPlayerId;
              const isFirst = entry.rank === 1;
              const percent =
                topScore > 0 ? clamp((entry.score / topScore) * 100, 4, 100) : 4;

              return (
                <li
                  key={entry.id}
                  className={cn(
                    "relative flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-5",
                    isYou && "bg-acid/[0.035]",
                    isFirst && "bg-acid/[0.055]",
                  )}
                >
                  <div className="flex w-8 shrink-0 justify-center">
                    <RankBadge rank={entry.rank} />
                  </div>

                  <PlayerAvatar name={entry.username} size="sm" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="flex min-w-0 items-center gap-1.5 text-sm font-semibold">
                        <span className="truncate">{entry.username}</span>
                        {isYou ? (
                          <span className="shrink-0 rounded-full bg-acid/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-acid">
                            tu
                          </span>
                        ) : null}
                      </p>
                      <div className="shrink-0 text-right">
                        <span
                          className={cn(
                            "font-display text-lg font-semibold leading-none",
                            isFirst ? "text-acid" : "text-ink",
                          )}
                        >
                          {entry.score}
                        </span>
                        <span className="ml-1 text-[10px] text-faint">pct</span>
                      </div>
                    </div>

                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width] duration-500",
                          isFirst ? "bg-acid" : "bg-acid/55",
                        )}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="mt-6 text-center text-[11px] leading-relaxed text-faint">
        Clasamentul se bazează pe misiunile bifate de fiecare jucător, pe încredere.
        Nimeni nu verifică, dar toată lumea știe.
      </p>
    </div>
  );
}
