import Link from "next/link";

import { Brand } from "./brand";

export function Footer() {
  return (
    <footer className="border-t border-white/5">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <Brand />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Făcut pentru o singură noapte. Misiunile sunt secrete, clasamentul e live,
            iar dovada e doar încrederea.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-faint">
          <span>21+ · consum responsabil</span>
          <span aria-hidden="true">·</span>
          <Link href="/admin" className="transition-colors hover:text-muted">
            Panou gazdă
          </Link>
        </div>
      </div>
    </footer>
  );
}
