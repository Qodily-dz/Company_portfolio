import { api } from "@/lib/api";
import type { Locale } from "@/lib/i18n/config";

export type SiteTranslation = {
  tagline?: string;
  positioning?: string;
  description?: string;
  heroTitle?: string;
  heroDescription?: string;
};

export type PublicSiteContent = {
  name?: string;
  legal_name?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  address_city?: string;
  address_country?: string;
  social?: Record<string, string>;
  content_translations?: Partial<Record<Locale, SiteTranslation>>;
};

export async function fetchSiteContent(): Promise<PublicSiteContent | null> {
  try {
    const { data } = await api.get<PublicSiteContent>("/api/config");
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

export function localizedSiteContent(config: PublicSiteContent | null, locale: Locale): SiteTranslation {
  const translations = config?.content_translations;
  return translations?.[locale] || {};
}
