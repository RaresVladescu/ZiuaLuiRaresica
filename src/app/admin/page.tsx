import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { AdminDashboard } from "@/components/admin-dashboard";
import { AdminLoginForm } from "@/components/admin-login-form";
import { AmbientBackground } from "@/components/ambient-background";
import { Brand } from "@/components/brand";
import { getAdminData } from "@/lib/players";
import { isAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panou gazdă",
  description: "Administrare ZiuaLuiRaresica.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const admin = await isAdmin();

  if (!admin) {
    const configured = Boolean(
      process.env.ADMIN_CODE && (process.env.SESSION_SECRET?.length ?? 0) >= 32,
    );

    return (
      <div className="relative min-h-dvh overflow-hidden">
        <AmbientBackground variant="auth" />

        <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-8">
          <div className="flex items-center justify-between">
            <Brand />
            <Link href="/" className="text-xs text-faint transition-colors hover:text-muted">
              Înapoi pe site
            </Link>
          </div>

          <div className="card-solid mt-7 p-6 sm:p-8">
            <span className="flex size-11 items-center justify-center rounded-full border border-ember/25 bg-ember/10 text-ember">
              <ShieldCheck className="size-5" />
            </span>
            <p className="eyebrow mt-5">Acces restricționat</p>
            <h1 className="mt-2 font-display text-[2rem] font-semibold leading-tight tracking-[-0.035em]">
              Panoul gazdei.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Vezi toți jucătorii, scorurile și salvează situațiile complicate. Doar tu.
            </p>

            <AdminLoginForm configured={configured} />
          </div>

          <p className="mt-6 text-center text-[11px] text-faint">
            Acces doar cu codul din variabilele de mediu.
          </p>
        </div>
      </div>
    );
  }

  const data = await getAdminData();
  return <AdminDashboard data={data} />;
}
