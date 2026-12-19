"use client";

import { ArrowLeft, Check, FileText, Save, Send } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { LoginScreen } from "../LoginScreen";
import { adminApi, ApiError, type ProposalRecord, type ProposalTranslationRecord } from "../api";
import { useAdminUser } from "../api";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { Button, Field, Loading, PageHeader, SectionCard, StatusBadge, fieldCls } from "../ui";

const locales = ["en", "fr", "ar"] as const;
type Locale = typeof locales[number];
const localeNames: Record<Locale, string> = { en: "English", fr: "Français", ar: "العربية" };
const statusTone: Record<string, "gray" | "blue" | "amber" | "green" | "red"> = { DRAFT: "gray", SENT: "blue", CLIENT_REVIEW: "amber", REVISION_REQUESTED: "red", ACCEPTED: "green", ARCHIVED: "gray" };

function emptyTranslation(proposal: ProposalRecord): ProposalTranslationRecord { return { locale: "en", cover_title: proposal.title, executive_summary: "", about_qodily: "", project_vision: "", objectives: [], scope: {}, functional_requirements: [], non_functional_requirements: [], technology_architecture: {}, client_responsibilities: [], assumptions: [], support_terms: "", closing_terms: "" }; }

export default function ProposalEditor() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const user = useAdminUser();
  const locale = useAdminLocale();
  const copy = useMemo(() => getAdminPageCopy("proposals", locale), [locale]);
  const t = useCallback((key: string, fallback: string) => copy.labels[key] || fallback, [copy]);
  const [proposal, setProposal] = useState<ProposalRecord | null>(null);
  const [language, setLanguage] = useState<Locale>(locale);
  const [translation, setTranslation] = useState<ProposalTranslationRecord | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  const load = useCallback(async () => {
    try { const result = await adminApi.proposalGet(params.id); setProposal(result.data); }
    catch (err) { setError(err instanceof ApiError ? err.message : t("loadError", "Failed to load proposal.")); }
  }, [params.id, t]);
  useEffect(() => { const timer = window.setTimeout(() => { if (user && params.id) void load(); }, 0); return () => window.clearTimeout(timer); }, [load, params.id, user]);
  const version = useMemo(() => proposal?.versions?.find((item) => item.id === proposal.current_version_id) || proposal?.versions?.[0] || null, [proposal]);
  useEffect(() => { if (!proposal || !version) return; const timer = window.setTimeout(() => setTranslation(version.translations?.find((item) => item.locale === language) || { ...emptyTranslation(proposal), locale: language }), 0); return () => window.clearTimeout(timer); }, [proposal, version, language]);

  async function saveTranslation() {
    if (!version || !translation) return;
    setBusy(true); setError("");
    try { await adminApi.proposalTranslationUpdate(version.id, language, translation); await load(); setEditing(false); }
    catch (err) { setError(err instanceof ApiError ? err.message : t("saveError", "Failed to save proposal content.")); }
    finally { setBusy(false); }
  }
  async function statusChange(status: "SENT" | "CLIENT_REVIEW" | "ACCEPTED") {
    if (!proposal) return;
    setBusy(true); setError("");
    try { await adminApi.proposalStatus(proposal.id, { status, acceptanceLanguage: language, acceptanceEvidence: status === "ACCEPTED" ? "Accepted from proposal workspace" : undefined }); await load(); }
    catch (err) { setError(err instanceof ApiError ? err.message : t("statusError", "Failed to update proposal status.")); }
    finally { setBusy(false); }
  }

  if (!user) return <LoginScreen onSuccess={() => {}} />;
  if (!proposal || !version || !translation) return <AdminShell active="proposals" onNavigate={(section) => router.push(`/admin?section=${section}`)} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} user={user} onLogout={async () => { await adminApi.logout(); }}><Loading label={t("loading", "Loading proposal…")} /></AdminShell>;
  return <AdminShell active="proposals" onNavigate={(section) => router.push(`/admin?section=${section}`)} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} user={user} onLogout={async () => { await adminApi.logout(); }}>
    <div className="flex flex-col gap-6 pb-10">
      <button type="button" className="inline-flex w-fit items-center gap-2 text-xs text-muted hover:text-foreground" onClick={() => router.push("/admin?section=proposals")}><ArrowLeft size={14} />{t("backToProposals", "Back to proposals")}</button>
      <PageHeader eyebrow={t("proposal", "Proposal")} title={proposal.title} description={`${proposal.project_name} · ${proposal.client?.company || proposal.client?.name || proposal.lead?.name || "—"}`} action={<div className="flex flex-wrap gap-2"><Button variant="ghost" onClick={() => setEditing((value) => !value)}><FileText size={15} />{editing ? t("cancelEdit", "Cancel edit") : t("edit", "Edit proposal")}</Button>{proposal.status !== "SENT" && proposal.status !== "ACCEPTED" && <Button variant="secondary" disabled={busy} onClick={() => void statusChange("SENT")}><Send size={15} />{t("send", "Mark sent")}</Button>}{proposal.status !== "ACCEPTED" && <Button disabled={busy} onClick={() => void statusChange("ACCEPTED")}><Check size={15} />{t("accept", "Mark accepted")}</Button>}</div>} />
      {error && <div role="alert" className="rounded border border-error/30 bg-error/10 px-4 py-3 text-xs text-error">{error}</div>}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(260px,.5fr)]">
        <div className="flex flex-col gap-6"><SectionCard title={t("cover", "Proposal cover")}><div className="relative overflow-hidden bg-[linear-gradient(135deg,var(--admin-accent-dim),transparent)] p-6 md:p-9"><p className="text-[11px] uppercase tracking-[0.18em] text-accent-soft">{t("agencyName", "Qodily Dev Agency")}</p><h2 className="mt-8 max-w-2xl text-3xl font-semibold tracking-[-0.04em] text-foreground">{translation.cover_title || proposal.title}</h2><p className="mt-2 text-sm text-muted">{proposal.project_name}</p><div className="mt-10 grid grid-cols-2 gap-4 text-xs text-muted"><div><span className="block text-[10px] uppercase tracking-[.12em] text-muted-more">{t("version", "Version")}</span>v{version.version_number}</div><div><span className="block text-[10px] uppercase tracking-[.12em] text-muted-more">{t("status", "Status")}</span><StatusBadge tone={statusTone[proposal.status]}>{t(proposal.status.toLowerCase(), proposal.status.replaceAll("_", " "))}</StatusBadge></div></div></div></SectionCard>
          <SectionCard title={t("content", "Proposal content")} action={<div dir="ltr" className="flex gap-1">{locales.map((item) => <button key={item} type="button" onClick={() => setLanguage(item)} className={`rounded-md px-3 py-1.5 text-[11px] ${language === item ? "bg-accent text-accent-foreground" : "text-muted hover:bg-secondary"}`}>{localeNames[item]}</button>)}</div>}><div className="space-y-4 p-5">{editing ? <><Field label={t("coverTitle", "Cover title")}><input className={fieldCls} value={translation.cover_title} onChange={(e) => setTranslation({ ...translation, cover_title: e.target.value })} /></Field><Field label={t("summary", "Executive summary")}><textarea className={`${fieldCls} min-h-28`} value={translation.executive_summary} onChange={(e) => setTranslation({ ...translation, executive_summary: e.target.value })} /></Field><Field label={t("vision", "Project vision")}><textarea className={`${fieldCls} min-h-24`} value={translation.project_vision} onChange={(e) => setTranslation({ ...translation, project_vision: e.target.value })} /></Field><Field label={t("about", "About Qodily")}><textarea className={`${fieldCls} min-h-24`} value={translation.about_qodily} onChange={(e) => setTranslation({ ...translation, about_qodily: e.target.value })} /></Field><Field label={t("requirements", "Functional requirements")}><textarea className={`${fieldCls} min-h-28`} value={translation.functional_requirements.map((item) => String(item)).join("\n")} onChange={(e) => setTranslation({ ...translation, functional_requirements: e.target.value.split("\n").filter(Boolean) })} /></Field><div className="flex justify-end"><Button disabled={busy} onClick={() => void saveTranslation()}><Save size={14} />{busy ? t("saving", "Saving…") : t("save", "Save translation")}</Button></div></> : <><ContentBlock title={t("summary", "Executive summary")} value={translation.executive_summary} /><ContentBlock title={t("vision", "Project vision")} value={translation.project_vision} /><ContentBlock title={t("about", "About Qodily")} value={translation.about_qodily} /><ContentBlock title={t("requirements", "Functional requirements")} value={translation.functional_requirements.map((item) => String(item)).join("\n")} /></>}</div></SectionCard></div>
        <div className="flex flex-col gap-6"><SectionCard title={t("commercial", "Commercial baseline")}><dl className="grid grid-cols-2 gap-4 p-5 text-xs"><div><dt className="text-muted-more">{t("amount", "Amount")}</dt><dd className="mt-1 font-medium text-foreground">{Number(version.total_amount || 0).toLocaleString()} {version.currency}</dd></div><div><dt className="text-muted-more">{t("warranty", "Warranty")}</dt><dd className="mt-1 font-medium text-foreground">{version.warranty_days} {t("days", "days")}</dd></div><div><dt className="text-muted-more">{t("validUntil", "Valid until")}</dt><dd className="mt-1 font-medium text-foreground">{proposal.valid_until || "—"}</dd></div><div><dt className="text-muted-more">{t("language", "Language")}</dt><dd className="mt-1 font-medium text-foreground">{localeNames[proposal.primary_language]}</dd></div></dl></SectionCard><SectionCard title={t("phases", "Phases and pricing")}><div className="divide-y divide-border">{version.phases?.length ? version.phases.map((phase) => <div key={phase.id} className="flex items-center justify-between gap-3 p-4"><div><p className="text-xs font-medium text-foreground">{phase.phase_number}. {phase.name}</p><p className="mt-1 text-[10px] text-muted">{phase.objective || phase.description || "—"}</p></div><span className="whitespace-nowrap text-xs font-semibold text-accent">{Number(phase.price_dzd || 0).toLocaleString()} DZD</span></div>) : <p className="p-5 text-xs text-muted">{t("noPhases", "No phases added yet.")}</p>}</div></SectionCard><SectionCard title={t("history", "Version history")}><div className="divide-y divide-border">{proposal.versions?.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 p-4"><div><p className="text-xs font-medium text-foreground">v{item.version_number}</p><p className="text-[10px] text-muted">{item.change_summary || t(item.status.toLowerCase(), item.status.replaceAll("_", " "))}</p></div><StatusBadge tone={item.status === "ACCEPTED" ? "green" : "gray"}>{t(item.status.toLowerCase(), item.status.replaceAll("_", " "))}</StatusBadge></div>)}</div></SectionCard></div>
      </div>
    </div>
  </AdminShell>;
}

function ContentBlock({ title, value }: { title: string; value: string }) { return <article className="border-b border-border pb-4 last:border-0 last:pb-0"><h3 className="text-xs font-semibold text-foreground">{title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{value || "—"}</p></article>; }
