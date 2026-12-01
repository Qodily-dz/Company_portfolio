"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { UnderlineFollow } from "@/components/interactions";
import { getMainNav } from "@/lib/navigation";
import { useTranslations, useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Landing-page header — two quiet states.
 *
 * TOP (scrollY <= 48): full-height (88px) transparent bar integrated with the
 * hero — full logo, text nav, language dropdown, START A PROJECT → CTA.
 *
 * SCROLLED: a compact dark brand rail with the same logo, section anchors,
 * language switcher, and one clear project CTA.
 */

export function Header({ editorial = false }: { editorial?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const dict = useTranslations();
  const locale = useLocale();
  const navItems = getMainNav(dict, locale);

  useEffect(() => {
    const onScroll = () => {
      const past = window.scrollY > 48;
      setScrolled((prev) => (prev === past ? prev : past));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dur = prefersReducedMotion ? 0 : 0.4;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {dict.common.skipToContent}
      </a>

      <motion.header
        initial={false}
        animate={{
          height: scrolled ? 64 : "var(--header-height)",
          /* Slight inset when scrolled, but keep it essentially full width. */
          left: scrolled ? "max(0.75rem, env(safe-area-inset-left))" : "0px",
          right: scrolled ? "max(0.75rem, env(safe-area-inset-right))" : "0px",
          top: scrolled ? "max(0.5rem, env(safe-area-inset-top))" : "0px",
          borderRadius: scrolled ? 20 : 0,
          backgroundColor: scrolled ? "var(--theme-header-bg)" : "transparent",
          boxShadow: scrolled
            ? "var(--theme-header-shadow)"
            : "0 0 0 rgba(0,0,0,0)",
          borderColor: scrolled ? "var(--theme-header-border)" : "transparent",
        }}
        transition={{ duration: dur, ease: EASE }}
        className={cn(
          "fixed inset-x-0 top-0 z-[1800] border",
          "transition-[backdrop-filter] duration-500",
          scrolled ? "backdrop-blur-xl" : "backdrop-blur-none",
        )}
      >
        <div
          className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 md:px-8 lg:px-12"
        >
          {/* LEFT — logo stays FULL, never icon-only or cropped */}
          <Link href={`/${locale}`} className="shrink-0" aria-label="Qodily-dz">
            <motion.span
              animate={{ scale: scrolled ? 0.9 : 1 }}
              transition={{ duration: dur, ease: EASE }}
              className="flex origin-left items-center"
            >
              <Logo
                showWordmark={true}
                markClassName={scrolled ? "h-6 w-auto" : "h-7 w-auto"}
                className={scrolled ? "gap-2" : "gap-2.5"}
              />
            </motion.span>
          </Link>

          {/* CENTER — nav links */}
          <nav
            className="hidden items-center lg:flex"
            aria-label={dict.common.mainNav}
          >
            {navItems.map((item) => (
              <UnderlineFollow
                key={item.href}
                href={item.href}
                className={cn(
                  "font-medium transition-colors hover:text-foreground hover:-translate-y-px",
                  scrolled
                    ? "px-3 py-1 text-[13px] text-foreground-soft"
                    : "px-3.5 py-1.5 text-sm text-muted",
                )}
              >
                {item.label}
              </UnderlineFollow>
            ))}
          </nav>

          {/* RIGHT — language + CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {!editorial && <ThemeToggle />}
            <LanguageSwitcher className="header-language" />

            <motion.div
              animate={{ scale: scrolled ? 0.94 : 1 }}
              transition={{ duration: dur, ease: EASE }}
              className="hidden sm:block"
            >
              <Link
                href={`/${locale}/contact`}
                className={cn(
                  "group inline-flex items-center gap-2 transition-all duration-300",
                  editorial ? "rounded-none" : "rounded-full",
                  scrolled
                    ? "h-9 px-5 text-xs font-semibold bg-foreground text-background hover:bg-foreground-soft"
                    : "h-10 px-6 text-sm font-medium border border-border-strong text-foreground hover:border-accent hover:text-accent-soft",
                )}
              >
                <span>{dict.nav.startAProject}</span>
                <span
                  aria-hidden
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            </motion.div>

            <MobileMenu />
          </div>
        </div>
      </motion.header>
    </>
  );
}
