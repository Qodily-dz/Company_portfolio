"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "@/lib/i18n";

export function HeroProductComposition() {
  const dict = useTranslations();
  const reduced = useReducedMotion();
  const projectTitle = dict.projects.geststock?.title ?? "GestStock";

  return (
    <div className="qodily-hero-stage" aria-label={`${projectTitle} product showcase`}>
      <div className="qodily-hero-stage__brand-form" aria-hidden />
      <div className="qodily-hero-stage__surface" aria-hidden />
      <motion.figure
        className="qodily-hero-product"
        initial={{ opacity: 0, y: reduced ? 0 : 28, rotate: reduced ? 0 : -7 }}
        animate={{ opacity: 1, y: 0, rotate: reduced ? 0 : -7 }}
        transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <Image
          src="/work/geststock.png"
          alt={`${projectTitle} business management interface`}
          fill
          priority
          sizes="(max-width: 767px) 92vw, (max-width: 1279px) 54vw, 720px"
          className="object-cover object-left-top"
        />
        <figcaption>
          <span>{projectTitle}</span>
          <span>Product system</span>
        </figcaption>
      </motion.figure>
      <div className="qodily-hero-stage__edge" aria-hidden />
    </div>
  );
}
