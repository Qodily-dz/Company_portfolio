import type { AdminLocale } from "./index";

type DatePreferences = { timezone?: string; dateFormat?: "DD/MM/YYYY" | "MM/DD/YYYY" };

function preferences(): DatePreferences {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(window.localStorage.getItem("qodily-admin-preferences") || "{}"); }
  catch { return {}; }
}

export function formatAdminDate(value: string | Date | null | undefined, locale: AdminLocale | string = "en"): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const pref = preferences();
  const format = pref.dateFormat === "MM/DD/YYYY" ? "MDY" : "DMY";
  const language = locale === "ar" ? "ar-DZ" : locale === "fr" ? "fr-FR" : "en-GB";
  const zone = pref.timezone || "Africa/Algiers";
  const parts = new Intl.DateTimeFormat(language, { day: "2-digit", month: "2-digit", year: "numeric", timeZone: zone }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value || "";
  return format === "MDY" ? `${part("month")}/${part("day")}/${part("year")}` : `${part("day")}/${part("month")}/${part("year")}`;
}

export function formatAdminDateTime(value: string | Date | null | undefined, locale: AdminLocale | string = "en"): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const pref = preferences();
  const language = locale === "ar" ? "ar-DZ" : locale === "fr" ? "fr-FR" : "en-GB";
  const time = new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit", timeZone: pref.timezone || "Africa/Algiers" }).format(date);
  return `${formatAdminDate(date, locale)} ${time}`;
}
