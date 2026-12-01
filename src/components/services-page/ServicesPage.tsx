"use client";

import { useState } from "react";
import { Container } from "@/components/layout";
import type { PillarId } from "@/lib/services";
import { ServicesEnvironment } from "@/components/sections/services/ServicesEnvironment";
import { useTranslations } from "@/lib/i18n";
import { ServicePacks } from "@/components/services-page/ServicePacks";

/** A concise services page: explain the offer once, then let the work prove it. */
export function ServicesPage() {
  const dict = useTranslations();
  const [active, setActive] = useState<PillarId>("build");

  return (
    <div aria-labelledby="services-page-title" className="overflow-hidden bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-border bg-background py-20 sm:py-28 md:py-36">
        <div className="precision-hero__grid" aria-hidden />
        <Container className="relative z-10">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.7fr)] lg:items-end lg:gap-24">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-accent">01 / {dict.pages.services.title}</p>
              <h1 id="services-page-title" className="mt-7 max-w-5xl font-display text-[clamp(3.4rem,8vw,8rem)] font-medium leading-[0.86] tracking-[-0.07em]">
                {dict.services.heading1} {dict.services.heading2Accent}
              </h1>
            </div>
            <div className="border-s-2 border-accent ps-5 lg:mb-2">
              <p className="max-w-md text-lg leading-relaxed text-muted">{dict.pages.services.intro}</p>
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-more">{dict.services.footnote}</p>
            </div>
          </div>
        </Container>
      </section>

      <section id="services" className="border-b border-border bg-white py-20 sm:py-24 md:py-32" aria-label={dict.footer.capabilities}>
        <Container>
          <div className="mb-12 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">{dict.footer.capabilities}</p>
              <h2 className="mt-4 max-w-2xl font-display text-4xl font-medium leading-[0.94] tracking-[-0.055em] sm:text-5xl">One partner across the work.</h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">Choose a discipline to see the outputs, not just the label.</p>
          </div>
          <ServicesEnvironment active={active} onChange={setActive} dict={dict} />
        </Container>
      </section>

      <ServicePacks />
    </div>
  );
}
