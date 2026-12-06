import Link from "next/link";
import { Compass } from "lucide-react";

import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <Brand />

      <div className="mt-10 text-center">
        <p className="font-display text-[7rem] font-bold leading-none tracking-[-0.06em] text-acid sm:text-[9rem]">
          404
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
          Pagina asta nu are misiune.
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          Linkul e greșit sau pagina a plecat la o misiune proprie. Întoarce-te la
          joc.
        </p>
        <Link href="/" className="btn btn-primary mt-7">
          <Compass className="size-4" /> Înapoi la început
        </Link>
      </div>
    </div>
  );
}
