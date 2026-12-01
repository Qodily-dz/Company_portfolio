"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/layout";
import { SkeletonBlock } from "@/components/ui/Skeleton";
import { useLocale, useTranslations } from "@/lib/i18n";

type PublicPack = {
  id: string;
  name: string;
  description: string;
  deliverables: string[];
  price: number | null;
  priceLabel: string;
  currency: string;
  period: string;
  featured: boolean;
};

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

function localizePeriod(period: string, locale: string): string {
  const norm = period.trim().toLowerCase();
  if (norm === "one-off" || norm === "unique" || norm === "one time") return locale === "fr" ? "paiement unique" : locale === "ar" ? "دفعة واحدة" : "one-off";
  if (norm === "per month" || norm === "month" || norm === "/ month" || norm === "/ mois") return locale === "fr" ? "par mois" : locale === "ar" ? "شهرياً" : "per month";
  if (norm === "project" || norm === "per project") return locale === "fr" ? "par projet" : locale === "ar" ? "لكل مشروع" : "project";
  return period;
}

function formatPrice(pack: PublicPack, locale: string, customLabel: string, fromLabel: string) {
  if (pack.price === null || !pack.priceLabel || pack.priceLabel.toLowerCase() === "custom") return pack.priceLabel || customLabel;
  const amount = new Intl.NumberFormat(locale === "ar" ? "ar-DZ" : locale === "fr" ? "fr-DZ" : "en-DZ").format(pack.price);
  return `${fromLabel} ${pack.currency}${amount}`;
}

export function ServicePacks() {
  const dict = useTranslations();
  const locale = useLocale();
  const [packs, setPacks] = useState<PublicPack[] | null>(API ? null : []);

  useEffect(() => {
    if (!API) return;
    let alive = true;
    fetch(`${API}/api/packs?locale=${locale}`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { data: PublicPack[] }) => { if (alive) setPacks(data.data || []); })
      .catch(() => { if (alive) setPacks([]); });
    return () => { alive = false; };
  }, [locale]);

  return (
    <section className="border-b border-border bg-background py-20 sm:py-24 md:py-32" aria-label={dict.services.packsLabel}>
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.34fr_1fr] lg:gap-24">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">03 / {dict.services.packsLabel}</p>
            <h2 className="mt-5 max-w-xs font-display text-4xl font-medium leading-[0.94] tracking-[-0.055em] text-foreground sm:text-5xl">{dict.services.packsIntro.split(". ")[0]}.</h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">{dict.services.packsIntro}</p>
            <p className="mt-8 border-s-2 border-accent ps-4 text-xs leading-relaxed text-muted-more">{dict.services.packsNote}</p>
          </div>

          <div>
            {packs === null ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <SkeletonBlock className="min-h-[22rem] bg-white" />
                <SkeletonBlock className="hidden min-h-[22rem] bg-white md:block" />
                <SkeletonBlock className="hidden min-h-[22rem] bg-white xl:block" />
              </div>
            ) : packs.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {packs.map((pack) => (
                  <article key={pack.id} className={`relative flex min-h-[22rem] flex-col border p-6 transition-transform hover:-translate-y-1 ${pack.featured ? "border-[#000] bg-[#000] text-white" : "border-border bg-white text-foreground"}`}>
                    {pack.featured && <span className="absolute end-5 top-5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/65">Selected plan</span>}
                    <div className={`font-mono text-[10px] uppercase tracking-[0.18em] ${pack.featured ? "text-white/65" : "text-accent"}`}>{pack.featured ? "01" : "PLAN"}</div>
                    <h3 className="mt-7 max-w-[12rem] text-2xl font-semibold leading-none tracking-[-0.045em]">{pack.name}</h3>
                    <p className={`mt-5 text-sm leading-relaxed ${pack.featured ? "text-white/75" : "text-muted"}`}>{pack.description}</p>
                    <div className={`mt-auto border-t pt-5 ${pack.featured ? "border-white/20" : "border-border"}`}>
                      <p className={`font-mono text-[10px] uppercase tracking-[0.16em] ${pack.featured ? "text-white/65" : "text-muted-more"}`}>{pack.period ? localizePeriod(pack.period, locale) : dict.services.customLabel}</p>
                      <p className="mt-2 text-2xl font-semibold tracking-[-0.04em]">{formatPrice(pack, locale, dict.services.customLabel, dict.services.fromLabel)}</p>
                      <Link href={`/${locale}/contact`} className={`mt-5 inline-flex items-center gap-3 border-b pb-2 text-sm font-semibold ${pack.featured ? "border-white text-white" : "border-foreground text-foreground"}`}>{dict.services.choosePack}<span aria-hidden>↗</span></Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="border border-border bg-white p-7 md:p-10">
                <div className="flex items-start justify-between gap-5"><span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">Pricing is configurable</span><span className="text-2xl text-accent" aria-hidden>↗</span></div>
                <h3 className="mt-10 max-w-xl font-display text-3xl font-medium leading-[0.95] tracking-[-0.05em] text-foreground sm:text-4xl">Build a pack around the work you actually need.</h3>
                <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted">Create fixed-price plans, set a currency and delivery period, or keep a pack custom until the scope is clear.</p>
                <Link href={`/${locale}/contact`} className="mt-8 inline-flex items-center gap-3 border-b border-foreground pb-2 text-sm font-semibold text-foreground">{dict.pages.home.startProject}<span aria-hidden>↗</span></Link>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
