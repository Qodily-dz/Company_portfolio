"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Container } from "@/components/layout";
import { Button, SectionLabel } from "@/components/ui";
import { useLocale, useTranslations } from "@/lib/i18n";

export function FinalCta() {
  const dict = useTranslations();
  const locale = useLocale();
  const reduced = useReducedMotion();

  return (
    <section className="border-t border-border bg-background py-28 md:py-40" aria-label={dict.pages.home.finalCtaLabel}>
      <Container>
        <motion.div initial={reduced ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: reduced ? 0 : 0.65 }} className="max-w-5xl">
          <SectionLabel>{dict.pages.home.finalCtaLabel}</SectionLabel>
          <h2 className="mt-7 max-w-4xl text-[clamp(3rem,8vw,8rem)] font-medium leading-[0.88] tracking-[-0.07em] text-foreground">{dict.pages.home.finalCtaHeading}</h2>
          <div className="mt-10 flex flex-col items-start justify-between gap-8 border-t border-border pt-8 sm:flex-row sm:items-end"><p className="max-w-md text-lg leading-relaxed text-muted-less">{dict.pages.home.finalCtaBody}</p><Button href={`/${locale}/contact`} size="lg">{dict.pages.home.startProject}<span aria-hidden>↗</span></Button></div>
        </motion.div>
      </Container>
    </section>
  );
}
