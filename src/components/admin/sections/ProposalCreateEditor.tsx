"use client";

import { ArrowLeft, Check, Eye, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { LoginScreen } from "../LoginScreen";
import { adminApi, ApiError, type ClientRecord, type LeadRecord } from "../api";
import { useAdminUser } from "../api";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { AdminSelect } from "@/components/ui/Select";
import { Button, Field, Loading, PageHeader, SectionCard, fieldCls } from "../ui";

const locales = ["en", "fr", "ar"] as const;
type Locale = typeof locales[number];
const localeNames: Record<Locale, string> = { en: "English", fr: "Français", ar: "العربية" };
type TranslationDraft = { summary: string; vision: string; about: string; requirements: string };
type Draft = { title: string; projectName: string; clientId: string; leadId: string; primaryLanguage: Locale; validUntil: string; totalAmount: string; warrantyDays: string; phases: string };

function emptyTranslations(): Record<Locale, TranslationDraft> {
  return {
    en: { summary: "", vision: "", about: "Qodily is a digital product agency helping organisations turn clear ideas into reliable web and software products.", requirements: "" },
    fr: { summary: "", vision: "", about: "Qodily est une agence produit digitale qui transforme les idées claires en produits web et logiciels fiables.", requirements: "" },
    ar: { summary: "", vision: "", about: "قوديلي وكالة منتجات رقمية تساعد المؤسسات على تحويل الأفكار الواضحة إلى منتجات ويب وبرمجيات موثوقة.", requirements: "" },
  };
}

function initialDraft(language: Locale): Draft { return { title: "", projectName: "", clientId: "", leadId: "", primaryLanguage: language, validUntil: "", totalAmount: "", warrantyDays: "30", phases: "", }; }

export default function ProposalCreateEditor() {
  const router = useRouter();
  const user = useAdminUser();
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("proposals", locale);
  const t = (key: string, fallback: string) => copy.labels[key] || fallback;
  const [draft, setDraft] = useState<Draft>(() => initialDraft(locale));
  const [translations, setTranslations] = useState<Record<Locale, TranslationDraft>>(() => emptyTranslations());
  const [language, setLanguage] = useState<Locale>(locale);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    void Promise.all([adminApi.clientsList(), adminApi.leadsList()]).then(([clientRows, leadRows]) => { setClients(clientRows.data); setLeads(leadRows.data); }).catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load clients and leads."));
  }, [user]);

  const current = translations[language];
  const phaseRows = useMemo(() => draft.phases.split("\n").map((line) => line.trim()).filter(Boolean).map((line, index) => { const [name, price] = line.split("|").map((part) => part.trim()); return { phaseNumber: index + 1, name, priceDzd: Number(price || 0) }; }), [draft.phases]);
  const clientName = clients.find((item) => item.id === draft.clientId)?.company || clients.find((item) => item.id === draft.clientId)?.name || leads.find((item) => item.id === draft.leadId)?.name || "Client name";

  function updateTranslation(patch: Partial<TranslationDraft>) { setTranslations((value) => ({ ...value, [language]: { ...value[language], ...patch } })); }
  async function createProposal(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.title.trim() || !draft.projectName.trim() || (!draft.clientId && !draft.leadId)) { setError("Add a title, project name, and either a client or a lead before saving."); return; }
    setBusy(true); setError("");
    try {
      const response = await adminApi.proposalCreate({
        title: draft.title.trim(), projectName: draft.projectName.trim(), clientId: draft.clientId || null, leadId: draft.leadId || null,
        primaryLanguage: draft.primaryLanguage, validUntil: draft.validUntil || null, totalAmount: Number(draft.totalAmount || 0), warrantyDays: Number(draft.warrantyDays || 30),
        summary: translations.en.summary.trim() || current.summary.trim(), phases: phaseRows,
        translations: Object.fromEntries(locales.map((item) => [item, { coverTitle: draft.title.trim(), executiveSummary: translations[item].summary.trim(), projectVision: translations[item].vision.trim(), aboutQodily: translations[item].about.trim(), functionalRequirements: translations[item].requirements.split("\n").filter(Boolean) }])),
      });
      router.replace(`/admin/proposals/${response.data.id}`);
    } catch (err) { setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Failed to create proposal."); }
    finally { setBusy(false); }
  }

  if (!user) return <LoginScreen onSuccess={() => {}} />;
  return <AdminShell active="proposals" onNavigate={(section) => router.push(`/admin?section=${section}`)} collapsed={false} onToggle={() => {}} user={user} onLogout={async () => { await adminApi.logout(); }}>
    <div className="flex flex-col gap-6 pb-10">
      <button type="button" className="inline-flex w-fit items-center gap-2 text-xs text-muted hover:text-foreground" onClick={() => router.push("/admin?section=proposals")}><ArrowLeft size={14} />{t("backToProposals", "Back to proposals")}</button>
      <PageHeader eyebrow={t("proposal", "Proposal")} title={t("createTitle", "New proposal")} description={t("authoringDescription", "Write the proposal in the same branded layout your client will receive.")} action={<Button type="submit" form="proposal-create-form" disabled={busy}><Save size={15} />{busy ? t("saving", "Saving…") : t("saveProposal", "Save proposal")}</Button>} />
      {error && <div role="alert" className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}
      <form id="proposal-create-form" onSubmit={createProposal} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,.8fr)]">
        <div className="flex flex-col gap-6">
          <SectionCard title={t("proposalDetails", "Proposal details")}><div className="grid gap-4 p-5"><Field label={t("titleField", "Proposal title")}><input className={fieldCls} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder={t("titlePlaceholder", "Website and software delivery proposal")} required /></Field><Field label={t("projectName", "Project name")}><input className={fieldCls} value={draft.projectName} onChange={(event) => setDraft({ ...draft, projectName: event.target.value })} placeholder={t("projectPlaceholder", "Client project name")} required /></Field><div className="grid gap-3 sm:grid-cols-2"><Field label={t("existingClient", "Existing client")}><AdminSelect className={fieldCls} value={draft.clientId} onChange={(event) => setDraft({ ...draft, clientId: event.target.value, leadId: event.target.value ? "" : draft.leadId })}><option value="">{t("noneSelected", "None selected")}</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.company || client.name}</option>)}</AdminSelect></Field><Field label={t("lead", "Lead")}><AdminSelect className={fieldCls} value={draft.leadId} onChange={(event) => setDraft({ ...draft, leadId: event.target.value, clientId: event.target.value ? "" : draft.clientId })}><option value="">{t("noneSelected", "None selected")}</option>{leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.name}</option>)}</AdminSelect></Field></div><div className="grid gap-3 sm:grid-cols-2"><Field label={t("amountField", "Total amount (DZD)")}><input className={fieldCls} type="number" min="0" value={draft.totalAmount} onChange={(event) => setDraft({ ...draft, totalAmount: event.target.value })} /></Field><Field label={t("warranty", "Warranty days")}><input className={fieldCls} type="number" min="1" value={draft.warrantyDays} onChange={(event) => setDraft({ ...draft, warrantyDays: event.target.value })} /></Field></div><div className="grid gap-3 sm:grid-cols-2"><Field label={t("validDate", "Valid until")}><input className={fieldCls} type="date" value={draft.validUntil} onChange={(event) => setDraft({ ...draft, validUntil: event.target.value })} /></Field><Field label={t("language", "Primary language")}><AdminSelect className={fieldCls} value={draft.primaryLanguage} onChange={(event) => setDraft({ ...draft, primaryLanguage: event.target.value as Locale })}>{locales.map((item) => <option key={item} value={item}>{localeNames[item]}</option>)}</AdminSelect></Field></div></div></SectionCard>
          <SectionCard title={t("editableText", "Editable proposal text")} action={<div dir="ltr" className="flex gap-1">{locales.map((item) => <button type="button" key={item} onClick={() => setLanguage(item)} className={`rounded-md px-3 py-1.5 text-[11px] ${language === item ? "bg-accent text-accent-foreground" : "text-muted hover:bg-secondary"}`}>{localeNames[item]}</button>)}</div>}><div className="grid gap-4 p-5"><Field label={t("summary", "Executive summary")}><textarea className={`${fieldCls} min-h-28`} value={current.summary} onChange={(event) => updateTranslation({ summary: event.target.value })} placeholder={t("summaryPlaceholder", "What the client needs, what Qodily will deliver, and the expected outcome.")} /></Field><Field label={t("vision", "Project vision")}><textarea className={`${fieldCls} min-h-24`} value={current.vision} onChange={(event) => updateTranslation({ vision: event.target.value })} placeholder={t("visionPlaceholder", "The north-star product idea.")} /></Field><Field label={t("about", "About Qodily")}><textarea className={`${fieldCls} min-h-24`} value={current.about} onChange={(event) => updateTranslation({ about: event.target.value })} /></Field><Field label={t("requirements", "Functional requirements")}><textarea className={`${fieldCls} min-h-24`} value={current.requirements} onChange={(event) => updateTranslation({ requirements: event.target.value })} placeholder={t("requirementsPlaceholder", "One requirement per line")} /></Field></div></SectionCard>
          <SectionCard title={t("phases", "Phases and pricing")}><div className="p-5"><Field label={t("phasePlan", "One phase per line: name | price")}><textarea className={`${fieldCls} min-h-24`} value={draft.phases} onChange={(event) => setDraft({ ...draft, phases: event.target.value })} placeholder={t("phasePlaceholder", "Discovery | 50000\nDesign | 80000\nDevelopment | 250000")} /></Field></div></SectionCard>
        </div>
        <div className="xl:sticky xl:top-24 xl:self-start"><SectionCard title={t("livePreview", "Live proposal preview")}><div className="overflow-hidden rounded-lg border border-border bg-background"><div className="relative overflow-hidden bg-[linear-gradient(135deg,var(--admin-accent-dim),transparent)] p-6 md:p-8"><p className="text-[10px] uppercase tracking-[0.18em] text-accent-soft">{t("agencyName", "Qodily Dev Agency")}</p><h2 className="mt-8 text-2xl font-semibold tracking-[-0.04em] text-foreground">{draft.title || t("titlePlaceholder", "Your proposal title")}</h2><p className="mt-2 text-sm text-muted">{draft.projectName || t("projectPlaceholder", "Project name")}</p><p className="mt-1 text-xs text-muted-more">{t("preparedFor", "Prepared for")} {clientName}</p><div className="mt-8 grid grid-cols-2 gap-4 text-xs"><div><span className="block text-[10px] uppercase tracking-[.12em] text-muted-more">{t("language", "Language")}</span>{localeNames[language]}</div><div><span className="block text-[10px] uppercase tracking-[.12em] text-muted-more">{t("status", "Status")}</span>{t("draft", "Draft")}</div></div></div><div className="space-y-5 p-5"><article><h3 className="text-xs font-semibold text-foreground">{t("summary", "Executive summary")}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{current.summary || t("summaryEmpty", "Your executive summary will appear here as you write it.")}</p></article><article><h3 className="text-xs font-semibold text-foreground">{t("vision", "Project vision")}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{current.vision || t("visionEmpty", "Your project vision will appear here.")}</p></article><article><h3 className="text-xs font-semibold text-foreground">{t("phases", "Phases and pricing")}</h3><div className="mt-2 divide-y divide-border">{phaseRows.length ? phaseRows.map((phase) => <div key={`${phase.phaseNumber}-${phase.name}`} className="flex items-center justify-between gap-3 py-2 text-xs"><span>{phase.phaseNumber}. {phase.name}</span><span className="font-semibold text-accent">{Number(phase.priceDzd || 0).toLocaleString()} DZD</span></div>) : <p className="text-sm text-muted">{t("phasesEmpty", "Add phases to preview the pricing table.")}</p>}</div></article><div className="flex items-center gap-2 border-t border-border pt-4 text-xs text-muted"><Check size={14} className="text-success" /> {t("brandedTemplate", "Qodily branded proposal template")}</div></div></div></SectionCard></div>
      </form>
    </div>
  </AdminShell>;
}
