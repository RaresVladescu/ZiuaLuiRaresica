import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AmbientBackground } from "@/components/ambient-background";
import { AuthForm } from "@/components/auth-form";
import { Brand } from "@/components/brand";
import { getCurrentPlayer } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Intră în joc",
  description: "Autentifică-te ca să îți vezi misiunea secretă.",
};

export default async function LoginPage() {
  const player = await getCurrentPlayer();
  if (player) redirect("/misiune");

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <AmbientBackground variant="auth" />

      <main
        id="main"
        className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-5 py-5 sm:px-6 lg:grid lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:py-6"
      >
        {/* Panoul foto, doar pe desktop */}
        <aside className="hidden lg:flex lg:flex-col">
          <div className="flex items-center justify-between">
            <Brand />
            <span className="chip text-muted">Ediția 2026</span>
          </div>

          <div className="relative mt-6 flex-1 overflow-hidden rounded-[2rem] border border-white/10">
            <Image
              src="/photo-duo.jpg"
              alt="Cei doi gazde ale serii, cu fețele desenate"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[35%_center]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/25" />
            <div className="absolute inset-x-0 bottom-0 p-8 xl:p-10">
              <div className="flex items-center gap-3">
                <span className="relative size-11 overflow-hidden rounded-full ring-2 ring-white/30">
                  <Image src="/logo.jpg" alt="" fill sizes="44px" className="object-cover" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/70">
                  ZiuaLuiRaresica
                </span>
              </div>
              <p className="mt-6 max-w-md font-display text-[2rem] font-medium leading-[1.12] tracking-[-0.02em] text-white xl:text-[2.4rem]">
                „Nimeni nu știe ce ai de făcut. Nimeni nu trebuie să afle.”
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.16em] text-white/55">
                <span>60 de misiuni</span>
                <span aria-hidden="true">·</span>
                <span>clasament live</span>
                <span aria-hidden="true">·</span>
                <span>pe încredere</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Formularul */}
        <section className="flex flex-1 flex-col">
          <div className="flex items-center justify-between lg:hidden">
            <Brand />
            <span className="chip text-muted">Ediția 2026</span>
          </div>

          <div className="my-auto w-full max-w-md self-center py-10 lg:py-0">
            <p className="eyebrow">Acces invitați</p>
            <div className="mt-4">
              <AuthForm />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-faint">
            <span>18+ · consum responsabil</span>
            <Link href="/" className="transition-colors hover:text-muted">
              Înapoi pe site
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
