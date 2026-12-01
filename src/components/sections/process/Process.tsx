"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Container } from "@/components/layout";
import { useTranslations } from "@/lib/i18n";

const EASE = [0.16, 1, 0.3, 1] as const;
type Stage = ReturnType<typeof useTranslations>["process"]["stages"][number];

function DetailPanel({ stage }: { stage: Stage }) {
  const dict = useTranslations();
  return <AnimatePresence mode="wait"><motion.div key={stage.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: EASE }}>
    <div className="border-b border-[#d8d8df] pb-8 md:pb-10"><div className="font-mono text-xs font-medium tracking-[0.18em] text-[#201a8b]">{stage.num}</div><h2 className="mt-4 text-[clamp(2.7rem,6vw,5.6rem)] font-medium leading-[0.86] tracking-[-0.07em] text-[#000]">{stage.title}</h2><p className="mt-8 max-w-3xl text-[clamp(1.15rem,2vw,1.5rem)] leading-[1.4] tracking-[-0.02em] text-[#393a45]">{stage.desc}</p></div>
    <div className="grid border-b border-[#d8d8df] md:grid-cols-2"><div className="border-b border-[#d8d8df] py-7 md:border-b-0 md:border-e md:pe-8"><h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#201a8b]">{dict.process.whatWeDo}</h3><ul className="mt-5 space-y-3">{stage.whatWeDo.map((item) => <li key={item} className="flex gap-3 text-sm leading-snug text-[#55565d]"><span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#201a8b]" />{item}</li>)}</ul></div><div className="py-7 md:ps-8"><h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#777883]">{dict.process.deliverables}</h3><ul className="mt-5 space-y-3">{stage.deliverables.map((item) => <li key={item} className="flex gap-3 text-sm leading-snug text-[#55565d]"><span className="mt-2 h-1.5 w-1.5 shrink-0 border border-[#9899a2]" />{item}</li>)}</ul></div></div>
    {stage.technologies.length > 0 && <div className="pt-6"><h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#777883]">{dict.process.technologies}</h3><p className="mt-3 text-sm leading-relaxed text-[#55565d]">{stage.technologies.join(" / ")}</p></div>}
  </motion.div></AnimatePresence>;
}

/** One process workspace. The stage list is the navigation; the detail is the proof. */
export function Process() {
  const dict = useTranslations();
  const stages = dict.process.stages;
  const [active, setActive] = useState(0);

  return <div className="bg-[#f7f7f9] text-[#000]"><section className="relative overflow-hidden border-b border-[#d8d8df] py-20 md:py-28 lg:py-36"><div className="precision-hero__grid" aria-hidden /><Container size="xl" className="relative z-10"><div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.65fr)] lg:items-end lg:gap-24"><div><p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#201a8b]">01 / {dict.process.label}</p><h1 className="mt-7 max-w-5xl font-display text-[clamp(3.4rem,8vw,8rem)] font-medium leading-[0.86] tracking-[-0.07em]">{dict.process.heading1} {dict.process.heading2}</h1></div><div className="border-s-2 border-[#201a8b] ps-5 lg:mb-2"><p className="max-w-md text-lg leading-relaxed text-[#55565d]">{dict.pages.process.intro}</p><p className="mt-6 max-w-sm text-sm leading-relaxed text-[#74757d]">{dict.process.subtitle}</p></div></div></Container></section>
    <section className="border-b border-[#d8d8df] bg-white py-20 md:py-28"><Container size="xl"><div className="grid gap-12 lg:grid-cols-[minmax(12rem,0.35fr)_minmax(0,1fr)] lg:gap-20"><div className="lg:sticky lg:top-28 lg:self-start"><p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#201a8b]">The workflow</p><h2 className="mt-5 max-w-xs font-display text-4xl font-medium leading-[0.94] tracking-[-0.055em] sm:text-5xl">From a clear brief to a working system.</h2><p className="mt-6 max-w-xs text-sm leading-relaxed text-[#74757d]">Select a stage. The right side shows what changes and what you receive.</p></div><div><div className="border-t border-[#d8d8df]">{stages.map((stage, index) => { const selected = index === active; return <button key={stage.id} type="button" onClick={() => setActive(index)} aria-pressed={selected} className={`group grid w-full gap-4 border-b border-[#d8d8df] py-6 text-start transition-colors md:grid-cols-[4rem_minmax(10rem,0.35fr)_1fr_auto] md:items-baseline md:gap-8 md:py-8 ${selected ? "bg-[#f7f7f9]" : "hover:bg-[#f7f7f9]"}`}><span className={`font-mono text-xs ${selected ? "text-[#201a8b]" : "text-[#777883]"}`}>{stage.num}</span><span className={`text-2xl font-medium tracking-[-0.045em] ${selected ? "text-[#000]" : "text-[#55565d]"}`}>{stage.title}</span><span className="max-w-md text-sm leading-relaxed text-[#74757d]">{stage.desc}</span><span className={`text-lg ${selected ? "text-[#201a8b]" : "text-[#9899a2] group-hover:translate-x-0.5"}`} aria-hidden>{selected ? "—" : "↗"}</span></button>; })}</div><div className="mt-12 border-t border-[#d8d8df] pt-10"><DetailPanel stage={stages[active]} /></div></div></div></Container></section></div>;
}
