import type { Metadata } from "next";
import { SiteShell } from "@/components/shell/SiteShell";
import { AboutPage } from "@/components/about-page/AboutPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";
import { fetchSiteContent, localizedSiteContent } from "@/lib/site-content";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, toLocale } from "@/lib/i18n/config";
import { breadcrumbSchema, localeAlternates, localBusinessSchema, organizationSchema, websiteSchema } from "@/lib/seo";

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
  const config = await fetchSiteContent();
  const content = localizedSiteContent(config, locale);

  return {
    title: dict.pages.about.title,
    description: content.description || dict.pages.about.description,
    keywords: [...dict.seo.keywords, "about", "vision", "mission", "values"],
    openGraph: {
      title: `${dict.pages.about.title} — ${siteConfig.name}`,
      description: dict.pages.about.description,
      url: `${siteConfig.url}/${locale}/about`,
      siteName: siteConfig.name,
      type: "website",
      locale: dict.meta.ogLocale,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${dict.pages.about.title} — ${siteConfig.name}`,
      description: dict.pages.about.description,
      images: [siteConfig.ogImage],
    },
    alternates: localeAlternates(locale, "about"),
  };
}

export default async function AboutRoute({ params }: Props) {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  const dict = getDictionary(locale);
  const config = await fetchSiteContent();
  const content = localizedSiteContent(config, locale);
  const url = `${siteConfig.url}/${locale}/about`;

  return (
    <SiteShell content={config}>
      <JsonLd
        data={breadcrumbSchema(url, [
          { name: "Home", path: `/${locale}` },
          { name: dict.pages.about.title, path: `/${locale}/about` },
        ])}
      />
      <JsonLd data={organizationSchema(dict)} />
      <JsonLd data={localBusinessSchema(dict)} />
      <JsonLd data={websiteSchema(dict, locale, url)} />
      <AboutPage content={content} />
    </SiteShell>
  );
}
