export const MISSION_CATEGORIES = ["social", "fizic", "limbaj", "haotic", "boss"] as const;

export type MissionCategory = (typeof MISSION_CATEGORIES)[number];

type CategoryMeta = {
  label: string;
  short: string;
  description: string;
  color: string;
  count: number;
};

export const CATEGORY_META: Record<MissionCategory, CategoryMeta> = {
  social: {
    label: "Social & Convingere",
    short: "Social",
    description: "Minți frumos, cu politețe. Nimeni nu trebuie să prindă vraja.",
    color: "#D9FF57",
    count: 15,
  },
  fizic: {
    label: "Fizic & Observație",
    short: "Fizic",
    description: "Mișcă-te prin cameră fără să te prindă nimeni. Ninja, dar social.",
    color: "#7FD8FF",
    count: 10,
  },
  limbaj: {
    label: "Limbaj & Capcane",
    short: "Limbaj",
    description: "Cuvintele pot fi arme. Folosește-le fără să pară suspect.",
    color: "#C6B5FF",
    count: 10,
  },
  haotic: {
    label: "Haotic & 21+",
    short: "Haotic",
    description: "Pentru curajoși, pentru norocoși și pentru cei cu stomac bun.",
    color: "#FFB27A",
    count: 10,
  },
  boss: {
    label: "Boss Level",
    short: "Boss",
    description: "Greu. Foarte greu. Dacă reușești, ai poveste pentru următorii 5 ani.",
    color: "#FF7A8A",
    count: 5,
  },
};

export function isMissionCategory(value: string): value is MissionCategory {
  return (MISSION_CATEGORIES as readonly string[]).includes(value);
}

export function categoryMeta(category: string): CategoryMeta {
  return isMissionCategory(category) ? CATEGORY_META[category] : CATEGORY_META.social;
}
