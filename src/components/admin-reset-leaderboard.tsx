"use client";

import { useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";

import { resetLeaderboardAction } from "@/app/admin/actions";

export function AdminResetLeaderboard() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reset() {
    if (pending) return;
    if (
      !window.confirm(
        "Resetezi clasamentul? Toate scorurile devin 0, iar ordinea jucătorilor se amestecă. Acțiunea nu poate fi anulată.",
      )
    ) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const result = await resetLeaderboardAction();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      window.location.reload();
    } catch {
      setError("Resetarea a eșuat. Mai încearcă.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={() => void reset()}
        disabled={pending}
        className="btn btn-danger btn-sm"
        title="Setează scorul tuturor jucătorilor la 0"
      >
        {pending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <RotateCcw className="size-3.5" />
        )}
        Resetează clasamentul
      </button>
      {error ? (
        <p role="alert" className="text-[11px] text-[#ffb3bd]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
