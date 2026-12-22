"use client";

import { siteConfig } from "@/config/site";
import { Container } from "@/components/layout";
import { Link } from "@/components/ui";
import { ScrambleText } from "@/components/interactions";
import { Logo } from "@/components/brand/Logo";
import { getMainNav, socialLinks } from "@/lib/navigation";
import { useLocale, useTranslations } from "@/lib/i18n";
import type { PublicSiteContent } from "@/lib/site-content";

export function Footer({ content }: { content?: PublicSiteContent | null }) {
  const dict = useTranslations();
  const locale = useLocale();
  const year = new Date().getFullYear();
  const navItems = getMainNav(dict, locale);
  const whatsapp = content?.whatsapp?.trim();
  const whatsappUrl = whatsapp ? whatsapp.startsWith("https://") ? whatsapp : `https://wa.me/${whatsapp.replace(/\D/g, "")}` : siteConfig.whatsapp;
  const publicSocialLinks = content?.social && Object.keys(content.social).length ? Object.entries(content.social).filter(([, href]) => /^https:\/\//.test(href)).map(([label, href]) => ({ label, href })) : socialLinks;

  return (
    <footer className="border-t border-border bg-background">
      <Container size="xl" className="py-16 md:py-24">
        <div className="grid gap-14 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1fr] lg:gap-12">
          <div className="max-w-sm">
            <Link href={`/${locale}`} className="inline-flex"><Logo /></Link>
            <p className="mt-6 text-base leading-relaxed text-muted-less">{content?.content_translations?.[locale]?.description || dict.about.body}</p>
            <Link href={`/${locale}/contact`} className="group mt-8 inline-flex items-center gap-2 border-b border-accent/50 pb-3 text-xs uppercase tracking-[0.18em] text-accent-soft transition-colors hover:border-accent hover:text-foreground">
              {dict.pages.home.startProject}<span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">↗</span>
            </Link>
          </div>

          <nav aria-label={dict.footer.capabilities} className="flex flex-col gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-more">{dict.footer.capabilities}</p>
            {dict.pages.home.serviceEntries.map((entry) => (
              <Link key={entry.title} href={`/${locale}${entry.href}`} className="text-sm text-muted transition-colors hover:text-accent-soft">{entry.title}</Link>
            ))}
          </nav>

          <nav aria-label={dict.common.footerNav} className="flex flex-col gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-more">{dict.footer.company}</p>
            {navItems.map((item) => <Link key={item.href} href={item.href} className="text-sm text-muted transition-colors hover:text-accent-soft">{item.label}</Link>)}
          </nav>

          <div className="flex flex-col gap-4 lg:items-end">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-more">{dict.footer.getInTouch}</p>
            <Link href={`mailto:${content?.email || siteConfig.email}`} external className="text-sm text-muted transition-colors hover:text-accent-soft">{content?.email || siteConfig.email}</Link>
            <Link href={whatsappUrl} external className="text-sm text-muted transition-colors hover:text-accent-soft">WhatsApp</Link>
            <p className="text-sm text-muted">{content?.address_city || siteConfig.address.city}, {content?.address_country || siteConfig.address.country}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 lg:justify-end">
              {publicSocialLinks.map((social) => <Link key={social.label} href={social.href} external className="text-sm text-muted transition-colors hover:text-accent-soft">{social.label}</Link>)}
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-border pt-6">
          <div className="flex flex-col gap-3 text-xs text-muted-more sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} {content?.legal_name || siteConfig.legalName}. {dict.footer.allRights}</p>
            <p className="uppercase tracking-[0.14em]"><ScrambleText text={`${Object.values(dict.pillars).join(". ")}.`} className="inline" /></p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
