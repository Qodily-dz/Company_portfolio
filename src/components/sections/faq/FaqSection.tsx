"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useLocale, useTranslations } from "@/lib/i18n";

const EASE = [0.16, 1, 0.3, 1] as const;

type FaqSectionProps = {
  /** Limit number of items shown (e.g. 4 on homepage, all on /faq). */
  limit?: number;
  /** Show link to the dedicated /faq page when truncated. */
  showAllLink?: boolean;
};

export function FaqSection({ limit, showAllLink = false }: FaqSectionProps) {
  const dict = useTranslations();
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const items = limit ? dict.faq.items.slice(0, limit) : dict.faq.items;

  return (
    <div>
      <div className="border-t border-border-strong">
        {items.map((item, index) => {
          const isOpen = openIndex === index;
          const num = String(index + 1).padStart(2, "0");
          const panelId = `faq-panel-${index}`;
          const buttonId = `faq-trigger-${index}`;

          return (
            <div key={item.question} className="border-b border-border">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="group grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-4 py-6 text-start transition-colors hover:bg-white/60 md:grid-cols-[4rem_minmax(7rem,0.22fr)_minmax(0,1fr)_auto] md:gap-6 md:py-7"
              >
                <span className={`font-mono text-xs tabular-nums ${isOpen ? "text-accent" : "text-muted-more"}`}>
                  {num}
                </span>
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-accent md:inline">
                  {item.category}
                </span>
                <span className="text-lg font-medium leading-snug tracking-[-0.03em] text-foreground transition-colors group-hover:text-accent md:text-xl">
                  {item.question}
                </span>
                <span
                  aria-hidden
                  className={`font-mono text-base transition-colors ${isOpen ? "text-accent" : "text-muted-more group-hover:text-foreground"}`}
                >
                  {isOpen ? "—" : "+"}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.28, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 pb-7 md:grid-cols-[4rem_minmax(7rem,0.22fr)_minmax(0,1fr)] md:gap-6">
                      <span aria-hidden />
                      <span aria-hidden className="hidden md:block" />
                      <p className="max-w-2xl text-sm leading-relaxed text-muted md:text-base">
                        {item.answer}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {showAllLink && (
        <div className="mt-10">
          <Link className="precision-text-link precision-text-link--indigo" href={`/${locale}/faq`}>
            {dict.faq.viewAll} <span className="precision-link-mark" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
