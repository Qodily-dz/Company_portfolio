"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui";
import { Magnetic } from "@/components/interactions";
import { useLocale, useTranslations } from "@/lib/i18n";
import { HeroProductComposition } from "./HeroProductComposition";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const dict = useTranslations();
  const locale = useLocale();
  const reduced = useReducedMotion();
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.7, delay: reduced ? 0 : delay, ease: EASE },
  });

  return (
    <section id="top" className="qodily-premium-hero" aria-label={dict.meta.title}>
      <div className="qodily-premium-hero__inner">
        <div className="qodily-premium-hero__copy">
          <motion.p {...rise(0.04)} className="qodily-hero-eyebrow">
            <span className="qodily-hero-eyebrow__line" aria-hidden />
            {dict.hero.premiumEyebrow}
          </motion.p>

          <motion.h1 {...rise(0.1)} className="qodily-hero-heading">
            <span>{dict.hero.premiumHeadline1}</span>
            <span>{dict.hero.premiumHeadline2}</span>
            <span className="qodily-hero-heading__accent">{dict.hero.premiumHeadlineAccent}</span>
          </motion.h1>

          <motion.p {...rise(0.18)} className="qodily-hero-description">
            {dict.hero.premiumSupporting}
          </motion.p>

          <motion.div {...rise(0.24)} className="qodily-hero-actions">
            <Magnetic strength={4} radius={120} className="w-full sm:w-auto">
              <Button href={`/${locale}/contact`} size="lg" className="w-full sm:w-auto">
                {dict.hero.premiumCta1}<span aria-hidden>↗</span>
              </Button>
            </Magnetic>
            <Button href={`/${locale}/work`} variant="outline" size="lg" className="w-full sm:w-auto">
              {dict.hero.premiumCta2}<span aria-hidden>↗</span>
            </Button>
          </motion.div>

          <motion.div {...rise(0.3)} className="qodily-hero-capabilities" aria-label={dict.hero.premiumEyebrow}>
            {dict.hero.capabilities.map((capability, index) => (
              <span key={capability} className="qodily-hero-capability">
                <span className="qodily-hero-capability__mark" aria-hidden>✦</span>
                {capability}
                {index < dict.hero.capabilities.length - 1 && <span className="qodily-hero-capability__separator" aria-hidden />}
              </span>
            ))}
          </motion.div>
        </div>

        <motion.div {...rise(0.3)} className="qodily-premium-hero__visual">
          <HeroProductComposition />
        </motion.div>
      </div>
    </section>
  );
}
