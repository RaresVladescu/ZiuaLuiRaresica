"use server";

import { redirect } from "next/navigation";

import { hashPassword, verifyPassword } from "@/lib/auth";
import { assignMissionToPlayer } from "@/lib/missions";
import { findPlayerByEmail, insertPlayer } from "@/lib/players";
import { createSession, destroySession } from "@/lib/session";
import { loginSchema, registerSchema } from "@/lib/validation";

export type AuthState = { error?: string };

function isUniqueViolation(error: unknown): error is { code: string; constraint?: string } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}

export async function loginAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Verifică datele introduse." };
  }

  const player = await findPlayerByEmail(parsed.data.email);
  const passwordOk = player
    ? await verifyPassword(parsed.data.password, player.passwordHash)
    : false;

  if (!player || !passwordOk) {
    return { error: "Email sau parolă greșită. Mai încearcă." };
  }

  if (!player.currentMissionId) {
    await assignMissionToPlayer(player.id);
  }

  await createSession(player.id);
  redirect("/misiune");
}

export async function registerAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Verifică datele introduse." };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  let playerId: string;
  try {
    const player = await insertPlayer({
      username: parsed.data.username,
      email: parsed.data.email,
      passwordHash,
    });
    playerId = player.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      if (error.constraint === "players_username_unique") {
        return { error: "Numele ăsta e deja luat. Alege altul — original, ca tine." };
      }
      if (error.constraint === "players_email_unique") {
        return { error: "Există deja un cont cu emailul ăsta. Intră în cont." };
      }
      return { error: "Numele sau emailul există deja. Încearcă din nou." };
    }
    throw error;
  }

  await assignMissionToPlayer(playerId);
  await createSession(playerId);
  redirect("/misiune");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
