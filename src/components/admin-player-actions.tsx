"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, Loader2, RefreshCw, Trash2 } from "lucide-react";

import {
  deletePlayerAction,
  forceNewMissionAction,
  resetPlayerPasswordAction,
} from "@/app/admin/actions";

type Running = "reset" | "mission" | "delete" | null;

export function AdminPlayerActions({
  playerId,
  username,
}: {
  playerId: string;
  username: string;
}) {
  const [pending, setPending] = useState(false);
  const [running, setRunning] = useState<Running>(null);
  const [error, setError] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function run(kind: Exclude<Running, null>, task: () => Promise<void>) {
    if (pending) return;
    setPending(true);
    setRunning(kind);
    setError(null);

    try {
      await task();
    } catch {
      setError("Acțiunea a eșuat. Mai încearcă.");
    } finally {
      setPending(false);
      setRunning(null);
    }
  }

  function resetPassword() {
    void run("reset", async () => {
      const result = await resetPlayerPasswordAction(playerId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNewPassword(result.password ?? null);
      setCopied(false);
    });
  }

  function forceMission() {
    void run("mission", async () => {
      const result = await forceNewMissionAction(playerId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      // Reîncărcare completă: router.refresh() poate primi payload-ul RSC
      // dinaintea acțiunii și tabelul rămâne cu misiunea veche.
      window.location.reload();
    });
  }

  function removePlayer() {
    if (!window.confirm(`Ștergi contul „${username}”? Scorul dispare definitiv.`)) {
      return;
    }
    void run("delete", async () => {
      const result = await deletePlayerAction(playerId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      window.location.reload();
    });
  }

  async function copyPassword() {
    if (!newPassword) return;
    try {
      await navigator.clipboard.writeText(newPassword);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copiază manual parola.");
    }
  }

  return (
    <div className="min-w-[220px]">
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={resetPassword}
          disabled={pending}
          className="btn btn-secondary btn-sm"
          title="Generează o parolă nouă pentru jucător"
        >
          {running === "reset" ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <KeyRound className="size-3.5" />
          )}
          Parolă
        </button>

        <button
          type="button"
          onClick={forceMission}
          disabled={pending}
          className="btn btn-secondary btn-sm"
          title="Înlocuiește misiunea curentă"
        >
          {running === "mission" ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <RefreshCw className="size-3.5" />
          )}
          Misiune nouă
        </button>

        <button
          type="button"
          onClick={removePlayer}
          disabled={pending}
          className="btn btn-danger btn-sm px-2.5"
          aria-label={`Șterge contul ${username}`}
          title="Șterge contul"
        >
          {running === "delete" ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Trash2 className="size-3.5" />
          )}
        </button>
      </div>

      {newPassword ? (
        <div className="mt-2 rounded-xl border border-acid/25 bg-acid/10 p-2.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-acid">
            Parolă nouă
          </p>
          <div className="mt-1 flex items-center gap-2">
            <code className="flex-1 select-all font-display text-sm font-semibold tracking-[0.08em] text-ink">
              {newPassword}
            </code>
            <button
              type="button"
              onClick={() => void copyPassword()}
              className="icon-btn size-7"
              aria-label="Copiază parola"
            >
              {copied ? <Check className="size-3.5 text-acid" /> : <Copy className="size-3.5" />}
            </button>
          </div>
          <p className="mt-1 text-[10px] text-faint">
            Dă-i-o jucătorului acum. Nu se mai afișează.
          </p>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-2 text-[11px] text-[#ffb3bd]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
