"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { getMainNav } from "@/lib/navigation";
import { useTranslations, useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Studio Editorial Header — airy, borderless at the top, translucent with a
 * single 1px hairline when scrolled, and smart hide-on-scroll-down /
 * reveal-on-scroll-up behavior so content breathes while reading.
 */
export function Header({ editorial = false }: { editorial?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastYRef = useRef(0);
  const pathname = usePathname();
  const dict = useTranslations();
  const locale = useLocale();
  const navItems = getMainNav(dict, locale);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (y <= 80) {
        setHidden(false);
      } else if (y > lastYRef.current + 6) {
        setHidden(true);
      } else if (y < lastYRef.current - 6) {
        setHidden(false);
      }
      lastYRef.current = y;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[2000] focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {dict.common.skipToContent}
      </a>

      <motion.header
        initial={false}
        animate={{ y: hidden && !reduced ? "-100%" : "0%" }}
        transition={{ duration: reduced ? 0 : 0.28, ease: EASE }}
        className={cn(
          "fixed inset-x-0 top-0 z-[1800] h-[var(--header-height)] transition-[background-color,border-color,backdrop-filter] duration-300",
          scrolled
            ? "border-b border-border bg-background/90 backdrop-blur-md"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-6 px-6 md:px-8 lg:px-12">
          <Link href={`/${locale}`} className="shrink-0" aria-label="Qodily-dz">
            <Logo
              showWordmark={true}
              markClassName="h-6 w-auto"
              className="gap-2.5"
            />
          </Link>

          <nav
            className="hidden items-center gap-7 lg:flex"
            aria-label={dict.common.mainNav}
          >
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== `/${locale}` && pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative py-1 text-sm font-medium tracking-[-0.01em] transition-colors",
                    isActive
                      ? "text-foreground"
                      : "text-muted hover:text-foreground",
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden
                      className="absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 bg-accent"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            {!editorial && <ThemeToggle />}
            <LanguageSwitcher className="header-language" />

            <Link
              href={`/${locale}/contact`}
              className={cn(
                "group hidden h-9 items-center gap-2 px-4 text-xs font-semibold tracking-[-0.01em] transition-colors sm:inline-flex",
                editorial ? "rounded-none" : "rounded-full",
                "bg-foreground text-background hover:bg-accent",
              )}
            >
              <span>{dict.hero.premiumCta1}</span>
              <span
                aria-hidden
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5"
              >
                ↗
              </span>
            </Link>

            <MobileMenu />
          </div>
        </div>
      </motion.header>
    </>
  );
}
