"use client";

import { useEffect, useState } from "react";
import { AlertCircle, KeyRound, Loader2 } from "lucide-react";

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const [hydrated, setHydrated] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHydrated(true);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const code = String(new FormData(form).get("code") ?? "").trim();

    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
        cache: "no-store",
      });

      const payload = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(payload.error ?? "Cod greșit. Mai încearcă.");
        return;
      }

      // Reîncărcare completă: cookie-ul de admin e garantat trimis la următorul
      // request, fără curse între set-cookie și navigarea clientului.
      window.location.replace("/admin");
    } catch {
      setError("Nu am putut verifica codul. Verifică internetul și mai încearcă.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      {!configured ? (
        <div className="rounded-xl border border-ember/30 bg-ember/10 px-4 py-3 text-xs leading-relaxed text-[#ffd0a8]">
          <span className="font-semibold">Setup incomplet.</span> Adaugă{" "}
          <code className="rounded bg-black/30 px-1 py-0.5">ADMIN_CODE</code> și un{" "}
          <code className="rounded bg-black/30 px-1 py-0.5">SESSION_SECRET</code> de minim
          32 de caractere în variabilele de mediu.
        </div>
      ) : null}

      <div>
        <label htmlFor="code" className="field-label">
          Cod de acces
        </label>
        <div className="relative">
          <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input
            id="code"
            name="code"
            type="password"
            required
            autoComplete="current-password"
            placeholder="Codul secret al gazdei"
            className="field pl-10"
          />
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-[#ffb3bd]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={!hydrated || pending || !configured}
        className="btn btn-primary w-full"
        aria-busy={pending}
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Verific...
          </>
        ) : (
          "Intră în panou"
        )}
      </button>

      <p className="text-center text-[11px] leading-relaxed text-faint">
        Codul se află doar la gazdă. Sesiunea expiră după 12 ore.
      </p>
    </form>
  );
}
