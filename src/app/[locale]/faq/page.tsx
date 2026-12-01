import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/shell/SiteShell";
import { Container } from "@/components/layout";
import { FaqSection } from "@/components/sections/faq/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, toLocale } from "@/lib/i18n/config";
import { breadcrumbSchema, localeAlternates, organizationSchema } from "@/lib/seo";

type Props = {
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  const dict = getDictionary(locale);
  const url = `${siteConfig.url}/${locale}/faq`;

  return {
    title: dict.faq.label,
    description: dict.faq.intro,
    keywords: [...dict.seo.keywords, "FAQ", "Q&A", "questions"],
    openGraph: {
      title: `${dict.faq.label} — ${siteConfig.name}`,
      description: dict.faq.intro,
      url,
      siteName: siteConfig.name,
      type: "website",
      locale: dict.meta.ogLocale,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${dict.faq.label} — ${siteConfig.name}`,
      description: dict.faq.intro,
      images: [siteConfig.ogImage],
    },
    alternates: localeAlternates(locale, "faq"),
  };
}

export default async function FaqPage({ params }: Props) {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  const dict = getDictionary(locale);
  const url = `${siteConfig.url}/${locale}/faq`;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.faq.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <SiteShell>
      <JsonLd
        data={breadcrumbSchema(url, [
          { name: dict.common.home, path: `/${locale}` },
          { name: dict.faq.label, path: `/${locale}/faq` },
        ])}
      />
      <JsonLd data={organizationSchema(dict)} />
      <JsonLd data={faqSchema} />

      <div className="bg-background text-foreground">
        <section className="relative overflow-hidden border-b border-border bg-background py-20 md:py-28 lg:py-32">
          <div className="precision-hero__grid" aria-hidden />
          <Container className="relative z-10" size="xl">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.55fr)] lg:items-end lg:gap-20">
              <div>
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-accent">
                  01 / {dict.faq.label}
                </p>
                <h1 className="mt-7 max-w-4xl font-display text-[clamp(3.2rem,8vw,7.5rem)] font-medium leading-[0.88] tracking-[-0.07em]">
                  <span className="block">{dict.faq.heading1}</span>
                  <span className="block text-accent">{dict.faq.heading2}</span>
                </h1>
              </div>
              <div className="border-s-2 border-accent ps-6 lg:mb-2">
                <p className="max-w-md text-base leading-relaxed text-muted md:text-lg">
                  {dict.faq.intro}
                </p>
              </div>
            </div>
          </Container>
        </section>

        <section className="border-b border-border bg-white py-16 md:py-24">
          <Container size="xl">
            <FaqSection />

            <div className="mt-14 flex flex-col gap-6 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">{dict.faq.ctaPrompt}</p>
              <Link
                href={`/${locale}/contact`}
                className="precision-button precision-button--dark w-fit"
              >
                {dict.pages.home.startProject}
                <span className="precision-link-mark" aria-hidden />
              </Link>
            </div>
          </Container>
        </section>
      </div>
    </SiteShell>
  );
}
