const COLORS = ["#D9FF57", "#FFB27A", "#FFFFFF", "#C6B5FF", "#7FD8FF"];

export async function fireConfetti(): Promise<void> {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const confetti = (await import("canvas-confetti")).default;

  confetti({
    particleCount: 70,
    spread: 72,
    startVelocity: 42,
    origin: { x: 0.18, y: 0.72 },
    colors: COLORS,
    scalar: 0.9,
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 70,
      spread: 72,
      startVelocity: 42,
      origin: { x: 0.82, y: 0.72 },
      colors: COLORS,
      scalar: 0.9,
      disableForReducedMotion: true,
    });
  }, 140);

  window.setTimeout(() => {
    confetti({
      particleCount: 60,
      spread: 100,
      startVelocity: 30,
      origin: { x: 0.5, y: 0.55 },
      colors: COLORS,
      scalar: 0.7,
      disableForReducedMotion: true,
    });
  }, 280);
}
