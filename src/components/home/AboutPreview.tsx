"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Container } from "@/components/layout";
import { SectionLabel } from "@/components/ui";
import { useLocale, useTranslations } from "@/lib/i18n";

const EASE = [0.16, 1, 0.3, 1] as const;

export function AboutPreview() {
  const dict = useTranslations();
  const locale = useLocale();
  const reduced = useReducedMotion();

  return (
    <section id="about" className="border-t border-border bg-secondary py-24 text-foreground md:py-32 lg:py-40" aria-label={dict.pages.home.aboutLabel}>
      <Container size="xl">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)] lg:gap-28">
          <div>
            <SectionLabel>05 / {dict.pages.home.aboutLabel}</SectionLabel>
            <h2 className="mt-7 max-w-[8ch] text-[clamp(3.5rem,6vw,6.8rem)] font-medium leading-[0.86] tracking-[-0.075em]">
              {dict.pages.home.aboutHeading}
            </h2>
          </div>
          <div>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-less">{dict.pages.home.aboutBody}</p>
            <Link href={`/${locale}/about`} className="group mt-10 inline-flex items-center gap-2 border-b border-accent/50 pb-3 text-xs uppercase tracking-[0.18em] text-accent-soft transition-colors hover:border-accent hover:text-foreground">
              {dict.pages.home.exploreAbout}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">↗</span>
            </Link>
          </div>
        </div>

        <div className="mt-24 grid border-t border-border md:grid-cols-3">
          {dict.pages.home.aboutStrengths.map((strength, index) => (
            <motion.article
              key={strength.title}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : index * 0.08, ease: EASE }}
              className="border-b border-border py-8 md:border-b-0 md:border-s md:px-7 md:first:border-s-0 md:first:ps-0"
            >
              <span className="font-mono text-xs tracking-[0.18em] text-muted-more">0{index + 1}</span>
              <h3 className="mt-12 text-2xl font-medium tracking-[-0.04em] text-foreground">{strength.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-less">{strength.description}</p>
            </motion.article>
          ))}
        </div>
      </Container>
    </section>
  );
}
