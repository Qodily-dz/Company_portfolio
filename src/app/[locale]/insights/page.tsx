import type { Metadata } from "next";
import { SiteShell } from "@/components/shell/SiteShell";
import { Container } from "@/components/layout";
import { Link } from "@/components/ui";
import { CATEGORIES } from "@/lib/insights";
import { getPublicArticles } from "@/lib/insights-api";
import { siteConfig } from "@/config/site";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { dateLocales, locales, toLocale, type Locale } from "@/lib/i18n/config";
import { JsonLd } from "@/components/seo/JsonLd";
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
  const url = `${siteConfig.url}/${locale}/insights`;

  return {
    title: dict.insights.heading1 + " " + dict.insights.heading2,
    description: dict.insights.note,
    keywords: [
      ...dict.seo.keywords,
      "tech insights",
      "software engineering blog",
      "digital business articles",
    ],
    openGraph: {
      title: `${dict.insights.label} — ${siteConfig.name}`,
      description: dict.insights.note,
      url,
      siteName: siteConfig.name,
      type: "website",
      locale: dict.meta.ogLocale,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${dict.insights.label} — ${siteConfig.name}`,
      description: dict.insights.note,
      images: [siteConfig.ogImage],
    },
    alternates: localeAlternates(locale, "insights"),
  };
}

function formatDate(iso: string, locale: Locale) {
  return new Date(iso).toLocaleDateString(dateLocales[locale], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function InsightsPage({ params }: Props) {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  const dict = getDictionary(locale);
  const { articles } = await getPublicArticles(locale);
  const url = `${siteConfig.url}/${locale}/insights`;

  return (
    <SiteShell>
      <JsonLd
        data={breadcrumbSchema(url, [
          { name: dict.common.home, path: `/${locale}` },
          { name: dict.insights.label, path: `/${locale}/insights` },
        ])}
      />
      <JsonLd data={organizationSchema(dict)} />
      <section className="relative overflow-hidden border-b border-border bg-background py-20 text-foreground md:py-28 lg:py-32">
        <div className="precision-hero__grid" aria-hidden />
        <Container className="relative z-10" size="xl">
          <header className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.45fr)] lg:items-end lg:gap-20">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-accent">01 / {dict.insights.label}</p>
              <h1 className="mt-7 max-w-5xl font-display text-[clamp(3.5rem,9vw,8.5rem)] font-medium leading-[0.86] tracking-[-0.075em] text-foreground">
                <span className="block">{dict.insights.heading1}</span>
                <span className="block text-accent">{dict.insights.heading2}</span>
              </h1>
            </div>
            <div className="border-s-2 border-accent ps-6 lg:mb-2 lg:ps-8">
              <p className="max-w-sm text-base leading-relaxed text-muted">{dict.insights.note}</p>
              <div className="mt-8 flex flex-wrap gap-x-3 gap-y-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-more" aria-label={dict.insights.label}>
                {CATEGORIES.map((cat, index) => <span key={cat} className="flex items-center gap-3"><span className="text-accent">{index ? "/" : "—"}</span>{dict.insights.categories[cat] ?? cat}</span>)}
              </div>
            </div>
          </header>
        </Container>
      </section>

      <section className="bg-background py-16 text-foreground md:py-24">
        <Container size="xl">

          {(() => {
            const lead = articles[0];
            if (!lead) return null;
            const translated = "source" in lead && lead.source === "api" ? undefined : dict.articles[lead.slug];
            const title = translated?.title ?? lead.title;
            const summary = translated?.summary ?? lead.summary;

            return <article className="grid gap-8 border-b border-[#d8d8df] py-12 md:py-16 lg:grid-cols-[minmax(0,0.7fr)_minmax(18rem,0.3fr)] lg:gap-20">
              <div>
                <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#201a8b]"><span>01</span><span className="h-px w-8 bg-[#201a8b]" aria-hidden /><span>{dict.insights.categories[lead.category] ?? lead.category}</span></div>
                <h2 className="mt-6 max-w-4xl text-[clamp(2.2rem,5vw,5rem)] font-medium leading-[0.92] tracking-[-0.06em] text-[#08090b]"><Link href={`/${locale}/insights/${lead.slug}`} className="text-[#08090b] no-underline transition-colors hover:text-[#201a8b]">{title}</Link></h2>
              </div>
              <div className="flex flex-col justify-between gap-8 border-s border-[#d8d8df] ps-6 lg:ps-8">
                <p className="text-base leading-relaxed text-[#55565d]">{summary}</p>
                <div>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#777883]"><time dateTime={lead.date}>{formatDate(lead.date, locale)}</time><span>{lead.readTime.replace(/(\d+).*/, "$1")} {dict.insights.readTime}</span></div>
                  <Link href={`/${locale}/insights/${lead.slug}`} className="group mt-6 inline-flex items-center gap-3 border-b border-[#201a8b] pb-2 text-xs font-medium uppercase tracking-[0.14em] text-[#201a8b] no-underline hover:text-[#6f5c95]">{dict.insights.viewAll}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">↗</span></Link>
                </div>
              </div>
            </article>;
          })()}

          <div className="border-b border-[#d8d8df]">
            {articles.slice(1).map((article, i) => {
              const translated = "source" in article && article.source === "api" ? undefined : dict.articles[article.slug];
              const title = translated?.title ?? article.title;
              const summary = translated?.summary ?? article.summary;

              return <article key={article.slug} className="border-t border-[#d8d8df]">
                <Link href={`/${locale}/insights/${article.slug}`} className="group grid gap-4 py-7 no-underline md:grid-cols-[3rem_minmax(8rem,0.2fr)_minmax(0,1fr)_auto] md:items-center md:gap-6 md:py-8">
                  <span className="font-mono text-sm tabular-nums text-[#777883]">{String(i + 2).padStart(2, "0")}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#201a8b]">{dict.insights.categories[article.category] ?? article.category}</span>
                  <span><span className="block text-[clamp(1.35rem,2.6vw,2.1rem)] font-medium leading-tight tracking-[-0.035em] text-[#08090b] transition-colors group-hover:text-[#201a8b]">{title}</span><span className="mt-2 block max-w-2xl text-sm leading-relaxed text-[#55565d]">{summary}</span></span>
                  <span className="flex items-center justify-between gap-6 text-xs text-[#777883] md:flex-col md:items-end"><time dateTime={article.date}>{formatDate(article.date, locale)}</time><span>{article.readTime.replace(/(\d+).*/, "$1")} {dict.insights.readTime}</span></span>
                </Link>
              </article>;
            })}
          </div>

          <footer className="flex flex-col gap-6 pt-8 text-xs text-[#777883] sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-xl leading-relaxed">{dict.insights.writtenBy}</p>
            <Link href={`/${locale}/contact`} className="group inline-flex shrink-0 items-center gap-3 border-b border-[#201a8b] pb-2 text-xs font-medium uppercase tracking-[0.14em] text-[#201a8b] no-underline hover:text-[#6f5c95]">{dict.nav.contact}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">↗</span></Link>
          </footer>
        </Container>
      </section>
    </SiteShell>
  );
}
