import type { MissionCategory } from "./categories";

export type Mission = {
  id: string;
  text: string;
  category: MissionCategory;
  sortOrder: number;
};

export type Player = {
  id: string;
  username: string;
  email: string;
  score: number;
  currentMissionId: string | null;
  createdAt: Date;
};

export type LeaderboardEntry = {
  id: string;
  username: string;
  score: number;
  rank: number;
};

export type GlobalStats = {
  players: number;
  completed: number;
  skipped: number;
  missions: number;
};

export type AdminPlayer = {
  id: string;
  username: string;
  email: string;
  score: number;
  skips: number;
  createdAt: Date;
  currentMissionText: string | null;
  currentMissionCategory: MissionCategory | null;
};

export type AdminData = {
  players: AdminPlayer[];
  stats: GlobalStats;
};
