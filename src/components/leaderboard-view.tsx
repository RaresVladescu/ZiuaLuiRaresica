"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Crown, Medal, RefreshCw } from "lucide-react";

import { PlayerAvatar } from "@/components/player-avatar";
import type { GlobalStats, LeaderboardEntry } from "@/lib/types";
import { clamp, cn } from "@/lib/utils";

type Connection = "live" | "stale";

function PodiumCard({
  player,
  isYou,
  featured,
}: {
  player: LeaderboardEntry;
  isYou: boolean;
  featured: boolean;
}) {
  const place = player.rank;
  const medalColor =
    place === 1 ? "text-acid" : place === 2 ? "text-[#d8d8d0]" : "text-[#d9a06b]";
  const Icon = place === 1 ? Crown : Medal;

  return (
    <div
      className={cn(
        "relative flex h-full flex-col items-center overflow-hidden rounded-3xl border p-3 text-center transition-colors sm:p-5",
        isYou
          ? "border-acid/35 bg-acid/[0.055]"
          : "border-white/10 bg-white/[0.025]",
        featured && "sm:p-6",
      )}
    >
      {place === 1 ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,#d9ff5726,transparent_70%)]"
        />
      ) : null}

      <span
        className={cn(
          "chip relative text-[10px] sm:text-xs",
          place === 1
            ? "border-acid/25 bg-acid/10 text-acid"
            : "border-white/10 bg-white/[0.03] text-muted",
        )}
      >
        <Icon className={cn("size-3.5", medalColor)} />
        Locul {place}
      </span>

      <div className="relative mt-3 sm:mt-4">
        <PlayerAvatar
          name={player.username}
          sizeClassName={
            featured
              ? "size-14 text-lg ring-2 ring-acid/50 ring-offset-2 ring-offset-[#0b0d10] sm:size-24 sm:text-2xl sm:ring-offset-4"
              : "size-12 text-sm sm:size-16 sm:text-lg"
          }
        />
        {place === 1 ? (
          <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-acid text-[#0b0d05] shadow-lg sm:-right-2 sm:-top-2 sm:size-7">
            <Crown className="size-3 sm:size-3.5" />
          </span>
        ) : null}
      </div>

      <p className="relative mt-2.5 flex min-w-0 max-w-full items-center justify-center gap-1.5 font-display text-[10px] font-semibold leading-tight sm:mt-4 sm:text-lg sm:leading-normal">
        <span className="truncate">{player.username}</span>
        {isYou ? (
          <span className="hidden shrink-0 rounded-full bg-acid/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-acid sm:inline">
            tu
          </span>
        ) : null}
      </p>

      <p className="relative mt-1.5 font-display text-2xl font-semibold leading-none text-ink sm:mt-2 sm:text-4xl">
        {player.score}
      </p>
      <p className="relative mt-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-faint sm:text-[10px] sm:tracking-[0.16em]">
        misiuni bifate
      </p>
    </div>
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

  const podium = players.slice(0, 3);
  const rest = players.slice(3);
  const topScore = players[0]?.score ?? 0;

  const orderedPodium = useMemo(() => {
    return podium.map((entry, index) => ({
      entry,
      orderClass: index === 0 ? "order-2" : index === 1 ? "order-1" : "order-3",
      featured: index === 0,
    }));
  }, [podium]);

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
        <div className="mt-6 grid grid-cols-3 items-stretch gap-2 sm:items-end sm:gap-3">
          {orderedPodium.map(({ entry, orderClass, featured }) => (
            <div key={entry.id} className={cn("h-full", orderClass)}>
              <PodiumCard
                player={entry}
                isYou={entry.id === currentPlayerId}
                featured={featured}
              />
            </div>
          ))}
        </div>
      )}

      {rest.length > 0 ? (
        <div className="card mt-4 overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
            <p className="text-sm font-semibold">Restul clasamentului</p>
            <span className="text-[11px] text-faint">
              {rest.length} din {players.length}
            </span>
          </div>
          <ul className="divide-y divide-white/5">
            {rest.map((entry) => {
              const isYou = entry.id === currentPlayerId;
              const percent =
                topScore > 0 ? clamp((entry.score / topScore) * 100, 4, 100) : 4;
              return (
                <li
                  key={entry.id}
                  className={cn(
                    "flex items-center gap-3 px-4 py-4 sm:px-5",
                    isYou && "bg-acid/[0.035]",
                  )}
                >
                  <span className="w-7 shrink-0 text-center font-display text-sm font-semibold text-faint">
                    {entry.rank}
                  </span>
                  <PlayerAvatar name={entry.username} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                      <span className="truncate">{entry.username}</span>
                      {isYou ? (
                        <span className="rounded-full bg-acid/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-acid">
                          tu
                        </span>
                      ) : null}
                    </p>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-acid/55 transition-[width] duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-display text-lg font-semibold leading-none text-ink">
                      {entry.score}
                    </span>
                    <span className="ml-1 text-[10px] text-faint">pct</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <p className="mt-6 text-center text-[11px] leading-relaxed text-faint">
        Clasamentul se bazează pe misiunile bifate de fiecare jucător, pe încredere.
        Nimeni nu verifică, dar toată lumea știe.
      </p>
    </div>
  );
}
