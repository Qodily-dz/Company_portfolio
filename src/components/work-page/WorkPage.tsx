"use client";

import { Container } from "@/components/layout";
import { ProjectCard } from "@/components/work/ProjectCard";
import { PROJECTS, type Project } from "@/lib/work";
import { useTranslations } from "@/lib/i18n";

/**
 * The work index is intentionally closer to an editorial portfolio than a
 * catalogue: the image proves the system exists, while the copy explains the
 * operational problem it was designed to solve.
 */
export function WorkPage({
  projects = PROJECTS,
}: {
  /** Use cases from the API, or the bundled list when it is unreachable. */
  projects?: Project[];
  source?: "api" | "static";
} = {}) {
  const dict = useTranslations();

  const productionProjects = projects.filter((p) => p.isProduction);
  const conceptProjects = projects.filter((p) => !p.isProduction);

  return (
    <>
      <section
        className="relative overflow-hidden border-b border-[#d8d8df] bg-[#f7f7f9] py-20 text-[#000] md:py-28 lg:py-32"
        aria-label={dict.pages.work.title}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70 [background-image:linear-gradient(to_right,rgba(8,9,11,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(8,9,11,0.06)_1px,transparent_1px)] [background-size:12.5%_100%,100%_25%]"
        />
        <Container className="relative z-10">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.7fr)] lg:items-end lg:gap-20">
            <div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#d8d8df] pb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#201a8b]">
                <span>Qodily / {dict.pages.work.title}</span>
                <span className="text-[#74757d]">Portfolio / 2026</span>
              </div>
              <h1 className="mt-8 max-w-5xl text-[clamp(3.25rem,9vw,8rem)] font-semibold uppercase leading-[0.88] tracking-[-0.085em]">
                {dict.work.heading1}
                <span className="block text-[#201a8b]">{dict.work.heading2}</span>
              </h1>
            </div>

            <div className="border-l-2 border-[#201a8b] pl-6 lg:mb-2">
              <p className="max-w-md text-base leading-relaxed text-[#55565d] md:text-lg">
                {dict.pages.work.intro}
              </p>
              <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#d8d8df] pt-5">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#74757d]">
                    {dict.work.sections.productionBadge}
                  </span>
                  <strong className="mt-2 block text-2xl font-semibold tracking-[-0.04em]">
                    {String(productionProjects.length).padStart(2, "0")}
                  </strong>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#74757d]">
                    {dict.work.sections.conceptBadge}
                  </span>
                  <strong className="mt-2 block text-2xl font-semibold tracking-[-0.04em]">
                    {String(conceptProjects.length).padStart(2, "0")}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-[#f7f7f9] pb-24 pt-16 text-[#000] md:pb-32 md:pt-24" aria-label={dict.work.label}>
        <Container>
          <div className="mb-20">
            <div className="mb-10 grid gap-6 border-b border-[#d8d8df] pb-6 lg:grid-cols-[minmax(13rem,0.35fr)_minmax(0,1fr)] lg:items-end lg:gap-12">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#201a8b]">
                  {dict.work.sections.productionBadge}
                </span>
                <h2 className="mt-3 max-w-xl text-[clamp(2rem,4vw,3.7rem)] font-semibold leading-[0.94] tracking-[-0.06em]">
                  {dict.work.sections.productionTitle}
                </h2>
              </div>
              <p className="max-w-xl text-base leading-relaxed text-[#55565d] lg:justify-self-end">
                {dict.work.sections.productionBody}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {productionProjects.map((p, i) => (
                <ProjectCard key={p.id} project={p} index={i} showNumber priority={i < 2} />
              ))}
            </div>
          </div>

          <div className="border-t border-[#d8d8df] pt-16">
            <div className="mb-10 grid gap-6 border-b border-[#d8d8df] pb-6 lg:grid-cols-[minmax(13rem,0.35fr)_minmax(0,1fr)] lg:items-end lg:gap-12">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#74757d]">
                  {dict.work.sections.conceptBadge}
                </span>
                <h2 className="mt-3 max-w-xl text-[clamp(2rem,4vw,3.7rem)] font-semibold leading-[0.94] tracking-[-0.06em]">
                  {dict.work.sections.conceptTitle}
                </h2>
              </div>
              <p className="max-w-xl text-base leading-relaxed text-[#55565d] lg:justify-self-end">
                {dict.work.sections.conceptBody}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {conceptProjects.map((p, i) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  index={i + productionProjects.length}
                  showNumber
                  priority={false}
                />
              ))}
            </div>
          </div>

          <div className="mt-16 border-t border-[#d8d8df] pt-6">
            <p className="max-w-2xl text-xs leading-relaxed text-[#74757d]">{dict.work.imageNote}</p>
          </div>
        </Container>
      </section>
    </>
  );
}
