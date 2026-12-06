"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

import { completeMissionAction } from "@/app/misiune/actions";
import { CategoryBadge } from "@/components/category-badge";
import { Modal } from "@/components/modal";
import type { Mission } from "@/lib/types";

export function CompleteDialog({
  open,
  mission,
  onClose,
  onCompleted,
}: {
  open: boolean;
  mission: Mission;
  onClose: () => void;
  onCompleted: (result: { score: number; mission: Mission }) => void;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) {
      setConfirmed(false);
      setError(null);
    }
  }, [open]);

  async function handleConfirm() {
    if (!confirmed || pending) return;
    setError(null);
    setPending(true);

    try {
      const result = await completeMissionAction(mission.id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onCompleted({ score: result.score, mission: result.mission });
    } catch {
      setError("Ceva a crăpat. Mai încearcă o dată.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="complete-title"
      dismissible={!pending}
    >
      <div className="pr-8">
        <span className="chip border-acid/25 bg-acid/10 text-acid">
          <Check className="size-3.5" /> Înainte de bifă
        </span>
        <h2
          id="complete-title"
          className="mt-4 font-display text-[2rem] font-semibold leading-tight tracking-[-0.03em]"
        >
          Ai terminat misiunea?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Dacă da, e momentul. Dacă nu, încă ai timp să te faci de râs ca un profesionist.
        </p>
      </div>

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <CategoryBadge category={mission.category} short />
        <p className="mt-3 text-sm leading-relaxed text-muted">„{mission.text}”</p>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:bg-white/[0.05]">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-[#d9ff57]"
          disabled={pending}
        />
        <span className="text-sm leading-relaxed text-muted">
          Confirm că am făcut-o pe bune. Știu că mergem pe încredere și că doar eu
          pierd dacă mint.
        </span>
      </label>

      <p className="mt-3 text-xs leading-relaxed text-faint">
        Aplicația nu poate verifica ce se întâmplă în cameră. De asta totul se bazează
        pe cuvântul tău. Bifa îți dă <span className="text-ink">+1</span> la scor și o
        misiune nouă.
      </p>

      {error ? (
        <p role="alert" className="mt-4 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-[#ffb3bd]">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          className="btn btn-ghost"
        >
          Mai stau puțin
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!confirmed || pending}
          className="btn btn-primary"
          aria-busy={pending}
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Se înregistrează...
            </>
          ) : (
            <>
              <Check className="size-4" /> Da, am făcut-o
            </>
          )}
        </button>
      </div>
    </Modal>
  );
}
