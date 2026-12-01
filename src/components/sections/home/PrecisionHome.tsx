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
            <div className="precision-hero__layers" role="img" aria-label="Qodily operating system layers">
              <div className="precision-hero__layers-heading" aria-hidden>
                <span>Qodily system map</span>
                <span>01 / 03</span>
              </div>
              <svg className="precision-hero__layers-map" viewBox="0 0 800 620" aria-hidden="true">
                <title>Qodily operating system layers</title>
                <g className="precision-hero__map-grid">
                  <path d="M70 500 398 312 735 505" />
                  <path d="M70 535 398 347 735 540" />
                  <path d="M135 565 400 412 670 567" />
                  <path d="M115 185 400 22 685 185" />
                </g>
                <motion.g
                  className="precision-hero__map-layer precision-hero__map-layer--base"
                  animate={reduceMotion ? { y: 0 } : { y: [0, 3, 0] }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 7, repeat: Infinity, ease: "easeInOut" }}
                >
                  <polygon className="precision-hero__map-side" points="104,418 394,585 394,615 104,448" />
                  <polygon className="precision-hero__map-side precision-hero__map-side--right" points="394,585 696,410 696,440 394,615" />
                  <polygon className="precision-hero__map-plane" points="104,418 394,250 696,410 394,585" />
                  <text className="precision-hero__map-label" x="138" y="435">01 / {capabilities[0]?.label}</text>
                  <text className="precision-hero__map-detail" x="138" y="458">{capabilities[0]?.tagline}</text>
                </motion.g>
                <motion.g
                  className="precision-hero__map-layer precision-hero__map-layer--middle"
                  animate={reduceMotion ? { y: 0 } : { y: [0, -4, 0] }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 6.5, delay: 0.1, repeat: Infinity, ease: "easeInOut" }}
                >
                  <polygon className="precision-hero__map-side" points="145,319 397,465 397,493 145,347" />
                  <polygon className="precision-hero__map-side precision-hero__map-side--right" points="397,465 655,315 655,343 397,493" />
                  <polygon className="precision-hero__map-plane" points="145,319 397,174 655,315 397,465" />
                  <text className="precision-hero__map-label" x="181" y="337">02 / {capabilities[1]?.label}</text>
                  <text className="precision-hero__map-detail" x="181" y="360">{capabilities[1]?.tagline}</text>
                  <path className="precision-hero__map-route" d="M235 308 398 214 556 303" />
                  <circle className="precision-hero__map-node" cx="235" cy="308" r="7" />
                  <circle className="precision-hero__map-node" cx="398" cy="214" r="7" />
                  <circle className="precision-hero__map-node" cx="556" cy="303" r="7" />
                </motion.g>
                <motion.g
                  className="precision-hero__map-layer precision-hero__map-layer--top"
                  animate={reduceMotion ? { y: 0 } : { y: [0, -5, 0] }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 6, delay: 0.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <polygon className="precision-hero__map-side" points="216,231 400,337 400,362 216,257" />
                  <polygon className="precision-hero__map-side precision-hero__map-side--right" points="400,337 591,226 591,251 400,362" />
                  <polygon className="precision-hero__map-plane" points="216,231 400,126 591,226 400,337" />
                  <text className="precision-hero__map-label" x="252" y="249">03 / {capabilities[2]?.label}</text>
                  <text className="precision-hero__map-detail" x="252" y="272">{capabilities[2]?.tagline}</text>
                  <rect className="precision-hero__map-module" x="365" y="183" width="62" height="33" rx="4" />
                  <rect className="precision-hero__map-module precision-hero__map-module--accent" x="447" y="202" width="42" height="23" rx="3" />
                  <rect className="precision-hero__map-module" x="293" y="224" width="34" height="20" rx="3" />
                  <circle className="precision-hero__map-core" cx="397" cy="231" r="14" />
                  <text className="precision-hero__map-core-label" x="397" y="236">Q</text>
                </motion.g>
              </svg>
              <div className="precision-hero__layers-caption">
                <span>One connected system</span>
                <span>Build · Design · Grow</span>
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
