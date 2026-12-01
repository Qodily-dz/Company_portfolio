"use client";

import { Container } from "@/components/layout";
import { Link, SectionLabel } from "@/components/ui";
import { ContactRequests } from "@/components/contact/ContactRequests";
import { siteConfig } from "@/config/site";
import { useTranslations } from "@/lib/i18n";

/**
 * Dedicated /contact page — a focused conversion environment. The interactive
 * project questionnaire sits on a calm surface, with direct contact and trust
 * signals alongside. This page owns a clear, quiet personality.
 */
export function ContactPage() {
  const dict = useTranslations();

  return (
    <div aria-label={dict.pages.contact.title}>
      {/* Intro */}
      <section className="relative overflow-hidden border-b border-border bg-background py-20 md:py-28 lg:py-32">
        <div className="pointer-events-none absolute inset-y-0 end-0 w-1/3 bg-[linear-gradient(135deg,transparent_0%,transparent_42%,#e9e6f4_42%,#e9e6f4_100%)] opacity-80" aria-hidden />
        <Container className="relative z-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(18rem,0.55fr)] lg:items-end lg:gap-20">
            <div>
              <SectionLabel>{dict.pages.contact.title}</SectionLabel>
              <h1 className="mt-6 max-w-4xl text-[clamp(2.8rem,8vw,6.8rem)] font-medium leading-[0.9] tracking-[-0.065em] text-foreground">
                {dict.contact.heading1}
                <span className="block text-accent">{dict.contact.heading2Accent}</span>
              </h1>
            </div>
            <div className="border-s-2 border-accent ps-5 lg:mb-2">
              <p className="max-w-md text-lg leading-relaxed text-muted">
                {dict.pages.contact.intro}
              </p>
              <p className="mt-4 text-sm text-muted-more">{dict.pages.contact.reply}</p>
            </div>
          </div>
        </Container>
      </section>

      {/* Questionnaire + direct details */}
      <section className="border-t border-border py-20 md:py-28">
        <Container>
          <div className="grid gap-14 lg:grid-cols-[1fr_280px] lg:gap-16">
            <ContactRequests />

            {/* Direct contact */}
            <aside className="flex flex-col gap-8">
              <div>
                <div className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
                  {dict.pages.contact.detailsHeading}
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <Link href={`mailto:${siteConfig.email}`} external className="text-sm text-muted hover:text-foreground">
                    {siteConfig.email}
                  </Link>
                  <Link href={siteConfig.whatsapp} external className="text-sm text-muted hover:text-foreground">
                    WhatsApp
                  </Link>
                  <span className="text-sm text-muted">
                    {siteConfig.address.city}, {siteConfig.address.country}
                  </span>
                </div>
              </div>

              <div className="border-t border-border pt-6">
                <div className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
                  {dict.about.values}
                </div>
                <ul className="mt-4 flex flex-col gap-3 text-sm text-muted">
                  {dict.about.valuesList.slice(0, 3).map((v: { name: string }) => (
                    <li key={v.name} className="flex items-baseline gap-3">
                      <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{v.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </div>
  );
}
