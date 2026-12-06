"use client";

import { useActionState, useEffect, useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";

import { loginAction, registerAction } from "@/app/login/actions";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";

export function AuthForm() {
  const [mode, setMode] = useState<Mode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  // Câmpurile controlate rămân completate după o încercare eșuată, ca jucătorul
  // să nu rescrie tot formularul doar pentru o parolă greșită.
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    setHydrated(true);
  }, []);

  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, {});
  const [registerState, registerFormAction, registerPending] = useActionState(
    registerAction,
    {},
  );

  const isLogin = mode === "login";
  const state = isLogin ? loginState : registerState;
  const pending = isLogin ? loginPending : registerPending;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Autentificare"
        className="flex rounded-full border border-white/10 bg-white/[0.03] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isLogin}
          onClick={() => setMode("login")}
          className={cn(
            "h-9 flex-1 rounded-full text-xs font-semibold transition-colors",
            isLogin ? "bg-ink text-[#0b0d05]" : "text-muted hover:text-ink",
          )}
        >
          Intră în cont
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isLogin}
          onClick={() => setMode("register")}
          className={cn(
            "h-9 flex-1 rounded-full text-xs font-semibold transition-colors",
            !isLogin ? "bg-ink text-[#0b0d05]" : "text-muted hover:text-ink",
          )}
        >
          Cont nou
        </button>
      </div>

      <div className="mt-7">
        <h1 className="font-display text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.04em]">
          {isLogin ? "Bine ai revenit." : "Intră în joc."}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {isLogin
            ? "Misiunea te așteaptă. Nimeni nu a aflat ce ai avut de făcut până acum."
            : "Un nume, un email, o parolă. Atât ca să nu pierzi scorul când închizi telefonul."}
        </p>
      </div>

      <form
        action={isLogin ? loginFormAction : registerFormAction}
        className="mt-7 space-y-4"
      >
        {!isLogin ? (
          <div>
            <label htmlFor="username" className="field-label">
              Nume de jucător
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <input
                id="username"
                name="username"
                type="text"
                required
                minLength={3}
                maxLength={20}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="ex: rareșica"
                className="field pl-10"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-faint">
              Apare în clasament. Fără spații, 3–20 caractere. Trebuie să fie unic.
            </p>
          </div>
        ) : null}

        <div>
          <label htmlFor="email" className="field-label">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="tu@exemplu.ro"
              className="field pl-10"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="field-label">
            Parolă
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={isLogin ? undefined : 6}
              maxLength={72}
              autoComplete={isLogin ? "current-password" : "new-password"}
              placeholder={isLogin ? "Parola ta" : "Minim 6 caractere"}
              className="field px-11"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-faint transition-colors hover:bg-white/5 hover:text-ink"
              aria-label={showPassword ? "Ascunde parola" : "Arată parola"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {state.error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-[#ffb3bd]"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={pending || !hydrated}
          className="btn btn-primary btn-lg w-full"
          aria-busy={pending}
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {isLogin ? "Intru..." : "Îți fac contul..."}
            </>
          ) : (
            <>{isLogin ? "Intră în joc" : "Creează contul"}</>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-xs leading-relaxed text-faint">
        {isLogin
          ? "Ai uitat parola? Cere gazdei să ți-o reseteze din panoul de admin."
          : "Prin cont confirmi că ai 18+ și accepți regulile de bun simț."}
      </p>
    </div>
  );
}
