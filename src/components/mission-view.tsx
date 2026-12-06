"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, Lock, Mic, ShieldCheck, Trophy } from "lucide-react";

import { CategoryBadge } from "@/components/category-badge";
import { CompleteDialog } from "@/components/complete-dialog";
import { fireConfetti } from "@/components/confetti";
import { SkipDialog } from "@/components/skip-dialog";
import { categoryMeta } from "@/lib/categories";
import type { Mission } from "@/lib/types";

export function MissionView({ initialMission }: { initialMission: Mission }) {
  const router = useRouter();
  const [mission, setMission] = useState(initialMission);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [skipOpen, setSkipOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const meta = categoryMeta(mission.category);

  useEffect(() => {
    if (!celebrating) return;
    const timer = window.setTimeout(() => setCelebrating(false), 2400);
    return () => window.clearTimeout(timer);
  }, [celebrating]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function handleCompleted(result: { score: number; mission: Mission }) {
    setMission(result.mission);
    setCompleteOpen(false);
    setCelebrating(true);
    setToast(null);
    void fireConfetti();
    if (typeof navigator.vibrate === "function") {
      navigator.vibrate([30, 30, 60]);
    }
    router.refresh();
  }

  function handleSkipped(result: { mission: Mission }) {
    setMission(result.mission);
    setSkipOpen(false);
    setToast("Misiune nouă. Noroc.");
    router.refresh();
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-4xl border border-white/10 bg-[#0b0d10] p-5 shadow-[0_40px_120px_-50px_#000] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-50"
          style={{
            background: `radial-gradient(ellipse at 18% 0%, ${meta.color}26, transparent 62%)`,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 right-3 select-none font-display text-[11rem] font-semibold leading-none text-white/[0.025]"
        >
          ”
        </span>

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CategoryBadge category={mission.category} />
            <span className="chip text-faint">
              <Lock className="size-3" /> Doar ochii tăi
            </span>
          </div>

          <div className="mt-9 sm:mt-11">
            <p className="eyebrow">Misiunea ta secretă</p>
            <p className="mt-4 font-display text-[clamp(1.5rem,4vw,2.15rem)] font-medium leading-[1.24] tracking-[-0.025em] text-balance">
              {mission.text}
            </p>
          </div>

          <div className="divider mt-8" />

          <div className="mt-6 grid gap-2.5 sm:grid-cols-[1fr_auto]">
            <button
              type="button"
              onClick={() => setCompleteOpen(true)}
              className="btn btn-primary btn-lg w-full"
            >
              <Check className="size-5" /> Am îndeplinit-o
            </button>
            <button
              type="button"
              onClick={() => setSkipOpen(true)}
              className="btn btn-secondary btn-lg w-full sm:w-auto sm:px-5"
            >
              <Mic className="size-4" /> Skip
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-faint">
            <span>Pe încredere: bifezi doar dacă ai făcut-o.</span>
            <span>
              Misiunea #{String(mission.sortOrder).padStart(2, "0")} · skip doar țipând
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Link
          href="/clasament"
          className="card group flex items-start gap-4 p-5 transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.05]"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-acid/20 bg-acid/10 text-acid">
            <Trophy className="size-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">Clasament live</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Vezi unde ești față de restul.
            </p>
          </div>
          <ArrowUpRight className="ml-auto size-4 shrink-0 text-faint transition-colors group-hover:text-acid" />
        </Link>

        <div className="card flex items-start gap-4 p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted">
            <ShieldCheck className="size-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">Pe încredere</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Fără dovezi. Doar cuvântul tău.
            </p>
          </div>
        </div>
      </div>

      <CompleteDialog
        open={completeOpen}
        mission={mission}
        onClose={() => setCompleteOpen(false)}
        onCompleted={handleCompleted}
      />

      <SkipDialog
        open={skipOpen}
        mission={mission}
        onClose={() => setSkipOpen(false)}
        onSkipped={handleSkipped}
      />

      {celebrating ? (
        <div
          className="animate-fade pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-page/45 backdrop-blur-[2px]"
          aria-live="assertive"
        >
          <div className="animate-pop text-center">
            <p className="font-display text-[8rem] font-bold leading-none text-acid drop-shadow-[0_0_60px_#d9ff5740] sm:text-[10rem]">
              +1
            </p>
            <p className="mt-1 font-display text-2xl font-semibold">Misiune bifată.</p>
            <p className="mt-1 text-sm text-muted">Ești oficial mai periculos.</p>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div
          role="status"
          className="animate-pop fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full border border-white/15 bg-[#0c0e11]/95 px-5 py-3 text-sm font-medium text-ink shadow-2xl backdrop-blur-xl md:bottom-8"
        >
          {toast}
        </div>
      ) : null}
    </>
  );
}
