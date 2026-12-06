import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { SignJWT, jwtVerify } from "jose";

import { findPlayerById } from "./players";
import type { Player } from "./types";

const SESSION_COOKIE = "zlr_session";
const ADMIN_COOKIE = "zlr_admin";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 zile
const ADMIN_MAX_AGE = 60 * 60 * 12; // 12 ore

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET lipsește sau are mai puțin de 32 de caractere. Adaugă-l în .env.local.",
    );
  }
  return new TextEncoder().encode(secret);
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function createSession(playerId: string): Promise<void> {
  const token = await new SignJWT({ sub: playerId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, cookieOptions(SESSION_MAX_AGE));
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export const getSessionPlayerId = cache(async (): Promise<string | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
});

export const getCurrentPlayer = cache(async (): Promise<Player | null> => {
  const id = await getSessionPlayerId();
  if (!id) return null;

  const record = await findPlayerById(id);
  if (!record) return null;

  return {
    id: record.id,
    username: record.username,
    email: record.email,
    score: record.score,
    currentMissionId: record.currentMissionId,
    createdAt: record.createdAt,
  };
});

export async function requirePlayer(): Promise<Player> {
  const player = await getCurrentPlayer();
  if (!player) redirect("/login");
  return player;
}

export async function createAdminSession(): Promise<void> {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getSecret());

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, cookieOptions(ADMIN_MAX_AGE));
}

export async function destroyAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
}

export const isAdmin = cache(async (): Promise<boolean> => {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (!token) return false;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload.role === "admin";
  } catch {
    return false;
  }
});
