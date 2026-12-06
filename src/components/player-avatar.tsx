import { avatarGradient, cn, getInitials } from "@/lib/utils";

const SIZES = {
  xs: "size-7 text-[10px]",
  sm: "size-9 text-xs",
  md: "size-12 text-sm",
  lg: "size-16 text-lg",
  xl: "size-24 text-2xl",
} as const;

export function PlayerAvatar({
  name,
  size = "md",
  className,
  sizeClassName,
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
  sizeClassName?: string;
}) {
  const gradient = avatarGradient(name);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold uppercase tracking-tight shadow-[inset_0_1px_0_#ffffff40]",
        sizeClassName ?? SIZES[size],
        className,
      )}
      style={{ background: gradient.background, color: gradient.foreground }}
    >
      {getInitials(name)}
    </span>
  );
}
