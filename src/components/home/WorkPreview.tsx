"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Container } from "@/components/layout";
import { Button, SectionLabel } from "@/components/ui";
import { FEATURED_PROJECT_IDS, PROJECTS } from "@/lib/work";
import { useLocale, useTranslations } from "@/lib/i18n";

const FEATURED = FEATURED_PROJECT_IDS.map((id) => PROJECTS.find((project) => project.id === id)).filter(
  (project): project is (typeof PROJECTS)[number] => Boolean(project),
);
const EASE = [0.16, 1, 0.3, 1] as const;

export function WorkPreview() {
  const dict = useTranslations();
  const locale = useLocale();
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const project = FEATURED[activeIndex] ?? FEATURED[0];
  const translated = dict.projects[project.id];
  const title = translated?.title ?? project.title;
  const category = translated?.category ?? project.category;
  const summary = translated?.summary ?? project.summary;
  const image = project.gallery?.[0]?.url ?? `/work/${project.id}.png`;
  const move = (direction: -1 | 1) => setActiveIndex((current) => (current + direction + FEATURED.length) % FEATURED.length);

  return (
    <section id="work" className="qodily-section-surface border-t border-border py-20 md:py-28 lg:py-32" aria-label={dict.pages.home.workLabel}>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel>{dict.pages.home.workLabel}</SectionLabel>
            <h2 className="mt-6 text-[clamp(3rem,7vw,6.25rem)] font-medium leading-[0.9] tracking-[-0.07em] text-foreground lg:whitespace-nowrap">{dict.work.heading1} <span className="text-accent">{dict.work.heading2}</span></h2>
          </div>
          <Button href={`/${locale}/work`} variant="outline" size="md">{dict.pages.home.exploreWork}<span aria-hidden>↗</span></Button>
        </div>

        <div className="mt-16 grid overflow-hidden border-y border-border lg:grid-cols-[0.38fr_0.62fr]">
          <div className="flex flex-col justify-between border-b border-border py-8 lg:border-b-0 lg:border-e lg:py-12 lg:pe-12">
            <div>
              <p className="font-mono text-xs tracking-[0.18em] text-accent">{String(activeIndex + 1).padStart(2, "0")} / 0{FEATURED.length}</p>
              <p className="mt-10 font-mono text-xs uppercase tracking-[0.16em] text-muted-more">{category}</p>
              <h3 className="mt-4 text-[clamp(2rem,4vw,4.25rem)] font-medium leading-[0.95] tracking-[-0.05em] text-foreground">{title}</h3>
              <p className="mt-6 max-w-md text-base leading-relaxed text-muted-less">{summary}</p>
              <Link href={`/${locale}/work/${project.id}`} className="group mt-8 inline-flex items-center gap-2 border-b border-border pb-2 text-xs uppercase tracking-[0.16em] text-foreground transition-colors hover:border-accent hover:text-accent">{dict.work.viewCase}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">↗</span></Link>
            </div>
            <div className="mt-12 flex gap-2" aria-label={dict.pages.home.workLabel}>
              <button type="button" onClick={() => move(-1)} className="flex size-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" aria-label="Previous project">←</button>
              <button type="button" onClick={() => move(1)} className="flex size-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" aria-label="Next project">→</button>
            </div>
          </div>
          <div className="relative min-h-[22rem] overflow-hidden bg-surface sm:min-h-[30rem] lg:min-h-[34rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={project.id} initial={reduced ? { opacity: 0 } : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduced ? { opacity: 0 } : { opacity: 0, x: -24 }} transition={{ duration: reduced ? 0 : 0.45, ease: EASE }} className="absolute inset-0">
                <Image src={image} alt={`${title} interface`} fill sizes="(max-width: 1024px) 100vw, 60vw" priority={activeIndex === 0} className="object-cover object-top" />
                <div className="qodily-project-image-overlay absolute inset-0" aria-hidden />
              </motion.div>
            </AnimatePresence>
            <div className="qodily-project-image-frame pointer-events-none absolute inset-5 sm:inset-8" aria-hidden />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Featured projects">
          {FEATURED.map((item, index) => <button key={item.id} type="button" role="tab" aria-selected={activeIndex === index} onClick={() => setActiveIndex(index)} className={`border-b px-2 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${activeIndex === index ? "border-accent text-accent" : "border-transparent text-muted-more hover:text-foreground"}`}>{String(index + 1).padStart(2, "0")} {dict.projects[item.id]?.title ?? item.title}</button>)}
        </div>
      </Container>
    </section>
  );
}
