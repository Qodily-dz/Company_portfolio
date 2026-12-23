"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { PILLARS } from "@/lib/services";
import { useLocale } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n";

const EASE = [0.16, 1, 0.3, 1] as const;

type ServicesEnvironmentProps = {
  active: string;
  onChange: (id: string) => void;
  dict: Dictionary;
};

type PublicPillar = {
  id: string;
  index: string;
  label: string;
  tagline: string;
  lede: string;
  services: string[];
};

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

function staticPillars(dict: Dictionary): PublicPillar[] {
  return PILLARS.map((pillar, index) => {
    const copy = dict.servicesData.pillars[index] ?? dict.servicesData.pillars[0];
    return {
      id: pillar.id,
      index: pillar.index,
      label: copy.label,
      tagline: copy.tagline,
      lede: copy.lede,
      services: [...copy.services],
    };
  });
}

/** One expandable capability list; the selected row reveals its actual outputs. */
export function ServicesEnvironment({ active, onChange, dict }: ServicesEnvironmentProps) {
  const locale = useLocale();
  const [remotePillars, setRemotePillars] = useState<PublicPillar[] | null>(null);
  const fallbackPillars = useMemo(() => staticPillars(dict), [dict]);

  useEffect(() => {
    if (!API) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);

    fetch(`${API}/api/services?locale=${locale}`, { cache: "no-store", signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((payload: { data?: PublicPillar[] }) => {
        if (!Array.isArray(payload.data) || payload.data.length === 0) return;
        setRemotePillars(payload.data.filter((pillar) => pillar && typeof pillar.id === "string"));
      })
      .catch(() => {
        // Keep the original static experience when the API is unavailable.
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [locale]);

  const pillars = remotePillars ?? fallbackPillars;
  const selected = pillars.find((pillar) => pillar.id === active) ?? pillars[0];
  if (!selected) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="border-t border-[#d8d8df]">
        {pillars.map((pillar) => {
          const isActive = pillar.id === active;
          return (
            <button key={pillar.id} type="button" onClick={() => onChange(pillar.id)} aria-pressed={isActive} className={`group grid w-full gap-4 border-b border-[#d8d8df] py-7 text-start transition-colors md:grid-cols-[4rem_minmax(12rem,0.45fr)_1fr_auto] md:items-baseline md:gap-8 md:py-9 ${isActive ? "bg-[#f7f7f9]" : "hover:bg-[#f7f7f9]"}`}>
              <span className={`font-mono text-xs ${isActive ? "text-[#201a8b]" : "text-[#777883]"}`}>{pillar.index}</span>
              <span className={`text-3xl font-medium uppercase tracking-[-0.055em] ${isActive ? "text-[#000]" : "text-[#55565d]"}`}>{pillar.label}</span>
              <span className="max-w-md text-sm leading-relaxed text-[#74757d]">{pillar.tagline}</span>
              <span className={`text-lg ${isActive ? "text-[#201a8b]" : "text-[#9899a2] group-hover:translate-x-0.5"}`} aria-hidden>{isActive ? "—" : "↗"}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: EASE }} className="grid border-b border-[#d8d8df] bg-[#f7f7f9] lg:grid-cols-[0.72fr_1.28fr]">
          <div className="border-b border-[#d8d8df] p-7 md:p-10 lg:border-b-0 lg:border-e">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#201a8b]">{selected.index} / {selected.tagline}</span>
            <h2 className="mt-6 text-[clamp(3.5rem,8vw,7rem)] font-medium uppercase leading-[0.8] tracking-[-0.07em] text-[#000]">{selected.label}</h2>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-[#55565d]">{selected.lede}</p>
          </div>
          <div className="p-7 md:p-10">
            <div className="flex items-center justify-between gap-4 border-b border-[#d8d8df] pb-4"><span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#777883]">What this can include</span><span className="font-mono text-xs text-[#201a8b]">{String(selected.services.length).padStart(2, "0")}</span></div>
            <div className="mt-3 grid gap-x-8 sm:grid-cols-2">{selected.services.map((service, index) => <div key={service} className="flex items-baseline gap-4 border-b border-[#d8d8df] py-4"><span className="font-mono text-[10px] text-[#201a8b]">{String(index + 1).padStart(2, "0")}</span><span className="text-sm font-medium text-[#000]">{service}</span></div>)}</div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
