import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

export function Brand({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="ZiuaLuiRaresica — acasă"
    >
      <span className="relative block size-9 shrink-0 overflow-hidden rounded-full ring-1 ring-white/25 ring-offset-2 ring-offset-page transition-transform duration-300 group-hover:-rotate-6">
        <Image
          src="/logo.jpg"
          alt=""
          fill
          sizes="36px"
          className="object-cover"
          priority
        />
      </span>
      <span className="font-display text-[17px] font-semibold tracking-tight text-ink">
        ZiuaLuiRaresica<span className="text-acid">.</span>
      </span>
    </Link>
  );
}
