export function AmbientBackground({ variant = "hero" }: { variant?: "hero" | "subtle" | "auth" }) {
  const strength = variant === "subtle" ? 0.6 : 1;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute -left-40 -top-48 size-[34rem] rounded-full bg-acid/10 blur-[130px] animate-drift"
        style={{ opacity: 0.9 * strength }}
      />
      <div
        className="absolute -right-44 top-10 size-[30rem] rounded-full bg-ember/[0.08] blur-[120px] animate-drift"
        style={{ animationDelay: "-5s", opacity: strength }}
      />
      <div
        className="absolute -bottom-56 left-1/3 size-[32rem] rounded-full bg-lav/[0.07] blur-[130px] animate-drift"
        style={{ animationDelay: "-9s", opacity: 0.8 * strength }}
      />
      {variant === "hero" ? (
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage: "radial-gradient(ellipse 70% 55% at 50% 30%, black, transparent)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 55% at 50% 30%, black, transparent)",
          }}
        />
      ) : null}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-page to-transparent" />
    </div>
  );
}
