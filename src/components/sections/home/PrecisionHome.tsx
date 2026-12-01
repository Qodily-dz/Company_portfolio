"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "@/lib/i18n";
import { siteConfig } from "@/config/site";
import { FEATURED_PROJECT_IDS, PROJECTS } from "@/lib/work";

const FEATURED_IDS = FEATURED_PROJECT_IDS;

export function PrecisionHome() {
  const dict = useTranslations();
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const featured = PROJECTS.filter((project) =>
    (FEATURED_IDS as readonly string[]).includes(project.id),
  );
  const solutions = dict.transformation.rows.slice(0, 3);
  const capabilities = dict.servicesData.pillars.slice(0, 3);
  const approach = dict.process.stages.slice(0, 4);
  const heroProject = dict.projects.geststock;
  const heroProjectTitle = heroProject?.title ?? "GestStock";

  const reveal = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-10%" },
    transition: { duration: reduceMotion ? 0 : 0.7, ease: [0.16, 1, 0.3, 1] },
  } as const;

  return (
    <div className="precision-home">
      <section className="precision-hero" aria-labelledby="precision-hero-title">
        <div className="precision-hero__grid" aria-hidden />
        <div className="precision-hero__inner">
          <motion.div className="precision-hero__copy" {...reveal}>
            <div className="precision-wordmark">
              <span className="precision-wordmark__mark" aria-hidden>
                <Image src="/brand/qodily-monogram-black.svg" alt="" width={64} height={64} />
              </span>
              <span>Qodily</span>
            </div>
            <p className="precision-hero__kicker">{dict.hero.premiumEyebrow}</p>
            <h1 id="precision-hero-title">
              {dict.hero.premiumHeadline1}
              <br />
              {dict.hero.premiumHeadline2}
              <br />
              {dict.hero.premiumHeadlineAccent}
            </h1>
            <p className="precision-hero__lede">{dict.hero.premiumSupporting}</p>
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
            initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.9, delay: reduceMotion ? 0 : 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="precision-system-board">
              <div className="precision-system-board__topline">
                <div>
                  <span>{heroProjectTitle}</span>
                  <small>{heroProject?.category ?? dict.work.sections.productionTitle}</small>
                </div>
                <Image className="precision-system-board__mark" src="/brand/qodily-monogram-white.svg" alt="" width={64} height={64} aria-hidden />
              </div>
              <div className="precision-system-board__screen">
                <Image className="precision-system-board__screen-image" src="/work/geststock.png" alt={`${heroProjectTitle} — ${dict.work.gallery}`} fill priority sizes="(max-width: 900px) 100vw, 52vw" />
              </div>
              <div className="precision-system-board__flow" aria-label={heroProject?.short ?? heroProjectTitle}>
                <span>Products</span>
                <i aria-hidden />
                <span>Stock</span>
                <i aria-hidden />
                <span>Sales</span>
                <i aria-hidden />
                <span>Cash close</span>
              </div>
              <p className="precision-system-board__caption">{heroProject?.product ?? heroProject?.short}</p>
            </div>
            <div className="precision-hero__folio" aria-hidden>
              <span>Qodily / {dict.work.production}</span>
              <span>01 / 03</span>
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
              const image = project.gallery?.[0]?.url ?? `/work/${project.id}.png`;
              return (
                <motion.article className={`precision-work-item precision-work-item--${index + 1}`} key={project.id} {...reveal} transition={{ ...reveal.transition, delay: index * 0.08 }}>
                  <Link href={`/${locale}/work/${project.id}`} className="precision-work-item__link">
                    <div className="precision-work-item__media">
                      <Image src={image} alt={`${title} — ${dict.work.gallery}`} fill sizes="(max-width: 900px) 100vw, 52vw" />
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
            <p>{dict.pages.about.intro}</p>
            <Link className="precision-text-link precision-text-link--indigo" href={`/${locale}/about`}>
              {dict.pages.home.exploreAbout} <span className="precision-link-mark" aria-hidden />
            </Link>
          </motion.div>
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
          <a className="precision-cta__email" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
        </div>
      </section>
    </div>
  );
}
