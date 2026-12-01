import { redirect } from "next/navigation";
import { locales, toLocale } from "@/lib/i18n/config";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function BlogRedirectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeValue } = await params;
  const locale = toLocale(localeValue);
  redirect(`/${locale}/insights`);
}
