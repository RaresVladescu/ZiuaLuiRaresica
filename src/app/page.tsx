import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Check,
  EyeOff,
  HeartHandshake,
  Lock,
  Mic,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trophy,
  UserPlus,
} from "lucide-react";

import { AmbientBackground } from "@/components/ambient-background";
import { CategoryBadge } from "@/components/category-badge";
import { Footer } from "@/components/footer";
import { PublicHeader } from "@/components/public-header";
import { CATEGORY_META, MISSION_CATEGORIES } from "@/lib/categories";
import { getCurrentPlayer } from "@/lib/session";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    icon: UserPlus,
    title: "Alege-ți numele",
    body: "Email, parolă și un nume unic. Atât ca să te recunoască clasamentul și să nu te poți ascunde de glorie.",
  },
  {
    icon: Shuffle,
    title: "Primești misiunea",
    body: "O misiune aleasă random, pe care doar tu o vezi. Socială, fizică, verbală sau boss level. Ghinionul e random.",
  },
  {
    icon: EyeOff,
    title: "Fă-o fără să fii prins",
    body: "Când ai terminat, bifezi. Primești +1 și o misiune nouă. Nimeni nu află ce ai avut de făcut.",
  },
];

const MARQUEE_ITEMS = [
  "50 de misiuni",
  "5 categorii",
  "1 clasament live",
  "0 dovezi",
  "skip doar țipând",
  "21+",
];

const MIC_BARS = [
  22, 38, 30, 54, 44, 72, 58, 88, 70, 96, 82, 64, 78, 52, 40, 48, 26, 34,
];

export default async function HomePage() {
  const player = await getCurrentPlayer();
  const isLoggedIn = Boolean(player);

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <AmbientBackground variant="hero" />

      <div className="relative z-10">
        <PublicHeader isLoggedIn={isLoggedIn} />

        <main id="main">
          {/* ---------- HERO ---------- */}
          <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 lg:pb-28 lg:pt-20">
            <div className="rise">
              <span className="chip border-acid/25 bg-acid/10 text-acid">
                <span className="relative flex size-2" aria-hidden="true">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-acid/60" />
                  <span className="relative inline-flex size-2 rounded-full bg-acid" />
                </span>
                Ediția 2026 · doar pentru invitați
              </span>

              <h1 className="mt-6 font-display text-[clamp(2.65rem,6.4vw,4.75rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-balance">
                Fiecare are o <span className="text-acid">misiune</span>.
                <br className="hidden sm:block" /> Nimeni nu știe care e a ta.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                50 de misiuni secrete, un clasament live și o singură regulă: fă-o fără
                să te faci prins. Clasamentul e pe bune. Demnitatea e opțională.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href={isLoggedIn ? "/misiune" : "/login"} className="btn btn-primary btn-lg">
                  {isLoggedIn ? "Continuă misiunea" : "Intră în joc"}
                  <ArrowRight className="size-4" />
                </Link>
                <Link href="#cum-functioneaza" className="btn btn-secondary btn-lg">
                  Cum funcționează
                  <ArrowDown className="size-4" />
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-xs text-faint">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="size-3.5 text-acid" /> Misiunea e doar a ta
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mic className="size-3.5 text-acid" /> Skip doar țipând
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HeartHandshake className="size-3.5 text-acid" /> Pe încredere
                </span>
              </div>
            </div>

            {/* Hero preview */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-8 -z-10 rounded-full bg-acid/[0.07] blur-[90px]"
              />

              <div
                aria-hidden="true"
                className="absolute -inset-x-2 top-10 h-full rotate-[-6deg] rounded-4xl border border-white/[0.07] bg-white/[0.02]"
              />
              <div
                aria-hidden="true"
                className="absolute -inset-x-1 top-5 h-full rotate-[3deg] rounded-4xl border border-white/[0.09] bg-white/[0.03]"
              />

              <div className="relative rounded-4xl border border-white/10 bg-[#0c0e11]/95 p-5 shadow-[0_40px_120px_-40px_#000] transition-transform duration-500 hover:-translate-y-1 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <CategoryBadge category="social" />
                  <span className="chip text-muted">
                    <Lock className="size-3" /> Doar tu
                  </span>
                </div>

                <p className="mt-8 font-display text-[clamp(1.55rem,3vw,2rem)] font-medium leading-[1.22] tracking-[-0.02em]">
                  „Convinge pe cineva că ai văzut un porumbel care mergea cu spatele pe
                  stradă azi și că e un semn.”
                </p>

                <div className="mt-7 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-faint">
                  <span>Misiunea #05</span>
                  <span>Social &amp; Convingere</span>
                </div>

                <div className="mt-5 grid grid-cols-[1fr_auto] gap-2" aria-hidden="true">
                  <span className="btn btn-primary w-full">
                    <Check className="size-4" /> Am îndeplinit-o
                  </span>
                  <span className="btn btn-secondary px-4">
                    <Mic className="size-4" />
                  </span>
                </div>

                <p className="mt-4 text-center text-[11px] text-faint">
                  Pe încredere. Fără dovezi, fără filmări.
                </p>
              </div>

              <div className="animate-float absolute -left-3 bottom-24 hidden rotate-[-7deg] sm:block">
                <span className="chip border-acid/25 bg-acid px-3 py-1.5 text-[11px] font-bold text-[#0b0d05] shadow-lg shadow-acid/20">
                  <Sparkles className="size-3.5" /> +1 misiune
                </span>
              </div>

              <div className="absolute -left-2 -top-5 hidden sm:block">
                <span className="chip bg-page/90 py-1.5 text-muted shadow-lg">
                  <Trophy className="size-3.5 text-acid" />
                  Clasament live
                  <span className="ml-1 size-1.5 rounded-full bg-acid" />
                </span>
              </div>

              <div className="absolute -right-3 -top-12 size-16 rotate-6 overflow-hidden rounded-full shadow-[0_10px_40px_-10px_#000] ring-4 ring-page sm:-right-4 sm:-top-14 sm:size-20">
                <Image
                  src="/logo.jpg"
                  alt="Logo ZiuaLuiRaresica"
                  fill
                  sizes="80px"
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          </section>

          {/* ---------- MARQUEE ---------- */}
          <section
            aria-hidden="true"
            className="marquee-mask overflow-hidden border-y border-white/[0.06] py-4"
          >
            <div className="animate-marquee flex w-max">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  className="flex shrink-0 items-center gap-8 pr-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-faint"
                >
                  {MARQUEE_ITEMS.map((item) => (
                    <span key={`${copy}-${item}`} className="inline-flex items-center gap-8">
                      {item}
                      <Sparkles className="size-3 text-acid/70" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </section>

          {/* ---------- HOW IT WORKS ---------- */}
          <section
            id="cum-functioneaza"
            className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-6 lg:py-28"
          >
            <div className="max-w-2xl">
              <p className="eyebrow">Cum funcționează</p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
                Trei pași. Zero explicații.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                Fără tutoriale, fără instalări complicate. Intri, primești, faci. Restul
                e treaba ta și a norocului.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="card group p-6 transition-colors duration-300 hover:border-white/20"
                    style={{ animationDelay: `${index * 90}ms` }}
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-display text-4xl font-semibold text-white/[0.08]">
                        0{index + 1}
                      </span>
                      <span className="flex size-10 items-center justify-center rounded-full border border-acid/20 bg-acid/10 text-acid transition-transform duration-300 group-hover:-rotate-6">
                        <Icon className="size-[18px]" />
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ---------- SKIP + TRUST ---------- */}
          <section id="reguli" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-20 sm:px-6 lg:pb-28">
            <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="relative overflow-hidden rounded-4xl border border-acid/15 bg-gradient-to-br from-[#161c0e] via-[#0c0e11] to-[#0c0e11] p-6 sm:p-10">
                <div
                  aria-hidden="true"
                  className="absolute -right-20 -top-24 size-72 rounded-full bg-acid/10 blur-[80px]"
                />
                <div className="relative">
                  <p className="eyebrow text-acid/80">Cardul de scăpare</p>
                  <h2 className="mt-4 max-w-lg font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                    Nu-ți place misiunea? Țipă.
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                    Poți da skip oricând. Singura condiție: ții telefonul aproape de gură
                    și țipi „Am dat skip” cât poți de tare. Microfonul verifică volumul,
                    nu cuvintele. Da, funcționează și cu muzică tare.
                  </p>

                  <div className="mt-7 flex items-center gap-3">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-acid text-[#0b0d05] shadow-[0_0_0_8px_#d9ff5714]">
                      <Mic className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">„Am dat skip!”</p>
                      <p className="text-xs text-faint">
                        Audio-ul e analizat local, în telefon. Nu se încarcă nicăieri.
                      </p>
                    </div>
                  </div>

                  <div className="mt-7 flex h-12 items-end gap-1.5" aria-hidden="true">
                    {MIC_BARS.map((height, index) => (
                      <span
                        key={index}
                        className="w-full animate-pulse rounded-full bg-acid/45"
                        style={{
                          height: `${height}%`,
                          animationDelay: `${index * 70}ms`,
                          animationDuration: "1.8s",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="card-solid flex flex-col p-6 sm:p-10">
                <span className="flex size-11 items-center justify-center rounded-full border border-acid/20 bg-acid/10 text-acid">
                  <ShieldCheck className="size-5" />
                </span>
                <h2 className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em]">
                  Pe încredere.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Aplicația nu vede ce faci în cameră și nu poate verifica misiunile.
                  Bifezi doar când ai terminat-o pe bune. Dacă trișezi, trișezi doar cu
                  tine.
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-muted">
                  {[
                    "Fără dovezi, fără filmări.",
                    "Fără răni, fără ilegalități, fără să strici relații.",
                    "Alcoolul e opțional. Nimeni nu e obligat să bea.",
                  ].map((rule) => (
                    <li key={rule} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-acid" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-auto pt-6 text-xs text-faint">
                  Restul e simplu: nu arăta ecranul nimănui.
                </p>
              </div>
            </div>
          </section>

          {/* ---------- CATEGORIES ---------- */}
          <section id="misiuni" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-20 sm:px-6 lg:pb-28">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="eyebrow">Cele 50</p>
                <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
                  Cinci feluri de probleme.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                  De la conversații imposibile la momente pe care o să le povestești
                  ani la rând. Toate au un singur scop: să pară naturale.
                </p>
              </div>
              <span className="chip py-1.5 text-muted">
                <Sparkles className="size-3.5 text-acid" /> 50 de misiuni în total
              </span>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MISSION_CATEGORIES.map((key, index) => {
                const meta = CATEGORY_META[key];
                return (
                  <article
                    key={key}
                    className={cn(
                      "group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.04]",
                      index === 0 && "sm:col-span-2 lg:col-span-2",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute right-5 top-2 font-display text-6xl font-semibold text-white/[0.04] transition-colors group-hover:text-white/[0.06]"
                    >
                      {meta.count}
                    </span>

                    <span
                      className="chip"
                      style={{
                        color: meta.color,
                        borderColor: `${meta.color}33`,
                        backgroundColor: `${meta.color}12`,
                      }}
                    >
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      {meta.short}
                    </span>

                    <h3 className="relative mt-5 font-display text-xl font-semibold">
                      {meta.label}
                    </h3>
                    <p
                      className={cn(
                        "relative mt-2 text-sm leading-relaxed text-muted",
                        index === 0 && "max-w-md",
                      )}
                    >
                      {meta.description}
                    </p>

                    <div className="relative mt-5 flex items-center justify-between">
                      <span
                        className="h-1 w-10 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span className="text-[11px] uppercase tracking-[0.14em] text-faint">
                        {meta.count} misiuni
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* ---------- FINAL CTA ---------- */}
          <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-6">
            <div className="relative overflow-hidden rounded-[2.25rem] border border-acid/20 bg-acid/[0.055] px-6 py-12 text-center sm:rounded-[2.75rem] sm:px-12 sm:py-16">
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-0 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-acid/15 blur-[100px]"
              />
              <div className="relative">
                <p className="eyebrow">Ultimul pas</p>
                <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-6xl">
                  Ești gata să faci ceva <span className="text-acid">ciudat</span>?
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted">
                  Durează 20 de secunde. Numele rămâne în clasament, misiunea rămâne
                  secretă, iar povestea rămâne la tine.
                </p>
                <Link
                  href={isLoggedIn ? "/misiune" : "/login"}
                  className="btn btn-primary btn-lg mt-8"
                >
                  {isLoggedIn ? "Continuă misiunea" : "Intră în joc"}
                  <ArrowRight className="size-4" />
                </Link>
                <p className="mt-5 text-xs text-faint">
                  18+ · pe încredere · fără dovezi
                </p>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}
