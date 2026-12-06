export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function plural(n: number, singular: string, pluralForm: string): string {
  return n === 1 ? singular : pluralForm;
}

export function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return "?";
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

const AVATAR_GRADIENTS = [
  ["#D9FF57", "#7BAE1F"],
  ["#FFB27A", "#F05A3C"],
  ["#7FD8FF", "#3B82C4"],
  ["#C6B5FF", "#7455D6"],
  ["#FF9BB3", "#D94A76"],
  ["#FFD36B", "#D98A1F"],
  ["#8EF0C0", "#2AA675"],
  ["#FF8A7A", "#C43B32"],
] as const;

export function avatarGradient(seed: string): { background: string; foreground: string } {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const [from, to] = AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
  return {
    background: `linear-gradient(135deg, ${from}, ${to})`,
    foreground: "#101108",
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
