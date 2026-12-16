import type { Locale } from "../config";
import type { AdminCopy } from "./types";
export type AdminLocale = Locale;
export function getAdminLocale(value: string | null): AdminLocale { return value === "fr" || value === "ar" ? value : "en"; }
import dashboardEn from "./dashboard/en"; import dashboardFr from "./dashboard/fr"; import dashboardAr from "./dashboard/ar";
import proposalsEn from "./proposals/en"; import proposalsFr from "./proposals/fr"; import proposalsAr from "./proposals/ar";
import financeEn from "./finance/en"; import financeFr from "./finance/fr"; import financeAr from "./finance/ar";
import freelancersEn from "./freelancers/en"; import freelancersFr from "./freelancers/fr"; import freelancersAr from "./freelancers/ar";
import leadsEn from "./leads/en"; import leadsFr from "./leads/fr"; import leadsAr from "./leads/ar";
import settingsEn from "./settings/en"; import settingsFr from "./settings/fr"; import settingsAr from "./settings/ar";
import dashboardStatic from "./dashboard/static";
import financeStatic from "./finance/static";
import freelancersStatic from "./freelancers/static";
import projectsStatic from "./projects/static";
import servicesStatic from "./services/static"; import insightsStatic from "./insights/static"; import clientProjectsStatic from "./client-projects/static";
import campaignsStatic from "./campaigns/static";
import leadsStatic from "./leads/static";
import caseStudiesStatic from "./case-studies/static";
import contactRequestsStatic from "./contact-requests/static";
import messagesStatic from "./messages/static";
import mediaStatic from "./media/static";
import websiteStatic from "./website/static";
import navigationStatic from "./navigation/static";
import seoStatic from "./seo/static";
import usersStatic from "./users/static";
import notificationsStatic from "./notifications/static";
import searchStatic from "./search/static";
import settingsStatic from "./settings/static";

const pages: Record<string, Record<Locale, AdminCopy>> = {
  dashboard: { en: dashboardEn, fr: dashboardFr, ar: dashboardAr }, proposals: { en: proposalsEn, fr: proposalsFr, ar: proposalsAr }, finance: { en: financeEn, fr: financeFr, ar: financeAr }, freelancers: { en: freelancersEn, fr: freelancersFr, ar: freelancersAr }, leads: { en: leadsEn, fr: leadsFr, ar: leadsAr }, settings: { en: settingsEn, fr: settingsFr, ar: settingsAr },
};
export function getAdminPageCopy(page: string, locale: Locale): AdminCopy { const base = pages[page]?.[locale] ?? pages[page]?.en ?? { title: page, labels: {} }; const extra = page === "dashboard" ? dashboardStatic[locale] : page === "finance" ? financeStatic[locale] : page === "freelancers" ? freelancersStatic[locale] : page === "leads" ? leadsStatic[locale] : page === "projects" ? projectsStatic[locale] : page === "case-studies" ? caseStudiesStatic[locale] : page === "services" ? servicesStatic[locale] : page === "insights" ? insightsStatic[locale] : page === "client-projects" ? clientProjectsStatic[locale] : page === "campaigns" ? campaignsStatic[locale] : page === "contact-requests" ? contactRequestsStatic[locale] : page === "messages" ? messagesStatic[locale] : page === "media" ? mediaStatic[locale] : page === "website" ? websiteStatic[locale] : page === "navigation" ? navigationStatic[locale] : page === "seo" ? seoStatic[locale] : page === "users" ? usersStatic[locale] : page === "notifications" ? notificationsStatic[locale] : page === "search" ? searchStatic[locale] : page === "settings" ? settingsStatic[locale] : {}; return { ...base, labels: { ...base.labels, ...extra } }; }
export { pages as adminPageDictionaries };
