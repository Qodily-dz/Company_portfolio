"use client";
import Image from "next/image";

import {
  Activity,
  ArrowLeft,
  Ban,
  Check,
  Clock3,
  Eye,
  FilePlus2,
  FileText,
  Layers3,
  Pencil,
  Printer,
  RefreshCw,
  Trash2,
  WalletCards,
  X,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AdminShell } from "../AdminShell";
import { AdminSectionBoundary } from "../AdminSectionBoundary";
import { LoginScreen } from "../LoginScreen";
import { confirmHold } from "../Motion";
import {
  adminApi,
  ApiError,
  type ClientProjectRecord,
  type ProjectExecutionRecord,
  type ProjectPhaseRecord,
  useAdminUser,
} from "../api";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { Button, EmptyState, Field, Loading, SectionCard, StatusBadge, fieldCls } from "../ui";
const ProjectExecution = dynamic(() => import("./ProjectExecution"), { loading: () => <Loading /> });
const ProjectWorkspace = dynamic(() => import("./ProjectWorkspace"), { loading: () => <Loading /> });

type Locale = "en" | "fr" | "ar";
type Tab = "overview" | "timeline" | "issues" | "files" | "payments" | "delivery" | "communication" | "closeout" | "report";

const tabs: Tab[] = ["overview", "timeline", "issues", "files", "payments", "delivery", "communication", "closeout", "report"];
const statusTone: Record<string, "gray" | "blue" | "amber" | "green" | "red"> = {
  PLANNING: "gray", AWAITING_DEPOSIT: "amber", IN_PROGRESS: "blue", ACTIVE: "blue", ON_HOLD: "amber",
  REVIEW: "amber", BLOCKED: "red", DELIVERED: "green", CLOSED: "green", ARCHIVED: "gray", CANCELLED: "gray",
};
const copy: Record<Locale, Record<string, string>> = {
  en: {
    eyebrow: "Client project", back: "Back to client projects", overview: "Overview", timeline: "Timeline", issues: "Issues",
    files: "Files", payments: "Payments", delivery: "Delivery controls", communication: "Client communication", closeout: "Closeout", activity: "Activity", report: "Report", execution: "Execution", workspace: "Workspace", addFile: "Add file", preview: "Preview", print: "Print report", edit: "Edit project", cancelEdit: "Cancel edit", save: "Save changes",
    refresh: "Refresh", progress: "Progress", budget: "Budget", due: "Due date", relationship: "Relationship", client: "Client", lead: "Lead", snapshot: "Project snapshot",
    description: "Description", projectGuide: "Use this workspace to plan delivery, coordinate freelancers, review work, and close the project safely.", timelineHelp: "Phases turn the approved scope into milestones with clear ownership and progress.", issuesHelp: "Review phase tasks and blockers before work is sent for client approval.", filesHelp: "Keep proposals, contracts, briefs, invoices, and delivery files together.", paymentsHelp: "Track deposits, milestone payments, receipts, and the remaining balance.", deliveryHelp: "Record approvals, changes, delays, and decisions that affect delivery.", communicationHelp: "Keep meetings, client requests, and follow-ups traceable in one place.", closeoutHelp: "Finish handover, final approval, warranty, and post-project support steps.", reportHelp: "This is a read-only snapshot you can print or save for project records.", phases: "phases", tasks: "tasks", open: "Open", details: "Details", loading: "Loading…",
    loadingProject: "Loading project shell…", loadingSection: "Loading this section…", retry: "Retry", noDescription: "No description recorded.",
    noPhases: "No phases have been created yet.", noFiles: "No project files yet.", noActivity: "No activity recorded yet.", noPayments: "No payments recorded yet.",
    noIssues: "No issues or tasks are visible yet.", cancel: "Cancel project", delete: "Delete project", cancelConfirm: "Cancel this project? Assigned freelancers will be unlinked.",
    deleteConfirm: "Delete this cancelled project? This cannot be undone.", cancelled: "Project cancelled", deleted: "Project deleted", saveError: "Could not save project.",
    loadError: "Could not load this project.", amount: "Amount", method: "Method", status: "Status", date: "Date", meeting: "Meeting", decision: "Decision",
    noData: "No records for this section.", editHint: "Project fields are read-only until you choose Edit.", name: "Project name", notes: "Internal notes", starts: "Start date", remaining: "Remaining", changes: "Changes", delays: "Delays",
  },
  fr: {
    eyebrow: "Projet client", back: "Retour aux projets clients", overview: "Aperçu", timeline: "Chronologie", issues: "Problèmes",
    files: "Fichiers", payments: "Paiements", delivery: "Pilotage de la livraison", communication: "Communication client", closeout: "Clôture", activity: "Activité", report: "Rapport", execution: "Exécution", workspace: "Espace de travail", addFile: "Ajouter un fichier", preview: "Aperçu", print: "Imprimer le rapport", edit: "Modifier le projet", cancelEdit: "Annuler", save: "Enregistrer",
    refresh: "Actualiser", progress: "Progression", budget: "Budget", due: "Échéance", relationship: "Relation", client: "Client", lead: "Prospect", snapshot: "Aperçu du projet",
    description: "Description", projectGuide: "Utilisez cet espace pour planifier la livraison, coordonner les freelances, réviser le travail et clôturer le projet en toute sécurité.", timelineHelp: "Les phases transforment le périmètre validé en étapes avec responsables et progression.", issuesHelp: "Vérifiez les tâches et les blocages avant d’envoyer le travail au client.", filesHelp: "Regroupez propositions, contrats, briefs, factures et fichiers livrés.", paymentsHelp: "Suivez l’acompte, les paiements d’étape, les justificatifs et le solde restant.", deliveryHelp: "Consignez les validations, changements, retards et décisions liés à la livraison.", communicationHelp: "Gardez les réunions, demandes client et suivis dans un historique traçable.", closeoutHelp: "Terminez la remise, la validation finale, la garantie et le support après projet.", reportHelp: "Cette vue est un résumé en lecture seule à imprimer ou enregistrer.", phases: "phases", tasks: "tâches", open: "Ouvrir", details: "Détails", loading: "Chargement…",
    loadingProject: "Chargement du projet…", loadingSection: "Chargement de la section…", retry: "Réessayer", noDescription: "Aucune description.",
    noPhases: "Aucune phase créée.", noFiles: "Aucun fichier.", noActivity: "Aucune activité.", noPayments: "Aucun paiement.", noIssues: "Aucun problème ou tâche visible.",
    cancel: "Annuler le projet", delete: "Supprimer le projet", cancelConfirm: "Annuler ce projet ? Les freelances seront désassignés.", deleteConfirm: "Supprimer ce projet annulé ? Cette action est irréversible.",
    cancelled: "Projet annulé", deleted: "Projet supprimé", saveError: "Impossible d’enregistrer.", loadError: "Impossible de charger ce projet.", amount: "Montant", method: "Méthode", status: "Statut", date: "Date", meeting: "Réunion", decision: "Décision", noData: "Aucun enregistrement.", editHint: "Les champs sont en lecture seule jusqu’à Modification.", name: "Nom du projet", notes: "Notes internes", starts: "Date de début", remaining: "Restant", changes: "Changements", delays: "Retards",
  },
  ar: {
    eyebrow: "مشروع عميل", back: "العودة إلى مشاريع العملاء", overview: "نظرة عامة", timeline: "الخط الزمني", issues: "المهام والمشكلات",
    files: "الملفات", payments: "الدفعات", delivery: "ضبط التسليم", communication: "تواصل العميل", closeout: "الإغلاق", activity: "النشاط", report: "التقرير", execution: "التنفيذ", workspace: "مساحة العمل", addFile: "إضافة ملف", preview: "معاينة", print: "طباعة التقرير", edit: "تعديل المشروع", cancelEdit: "إلغاء التعديل", save: "حفظ التغييرات",
    refresh: "تحديث", progress: "التقدم", budget: "الميزانية", due: "تاريخ التسليم", relationship: "العلاقة", client: "العميل", lead: "العميل المحتمل", snapshot: "ملخص المشروع",
    description: "الوصف", projectGuide: "استخدم مساحة العمل هذه لتخطيط التسليم وتنسيق المستقلين ومراجعة العمل وإغلاق المشروع بأمان.", timelineHelp: "تحوّل المراحل النطاق المعتمد إلى محطات واضحة مع مسؤولين ونسبة تقدم.", issuesHelp: "راجع مهام المراحل والعوائق قبل إرسال العمل إلى العميل للموافقة.", filesHelp: "اجمع العروض والعقود والملخصات والفواتير وملفات التسليم في مكان واحد.", paymentsHelp: "تابع العربون ودفعات المراحل والإيصالات والمبلغ المتبقي.", deliveryHelp: "سجّل الموافقات والتغييرات والتأخيرات والقرارات التي تؤثر على التسليم.", communicationHelp: "احتفظ بالاجتماعات وطلبات العميل والمتابعات في سجل واضح.", closeoutHelp: "أكمل التسليم والموافقة النهائية والضمان ودعم ما بعد المشروع.", reportHelp: "هذا ملخص للقراءة فقط ويمكن طباعته أو حفظه لسجلات المشروع.", phases: "مراحل", tasks: "مهام", open: "فتح", details: "التفاصيل", loading: "جارٍ التحميل…",
    loadingProject: "جارٍ تحميل المشروع…", loadingSection: "جارٍ تحميل القسم…", retry: "إعادة المحاولة", noDescription: "لا يوجد وصف.", noPhases: "لم تتم إضافة مراحل بعد.", noFiles: "لا توجد ملفات.", noActivity: "لا يوجد نشاط مسجل.", noPayments: "لا توجد دفعات مسجلة.", noIssues: "لا توجد مهام أو مشكلات ظاهرة.",
    cancel: "إلغاء المشروع", delete: "حذف المشروع", cancelConfirm: "هل تريد إلغاء المشروع؟ سيتم فك ربط المستقلين.", deleteConfirm: "هل تريد حذف المشروع الملغى؟ لا يمكن التراجع عن هذا الإجراء.", cancelled: "تم إلغاء المشروع", deleted: "تم حذف المشروع", saveError: "تعذر حفظ المشروع.", loadError: "تعذر تحميل المشروع.", amount: "المبلغ", method: "الطريقة", status: "الحالة", date: "التاريخ", meeting: "اجتماع", decision: "قرار", noData: "لا توجد سجلات لهذا القسم.", editHint: "الحقول للقراءة فقط حتى تختار تعديل.", name: "اسم المشروع", notes: "ملاحظات داخلية", starts: "تاريخ البدء", remaining: "المتبقي", changes: "التغييرات", delays: "التأخيرات",
  },
};

function readable(value: string, locale: Locale) {
  const dictionary: Record<string, Record<Locale, string>> = {
    PLANNING: { en: "Planning", fr: "Planification", ar: "التخطيط" }, AWAITING_DEPOSIT: { en: "Awaiting deposit", fr: "En attente d’acompte", ar: "بانتظار العربون" },
    IN_PROGRESS: { en: "In progress", fr: "En cours", ar: "قيد التنفيذ" }, ACTIVE: { en: "Active", fr: "Actif", ar: "نشط" }, ON_HOLD: { en: "On hold", fr: "En pause", ar: "متوقف مؤقتًا" },
    REVIEW: { en: "Review", fr: "Révision", ar: "مراجعة" }, BLOCKED: { en: "Blocked", fr: "Bloqué", ar: "محظور" }, DELIVERED: { en: "Delivered", fr: "Livré", ar: "تم التسليم" }, CLOSED: { en: "Closed", fr: "Fermé", ar: "مغلق" }, ARCHIVED: { en: "Archived", fr: "Archivé", ar: "مؤرشف" }, CANCELLED: { en: "Cancelled", fr: "Annulé", ar: "ملغى" },
  };
  return dictionary[value]?.[locale] || value.replaceAll("_", " ");
}

function date(value: string | null | undefined, locale: Locale) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString(locale === "ar" ? "ar-DZ" : locale === "fr" ? "fr-FR" : "en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function ClientProjectPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const projectId = typeof params?.id === "string" ? params.id : "";
  const user = useAdminUser();
  const locale = useAdminLocale() as Locale;
  const userId = user?.id;
  const t = useCallback((key: string, fallback = key) => (copy[locale] || copy.en)[key] || copy.en[key] || fallback, [locale]);
  const [collapsed, setCollapsed] = useState(false);
  const [project, setProject] = useState<ClientProjectRecord | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [execution, setExecution] = useState<ProjectExecutionRecord | null>(null);
  const [report, setReport] = useState<Record<string, unknown> | null>(null);
  const [phaseDetails, setPhaseDetails] = useState<Record<string, ProjectPhaseRecord>>({});
  const [loading, setLoading] = useState(true);
  const [loadingTab, setLoadingTab] = useState<Tab | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: "", description: "", notes: "", startsAt: "", dueAt: "" });
  const requestSeq = useRef(0);

  const loadShell = useCallback(async () => {
    if (!userId || !projectId) return;
    const seq = ++requestSeq.current;
    setLoading(true); setError("");
    try {
      const result = await adminApi.clientProjectShell(projectId);
      if (seq !== requestSeq.current) return;
      setProject(result.data);
      setDraft({ name: result.data.name || "", description: result.data.description || "", notes: result.data.notes || "", startsAt: result.data.starts_at?.slice(0, 10) || "", dueAt: result.data.due_at?.slice(0, 10) || "" });
    } catch (err) {
      if (seq === requestSeq.current) setError(err instanceof ApiError ? err.message : t("loadError"));
    } finally { if (seq === requestSeq.current) setLoading(false); }
  }, [projectId, t, userId]);

  useEffect(() => { const timer = window.setTimeout(() => { void loadShell(); }, 0); return () => { window.clearTimeout(timer); requestSeq.current += 1; }; }, [loadShell]);

  async function loadTab(next: Tab) {
    setTab(next);
    if (!projectId || next === "overview" || loadingTab === next) return;
    setLoadingTab(next); setError("");
    try {
      if (next === "issues" && !execution) {
        const result = await adminApi.projectExecution(projectId, "summary");
        setExecution(result.data);
      }
      if (next === "report" && !report) {
        const result = await adminApi.projectReport(projectId);
        setReport(result.data);
      }
    } catch (err) { setError(err instanceof ApiError ? err.message : t("loadError")); }
    finally { setLoadingTab(null); }
  }

  async function openPhase(phaseId: string) {
    if (phaseDetails[phaseId]) return;
    try {
      const result = await adminApi.projectExecutionPhase(projectId, phaseId);
      setPhaseDetails((current) => ({ ...current, [phaseId]: result.data }));
    } catch (err) { setError(err instanceof ApiError ? err.message : t("loadError")); }
  }

  async function save() {
    if (!project) return;
    try {
      setError("");
      const result = await adminApi.clientProjectUpdate(project.id, { name: draft.name.trim(), description: draft.description, notes: draft.notes, startsAt: draft.startsAt || null, dueAt: draft.dueAt || null });
      setProject((current) => current ? { ...current, ...result.data } : result.data); setEditing(false);
    } catch (err) { setError(err instanceof ApiError ? err.message : t("saveError")); }
  }

  async function cancelProject() {
    if (!project || project.status === "CANCELLED" || !(await confirmHold(t("cancelConfirm")))) return;
    try { await adminApi.clientProjectUpdate(project.id, { status: "CANCELLED" }); await loadShell(); } catch (err) { setError(err instanceof ApiError ? err.message : t("saveError")); }
  }

  async function deleteProject() {
    if (!project || project.status !== "CANCELLED" || !(await confirmHold(t("deleteConfirm")))) return;
    try { await adminApi.clientProjectDelete(project.id); router.push("/admin?section=client-projects"); } catch (err) { setError(err instanceof ApiError ? err.message : t("saveError")); }
  }

  if (!user) return <LoginScreen onSuccess={() => {}} />;
  if (loading && !project) return <AdminShell active="client-projects" onNavigate={(section) => router.push(`/admin?section=${section}`)} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} user={user} onLogout={async () => { await adminApi.logout(); }}><Loading label={t("loadingProject")} /></AdminShell>;
  if (!project) return <AdminShell active="client-projects" onNavigate={(section) => router.push(`/admin?section=${section}`)} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} user={user} onLogout={async () => { await adminApi.logout(); }}><div role="alert" className="rounded-xl border border-error/30 bg-error/10 p-5 text-sm text-error">{error || t("loadError")} <Button variant="ghost" onClick={() => void loadShell()}>{t("retry")}</Button></div></AdminShell>;

  const phaseCount = execution?.phases.length ?? 0;
  const taskCount = execution?.phases.reduce((sum, phase) => sum + (phase.task_count || phase.tasks?.length || 0), 0) ?? 0;
  const summaryCards = [
    { label: t("status"), value: readable(project.status, locale), tone: statusTone[project.status] },
    { label: t("progress"), value: `${Math.round(Number(project.progress_percent || 0))}%` },
    { label: t("budget"), value: `${Number(project.agreed_price || 0).toLocaleString(locale === "ar" ? "ar-DZ" : "en-US")} ${project.currency || "DZD"}` },
    { label: t("due"), value: date(project.due_at, locale) },
  ];

  return <AdminShell active="client-projects" onNavigate={(section) => router.push(`/admin?section=${section}`)} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} user={user} onLogout={async () => { await adminApi.logout(); }}>
    <div className="mx-auto flex max-w-[1500px] flex-col gap-5 pb-10">
      <button type="button" onClick={() => router.push("/admin?section=client-projects")} className="inline-flex w-fit items-center gap-2 text-xs text-muted transition-colors hover:text-foreground"><ArrowLeft size={14} />{t("back")}</button>
      <header className="rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(10,10,10,.08)] md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
           <div className="min-w-0"><div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] text-muted"><span className="font-mono uppercase tracking-[.12em]">PRJ-{project.id.slice(0, 6).toUpperCase()}</span><span>·</span><span>{t("eyebrow")}</span></div><h1 className="truncate text-2xl font-semibold tracking-[-.04em] text-foreground md:text-3xl">{project.name}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{project.description || t("noDescription")}</p><p className="mt-2 max-w-3xl text-xs leading-5 text-muted">{t("projectGuide")}</p><div className="mt-4 flex flex-wrap items-center gap-2"><StatusBadge tone={statusTone[project.status]}>{readable(project.status, locale)}</StatusBadge>{project.client && <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] text-muted">{project.client.company || project.client.name}</span>}{project.lead && <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] text-muted">{project.lead.name}</span>}</div></div>
          <div className="flex items-center gap-1"><Button variant="ghost" onClick={() => void loadShell()} aria-label={t("refresh")} title={t("refresh")}><RefreshCw size={15} /></Button><Button variant="ghost" onClick={() => setEditing((value) => !value)} aria-label={editing ? t("cancelEdit") : t("edit")} title={editing ? t("cancelEdit") : t("edit")}><Pencil size={15} /></Button></div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4">{summaryCards.map((card) => <div key={card.label} className="rounded-xl border border-border/80 bg-background/60 p-3"><p className="text-[10px] uppercase tracking-[.1em] text-muted-more">{card.label}</p>{card.tone ? <div className="mt-2"><StatusBadge tone={card.tone}>{card.value}</StatusBadge></div> : <p className="mt-2 text-sm font-semibold text-foreground tabular-nums">{card.value}</p>}</div>)}</div>
      </header>

      {error && <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-xs text-error"><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss"><X size={14} /></button></div>}
      <nav dir="ltr" aria-label={t("eyebrow")} role="tablist" className="w-full overflow-x-auto rounded-lg bg-secondary p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="relative isolate flex min-w-[1080px] sm:grid sm:min-w-0 sm:grid-cols-9">
          <span aria-hidden="true" className="admin-tab-indicator" style={{ width: "calc((100% - .5rem) / 9)", translate: `${tabs.indexOf(tab) * 100}% 0` }} />
          {tabs.map((item) => <button key={item} type="button" role="tab" aria-selected={tab === item} data-state={tab === item ? "active" : "inactive"} onClick={(event) => { event.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); void loadTab(item); }} className="relative z-10 min-w-[120px] flex-1 rounded-md px-2 py-2.5 text-center text-[11px] font-medium text-muted data-[state=active]:text-foreground sm:min-w-0 sm:px-3">{t(item)}</button>)}
        </div>
      </nav>

      {editing && <SectionCard title={t("edit")} action={<Button variant="ghost" onClick={() => setEditing(false)}><X size={14} />{t("cancelEdit")}</Button>}><div className="grid gap-3 p-5 md:grid-cols-2"><Field label={t("name")}><input className={fieldCls} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></Field><Field label={t("starts")}><input className={fieldCls} type="date" value={draft.startsAt} onChange={(event) => setDraft({ ...draft, startsAt: event.target.value })} /></Field><Field label={t("due")}><input className={fieldCls} type="date" value={draft.dueAt} onChange={(event) => setDraft({ ...draft, dueAt: event.target.value })} /></Field><Field label={t("notes")}><input className={fieldCls} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} /></Field><Field label={t("description")} className="md:col-span-2"><textarea className={`${fieldCls} min-h-24`} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></Field><div className="flex items-center justify-between gap-3 md:col-span-2"><p className="text-[11px] text-muted">{t("editHint")}</p><Button onClick={() => void save()}><Check size={14} />{t("save")}</Button></div></div></SectionCard>}

      <AdminSectionBoundary key={tab}>
      {tab === "overview" && <Overview project={project} phaseCount={phaseCount} taskCount={taskCount} t={t} locale={locale} onCancel={() => void cancelProject()} onDelete={() => void deleteProject()} />}
      {tab === "timeline" && <ProjectExecution projectId={projectId} onError={setError} />}
      {tab === "issues" && <Issues execution={execution} details={phaseDetails} loading={loadingTab === "issues"} onOpenPhase={(id) => void openPhase(id)} t={t} locale={locale} />}
      {tab === "files" && <Files project={project} t={t} locale={locale} projectId={projectId} onRefresh={() => void loadShell()} />}
      {tab === "payments" && <ProjectWorkspace projectId={projectId} onError={setError} initialTab="payments" showTabs={false} />}
      {tab === "delivery" && <ProjectWorkspace projectId={projectId} onError={setError} initialTab="delivery" showTabs={false} />}
      {tab === "communication" && <ProjectWorkspace projectId={projectId} onError={setError} initialTab="communication" showTabs={false} />}
      {tab === "closeout" && <ProjectWorkspace projectId={projectId} onError={setError} initialTab="closeout" showTabs={false} />}
      {tab === "report" && <ProjectReport report={report} loading={loadingTab === "report"} t={t} locale={locale} />}
      </AdminSectionBoundary>
    </div>
  </AdminShell>;
}

function Overview({ project, phaseCount, taskCount, t, locale, onCancel, onDelete }: { project: ClientProjectRecord; phaseCount: number; taskCount: number; t: (key: string, fallback?: string) => string; locale: Locale; onCancel: () => void; onDelete: () => void }) {
  return <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(290px,.6fr)]"><div className="space-y-5"><SectionCard title={t("snapshot")}><div className="grid gap-3 p-5 sm:grid-cols-3"><MiniStat icon={<Layers3 size={16} />} label={t("phases")} value={String(phaseCount)} /><MiniStat icon={<Check size={16} />} label={t("tasks")} value={String(taskCount)} /><MiniStat icon={<Clock3 size={16} />} label={t("due")} value={date(project.due_at, locale)} /></div></SectionCard><SectionCard title={t("description")}><p className="whitespace-pre-wrap p-5 text-sm leading-7 text-muted">{project.description || t("noDescription")}</p></SectionCard></div><div className="space-y-5"><SectionCard title={t("relationship")}><dl className="space-y-3 p-5 text-xs"><Row label={t("client")} value={project.client?.company || project.client?.name || "—"} /><Row label={t("lead")} value={project.lead?.name || "—"} /><Row label={t("starts")} value={date(project.starts_at, locale)} /></dl></SectionCard><SectionCard title={t("details")}><div className="flex flex-wrap gap-2 p-5"><Button variant="danger" onClick={onCancel} disabled={project.status === "CANCELLED"}><Ban size={14} />{t("cancel")}</Button>{project.status === "CANCELLED" && <Button variant="danger" onClick={onDelete}><Trash2 size={14} />{t("delete")}</Button>}</div></SectionCard></div></div>;
}

function Issues({ execution, details, loading, onOpenPhase, t, locale }: { execution: ProjectExecutionRecord | null; details: Record<string, ProjectPhaseRecord>; loading: boolean; onOpenPhase: (id: string) => void; t: (key: string, fallback?: string) => string; locale: Locale }) {
  if (loading || !execution) return <Loading label={t("loadingSection")} />;
  return <SectionCard title={t("issues")} description={t("issuesHelp")}><div className="divide-y divide-border">{execution.phases.length ? execution.phases.map((phase) => { const detail = details[phase.id]; return <article key={phase.id} className="p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-medium text-foreground">{phase.phase_number}. {phase.name}</h3><p className="mt-1 text-xs text-muted">{phase.task_count ?? detail?.tasks?.length ?? 0} {t("tasks")} · {phase.deliverable_count ?? detail?.deliverables?.length ?? 0} {t("details")}</p></div><Button variant="ghost" onClick={() => onOpenPhase(phase.id)}>{detail ? t("details") : t("open")} <Activity size={14} /></Button></div>{detail && <div className="mt-4 grid gap-2 md:grid-cols-2">{detail.tasks?.map((task) => <div key={task.id} className="rounded-lg border border-border bg-background/60 p-3"><div className="flex items-start justify-between gap-2"><p className="text-xs font-medium text-foreground">{task.title}</p><StatusBadge tone={task.status === "DONE" ? "green" : task.status === "BLOCKED" ? "red" : "blue"}>{task.status.replaceAll("_", " ")}</StatusBadge></div><p className="mt-2 text-[11px] text-muted">{task.assignee?.name || "—"} · {date(task.target_at, locale)}</p></div>)}{detail.deliverables?.map((item) => <div key={item.id} className="rounded-lg border border-border bg-background/60 p-3"><p className="text-xs font-medium text-foreground">{item.title}</p><p className="mt-2 text-[11px] text-muted">{item.status.replaceAll("_", " ")}</p></div>)}</div>}</article>; }) : <EmptyState icon="check" title={t("noIssues")} body={t("issuesHelp")} />}</div></SectionCard>;
}

function Files({ project, t, locale, projectId, onRefresh }: { project: ClientProjectRecord; t: (key: string, fallback?: string) => string; locale: Locale; projectId: string; onRefresh: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [uploadType, setUploadType] = useState("OTHER");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [preview, setPreview] = useState<{ name: string; mime: string; url: string } | null>(null);
  async function openPreview(document: ClientProjectRecord["documents"][number]) {
    setBusy(document.id); setUploadError("");
    try {
      const result = await adminApi.projectDocumentUrl(projectId, document.id);
      setPreview({ name: document.name, mime: document.mime_type || "", url: result.data.url });
    } catch (error) { setUploadError(error instanceof ApiError ? error.message : "Could not open file."); }
    finally { setBusy(null); }
  }
  return <>
    <SectionCard title={t("files")} description={t("filesHelp")} action={<label className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md bg-accent text-accent-foreground transition-colors hover:bg-accent/90" title={uploading ? t("loading") : t("addFile")} aria-label={uploading ? t("loading") : t("addFile")}><input type="file" className="sr-only" accept="image/*,video/*,application/pdf,.doc,.docx,.xls,.xlsx,.zip" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; setUploading(true); setUploadError(""); try { await adminApi.projectDocumentUpload(projectId, { name: file.name, documentType: uploadType as "PROPOSAL" | "CONTRACT" | "BRIEF" | "INVOICE" | "OTHER", mimeType: file.type || "application/octet-stream", file }); onRefresh(); } catch (error) { setUploadError(error instanceof ApiError ? error.message : "Could not upload file."); } finally { setUploading(false); event.currentTarget.value = ""; } }} />{uploading ? <span className="sr-only">{t("loading")}</span> : <FilePlus2 size={16} />}</label>}>
      <div className="border-b border-border px-5 py-3"><label className="flex flex-wrap items-center gap-2 text-[11px] text-muted"><span>{t("details")}</span><select className={`${fieldCls} h-8 py-1`} value={uploadType} onChange={(event) => setUploadType(event.target.value)}><option value="OTHER">Other</option><option value="PROPOSAL">Proposal</option><option value="CONTRACT">Contract</option><option value="BRIEF">Brief</option><option value="INVOICE">Invoice</option></select></label>{uploadError && <p className="mt-2 text-xs text-error">{uploadError}</p>}</div>
      <div className="divide-y divide-border">{project.documents?.length ? project.documents.map((document) => <div key={document.id} className="flex flex-wrap items-center justify-between gap-3 p-5"><div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-accent-dim text-accent-soft"><FileText size={16} /></span><div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{document.name}</p><p className="mt-1 text-[11px] text-muted">{document.document_type} · {date(document.created_at, locale)}</p></div></div><div className="flex items-center gap-1"><Button variant="ghost" className="h-8 w-8 justify-center p-0" disabled={busy === document.id} onClick={() => void openPreview(document)} aria-label={busy === document.id ? t("loading") : t("preview")} title={busy === document.id ? t("loading") : t("preview")}>{busy === document.id ? <span className="text-[10px]">…</span> : <Eye size={14} />}</Button><Button variant="ghost" className="h-8 w-8 justify-center p-0 text-error" disabled={busy === document.id} onClick={async () => { if (!await confirmHold(`Delete ${document.name}?`)) return; setBusy(document.id); try { await adminApi.projectDocumentDelete(projectId, document.id); onRefresh(); } catch (error) { setUploadError(error instanceof ApiError ? error.message : "Could not delete file."); } finally { setBusy(null); } }} aria-label={t("delete")} title={t("delete")}><Trash2 size={14} /></Button></div></div>) : <EmptyState icon="file" title={t("noFiles")} body={t("filesHelp")} />}</div>
    </SectionCard>
    {preview && <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={preview.name}><div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"><div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3"><p className="truncate text-sm font-medium text-foreground">{preview.name}</p><button type="button" onClick={() => setPreview(null)} className="rounded-md p-2 text-muted hover:bg-secondary" aria-label={t("cancelEdit")}><X size={16} /></button></div><div className="min-h-[240px] flex-1 overflow-auto bg-background p-3">{preview.mime.startsWith("image/") ? <Image src={preview.url} alt={preview.name} width={1200} height={800} unoptimized className="mx-auto h-auto max-h-[70vh] max-w-full rounded-lg object-contain" /> : preview.mime.startsWith("video/") ? <video src={preview.url} controls className="mx-auto max-h-[70vh] max-w-full rounded-lg" /> : preview.mime === "application/pdf" || preview.name.toLowerCase().endsWith(".pdf") ? <iframe src={preview.url} title={preview.name} className="h-[70vh] w-full rounded-lg border border-border" /> : <div className="grid min-h-[220px] place-items-center text-center"><div><FileText className="mx-auto mb-3 text-accent-soft" size={32} /><p className="text-sm text-muted">{t("open")}: {preview.name}</p><a href={preview.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-md bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground">{t("open")}</a></div></div>}</div></div></div>}
  </>;
}

function ProjectReport({ report, loading, t, locale }: { report: Record<string, unknown> | null; loading: boolean; t: (key: string, fallback?: string) => string; locale: Locale }) {
  if (loading || !report) return <Loading label={t("loadingSection")} />;
  const project = (report.project || {}) as Record<string, unknown>;
  const phases = Number(report.phaseCount || 0);
  const completedPhases = Number(report.completedPhases || 0);
  const tasks = Number(report.taskCount || 0);
  const completedTasks = Number(report.completedTasks || 0);
  const paid = Number(report.paidAmountDzd || 0);
  const remaining = Number(report.remainingAmountDzd || 0);
  const openChanges = Array.isArray(report.openChanges) ? report.openChanges.length : 0;
  const delays = Array.isArray(report.delays) ? report.delays.length : 0;
  const currency = typeof project.currency === "string" ? project.currency : "DZD";
  const money = (value: number) => `${value.toLocaleString(locale === "ar" ? "ar-DZ" : "en-US")} ${currency}`;
  return <div className="space-y-5">
     <SectionCard title={t("report", "Report")} description={t("reportHelp")} action={<div className="flex items-center gap-2"><span className="hidden text-[11px] text-muted sm:inline">{typeof project.name === "string" ? project.name : "—"}</span><Button variant="ghost" onClick={() => window.print()}><Printer size={14} />{t("print", "Print report")}</Button></div>}>
      <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4"><MiniStat icon={<Layers3 size={16} />} label={t("phases")} value={`${completedPhases}/${phases}`} /><MiniStat icon={<Check size={16} />} label={t("tasks")} value={`${completedTasks}/${tasks}`} /><MiniStat icon={<WalletCards size={16} />} label={t("payments")} value={money(paid)} /><MiniStat icon={<Clock3 size={16} />} label={t("due")} value={String(project.due_at || "—")} /></div>
    </SectionCard>
    <div className="grid gap-5 md:grid-cols-2"><SectionCard title={t("budget")}><dl className="space-y-3 p-5 text-sm"><Row label={t("budget")} value={money(Number(project.agreed_price || 0))} /><Row label={t("amount")} value={money(paid)} /><Row label={t("remaining", "Remaining")} value={money(remaining)} /></dl></SectionCard><SectionCard title={t("details")}><dl className="space-y-3 p-5 text-sm"><Row label={t("status")} value={typeof project.status === "string" ? readable(project.status, locale) : "—"} /><Row label={t("changes", "Changes")} value={String(openChanges)} /><Row label={t("delays", "Delays")} value={String(delays)} /></dl></SectionCard></div>
  </div>;
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) { return <div className="rounded-xl border border-border/80 bg-background/60 p-3"><div className="flex items-center gap-2 text-accent-soft">{icon}<span className="text-[10px] uppercase tracking-[.08em] text-muted-more">{label}</span></div><p className="mt-3 text-lg font-semibold text-foreground tabular-nums">{value}</p></div>; }
function Row({ label, value }: { label: string; value: string }) { return <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0"><dt className="text-muted">{label}</dt><dd className="max-w-[65%] text-right font-medium text-foreground">{value}</dd></div>; }
