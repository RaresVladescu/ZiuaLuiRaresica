import { z } from "zod";

const USERNAME_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N}._-]{2,19}$/u;

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Numele trebuie să aibă cel puțin 3 caractere.")
    .max(20, "Numele poate avea maximum 20 de caractere.")
    .regex(
      USERNAME_PATTERN,
      "Numele poate conține litere, cifre, punct, cratimă sau underscore. Fără spații.",
    ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Adaugă un email valid."),
  password: z
    .string()
    .min(6, "Parola trebuie să aibă cel puțin 6 caractere.")
    .max(72, "Parola poate avea maximum 72 de caractere."),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Adaugă un email valid."),
  password: z.string().min(1, "Scrie parola."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
