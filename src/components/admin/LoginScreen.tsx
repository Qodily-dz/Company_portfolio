"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { adminApi, ApiError, storeSession } from "./api";

const copy = {
  en: { workspace: "Qodily workspace", intro: "Sign in to manage the agency's work.", email: "Email", password: "Password", signIn: "Sign in", signingIn: "Signing in…", missing: "Enter your email and password.", failure: "Unable to sign in. Check your connection and try again.", show: "Show password", hide: "Hide password", language: "Language", private: "Private workspace", brand: "One place for projects, people, and delivery." },
  fr: { workspace: "Espace Qodily", intro: "Connectez-vous pour gérer le travail de l’agence.", email: "E-mail", password: "Mot de passe", signIn: "Se connecter", signingIn: "Connexion…", missing: "Saisissez votre e-mail et votre mot de passe.", failure: "Connexion impossible. Vérifiez votre connexion et réessayez.", show: "Afficher le mot de passe", hide: "Masquer le mot de passe", language: "Langue", private: "Espace privé", brand: "Projets, équipe et livraison au même endroit." },
  ar: { workspace: "مساحة عمل Qodily", intro: "سجّل الدخول لإدارة أعمال الوكالة.", email: "البريد الإلكتروني", password: "كلمة المرور", signIn: "تسجيل الدخول", signingIn: "جارٍ تسجيل الدخول…", missing: "أدخل بريدك الإلكتروني وكلمة المرور.", failure: "تعذر تسجيل الدخول. تحقق من الاتصال وحاول مجددًا.", show: "إظهار كلمة المرور", hide: "إخفاء كلمة المرور", language: "اللغة", private: "مساحة عمل خاصة", brand: "المشاريع والفريق والتسليم في مكان واحد." },
};

export function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const locale = useAdminLocale();
  const text = copy[locale];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    // The signed-out screen uses its own light palette. Do not inherit a
    // previous dashboard's dark custom properties after the session ends.
    document.documentElement.dataset.theme = "light";
    document.documentElement.style.colorScheme = "light";
  }, [locale]);

  function chooseLocale(next: "en" | "fr" | "ar") {
    window.localStorage.setItem("qodily-admin-locale", next);
    window.dispatchEvent(new Event("qodily-admin-locale-change"));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      setError(text.missing);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await adminApi.login(email, password);
      onSuccess();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : text.failure);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-[minmax(0,1fr)_minmax(420px,1fr)]">
      <aside className="relative hidden overflow-hidden bg-[#0b0b12] px-[clamp(2rem,7vw,7rem)] py-16 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="relative z-10"><Logo markClassName="h-8 w-auto text-white" /><p className="mt-3 text-xs tracking-wide text-white/60">{text.private}</p></div>
        <div className="relative z-10 max-w-lg"><span className="mb-5 inline-block h-1.5 w-12 rounded-full bg-[#fbbf24]" /><h2 className="text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[1.06] tracking-[-0.055em]">{text.brand}</h2></div>
        <span className="relative z-10 text-xs text-white/45">Qodily Dev Agency</span>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-52 -right-48 h-[36rem] w-[36rem] rounded-full border border-white/10 shadow-[0_0_0_5rem_rgba(41,35,140,.16),0_0_0_10rem_rgba(41,35,140,.08)]" />
      </aside>
      <div className="flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:px-[clamp(2rem,7vw,7rem)]">
      <div className="flex items-center justify-between gap-3"><div className="lg:hidden"><Logo markClassName="h-7 w-auto text-foreground" /></div><div className="ms-auto flex items-center gap-1" role="group" aria-label={text.language}>{(["en", "fr", "ar"] as const).map((item) => <button key={item} type="button" onClick={() => chooseLocale(item)} aria-pressed={locale === item} className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${locale === item ? "bg-accent text-white" : "text-muted hover:bg-secondary hover:text-foreground"}`}>{item === "ar" ? "ع" : item.toUpperCase()}</button>)}</div></div>
      <form
        onSubmit={submit}
        className="mx-auto my-auto w-full max-w-[420px] py-12"
      >
        <span className="mb-5 grid h-12 w-12 place-items-center rounded-xl border border-accent/25 bg-accent-dim text-accent-soft"><LockKeyhole size={20} aria-hidden="true" /></span>
        <h1 className="text-[clamp(1.65rem,4vw,2rem)] font-semibold tracking-[-0.04em] text-foreground">
          {text.workspace}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {text.intro}
        </p>

        <label className="mt-9 flex flex-col gap-2 text-xs font-medium text-foreground-soft">
          {text.email}
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-more focus:border-accent focus:ring-2 focus:ring-accent/15"
            placeholder="admin@qodily.dz"
          />
        </label>

        <div className="mt-5 flex flex-col gap-2 text-xs font-medium text-foreground-soft">
          <label htmlFor="admin-password">{text.password}</label>
          <span className="relative block">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-surface px-3 pe-11 text-sm text-foreground outline-none transition-colors placeholder:text-muted-more focus:border-accent focus:ring-2 focus:ring-accent/15"
            placeholder="••••••••"
          />
          <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? text.hide : text.show} title={showPassword ? text.hide : text.show} className="absolute inset-y-0 end-0 grid w-11 place-items-center text-muted hover:text-foreground">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </span>
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-lg border border-error/30 bg-error/10 px-3 py-2.5 text-xs leading-5 text-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-7 h-11 w-full rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? text.signingIn : text.signIn}
        </button>
      </form>
      <p className="text-center text-xs text-muted-more lg:text-end">© {new Date().getFullYear()} Qodily Dev Agency</p>
      </div>
    </div>
  );
}

// Re-export for page-level session bootstrapping.
export function bootstrapSession() {
  if (typeof window === "undefined") return;
  const token = window.localStorage.getItem("qodily-admin:token");
  if (!token) storeSession(null, null);
}
