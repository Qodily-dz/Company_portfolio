"use client";

import Link from "next/link";
import { Container } from "@/components/layout";
import { SectionLabel } from "@/components/ui";
import { useLocale, useTranslations } from "@/lib/i18n";

export function ServicesPreview() {
  const dict = useTranslations();
  const locale = useLocale();

  return (
    <section id="services" className="border-t border-border bg-background py-24 md:py-32 lg:py-40" aria-label={dict.pages.home.servicesLabel}>
      <Container size="xl">
        <div className="grid gap-14 lg:grid-cols-[minmax(330px,0.95fr)_minmax(0,2.05fr)] lg:gap-16">
          <div>
            <SectionLabel>02 / {dict.pages.home.servicesLabel}</SectionLabel>
            <h2 className="mt-7 max-w-[8ch] text-[clamp(3.2rem,5vw,5.6rem)] font-medium leading-[0.86] tracking-[-0.075em] text-foreground">
              {dict.pages.home.servicesLabel}
            </h2>
          </div>
          <div className="grid border-t border-border lg:grid-cols-4 lg:border-t-0">
            {dict.pages.home.serviceEntries.map((entry, index) => (
              <Link
                key={entry.title}
                href={`/${locale}${entry.href}`}
                className="group relative border-b border-border py-7 transition-colors focus-visible:bg-secondary/50 focus-visible:outline-none sm:px-5 lg:border-b-0 lg:border-s lg:py-3 lg:first:ps-0"
              >
                <span className="flex items-center justify-between font-mono text-xs tracking-[0.18em] text-muted-more">
                  {String(index + 1).padStart(2, "0")}
                  <span className="text-accent transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden>↗</span>
                </span>
                <h3 className="mt-12 min-h-14 text-xl font-medium leading-tight tracking-[-0.035em] text-foreground transition-colors group-hover:text-accent-soft">
                  {entry.title}
                </h3>
                <p className="mt-5 text-sm leading-relaxed text-muted-less">{entry.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
