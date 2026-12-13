import type { Metadata, Viewport } from "next";
import { MotionConfig } from "framer-motion";
import { siteConfig } from "@/config/site";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { I18nProvider } from "./i18n-provider";
import { Plausible } from "@/components/analytics/Plausible";
import { PageTransitionLoader } from "@/components/shell/PageTransitionLoader";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { localeAlternates } from "@/lib/seo";
import { isRtl, ogLocales, toLocale } from "@/lib/i18n/config";
import "../globals.css";

type LayoutMetaProps = {
  params: Promise<{ locale: string }>;
};

export const viewport: Viewport = {
  themeColor: "#F7F7F9",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutMetaProps): Promise<Metadata> {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  const dict = getDictionary(locale);

  return {
    metadataBase: new URL(siteConfig.url),
    alternates: localeAlternates(locale),
    title: {
      default: dict.meta.title,
      template: `%s — ${siteConfig.name}`,
    },
    description: dict.meta.description,
    keywords: [...dict.seo.keywords],
    authors: [{ name: siteConfig.author }],
    openGraph: {
      type: "website",
      locale: dict.meta.ogLocale,
      alternateLocale: Object.values(ogLocales).filter((l) => l !== dict.meta.ogLocale),
      url: `${siteConfig.url}/${locale}`,
      siteName: siteConfig.name,
      title: dict.meta.title,
      description: dict.meta.description,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [siteConfig.ogImage],
    },
    icons: {
      icon: [
        { url: "/favicon.ico?v=2" },
        { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
      ],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  const dict = getDictionary(locale);
  const rtl = isRtl(locale);

  return (
    <html
      lang={locale}
      dir={rtl ? "rtl" : "ltr"}
      className="scrollbar-thin antialiased"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => { try { const stored = localStorage.getItem("qodily-theme"); const preferred = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"; const theme = stored === "light" || stored === "dark" ? stored : preferred; document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme; } catch (_) {} })();`,
          }}
        />
        <link rel="icon" type="image/x-icon" href="/favicon.ico?v=2" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=2" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2" />
        {process.env.NODE_ENV === "production" && <Plausible />}
      </head>
      <body className="min-h-full bg-background text-foreground" suppressHydrationWarning>
        <MotionConfig reducedMotion="user">
          <TooltipProvider>
            <I18nProvider locale={locale} dict={dict}>
              <PageTransitionLoader>{children}</PageTransitionLoader>
            </I18nProvider>
          </TooltipProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
