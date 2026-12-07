import Link from "next/link";
import {
  Download,
  LogOut,
  ShieldCheck,
  SkipForward,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

import { adminLogoutAction } from "@/app/admin/actions";
import { AdminPlayerActions } from "@/components/admin-player-actions";
import { AdminResetLeaderboard } from "@/components/admin-reset-leaderboard";
import { AmbientBackground } from "@/components/ambient-background";
import { Brand } from "@/components/brand";
import { CategoryBadge } from "@/components/category-badge";
import { PlayerAvatar } from "@/components/player-avatar";
import type { AdminData, AdminPlayer } from "@/lib/types";
import { cn } from "@/lib/utils";

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Bucharest",
});

function formatDate(value: Date): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function AdminStat({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  icon: typeof Users;
  accent?: boolean;
}) {
  return (
    <div className={cn("card px-4 py-4 sm:px-5", accent && "border-acid/20 bg-acid/[0.05]")}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-faint sm:text-[10px]">
          {label}
        </p>
        <Icon className={cn("size-3.5", accent ? "text-acid" : "text-faint")} />
      </div>
      <p className="mt-2 font-display text-3xl font-semibold leading-none text-ink">
        {value}
      </p>
    </div>
  );
}

function MissionCell({ player }: { player: AdminPlayer }) {
  if (!player.currentMissionText) {
    return <span className="text-xs text-faint">—</span>;
  }

  return (
    <div className="max-w-[260px]">
      {player.currentMissionCategory ? (
        <CategoryBadge category={player.currentMissionCategory} short />
      ) : null}
      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
        {player.currentMissionText}
      </p>
    </div>
  );
}

function PlayerSummary({ player }: { player: AdminPlayer }) {
  return (
    <div className="flex items-center gap-2.5">
      <PlayerAvatar name={player.username} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{player.username}</p>
        <p className="mt-0.5 text-[10px] text-faint">înscris {formatDate(player.createdAt)}</p>
      </div>
    </div>
  );
}

export function AdminDashboard({ data }: { data: AdminData }) {
  const { players, stats } = data;

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <AmbientBackground variant="subtle" />

      <div className="relative z-10">
        <header className="sticky top-0 z-40 border-b border-white/5 bg-page/80 backdrop-blur-xl">
          <div className="safe-top" />
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Brand />
              <span className="chip hidden border-ember/25 bg-ember/10 text-ember sm:inline-flex">
                <ShieldCheck className="size-3.5" /> Panou gazdă
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link href="/" className="btn btn-ghost btn-sm hidden sm:inline-flex">
                Vezi site-ul
              </Link>
              <form action={adminLogoutAction}>
                <button
                  type="submit"
                  className="icon-btn"
                  aria-label="Ieși din panoul de admin"
                  title="Ieși din panou"
                >
                  <LogOut className="size-4" />
                </button>
              </form>
            </div>
          </div>
        </header>

        <main
          id="main"
          className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 md:pt-10"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Panou gazdă</p>
              <h1 className="mt-2 font-display text-[clamp(2rem,5.5vw,3.25rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
                Toată lumea, la control.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                Scoruri, misiuni curente și un buton de panică. Folosește-l cu înțelepciune.
              </p>
            </div>

            <div className="flex flex-wrap items-start gap-2">
              <AdminResetLeaderboard />
              <a href="/admin/export" className="btn btn-secondary btn-sm">
                <Download className="size-4" /> Export CSV
              </a>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            <AdminStat label="Jucători" value={stats.players} icon={Users} />
            <AdminStat label="Misiuni bifate" value={stats.completed} icon={Target} accent />
            <AdminStat label="Skip-uri" value={stats.skipped} icon={SkipForward} />
            <AdminStat label="Misiuni în joc" value={stats.missions} icon={Sparkles} />
          </div>

          <div className="mt-6 card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 px-4 py-4 sm:px-5">
              <div>
                <p className="text-sm font-semibold">Jucători</p>
                <p className="mt-0.5 text-[11px] text-faint">
                  Misiunile curente se văd doar aici. Nu le citi cu voce tare.
                </p>
              </div>
              <span className="chip text-muted">{players.length} conturi</span>
            </div>

            {players.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="font-display text-2xl font-semibold">Nimeni încă.</p>
                <p className="mt-2 text-sm text-muted">
                  Trimite linkul prietenilor. Conturile apar aici imediat.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[980px] text-left">
                    <thead>
                      <tr className="border-b border-white/5 text-[9px] uppercase tracking-[0.16em] text-faint">
                        <th className="px-5 py-3 font-semibold">Jucător</th>
                        <th className="px-5 py-3 font-semibold">Email</th>
                        <th className="px-5 py-3 font-semibold">Scor</th>
                        <th className="px-5 py-3 font-semibold">Skip-uri</th>
                        <th className="px-5 py-3 font-semibold">Misiunea curentă</th>
                        <th className="px-5 py-3 font-semibold">Acțiuni</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {players.map((player) => (
                        <tr key={player.id} className="align-top transition-colors hover:bg-white/[0.02]">
                          <td className="px-5 py-4">
                            <PlayerSummary player={player} />
                          </td>
                          <td className="px-5 py-4 text-xs text-muted">{player.email}</td>
                          <td className="px-5 py-4">
                            <span className="font-display text-xl font-semibold text-acid">
                              {player.score}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-sm text-muted">{player.skips}</td>
                          <td className="px-5 py-4">
                            <MissionCell player={player} />
                          </td>
                          <td className="px-5 py-4">
                            <AdminPlayerActions playerId={player.id} username={player.username} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile */}
                <div className="divide-y divide-white/5 md:hidden">
                  {players.map((player) => (
                    <div key={player.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <PlayerSummary player={player} />
                        <div className="shrink-0 text-right">
                          <p className="font-display text-2xl font-semibold leading-none text-acid">
                            {player.score}
                          </p>
                          <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-faint">
                            bifate
                          </p>
                        </div>
                      </div>

                      <p className="mt-2 break-all text-[11px] text-faint">{player.email}</p>

                      <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-faint">
                            Misiunea curentă
                          </p>
                          <span className="text-[10px] text-faint">
                            {player.skips} skip-uri
                          </span>
                        </div>
                        <div className="mt-1.5">
                          <MissionCell player={player} />
                        </div>
                      </div>

                      <div className="mt-3">
                        <AdminPlayerActions playerId={player.id} username={player.username} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="card p-4 text-xs leading-relaxed text-muted">
              <span className="font-semibold text-ink">Reset parolă.</span> Se generează o
              parolă nouă, afișată o singură dată. Dă-o jucătorului pe loc.
            </div>
            <div className="card p-4 text-xs leading-relaxed text-muted">
              <span className="font-semibold text-ink">Misiune nouă.</span> Folosește-o dacă
              microfonul nu merge sau misiunea e imposibilă în locația voastră.
            </div>
            <div className="card p-4 text-xs leading-relaxed text-muted">
              <span className="font-semibold text-ink">Scade puncte.</span> Introduci câte
              puncte vrei să scoți din scorul unui jucător. Scorul nu coboară sub 0.
            </div>
            <div className="card p-4 text-xs leading-relaxed text-muted">
              <span className="font-semibold text-ink">Reset clasament.</span> Toate scorurile
              devin 0, ca la începutul serii. Skip-urile rămân în statistici.
            </div>
          </div>

          <p className="mt-5 text-[11px] text-faint">
            Exportul CSV conține emailurile și scorurile tuturor jucătorilor.
          </p>
        </main>
      </div>
    </div>
  );
}
