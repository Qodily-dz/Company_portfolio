import type { Metadata } from "next";
import { SiteShell } from "@/components/shell/SiteShell";
import { Process } from "@/components/sections/process";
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

  return {
    title: dict.pages.process.title,
    description: dict.pages.process.description,
    keywords: [...dict.seo.keywords, "process", "digital product process", "how we work"],
    openGraph: {
      title: `${dict.pages.process.title} — ${siteConfig.name}`,
      description: dict.pages.process.description,
      url: `${siteConfig.url}/${locale}/process`,
      siteName: siteConfig.name,
      type: "website",
      locale: dict.meta.ogLocale,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${dict.pages.process.title} — ${siteConfig.name}`,
      description: dict.pages.process.description,
      images: [siteConfig.ogImage],
    },
    alternates: localeAlternates(locale, "process"),
  };
}

export default async function ProcessRoute({ params }: Props) {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  const dict = getDictionary(locale);
  const url = `${siteConfig.url}/${locale}/process`;

  return (
    <SiteShell>
      <JsonLd
        data={breadcrumbSchema(url, [
          { name: "Home", path: `/${locale}` },
          { name: dict.pages.process.title, path: `/${locale}/process` },
        ])}
      />
      <JsonLd data={organizationSchema(dict)} />
      <Process />
    </SiteShell>
  );
}
