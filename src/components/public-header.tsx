import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Brand } from "./brand";

const LINKS = [
  { href: "/clasament", label: "Clasament" },
  { href: "/#cum-functioneaza", label: "Cum funcționează" },
  { href: "/#misiuni", label: "Misiuni" },
  { href: "/#reguli", label: "Reguli" },
];

export function PublicHeader({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-page/70 backdrop-blur-xl">
      <div className="safe-top" />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
        <Brand />

        <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href={isLoggedIn ? "/misiune" : "/login"} className="btn btn-primary btn-sm">
          <span className="hidden sm:inline">{isLoggedIn ? "Continuă misiunea" : "Intră în joc"}</span>
          <span className="sm:hidden">{isLoggedIn ? "Continuă" : "Intră"}</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </header>
  );
}
