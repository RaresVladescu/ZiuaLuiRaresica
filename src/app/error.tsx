"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Brand } from "@/components/brand";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <Brand />

      <div className="card mt-8 w-full max-w-md p-7 text-center sm:p-8">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-ember/25 bg-ember/10 text-ember">
          <AlertTriangle className="size-5" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em]">
          Ceva a crăpat.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Nu ești tu, e serverul. Reîncearcă. Dacă persistă, anunță gazda — probabil
          verifică baza de date.
        </p>

        <div className="mt-6 flex flex-col gap-2">
          <button type="button" onClick={reset} className="btn btn-primary">
            <RefreshCw className="size-4" /> Reîncearcă
          </button>
          <Link href="/" className="btn btn-ghost">
            Înapoi la început
          </Link>
        </div>
      </div>
    </div>
  );
}
