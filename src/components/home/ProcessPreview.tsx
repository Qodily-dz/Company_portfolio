"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Container } from "@/components/layout";
import { SectionLabel } from "@/components/ui";
import { useLocale, useTranslations } from "@/lib/i18n";

const EASE = [0.16, 1, 0.3, 1] as const;

export function ProcessPreview() {
  const dict = useTranslations();
  const locale = useLocale();
  const reduced = useReducedMotion();

  return (
    <section id="process" className="border-t border-border bg-background py-24 md:py-32 lg:py-40" aria-label={dict.pages.home.processLabel}>
      <Container size="xl">
        <div className="grid gap-16 lg:grid-cols-[minmax(300px,0.8fr)_minmax(0,2.2fr)] lg:gap-20">
          <div>
            <SectionLabel>04 / {dict.pages.home.processLabel}</SectionLabel>
            <h2 className="mt-7 max-w-[7ch] text-[clamp(3.5rem,6vw,6.8rem)] font-medium leading-[0.86] tracking-[-0.075em] text-foreground">
              {dict.pages.home.processHeading}
            </h2>
            <Link href={`/${locale}/process`} className="group mt-12 inline-flex items-center gap-2 border-b border-border pb-3 text-xs uppercase tracking-[0.18em] text-foreground transition-colors hover:border-accent hover:text-accent-soft">
              {dict.pages.home.exploreProcess}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">↗</span>
            </Link>
          </div>

          <ol className="grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
            {dict.pages.home.processEntries.map((stage, index, entries) => (
              <motion.li
                key={stage.num}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : index * 0.08, ease: EASE }}
                className="relative border-s border-border py-7 ps-5 first:border-t sm:first:border-t-0 lg:border-s lg:py-0 lg:ps-6 lg:first:border-s-0 lg:first:ps-0"
              >
                <span className="absolute -start-[5px] top-0 size-2.5 rounded-full border border-accent bg-background lg:start-0 lg:-translate-x-1/2" aria-hidden />
                {index < entries.length - 1 && <span className="absolute start-0 top-[5px] hidden h-px w-full bg-border lg:block" aria-hidden />}
                <div className="relative">
                  <span className="font-mono text-xs tracking-[0.18em] text-accent">{stage.num}</span>
                  <h3 className="mt-12 text-xl font-medium tracking-[-0.035em] text-foreground">{stage.title}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-muted-less">{stage.description}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
