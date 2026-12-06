import Link from "next/link";
import { LogOut, Target, Trophy } from "lucide-react";

import { logoutAction } from "@/app/login/actions";
import type { Player } from "@/lib/types";
import { cn } from "@/lib/utils";

import { Brand } from "./brand";
import { PlayerAvatar } from "./player-avatar";

export type AppSection = "misiune" | "clasament";

const NAV_ITEMS: Array<{ href: string; label: string; section: AppSection; icon: typeof Target }> = [
  { href: "/misiune", label: "Misiune", section: "misiune", icon: Target },
  { href: "/clasament", label: "Clasament", section: "clasament", icon: Trophy },
];

function DesktopNav({ active }: { active: AppSection }) {
  return (
    <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 md:flex">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.section;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors",
              isActive ? "bg-white/10 text-ink" : "text-muted hover:text-ink",
            )}
          >
            <Icon className={cn("size-4", isActive && "text-acid")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNav({ active }: { active: AppSection }) {
  return (
    <nav
      aria-label="Navigare principală"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-page/95 backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.section;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                isActive ? "text-acid" : "text-muted",
              )}
            >
              <Icon className="size-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function AppHeader({ player, active }: { player: Player; active: AppSection }) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/5 bg-page/80 backdrop-blur-xl">
        <div className="safe-top" />
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-5">
            <Brand />
            <DesktopNav active={active} />
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-1 pr-2.5 sm:flex">
              <PlayerAvatar name={player.username} size="xs" />
              <span className="max-w-[110px] truncate text-xs font-semibold text-ink">
                {player.username}
              </span>
              <span className="rounded-full bg-acid/15 px-2 py-0.5 text-[11px] font-bold text-acid">
                {player.score}
              </span>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="icon-btn"
                aria-label="Ieși din cont"
                title="Ieși din cont"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </header>
      <MobileNav active={active} />
    </>
  );
}
