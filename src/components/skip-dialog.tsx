"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Loader2, Mic, MicOff } from "lucide-react";

import { skipMissionAction } from "@/app/misiune/actions";
import { CategoryBadge } from "@/components/category-badge";
import { Modal } from "@/components/modal";
import type { Mission } from "@/lib/types";
import { clamp, cn } from "@/lib/utils";

const CALIBRATION_MS = 700;
const SHOUT_MS = 3500;
const TOTAL_MS = CALIBRATION_MS + SHOUT_MS;
const MIN_ABOVE_MS = 850;
const DB_FLOOR = -60;

type Phase =
  | "intro"
  | "requesting"
  | "recording"
  | "passed"
  | "failed"
  | "problem"
  | "submitting";

function median(values: number[]): number {
  if (values.length === 0) return -55;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

export function SkipDialog({
  open,
  mission,
  onClose,
  onSkipped,
}: {
  open: boolean;
  mission: Mission;
  onClose: () => void;
  onSkipped: (result: { mission: Mission }) => void;
}) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [problem, setProblem] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const [above, setAbove] = useState(false);
  const [remaining, setRemaining] = useState(TOTAL_MS);
  const [threshold, setThreshold] = useState<number | null>(null);
  const [peakDb, setPeakDb] = useState<number | null>(null);
  const [aboveMs, setAboveMs] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const dataRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const samplesRef = useRef<Array<{ t: number; db: number }>>([]);
  const startedAtRef = useRef(0);
  const lastUiRef = useRef(0);
  const lastFrameAtRef = useRef(0);
  const aboveMsRef = useRef(0);
  const peakDbRef = useRef(-100);
  const thresholdRef = useRef<number | null>(null);
  const finishingRef = useRef(false);
  const openRef = useRef(open);
  openRef.current = open;

  const stopAudio = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    dataRef.current = null;
  }, []);

  useEffect(() => {
    if (open) {
      setPhase("intro");
      setProblem("");
      setError(null);
      setLevel(0);
      setAbove(false);
      setRemaining(TOTAL_MS);
      setThreshold(null);
      setPeakDb(null);
      setAboveMs(0);
      thresholdRef.current = null;
      peakDbRef.current = -100;
      aboveMsRef.current = 0;
      finishingRef.current = false;
    } else {
      stopAudio();
    }
  }, [open, stopAudio]);

  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  function finish() {
    const peak = peakDbRef.current;
    const limit = thresholdRef.current ?? -34;
    const totalAbove = aboveMsRef.current;

    stopAudio();

    setPeakDb(peak);
    setThreshold(limit);
    setAboveMs(totalAbove);
    setLevel(0);
    setAbove(false);

    const passed = peak > limit && totalAbove >= MIN_ABOVE_MS;

    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(passed ? [40, 40, 80] : 140);
    }

    setPhase(passed ? "passed" : "failed");
  }

  function loop(now: number) {
    if (!openRef.current || finishingRef.current) return;

    const analyser = analyserRef.current;
    const data = dataRef.current;
    if (!analyser || !data) return;

    analyser.getFloatTimeDomainData(data);

    let sum = 0;
    for (let i = 0; i < data.length; i += 1) {
      sum += data[i] * data[i];
    }
    const rms = Math.sqrt(sum / data.length);
    const db = 20 * Math.log10(Math.max(rms, 1e-7));

    const t = now - startedAtRef.current;
    samplesRef.current.push({ t, db });

    if (thresholdRef.current === null && t >= CALIBRATION_MS) {
      const ambient = median(
        samplesRef.current.filter((sample) => sample.t < CALIBRATION_MS).map((sample) => sample.db),
      );
      const limit = Math.max(ambient + 9, -34);
      thresholdRef.current = limit;
      setThreshold(limit);
    }

    const limit = thresholdRef.current;
    const isAbove = limit !== null && db > limit;

    if (t >= CALIBRATION_MS) {
      peakDbRef.current = Math.max(peakDbRef.current, db);
      if (isAbove) {
        const delta = lastFrameAtRef.current > 0 ? Math.min(now - lastFrameAtRef.current, 80) : 16;
        aboveMsRef.current += delta;
      }
    }
    lastFrameAtRef.current = now;

    if (now - lastUiRef.current > 70) {
      lastUiRef.current = now;
      setLevel(clamp((db - DB_FLOOR) / -DB_FLOOR, 0, 1));
      setAbove(isAbove);
      setRemaining(Math.max(0, TOTAL_MS - t));
    }

    if (t >= TOTAL_MS) {
      finishingRef.current = true;
      finish();
      return;
    }

    rafRef.current = requestAnimationFrame(loop);
  }

  function startRecording() {
    setError(null);
    setProblem("");
    setLevel(0);
    setAbove(false);
    setRemaining(TOTAL_MS);
    setThreshold(null);
    setPeakDb(null);
    setAboveMs(0);
    thresholdRef.current = null;
    peakDbRef.current = -100;
    aboveMsRef.current = 0;
    lastFrameAtRef.current = 0;
    finishingRef.current = false;
    setPhase("requesting");

    void (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setProblem(
            "Browserul tău nu suportă accesul la microfon. Deschide site-ul în Chrome sau Safari, pe HTTPS.",
          );
          setPhase("problem");
          return;
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });

        if (!openRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;

        const AudioContextClass =
          window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

        if (!AudioContextClass) {
          stopAudio();
          setProblem("Browserul nu poate analiza sunetul. Încearcă în Chrome sau Safari.");
          setPhase("problem");
          return;
        }

        const context = new AudioContextClass();
        await context.resume();

        if (!openRef.current) {
          stopAudio();
          return;
        }
        audioCtxRef.current = context;

        const source = context.createMediaStreamSource(stream);
        const analyser = context.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.3;
        source.connect(analyser);
        analyserRef.current = analyser;
        dataRef.current = new Float32Array(analyser.fftSize);
        samplesRef.current = [];
        startedAtRef.current = performance.now();
        lastUiRef.current = 0;

        setPhase("recording");
        rafRef.current = requestAnimationFrame(loop);
      } catch (err) {
        stopAudio();
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" || name === "SecurityError") {
          setProblem(
            "Microfonul e blocat pentru acest site. Permite accesul din setările browserului, apoi încearcă din nou.",
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setProblem(
            "Nu am găsit niciun microfon. Verifică să nu fie ocupat de altă aplicație.",
          );
        } else {
          setProblem("Microfonul nu a pornit. Verifică permisiunea și încearcă din nou.");
        }
        setPhase("problem");
      }
    })();
  }

  async function submitSkip() {
    setError(null);
    setPhase("submitting");

    try {
      const result = await skipMissionAction(mission.id);
      if (!result.ok) {
        setError(result.error);
        setPhase("passed");
        return;
      }
      onSkipped({ mission: result.mission });
    } catch {
      setError("Ceva a crăpat. Mai încearcă o dată.");
      setPhase("passed");
    }
  }

  function handleClose() {
    if (phase === "submitting") return;
    stopAudio();
    onClose();
  }

  const isCalibrating = phase === "recording" && remaining > SHOUT_MS;
  const levelPercent = Math.round(level * 100);
  const thresholdPercent =
    threshold !== null
      ? clamp(((threshold - DB_FLOOR) / -DB_FLOOR) * 100, 0, 100)
      : null;

  const failureMessage =
    peakDb !== null && threshold !== null && peakDb < threshold
      ? "N-am auzit un țipat destul de tare. Ține telefonul la vreo 10 cm de gură și dă tot ce ai."
      : "Te-am auzit, dar nu destul de lung. Țipă continuu vreo 2 secunde, nu în reprize.";

  return (
    <Modal
      open={open}
      onClose={handleClose}
      labelledBy="skip-title"
      dismissible={phase !== "submitting"}
    >
      {phase === "intro" ? (
        <>
          <div className="pr-8">
            <span className="chip border-ember/25 bg-ember/10 text-ember">
              <Mic className="size-3.5" /> Cardul de scăpare
            </span>
            <h2
              id="skip-title"
              className="mt-4 font-display text-[2rem] font-semibold leading-tight tracking-[-0.03em]"
            >
              Sigur dai skip?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Poți. Dar regulile sunt reguli: ții telefonul aproape de gură și țipi „Am
              dat skip” cât poți de tare, cam 3 secunde.
            </p>
          </div>

          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <CategoryBadge category={mission.category} short />
            <p className="mt-3 text-sm leading-relaxed text-muted">„{mission.text}”</p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              { title: "Aproape", body: "de gură" },
              { title: "3 secunde", body: "de țipat" },
              { title: "Muzica", body: "nu contează" },
            ].map((tip) => (
              <div key={tip.title} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-2 py-3">
                <p className="text-xs font-semibold text-ink">{tip.title}</p>
                <p className="mt-0.5 text-[10px] text-faint">{tip.body}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-faint">
            Audio-ul e analizat local, în telefon. Nu se încarcă nicăieri. Verificăm doar
            volumul, nu cuvintele.
          </p>

          <button type="button" onClick={startRecording} className="btn btn-primary btn-lg mt-5 w-full">
            <Mic className="size-4" /> Pornește microfonul
          </button>
          <button type="button" onClick={handleClose} className="btn btn-ghost mt-1 w-full">
            Mă întorc la misiune
          </button>
        </>
      ) : null}

      {phase === "requesting" ? (
        <div className="py-10 text-center" role="status">
          <Loader2 className="mx-auto size-8 animate-spin text-acid" />
          <h2 id="skip-title" className="mt-5 font-display text-2xl font-semibold">
            Pornesc microfonul...
          </h2>
          <p className="mt-2 text-sm text-muted">
            Apasă „Permite” dacă browserul te întreabă.
          </p>
        </div>
      ) : null}

      {phase === "recording" ? (
        <div className="text-center" aria-live="polite">
          <p className="eyebrow">Verificare microfon</p>
          <h2 id="skip-title" className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em]">
            {isCalibrating ? "Pregătește-te." : "Țipă acum."}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {isCalibrating ? "Măsor zgomotul din cameră..." : "„Am dat skip!” — cât poți de tare."}
          </p>

          <div className="relative mx-auto mt-7 flex size-32 items-center justify-center">
            <span
              className={cn(
                "absolute size-24 rounded-full border",
                above ? "border-acid/50" : "border-white/10",
              )}
              style={{ animation: "pulse-ring 1.4s ease-out infinite" }}
            />
            <span
              className={cn(
                "absolute size-24 rounded-full border",
                above ? "border-acid/30" : "border-white/5",
              )}
              style={{ animation: "pulse-ring 1.4s ease-out infinite", animationDelay: "0.45s" }}
            />
            <span
              className={cn(
                "relative flex size-20 items-center justify-center rounded-full transition-colors duration-150",
                above
                  ? "bg-acid text-[#0b0d05] shadow-[0_0_60px_#d9ff5766]"
                  : "bg-white/[0.07] text-acid",
              )}
            >
              <Mic className="size-8" />
            </span>
          </div>

          <div className="mt-8 text-left">
            <div className="relative h-3.5 overflow-hidden rounded-full bg-white/10">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-75",
                  above ? "bg-acid" : "bg-gradient-to-r from-acid/35 to-acid/70",
                )}
                style={{ width: `${Math.max(levelPercent, 2)}%` }}
              />
              {thresholdPercent !== null ? (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-full w-px bg-white/70"
                  style={{ left: `${thresholdPercent}%` }}
                />
              ) : null}
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-faint">
              <span className={above ? "text-acid" : undefined}>
                {above ? "Te aud. Ține-o!" : "Mai tare"}
              </span>
              <span>{Math.max(1, Math.ceil(remaining / 1000))}s</span>
            </div>
          </div>

          <p className="mt-6 text-xs text-faint">
            Verificarea durează 4 secunde. Nu închide.
          </p>
        </div>
      ) : null}

      {phase === "passed" || phase === "submitting" ? (
        <div className="py-2 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-acid text-[#0b0d05] shadow-[0_0_0_10px_#d9ff5714]">
            <Check className="size-7" />
          </span>
          <h2 id="skip-title" className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em]">
            Dovedit.
          </h2>
          <p className="mt-2 text-sm text-muted">
            Te-am auzit. Chiar ai țipat. Respect.
          </p>

          {error ? (
            <p role="alert" className="mt-4 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-[#ffb3bd]">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={submitSkip}
            disabled={phase === "submitting"}
            className="btn btn-primary btn-lg mt-6 w-full"
            aria-busy={phase === "submitting"}
          >
            {phase === "submitting" ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Se schimbă misiunea...
              </>
            ) : (
              "Vezi următoarea misiune"
            )}
          </button>
          <button
            type="button"
            onClick={handleClose}
            disabled={phase === "submitting"}
            className="btn btn-ghost mt-1 w-full"
          >
            De fapt, rămân la asta
          </button>
        </div>
      ) : null}

      {phase === "failed" ? (
        <div className="py-2 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted">
            <MicOff className="size-7" />
          </span>
          <h2 id="skip-title" className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em]">
            N-am auzit destul.
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {failureMessage}
          </p>

          <div className="mt-4 flex items-center justify-center gap-3 text-[11px] text-faint">
            <span>Nivel atins: {peakDb !== null ? Math.round(peakDb) : "—"} dB</span>
            <span aria-hidden="true">·</span>
            <span>Prag: {threshold !== null ? Math.round(threshold) : "—"} dB</span>
            <span aria-hidden="true">·</span>
            <span>{(aboveMs / 1000).toFixed(1)}s peste prag</span>
          </div>

          <button type="button" onClick={startRecording} className="btn btn-primary btn-lg mt-6 w-full">
            <Mic className="size-4" /> Mai încearcă
          </button>
          <button type="button" onClick={handleClose} className="btn btn-ghost mt-1 w-full">
            Renunț
          </button>
        </div>
      ) : null}

      {phase === "problem" ? (
        <div className="py-2 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-ember/20 bg-ember/10 text-ember">
            <MicOff className="size-7" />
          </span>
          <h2 id="skip-title" className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em]">
            Microfonul nu vrea.
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">{problem}</p>

          <button type="button" onClick={startRecording} className="btn btn-secondary btn-lg mt-6 w-full">
            <Mic className="size-4" /> Mai încearcă
          </button>
          <button type="button" onClick={handleClose} className="btn btn-ghost mt-1 w-full">
            Închide
          </button>
          <p className="mt-5 text-[11px] leading-relaxed text-faint">
            Dacă nu merge deloc, cere gazdei să îți dea o misiune nouă din panoul de
            admin. Există și un plan B.
          </p>
        </div>
      ) : null}
    </Modal>
  );
}
