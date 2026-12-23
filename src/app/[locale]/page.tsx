import { SiteShell } from "@/components/shell/SiteShell";
import { PrecisionHome } from "@/components/sections/home/PrecisionHome";
import { JsonLd } from "@/components/seo/JsonLd";
import { defaultLocale, locales, toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { siteConfig } from "@/config/site";
import { fetchSiteContent, localizedSiteContent } from "@/lib/site-content";
import { fetchProjects } from "@/lib/work-api";
import { getPublicArticles } from "@/lib/insights-api";
import {
  localBusinessSchema,
  organizationSchema,
  websiteSchema,
  servicesSchema,
  localeAlternates,
} from "@/lib/seo";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<import("next").Metadata> {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  const dict = getDictionary(locale);
  const config = await fetchSiteContent();
  const copy = localizedSiteContent(config, locale);
  const languages: Record<string, string> = {
    "x-default": "/",
  };
  for (const l of locales) {
    languages[l] = l === defaultLocale ? "/" : `/${l}`;
  }
  return {
    alternates: {
      ...localeAlternates(locale),
      languages,
    },
    openGraph: {
      title: copy.heroTitle || dict.meta.title,
      description: copy.heroDescription || dict.meta.description,
      url: `${siteConfig.url}/${locale}`,
      siteName: siteConfig.name,
      type: "website",
      locale: dict.meta.ogLocale,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [siteConfig.ogImage],
    },
  };
}

export default async function LocaleHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  const dict = getDictionary(locale);
  const [config, projects, insights] = await Promise.all([fetchSiteContent(), fetchProjects(locale), getPublicArticles(locale)]);
  const url = `${siteConfig.url}/${locale}`;
  const seo = [
    organizationSchema(dict),
    websiteSchema(dict, locale, url),
    ...servicesSchema(dict, url),
    localBusinessSchema(dict),
  ];

  return (
    <SiteShell variant="editorial" content={config}>
      {seo.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <PrecisionHome content={localizedSiteContent(config, locale)} contactEmail={config?.email} featuredProjects={projects.items.filter((project) => project.featured)} articles={insights.articles} />
    </SiteShell>
  );
}
