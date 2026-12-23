"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "@/lib/i18n";
import { siteConfig } from "@/config/site";
import { FEATURED_PROJECT_IDS, PROJECTS, getProjectBySlug, type Project } from "@/lib/work";
import type { SiteTranslation } from "@/lib/site-content";
import { ARTICLES, type Article } from "@/lib/insights";
import { FaqSection } from "@/components/sections/faq/FaqSection";

const FEATURED_IDS = FEATURED_PROJECT_IDS;

export function PrecisionHome({ content, contactEmail, featuredProjects = [], articles = ARTICLES }: { content?: SiteTranslation; contactEmail?: string; featuredProjects?: Project[]; articles?: Article[] }) {
  const dict = useTranslations();
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const staticFeatured = PROJECTS.filter((project) =>
    (FEATURED_IDS as readonly string[]).includes(project.id),
  );
  const featured = featuredProjects.length ? featuredProjects : staticFeatured;
  const solutions = dict.transformation.rows.slice(0, 3);
  const capabilities = dict.servicesData.pillars.slice(0, 3);
  const approach = dict.process.stages.slice(0, 4);

  const reveal = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-10%" },
    transition: { duration: reduceMotion ? 0 : 0.7, ease: [0.16, 1, 0.3, 1] },
  } as const;

  const heroReveal = (delay = 0) => ({
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduceMotion ? 0 : 0.75, delay: reduceMotion ? 0 : delay, ease: [0.16, 1, 0.3, 1] },
  }) as const;

  return (
    <div className="precision-home">
      <section className="precision-hero" aria-labelledby="precision-hero-title">
        <div className="precision-hero__grid" aria-hidden />
        <div className="precision-hero__inner">
          <motion.div className="precision-hero__copy" {...heroReveal(0)}>
            <p className="precision-hero__kicker">
              <span className="precision-hero__kicker-index">00</span>
              <span>{content?.tagline || dict.hero.premiumEyebrow}</span>
            </p>
            <h1 id="precision-hero-title">
              {content?.heroTitle || <>{dict.hero.premiumHeadline1}<br />{dict.hero.premiumHeadline2}<br /><span className="precision-hero__headline-accent">{dict.hero.premiumHeadlineAccent}</span></>}
            </h1>
            <p className="precision-hero__lede">{content?.heroDescription || dict.hero.premiumSupporting}</p>
            <div className="precision-actions">
              <Link className="precision-button precision-button--dark" href={`/${locale}/contact`}>
                {dict.hero.premiumCta1}
                <span className="precision-link-mark" aria-hidden />
              </Link>
              <Link className="precision-text-link" href={`/${locale}/work`}>
                {dict.hero.premiumCta2}
                <span className="precision-link-mark" aria-hidden />
              </Link>
            </div>
          </motion.div>

          <motion.div
            className="precision-hero__visual"
            {...heroReveal(0.1)}
          >
            <div className="precision-hero__layers" role="img" aria-label="Qodily operating system layers">
              <div className="precision-hero__layers-header" aria-hidden="true">
                <span>QODILY SYSTEM MAP</span>
                <span>01 — 03</span>
              </div>
              <div className="precision-hero__layers-media">
                <Image
                  src="/brand/qodily-system-map-transparent.png"
                  alt="Annotated isometric map of Qodily's Build, Design, and Grow operating system layers"
                  fill
                  priority
                  quality={92}
                  sizes="(max-width: 900px) 100vw, 55vw"
                />
              </div>
              <div className="precision-hero__layers-footer" aria-hidden="true">
                <span>ONE CONNECTED SYSTEM</span>
                <span>BUILD · DESIGN · GROW</span>
              </div>
            </div>
          </motion.div>
        </div>
        <a className="precision-scroll-cue" href="#work">
          <span>{dict.pages.home.exploreWork}</span>
          <span className="precision-scroll-cue__line" aria-hidden />
        </a>
      </section>

      <section className="precision-section precision-section--solutions" aria-labelledby="solutions-title">
        <div className="precision-section__inner">
          <motion.div className="precision-section__intro" {...reveal}>
            <p className="precision-section__index">{dict.transformation.label}</p>
            <h2 id="solutions-title">{dict.transformation.heading1}<br />{dict.transformation.heading2Accent} {dict.transformation.heading2Rest}</h2>
            <p className="precision-section__body">{dict.transformation.body}</p>
          </motion.div>
          <motion.div className="precision-solutions" {...reveal} transition={{ ...reveal.transition, delay: 0.08 }}>
            {solutions.map((solution, index) => (
              <div className="precision-solution" key={solution.from}>
                <span className="precision-solution__index">0{index + 1}</span>
                <div className="precision-solution__copy">
                  <span>{solution.from}</span>
                  <strong>{solution.to}</strong>
                </div>
                <span className="precision-solution__mark" aria-hidden>↗</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="work" className="precision-section precision-section--work" aria-labelledby="work-title">
        <div className="precision-section__inner">
          <motion.div className="precision-section__heading-row" {...reveal}>
            <div>
              <p className="precision-section__index">{dict.pages.home.workLabel}</p>
              <h2 id="work-title">{dict.work.sections.productionTitle}</h2>
            </div>
            <p className="precision-section__aside">{dict.work.sections.productionBody}</p>
          </motion.div>
          <div className="precision-work-list">
            {featured.map((project, index) => {
              const translated = dict.projects[project.id];
              const title = translated?.title ?? project.title;
              const summary = translated?.summary ?? project.summary;
              const category = translated?.category ?? project.category;
              const status = project.isProduction ? dict.work.production : dict.work.concept;
              const image = project.gallery?.[0]?.url ?? (getProjectBySlug(project.id) ? `/work/${project.id}.png` : null);
              return (
                <motion.article className={`precision-work-item precision-work-item--${index + 1}`} key={project.id} {...reveal} transition={{ ...reveal.transition, delay: index * 0.08 }}>
                  <Link href={`/${locale}/work/${project.id}`} className="precision-work-item__link">
                    <div className="precision-work-item__media">
                      {image ? <Image src={image} unoptimized={image.startsWith("http")} alt={`${title} — ${dict.work.gallery}`} fill quality={88} sizes="(max-width: 900px) 100vw, 52vw" /> : <span className="grid h-full place-items-center bg-[#141323] p-6 text-center text-xl font-semibold text-white">{title}</span>}
                      <div className="precision-work-item__cut" aria-hidden />
                      <span className="precision-work-item__number">0{index + 1}</span>
                    </div>
                    <div className="precision-work-item__meta">
                      <div>
                        <p>{status} · {category}</p>
                        <h3>{title}</h3>
                      </div>
                      <p className="precision-work-item__summary">{summary}</p>
                      <span className="precision-work-item__open">{dict.work.openCase} <span className="precision-link-mark" aria-hidden /></span>
                    </div>
                  </Link>
                </motion.article>
              );
            })}
          </div>
          <Link className="precision-text-link precision-text-link--indigo" href={`/${locale}/work`}>
            {dict.pages.home.exploreWork} <span className="precision-link-mark" aria-hidden />
          </Link>
        </div>
      </section>

      <section id="services" className="precision-section precision-section--capabilities" aria-labelledby="capabilities-title">
        <div className="precision-section__inner">
          <motion.div className="precision-section__heading-row" {...reveal}>
            <div>
              <p className="precision-section__index">{dict.pages.home.servicesLabel}</p>
              <h2 id="capabilities-title">{dict.services.heading1}<br />{dict.services.heading2Accent}</h2>
            </div>
            <p className="precision-section__aside">{dict.pages.services.intro}</p>
          </motion.div>
          <div className="precision-capability-list">
            {capabilities.map((capability, index) => (
              <motion.div className="precision-capability" key={capability.label} {...reveal} transition={{ ...reveal.transition, delay: index * 0.08 }}>
                <span className="precision-capability__detail">0{index + 1} / {capability.tagline}</span>
                <h3>{capability.label}</h3>
                <p>{capability.lede}</p>
                <Link href={`/${locale}/services#${["build", "design", "grow"][index]}`} aria-label={`${dict.pages.home.exploreServices}: ${capability.label}`}>
                  {dict.pages.home.exploreServices} <span className="precision-link-mark" aria-hidden />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="process" className="precision-section precision-section--approach" aria-labelledby="approach-title">
        <div className="precision-section__inner">
          <motion.div className="precision-section__heading-row" {...reveal}>
            <div>
              <p className="precision-section__index">{dict.pages.home.processLabel}</p>
              <h2 id="approach-title">{dict.process.heading1}<br />{dict.process.heading2}</h2>
            </div>
            <p className="precision-section__aside">{dict.process.subtitle}</p>
          </motion.div>
          <div className="precision-approach-list">
            {approach.map((stage, index) => (
              <motion.div className="precision-approach" key={stage.id} {...reveal} transition={{ ...reveal.transition, delay: index * 0.06 }}>
                <span className="precision-approach__number">{stage.num}</span>
                <h3>{stage.title}</h3>
                <p>{stage.desc}</p>
              </motion.div>
            ))}
          </div>
          <Link className="precision-text-link precision-text-link--indigo" href={`/${locale}/process`}>
            {dict.pages.home.exploreProcess} <span className="precision-link-mark" aria-hidden />
          </Link>
        </div>
      </section>

      <section id="about" className="precision-section precision-section--about" aria-labelledby="about-title">
        <div className="precision-section__inner precision-about">
          <motion.div {...reveal}>
            <p className="precision-section__index">{dict.pages.home.aboutLabel}</p>
            <h2 id="about-title">{dict.pages.home.aboutHeading}</h2>
          </motion.div>
          <motion.div className="precision-about__copy" {...reveal} transition={{ ...reveal.transition, delay: 0.08 }}>
            <p>{dict.pages.home.aboutBody}</p>
            <p>{content?.description || dict.pages.about.intro}</p>
            <Link className="precision-text-link precision-text-link--indigo" href={`/${locale}/about`}>
              {dict.pages.home.exploreAbout} <span className="precision-link-mark" aria-hidden />
            </Link>
          </motion.div>
        </div>
      </section>

      <section id="insights" className="precision-section bg-[#f7f7f9]" aria-labelledby="insights-home-title">
        <div className="precision-section__inner">
          <motion.div className="precision-section__heading-row" {...reveal}>
            <div>
              <p className="precision-section__index">{dict.insights.label}</p>
              <h2 id="insights-home-title">{dict.insights.heading1}<br />{dict.insights.heading2}</h2>
            </div>
            <p className="precision-section__aside">{dict.insights.note}</p>
          </motion.div>

          <div className="mt-16 border-t border-border-strong">
            {articles.slice(0, 3).map((article, index) => {
              const translated = dict.articles[article.slug];
              const title = translated?.title ?? article.title;
              const summary = translated?.summary ?? article.summary;
              const category = dict.insights.categories[article.category] ?? article.category;
              return (
                <motion.article
                  key={article.slug}
                  className="border-b border-border"
                  {...reveal}
                  transition={{ ...reveal.transition, delay: index * 0.06 }}
                >
                  <Link
                    href={`/${locale}/insights/${article.slug}`}
                    className="group grid gap-4 py-7 no-underline md:grid-cols-[3.5rem_minmax(8rem,0.22fr)_minmax(0,1fr)_auto] md:items-baseline md:gap-6 md:py-8"
                  >
                    <span className="font-mono text-xs tabular-nums text-accent">0{index + 1}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-more">
                      {category}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold tracking-[-0.04em] text-foreground transition-colors group-hover:text-accent md:text-2xl">
                        {title}
                      </h3>
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{summary}</p>
                    </div>
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                      <span>{article.readTime.replace(/(\d+).*/, "$1")} {dict.insights.readTime}</span>
                      <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">↗</span>
                    </span>
                  </Link>
                </motion.article>
              );
            })}
          </div>

          <div className="mt-12">
            <Link className="precision-text-link precision-text-link--indigo" href={`/${locale}/insights`}>
              {dict.insights.viewAll} <span className="precision-link-mark" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section id="faq" className="precision-section bg-white" aria-labelledby="faq-home-title">
        <div className="precision-section__inner">
          <motion.div className="precision-section__heading-row" {...reveal}>
            <div>
              <p className="precision-section__index">{dict.faq.label}</p>
              <h2 id="faq-home-title">{dict.faq.heading1}<br />{dict.faq.heading2}</h2>
            </div>
            <p className="precision-section__aside">{dict.faq.intro}</p>
          </motion.div>

          <div className="mt-16">
            <FaqSection limit={4} showAllLink />
          </div>
        </div>
      </section>

      <section className="precision-cta" aria-labelledby="cta-title">
        <div className="precision-cta__mark" aria-hidden>
          <Image src="/brand/qodily-monogram-white.svg" alt="" width={1024} height={1024} />
        </div>
        <div className="precision-cta__inner">
          <motion.div {...reveal}>
            <p className="precision-section__index">{dict.pages.home.finalCtaLabel}</p>
            <h2 id="cta-title">{dict.pages.home.finalCtaHeading}</h2>
            <p className="precision-cta__copy">{dict.pages.home.finalCtaBody}</p>
            <Link className="precision-button precision-button--light" href={`/${locale}/contact`}>
              {dict.pages.home.startProject} <span className="precision-link-mark" aria-hidden />
            </Link>
          </motion.div>
          <a className="precision-cta__email" href={`mailto:${contactEmail || siteConfig.email}`}>{contactEmail || siteConfig.email}</a>
        </div>
      </section>
    </div>
  );
}
