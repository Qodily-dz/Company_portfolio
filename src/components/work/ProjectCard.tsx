"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Project } from "@/lib/work";
import { useTranslations, useLocale } from "@/lib/i18n";

const EASE = [0.16, 1, 0.3, 1] as const;

/** An image-led portfolio entry for the work index and homepage preview. */
export function ProjectCard({
  project,
  index,
  showNumber = false,
  priority = false,
}: {
  project: Project;
  index: number;
  showNumber?: boolean;
  priority?: boolean;
}) {
  const dict = useTranslations();
  const locale = useLocale();

  const t = dict.projects[project.id];
  const title = t?.title ?? project.title;
  const summary = t?.summary ?? project.summary;
  const category = t?.category ?? project.category;
  const capabilities = t?.capabilities ?? [];
  const number = String(index + 1).padStart(2, "0");
  const image = project.gallery?.[0]?.url ?? `/work/${project.id}.png`;

  return (
    <motion.article
      initial={false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, ease: EASE, delay: (index % 3) * 0.05 }}
      className="group relative flex h-full flex-col overflow-hidden border border-[#d8d8df] bg-white text-[#000] transition-[border-color,box-shadow,transform] duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#201a8b] hover:shadow-[0_24px_60px_-28px_rgba(32,26,139,0.48)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#d8d8df] bg-[#101114]">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 z-10 flex h-8 items-center gap-1.5 border-b border-white/15 bg-[#08090b]/90 px-3 backdrop-blur"
        >
          <span className="size-2 rounded-full bg-[#ff5f57]" />
          <span className="size-2 rounded-full bg-[#febc2e]" />
          <span className="size-2 rounded-full bg-[#28c840]" />
          <span className="ml-2 truncate font-mono text-[9px] tracking-[0.08em] text-white/55">{title}</span>
        </div>
        <Image
          src={image}
          alt={`${title} — ${category}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="object-cover object-top pt-8 transition-transform duration-700 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-[1.035]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#000]/35 to-transparent" />
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-[#d8d8df] pb-4">
          <div className="flex min-w-0 items-baseline gap-3">
            {showNumber && <span className="font-mono text-[11px] text-[#74757d]">{number}</span>}
            <div className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-[#201a8b]">{category}</div>
          </div>
          <span className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.13em] ${project.isProduction ? "text-[#201a8b]" : "text-[#74757d]"}`}>
            {project.isProduction
              ? project.badge
                ? dict.work.productionBadges[project.badge] ?? dict.work.production
                : dict.work.production
              : dict.work.concept}
          </span>
        </div>

        <h3 className="mt-5 text-[clamp(1.45rem,2.2vw,2rem)] font-semibold leading-[0.98] tracking-[-0.055em]">{title}</h3>
        <p className="mt-4 text-sm leading-relaxed text-[#55565d]">{summary}</p>

        {capabilities.length > 0 && (
          <ul className="mt-5 space-y-2">
            {capabilities.map((cap) => (
              <li key={cap} className="flex gap-2.5 text-sm leading-snug text-[#55565d]">
                <span aria-hidden className="mt-[0.45rem] size-1.5 shrink-0 bg-[#201a8b]" />
                {cap}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-7">
          <div className="flex flex-wrap gap-x-3 gap-y-2 border-t border-[#d8d8df] pt-4">
            {project.technology.map((tech) => (
              <span key={tech} className="font-mono text-[10px] text-[#74757d]">{tech}</span>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#201a8b]">
            <span>{dict.work.viewCase}</span>
            <span aria-hidden className="transition-transform duration-500 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">↗</span>
          </div>
        </div>
      </div>

      <Link
        href={`/${locale}/work/${project.id}`}
        className="absolute inset-0 z-10 rounded-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#201a8b]"
        aria-label={`${dict.work.viewCase}: ${title}`}
      />
    </motion.article>
  );
}
