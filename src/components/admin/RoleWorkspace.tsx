"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ArrowUpRight, CalendarDays, CheckCircle2, FolderKanban, LogOut, RefreshCw } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { formatAdminDate } from "@/lib/i18n/admin/format-date";
import { adminApi, ApiError, type FreelancerOverview, useAdminUser } from "./api";
import { LoginScreen } from "./LoginScreen";
import { Button, Loading, StatusBadge } from "./ui";
import { ToastProvider } from "./Toast";

const Campaigns = dynamic(() => import("./sections/Campaigns"), { loading: () => <Loading label="Loading campaigns…" /> });
type Kind = "editor" | "freelancer";

const copy = {
  en: { editor: "Campaign studio", freelancer: "My delivery", editorIntro: "Plan campaigns, review content, and keep every channel on schedule.", freelancerIntro: "Your assigned projects and tasks, in one focused workspace.", projects: "Assigned projects", tasks: "Your tasks", noProfile: "No freelancer profile is linked to your account. An admin can link it in Freelancers → Edit → Dashboard login account.", noProjects: "No projects are assigned to you yet.", noTasks: "You have no assigned tasks yet.", refresh: "Refresh", signOut: "Sign out", due: "Due", phase: "Phase", loading: "Loading your work…", error: "Could not load your work.", role: "Private team workspace" },
  fr: { editor: "Studio campagnes", freelancer: "Mes livrables", editorIntro: "Planifiez les campagnes, révisez les contenus et suivez chaque canal.", freelancerIntro: "Vos projets et tâches assignés dans un espace ciblé.", projects: "Projets assignés", tasks: "Vos tâches", noProfile: "Aucun profil freelance n’est lié à votre compte. Un administrateur peut le lier dans Freelances → Modifier → Compte de connexion.", noProjects: "Aucun projet ne vous est encore assigné.", noTasks: "Vous n’avez aucune tâche assignée.", refresh: "Actualiser", signOut: "Se déconnecter", due: "Échéance", phase: "Phase", loading: "Chargement de votre travail…", error: "Impossible de charger votre travail.", role: "Espace d’équipe privé" },
  ar: { editor: "استوديو الحملات", freelancer: "أعمالي", editorIntro: "خطط للحملات وراجع المحتوى وتابع مواعيد النشر.", freelancerIntro: "المشاريع والمهام المسندة إليك في مساحة واحدة.", projects: "المشاريع المسندة", tasks: "مهامك", noProfile: "لا يوجد ملف مستقل مرتبط بحسابك. يمكن للمسؤول ربطه من المستقلون ← تعديل ← حساب الدخول.", noProjects: "لم تُسند إليك مشاريع بعد.", noTasks: "لا توجد مهام مسندة إليك.", refresh: "تحديث", signOut: "تسجيل الخروج", due: "الموعد", phase: "المرحلة", loading: "جارٍ تحميل أعمالك…", error: "تعذر تحميل أعمالك.", role: "مساحة عمل خاصة بالفريق" },
} as const;

const workStatus: Record<string, Record<"en" | "fr" | "ar", string>> = {
  PLANNING: { en: "Planning", fr: "Planification", ar: "التخطيط" },
  IN_PROGRESS: { en: "In progress", fr: "En cours", ar: "قيد التنفيذ" },
  BLOCKED: { en: "Blocked", fr: "Bloqué", ar: "متوقف" },
  DELIVERED: { en: "Delivered", fr: "Livré", ar: "تم التسليم" },
  BACKLOG: { en: "Backlog", fr: "À planifier", ar: "قائمة الانتظار" },
  AVAILABLE: { en: "Available", fr: "Disponible", ar: "متاحة" },
  ASSIGNED: { en: "Assigned", fr: "Assignée", ar: "مسندة" },
  CLAIMED: { en: "Claimed", fr: "Prise en charge", ar: "تم استلامها" },
  INTERNAL_REVIEW: { en: "Internal review", fr: "Revue interne", ar: "مراجعة داخلية" },
  CHANGES_REQUESTED: { en: "Changes requested", fr: "Modifications demandées", ar: "تعديلات مطلوبة" },
  DONE: { en: "Done", fr: "Terminée", ar: "مكتملة" },
  ON_HOLD: { en: "On hold", fr: "En attente", ar: "معلقة" },
  CANCELLED: { en: "Cancelled", fr: "Annulée", ar: "ملغاة" },
};

function statusLabel(status: string, locale: "en" | "fr" | "ar") {
  return workStatus[status]?.[locale] || status.replaceAll("_", " ");
}

function FreelancerWork() {
  const locale = useAdminLocale();
  const t = copy[locale];
  const [data, setData] = useState<FreelancerOverview | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const response = await adminApi.freelancerOverview();
      setData(response.data);
      setError("");
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : copy[locale].error);
    }
  }, [locale]);
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, [load]);

  if (!data && !error) return <Loading label={t.loading} />;
  return <div className="space-y-7">
    {error && <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-error/30 bg-error/10 p-4 text-sm text-error"><span>{error}</span><Button variant="ghost" onClick={() => void load()}><RefreshCw size={15} />{t.refresh}</Button></div>}
    {data && !data.profile && <div className="rounded-xl border border-warning/30 bg-warning/10 p-5 text-sm text-foreground">{t.noProfile}</div>}
    {data?.profile && <>
      <section aria-labelledby="assigned-projects" className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex items-center gap-3 border-b border-border p-5"><FolderKanban className="text-accent" size={19} /><h2 id="assigned-projects" className="text-base font-semibold">{t.projects}</h2><span className="ms-auto text-sm tabular-nums text-muted">{data.projects.length}</span></div>
        {data.projects.length ? <div className="grid gap-3 p-4 sm:grid-cols-2">{data.projects.map(({ id, project }) => project && <article key={id} className="rounded-xl border border-border bg-background p-4"><div className="flex items-start justify-between gap-3"><h3 className="text-sm font-semibold text-foreground">{project.name}</h3><StatusBadge tone="blue">{statusLabel(project.status, locale)}</StatusBadge></div><div className="mt-5 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(0, Math.min(100, project.progress_percent || 0))}%` }} /></div><p className="mt-2 text-xs text-muted">{project.progress_percent || 0}%</p></article>)}</div> : <p className="p-6 text-sm text-muted">{t.noProjects}</p>}
      </section>
      <section aria-labelledby="assigned-tasks" className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex items-center gap-3 border-b border-border p-5"><CheckCircle2 className="text-accent" size={19} /><h2 id="assigned-tasks" className="text-base font-semibold">{t.tasks}</h2><span className="ms-auto text-sm tabular-nums text-muted">{data.tasks.length}</span></div>
        {data.tasks.length ? <div className="divide-y divide-border">{data.tasks.map((task) => <article key={task.id} className="flex flex-wrap items-start gap-3 px-5 py-4"><div className="min-w-0 flex-1"><h3 className="text-sm font-medium text-foreground">{task.title}</h3><p className="mt-1 text-xs text-muted">{task.phase?.name ? `${t.phase}: ${task.phase.name}` : task.priority}</p></div><div className="flex flex-col items-end gap-1"><StatusBadge tone="blue">{statusLabel(task.status, locale)}</StatusBadge>{task.target_at && <span className="flex items-center gap-1 text-xs text-muted"><CalendarDays size={12} />{t.due} {formatAdminDate(task.target_at, locale)}</span>}</div></article>)}</div> : <p className="p-6 text-sm text-muted">{t.noTasks}</p>}
      </section>
    </>}
  </div>;
}

export function RoleWorkspace({ kind }: { kind: Kind }) {
  const router = useRouter();
  const user = useAdminUser();
  const locale = useAdminLocale();
  const t = copy[locale];
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    const storedTheme = window.localStorage.getItem("qodily-theme");
    const theme = storedTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [locale]);
  useEffect(() => {
    if (user?.role === "ADMIN") router.replace("/admin");
    if (user?.role === "EDITOR" && kind !== "editor") router.replace("/editor-dashboard");
    if (user?.role === "FREELANCER" && kind !== "freelancer") router.replace("/freelancer-dashboard");
  }, [kind, router, user?.role]);
  if (!user) return <LoginScreen onSuccess={() => {}} />;
  if (user.role.toLowerCase() !== kind) return <Loading label={t.loading} />;

  return <ToastProvider><div className="min-h-screen bg-background text-foreground">
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl"><div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-8"><Logo markClassName="h-7 w-auto text-foreground" /><span className="hidden h-6 w-px bg-border sm:block" /><span className="min-w-0 flex-1 truncate text-sm font-semibold">{t[kind]}</span><div dir="ltr" className="flex rounded-lg bg-secondary p-1" aria-label="Language">{(["en", "fr", "ar"] as const).map((language) => <button key={language} type="button" aria-pressed={locale === language} onClick={() => { window.localStorage.setItem("qodily-admin-locale", language); window.dispatchEvent(new Event("qodily-admin-locale-change")); }} className={`rounded-md px-2.5 py-1.5 text-xs ${locale === language ? "bg-surface font-semibold text-foreground shadow-sm" : "text-muted"}`}>{language === "ar" ? "ع" : language.toUpperCase()}</button>)}</div><button type="button" onClick={() => void adminApi.logout()} title={t.signOut} aria-label={t.signOut} className="rounded-lg border border-border p-2 text-muted hover:text-foreground"><LogOut size={17} /></button></div></header>
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10"><div className="mb-8 border-b border-border pb-7"><p className="text-xs font-medium text-accent">{t.role}</p><div className="mt-3 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t[kind]}</h1><p className="mt-2 max-w-2xl text-sm text-muted">{kind === "editor" ? t.editorIntro : t.freelancerIntro}</p></div><span className="inline-flex items-center gap-1 text-xs text-muted">{user.name}<ArrowUpRight size={14} /></span></div></div>{kind === "editor" ? <Campaigns /> : <FreelancerWork />}</main>
  </div></ToastProvider>;
}
