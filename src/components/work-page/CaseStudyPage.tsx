"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/layout";
import type { Project } from "@/lib/work";
import { useLocale } from "@/lib/i18n";
import type { Dictionary } from "@/lib/i18n";
import { getAdjacentProjects, getProjectBySlug } from "@/lib/work";

const EASE = [0.16, 1, 0.3, 1] as const;

type CaseStudyPageProps = {
  project: Project;
  dict: Dictionary;
};

function Section({
  n,
  label,
  children,
}: {
  n: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <article className="border-t border-[#d8d8df] py-8 first:border-t-0 first:pt-0 md:py-10">
      <div className="grid gap-4 md:grid-cols-[3rem_minmax(0,1fr)] md:gap-8">
        <span className="font-mono text-[10px] tracking-[0.16em] text-[#201a8b]">{n}</span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#000]">{label}</h2>
          <p className="mt-4 max-w-2xl text-[clamp(1rem,1.7vw,1.18rem)] leading-[1.65] text-[#55565d]">{children}</p>
        </div>
      </div>
    </article>
  );
}

export function CaseStudyPage({ project, dict }: CaseStudyPageProps) {
  const locale = useLocale();
  const tp = dict.projects[project.id];
  const title = tp?.title ?? project.title;
  const category = tp?.category ?? project.category;
  const short = tp?.short ?? project.short;
  const problem = tp?.problem ?? project.problem;
  const solution = tp?.solution ?? project.solution;
  const approach = tp?.approach ?? project.approach;
  const architecture = tp?.architecture ? tp.architecture : approach;
  const design = tp?.design ?? project.design;
  const product = tp?.product ?? project.product;
  const outcome = tp?.outcome ?? project.outcome;
  const gallery = project.gallery ?? [];
  const image = gallery[0]?.url ?? (getProjectBySlug(project.id) ? `/work/${project.id}.png` : null);

  const { prev, next } = getAdjacentProjects(project.id);

  return (
    <div className="bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-border bg-background">
        <div className="precision-hero__grid" aria-hidden />
        <Container className="relative z-10 py-16 md:py-24 lg:py-28">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,0.86fr)_minmax(22rem,1.14fr)] lg:items-center lg:gap-20">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#d8d8df] pb-4 font-mono text-[10px] uppercase tracking-[0.16em]">
                <span className="text-[#201a8b]">01 / {dict.work.label}</span>
                <span className="text-[#74757d]">{project.isProduction ? dict.work.production : dict.work.concept}</span>
              </div>
              <h1 className="mt-8 max-w-3xl text-[clamp(3rem,7vw,6.75rem)] font-semibold uppercase leading-[0.88] tracking-[-0.085em]">{title}</h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#55565d] md:text-xl">{short}</p>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold uppercase tracking-[0.14em]">
                <Link href={`/${locale}/work`} className="group inline-flex items-center gap-2 text-[#201a8b] underline decoration-[#201a8b]/35 underline-offset-4 transition-colors hover:text-[#000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#201a8b]">
                  <span aria-hidden className="transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1">←</span>
                  {dict.work.backToWork}
                </Link>
                <span className="text-[#74757d]">{category}</span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 }} className="relative">
              <div className="relative border border-border bg-white p-2">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#08090b]">
                  {image ? <Image src={image} unoptimized={image.startsWith("http")} alt={title} fill priority sizes="(max-width: 1024px) 100vw, 52vw" className="object-cover object-top transition-transform duration-700 hover:scale-[1.02]" /> : <div className="grid h-full place-items-center bg-[#141323] p-8 text-center text-3xl font-semibold text-white">{title}</div>}
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-tr from-black/35 via-transparent to-white/10" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 border-t border-white/25 pt-3 font-mono text-[9px] uppercase tracking-[0.15em] text-white/75">
                    <span>System proof</span>
                    <span>01 / 01</span>
                  </div>
                </div>
              </div>
              <div className="relative mt-8 grid grid-cols-2 gap-5 border-t border-[#d8d8df] pt-4 text-xs text-[#55565d]">
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#74757d]">Focus</span>
                  <span className="mt-2 block leading-relaxed">{category}</span>
                </div>
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#74757d]">Status</span>
                  <span className="mt-2 block leading-relaxed">{project.isProduction ? dict.work.production : dict.work.concept}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </Container>
      </section>

      <section className="border-b border-[#d8d8df] bg-white py-20 md:py-28">
        <Container>
          <div className="mb-14 grid gap-5 border-b border-[#d8d8df] pb-6 lg:grid-cols-[3rem_minmax(0,1fr)] lg:gap-8">
            <span className="font-mono text-[10px] tracking-[0.16em] text-[#201a8b]">02</span>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#74757d]">{dict.work.label}</span>
              <h2 className="mt-3 max-w-3xl text-[clamp(2.25rem,5vw,4.8rem)] font-semibold leading-[0.92] tracking-[-0.07em]">{dict.work.solution}</h2>
            </div>
          </div>

          <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.62fr)] lg:gap-20">
            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.7, ease: EASE }}>
              <Section n="01" label={dict.work.challenge}>{problem}</Section>
              <Section n="02" label={dict.work.solution}>{solution}</Section>
              <Section n="03" label={dict.work.design}>{design}</Section>
              <Section n="04" label={dict.work.architecture}>{architecture}</Section>
              <Section n="05" label={dict.work.project}>{product}</Section>
              <Section n="06" label={dict.work.result}>{outcome}</Section>
            </motion.div>

            <motion.aside initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 }} className="lg:sticky lg:top-28 lg:self-start">
              <div className="border border-[#d8d8df] bg-[#f7f7f9] p-3">
                <div className="flex items-center justify-between border-b border-[#d8d8df] pb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#74757d]">
                  <span>{dict.work.gallery}</span>
                  <span className="text-[#201a8b]">{project.isProduction ? dict.work.production : dict.work.concept}</span>
                </div>
                <div className="relative mt-3 aspect-[16/10] overflow-hidden bg-[#101114]">
                  {image ? <Image src={image} unoptimized={image.startsWith("http")} alt={`${title} — ${dict.work.gallery}`} fill sizes="(max-width: 1024px) 100vw, 36vw" className="object-cover object-top" /> : <div className="grid h-full place-items-center bg-[#141323] p-8 text-center text-xl font-semibold text-white">{title}</div>}
                </div>
              </div>
              <div className="mt-10 border-t border-[#d8d8df] pt-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#74757d]">{dict.work.technology}</div>
                <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3">
                  {project.technology.map((t) => <span key={t} className="border-b border-[#d8d8df] pb-2 text-sm text-[#55565d]">{t}</span>)}
                </div>
              </div>
              <p className="mt-10 border-l-2 border-[#201a8b] pl-4 text-xs leading-relaxed text-[#74757d]">{dict.pages.work.note}</p>
            </motion.aside>
          </div>
        </Container>
      </section>

      {gallery.length > 0 && (
        <section className="border-b border-[#d8d8df] bg-[#f7f7f9] py-20 md:py-24">
          <Container>
            <div className="mb-10 grid gap-5 border-b border-[#d8d8df] pb-6 md:grid-cols-[3rem_minmax(0,1fr)] md:gap-8">
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#201a8b]">03</span>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#74757d]">{dict.work.gallery}</span>
                <h2 className="mt-3 text-[clamp(2rem,4vw,3.6rem)] font-semibold leading-[0.95] tracking-[-0.06em]">{title}</h2>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((img, i) => (
                <figure key={`${img.url}-${i}`} className="overflow-hidden border border-[#d8d8df] bg-white p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt || `${title} — ${i + 1}`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                </figure>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="border-b border-[#d8d8df] bg-[#101114] text-white">
        <Container>
          <div className="grid gap-px sm:grid-cols-2">
            {prev ? (
              <Link href={`/${locale}/work/${prev.id}`} className="group flex min-h-32 items-center gap-4 border-white/20 py-8 pe-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white sm:border-e">
                <span aria-hidden className="text-[#c8bce6] transition-transform duration-300 group-hover:-translate-x-1">←</span>
                <span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-white/60">{dict.work.prevProject}</span>
                  <span className="mt-2 block text-lg font-semibold tracking-[-0.03em] transition-colors group-hover:text-[#c8bce6]">{dict.projects[prev.id]?.title ?? prev.title}</span>
                </span>
              </Link>
            ) : <div />}
            {next ? (
              <Link href={`/${locale}/work/${next.id}`} className="group flex min-h-32 items-center justify-end gap-4 py-8 ps-8 text-right focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white">
                <span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-white/60">{dict.work.nextProject}</span>
                  <span className="mt-2 block text-lg font-semibold tracking-[-0.03em] transition-colors group-hover:text-[#c8bce6]">{dict.projects[next.id]?.title ?? next.title}</span>
                </span>
                <span aria-hidden className="text-[#c8bce6] transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">→</span>
              </Link>
            ) : <div />}
          </div>
        </Container>
      </section>
    </div>
  );
}
