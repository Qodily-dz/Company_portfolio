import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteShell } from "@/components/shell/SiteShell";
import { Container } from "@/components/layout";
import { Link } from "@/components/ui";
import { ARTICLES } from "@/lib/insights";
import { getPublicArticle } from "@/lib/insights-api";
import { siteConfig } from "@/config/site";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { dateLocales, locales, toLocale, type Locale } from "@/lib/i18n/config";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  articleSchema,
  breadcrumbSchema,
  localeAlternates,
  organizationSchema,
} from "@/lib/seo";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  return locales.flatMap((locale) =>
    ARTICLES.map((article) => ({
      locale,
      slug: article.slug,
    })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: localeValue, slug } = await params;
  const locale = toLocale(localeValue);
  const { article, live } = await getPublicArticle(locale, slug);
  const dict = getDictionary(locale);

  if (!article) {
    return { title: "Article Not Found" };
  }

  const translated = live ? undefined : dict.articles[slug];
  const title = translated?.title ?? article.title;
  const summary = translated?.summary ?? article.summary;
  const keywords = translated?.keywords ?? article.keywords;
  const url = `${siteConfig.url}/${locale}/insights/${slug}`;

  return {
    title,
    description: summary,
    keywords: [...dict.seo.keywords, ...keywords],
    openGraph: {
      title,
      description: summary,
      url,
      siteName: siteConfig.name,
      type: "article",
      publishedTime: article.date,
      authors: [siteConfig.author],
      locale: dict.meta.ogLocale,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: summary,
      images: [siteConfig.ogImage],
    },
    alternates: localeAlternates(locale, `insights/${slug}`),
    robots: {
      index: true,
      follow: true,
    },
  };
}

function formatDate(iso: string, locale: Locale) {
  return new Date(iso).toLocaleDateString(dateLocales[locale], {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getAdjacentArticles(articles: typeof ARTICLES, slug: string) {
  const idx = articles.findIndex((a) => a.slug === slug);
  const prev = idx > 0 ? ARTICLES[idx - 1] : null;
  const next = idx < ARTICLES.length - 1 ? ARTICLES[idx + 1] : null;
  return { prev, next };
}

export default async function ArticlePage({ params }: Props) {
  const { locale: localeValue, slug } = await params;
  const locale = toLocale(localeValue);
  const { article, articles, live } = await getPublicArticle(locale, slug);
  const dict = getDictionary(locale);

  if (!article) {
    notFound();
  }

  const translated = live ? undefined : dict.articles[slug];
  const title = translated?.title ?? article.title;
  const summary = translated?.summary ?? article.summary;
  const body = translated?.body ?? article.body;
  const { prev, next } = getAdjacentArticles(articles, slug);
  const prevTranslated = prev && !live ? dict.articles[prev.slug] : null;
  const nextTranslated = next && !live ? dict.articles[next.slug] : null;

  return (
    <SiteShell>
      <JsonLd
        data={breadcrumbSchema(`${siteConfig.url}/${locale}/insights/${slug}`, [
          { name: dict.common.home, path: `/${locale}` },
          { name: dict.insights.label, path: `/${locale}/insights` },
          { name: title, path: `/${locale}/insights/${slug}` },
        ])}
      />
      <JsonLd
        data={articleSchema(locale, dict, article, `${siteConfig.url}/${locale}/insights/${slug}`)}
      />
      <JsonLd data={organizationSchema(dict)} />
      <article className="relative overflow-hidden bg-background py-24 text-foreground md:py-32">
        <Container className="relative z-10" size="xl">
          <nav aria-label={dict.common.breadcrumb} className="mb-14 border-b border-[#d8d8df] pb-5">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-[#777883]">
              <li>
                <Link
                  href={`/${locale}`}
                  className="text-[#777883] no-underline transition-colors hover:text-[#201a8b]"
                >
                  {dict.common.home}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link
                  href={`/${locale}/insights`}
                  className="text-[#777883] no-underline transition-colors hover:text-[#201a8b]"
                >
                  {dict.insights.label}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="max-w-[22rem] truncate text-[#393a45]">
                {title}
              </li>
            </ol>
          </nav>

          <header className="grid gap-10 border-b border-[#d8d8df] pb-14 lg:grid-cols-[minmax(0,0.75fr)_minmax(17rem,0.25fr)] lg:gap-20 lg:pb-20">
            <div>
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#201a8b]"><span>{dict.insights.categories[article.category] ?? article.category}</span><span className="h-px w-8 bg-[#201a8b]" aria-hidden /><time dateTime={article.date} className="text-[#777883]">{formatDate(article.date, locale)}</time></div>
              <h1 className="mt-7 max-w-5xl text-[clamp(3rem,7vw,7.5rem)] font-medium leading-[0.85] tracking-[-0.08em] text-[#08090b]">{title}</h1>
            </div>
            <div className="border-s border-[#b7b6c2] ps-6 lg:mt-2 lg:ps-8">
              <p className="text-lg leading-relaxed text-[#55565d]">{summary}</p>
              <div className="mt-8 font-mono text-[10px] uppercase tracking-[0.14em] text-[#777883]">{article.readTime.replace(/(\d+).*/, "$1")} {dict.insights.readTime}</div>
            </div>
          </header>

          <div className="grid gap-12 pt-14 lg:grid-cols-[minmax(10rem,0.22fr)_minmax(0,0.78fr)] lg:gap-20 lg:pt-20">
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#201a8b]">Qodily / {dict.insights.label}</p>
              <p className="mt-4 max-w-[14rem] text-sm leading-relaxed text-[#777883]">{dict.insights.writtenBy}</p>
            </aside>
            <div className="max-w-3xl">
              {body.map((paragraph, i) => (
                <p key={i} className="mb-7 text-[clamp(1.08rem,1.8vw,1.28rem)] leading-[1.75] text-[#393a45] last:mb-0">{paragraph}</p>
              ))}
            </div>
          </div>

          <nav aria-label={dict.common.articleNav} className="mt-20 border-y border-[#d8d8df] py-8 lg:ms-[22%]">
            <div className="grid gap-8 sm:grid-cols-2">
              {prev ? (
                <Link
                  href={`/${locale}/insights/${prev.slug}`}
                  className="group text-[#08090b] no-underline"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777883]">
                    {dict.common.back}
                  </span>
                  <span className="mt-3 block text-lg font-medium leading-tight tracking-[-0.03em] transition-colors group-hover:text-[#201a8b]">
                    {prevTranslated?.title ?? prev.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}
              {next ? (
                <Link
                  href={`/${locale}/insights/${next.slug}`}
                  className="group text-end text-[#08090b] no-underline"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777883]">
                    {dict.common.next}
                  </span>
                  <span className="mt-3 block text-lg font-medium leading-tight tracking-[-0.03em] transition-colors group-hover:text-[#201a8b]">
                    {nextTranslated?.title ?? next.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}
            </div>
          </nav>

          <div className="mt-10 lg:ms-[22%]">
            <Link
              href={`/${locale}/insights`}
              className="group inline-flex items-center gap-3 border-b border-[#201a8b] pb-2 text-xs font-medium uppercase tracking-[0.14em] text-[#201a8b] no-underline hover:text-[#6f5c95]"
            >
              {dict.insights.backToAll}<span aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
            </Link>
          </div>
        </Container>
      </article>
    </SiteShell>
  );
}
