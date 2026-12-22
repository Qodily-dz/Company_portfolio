"use client";

import Link from "next/link";
import { Container } from "@/components/layout";
import { useLocale, useTranslations } from "@/lib/i18n";
import type { SiteTranslation } from "@/lib/site-content";

/**
 * About page — a reading-led expression of the Qodily editorial system.
 * The page uses rules, alignment and scale to create hierarchy; content does
 * the visual work instead of gradients or a grid of decorative cards.
 */
export function AboutPage({ content }: { content?: SiteTranslation }) {
  const dict = useTranslations();
  const locale = useLocale();

  return (
    <div aria-labelledby="about-page-title" className="overflow-hidden bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-border bg-background py-20 sm:py-28 md:py-36">
        <div className="precision-hero__grid" aria-hidden />
        <Container className="relative z-10">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(16rem,0.75fr)] lg:gap-24">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-accent">
                01 / {dict.pages.about.title}
              </p>
              <h1
                id="about-page-title"
                className="mt-7 max-w-5xl font-display text-[clamp(3rem,8vw,7.5rem)] font-medium leading-[0.9] tracking-[-0.065em] text-foreground"
              >
                {dict.about.headingLines[0]}
                <span className="block">{dict.about.headingLines[1]}</span>
                <span className="block text-accent">{dict.about.headingLines[2]}</span>
              </h1>
            </div>

            <div className="flex flex-col justify-end lg:pb-2">
              <p className="max-w-md text-lg leading-relaxed text-muted">
                {content?.description || dict.pages.about.intro}
              </p>
              <div className="mt-10 border-t border-border pt-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-more">
                  {dict.about.disciplinesIntro}
                </p>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium text-foreground">
                  {Object.values(dict.pillars).map((pillar, index) => (
                    <span key={pillar} className="inline-flex items-center gap-4">
                      {index > 0 && <span className="text-accent" aria-hidden>+</span>}
                      {pillar}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-border py-20 sm:py-24 md:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(12rem,0.34fr)_minmax(0,1fr)] lg:gap-24">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">02 / {dict.pages.about.storyHeading}</p>
              <p className="mt-5 max-w-[14rem] text-sm leading-relaxed text-muted-more">{content?.description || dict.about.body}</p>
            </div>
            <div className="max-w-3xl">
              {dict.pages.about.story.map((paragraph, index) => (
                <p
                  key={paragraph}
                  className={`text-[clamp(1.35rem,2.6vw,2.35rem)] leading-[1.15] tracking-[-0.035em] text-foreground ${index > 0 ? "mt-10 border-t border-border pt-10" : ""}`}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-border py-20 sm:py-24 md:py-32">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.34fr_1fr] lg:gap-24">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">03 / {dict.about.vision}</p>
              <p className="mt-5 max-w-[12rem] text-sm leading-relaxed text-muted-more">{dict.pages.about.intro}</p>
            </div>
            <div className="grid border-t border-border md:grid-cols-2">
              <article className="border-b border-border py-8 md:border-b-0 md:border-e md:pe-12 md:py-10">
                <h2 className="font-display text-4xl font-medium tracking-[-0.05em] text-accent sm:text-5xl">{dict.about.vision}</h2>
                <p className="mt-8 max-w-lg text-xl leading-relaxed text-foreground">{dict.about.visionText}</p>
              </article>
              <article className="py-8 md:ps-12 md:py-10">
                <h2 className="font-display text-4xl font-medium tracking-[-0.05em] text-foreground sm:text-5xl">{dict.about.mission}</h2>
                <p className="mt-8 max-w-lg text-xl leading-relaxed text-muted">{dict.about.missionText}</p>
              </article>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-border py-20 sm:py-24 md:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.34fr_1fr] lg:gap-24">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">04 / {dict.pages.about.approachHeading}</p>
              <h2 className="mt-5 max-w-xs font-display text-4xl font-medium leading-[0.95] tracking-[-0.055em] text-foreground sm:text-5xl">
                {dict.pages.about.approachHeading}
              </h2>
            </div>
            <div className="border-t border-border">
              {dict.pages.about.approach.map((item, index) => (
                <div key={item} className="grid gap-4 border-b border-border py-7 md:grid-cols-[5rem_1fr] md:gap-8 md:py-9">
                  <span className="font-mono text-xs text-accent">0{index + 1}</span>
                  <p className="max-w-2xl text-xl leading-relaxed text-foreground">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-border py-20 sm:py-24 md:py-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.34fr_1fr] lg:gap-24">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">05 / {dict.about.values}</p>
              <h2 className="mt-5 font-display text-4xl font-medium leading-[0.95] tracking-[-0.055em] text-foreground sm:text-5xl">{dict.about.values}</h2>
            </div>
            <div className="border-t border-border">
              {dict.about.valuesList.map((value, index) => (
                <div key={value.name} className="grid gap-4 border-b border-border py-7 md:grid-cols-[5rem_minmax(11rem,0.7fr)_1fr] md:items-baseline md:gap-8 md:py-9">
                  <span className="font-mono text-xs text-accent">0{index + 1}</span>
                  <h3 className="font-display text-3xl font-medium tracking-[-0.045em] text-foreground sm:text-4xl">{value.name}</h3>
                  <p className="max-w-xl text-base leading-relaxed text-muted">{value.meaning}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-[#201A8B] py-16 text-white sm:py-20 md:py-24">
        <Container>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/70">06 / {dict.pages.home.finalCtaLabel}</p>
              <h2 className="mt-5 max-w-2xl font-display text-[clamp(2.5rem,6vw,5rem)] font-medium leading-[0.92] tracking-[-0.06em]">{dict.pages.home.finalCtaHeading}</h2>
            </div>
            <Link
              href={`/${locale}/contact`}
              className="inline-flex w-fit items-center gap-4 border border-white bg-white px-5 py-3 text-sm font-semibold text-[#201A8B] transition-colors hover:bg-transparent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {dict.pages.home.startProject}
              <span aria-hidden>↗</span>
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
