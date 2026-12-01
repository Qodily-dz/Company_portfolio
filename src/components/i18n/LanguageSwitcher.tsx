"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { locales, localeNames, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { useLocale, useTranslations } from "@/lib/i18n";

/**
 * LanguageSwitcher — a single dropdown.
 * Displays the active locale (e.g. "EN ▾") and opens a small menu with
 * EN / FR / AR. Works the same on desktop and mobile, honours reduced motion,
 * and closes on Escape / outside click.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const currentLocale = useLocale();
  const dict = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  function getLocalePath(locale: Locale): string {
    const segments = pathname.split("/");
    const first = segments[1];
    if (first && (locales as readonly string[]).includes(first)) {
      segments[1] = locale;
    } else {
      segments.splice(1, 0, locale);
    }
    const joined = segments.join("/");
    return joined === `/${locale}` ? `/${locale}` : joined;
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={cn("relative inline-block", className)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={dict.common.language}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 px-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors",
          "text-muted hover:text-foreground"
        )}
      >
        {localeNames[currentLocale]}
        <svg
          viewBox="0 0 12 12"
          className={cn(
            "h-2.5 w-2.5 transition-transform duration-200",
            open && "rotate-180"
          )}
          fill="none"
          aria-hidden
        >
          <path
            d="M2 4l4 4 4-4"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={dict.common.language}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: reduced ? 0 : 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="absolute end-0 top-full z-[2000] mt-1.5 w-28 overflow-hidden border border-border bg-white p-1 shadow-sm"
          >
            {locales.map((locale) => {
              const isActive = locale === currentLocale;
              return (
                <Link
                  key={locale}
                  href={getLocalePath(locale)}
                  role="menuitem"
                  scroll={false}
                  lang={locale}
                  onClick={() => setOpen(false)}
                  aria-label={`Switch to ${localeNames[locale]}`}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors",
                    isActive
                      ? "bg-background text-accent"
                      : "text-muted hover:bg-background hover:text-foreground"
                  )}
                >
                  {localeNames[locale]}
                  {isActive && (
                    <span aria-hidden className="size-1.5 bg-accent" />
                  )}
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
