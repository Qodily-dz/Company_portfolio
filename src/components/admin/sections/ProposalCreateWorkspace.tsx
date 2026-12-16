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
import { Button, Field, PageHeader, SectionCard, fieldCls } from "../ui";

const locales = ["en", "fr", "ar"] as const;
type Locale = typeof locales[number];
const localeNames: Record<Locale, string> = { en: "English", fr: "Français", ar: "العربية" };
type Translation = { summary: string; vision: string; about: string; requirements: string };
type Draft = { title: string; projectName: string; clientId: string; leadId: string; primaryLanguage: Locale; validUntil: string; totalAmount: string; warrantyDays: string; phases: string };

const starterAbout: Record<Locale, string> = {
  en: "Qodily is a digital product agency helping organisations turn clear ideas into reliable web and software products.",
  fr: "Qodily est une agence produit digitale qui transforme les idées claires en produits web et logiciels fiables.",
  ar: "قوديلي وكالة منتجات رقمية تساعد المؤسسات على تحويل الأفكار الواضحة إلى منتجات ويب وبرمجيات موثوقة.",
};

function blankTranslations(): Record<Locale, Translation> {
  return Object.fromEntries(locales.map((locale) => [locale, { summary: "", vision: "", about: starterAbout[locale], requirements: "" }])) as Record<Locale, Translation>;
}

function newDraft(language: Locale): Draft { return { title: "", projectName: "", clientId: "", leadId: "", primaryLanguage: language, validUntil: "", totalAmount: "", warrantyDays: "30", phases: "" }; }

export default function ProposalCreateWorkspace() {
  const router = useRouter();
  const user = useAdminUser();
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("proposals", locale);
  const t = (key: string, fallback: string) => copy.labels[key] || fallback;
  const [draft, setDraft] = useState<Draft>(() => newDraft(locale));
  const [translations, setTranslations] = useState<Record<Locale, Translation>>(() => blankTranslations());
  const [language, setLanguage] = useState<Locale>(locale);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = translations[language];
  const phaseRows = useMemo(() => draft.phases.split("\n").map((line) => line.trim()).filter(Boolean).map((line, index) => { const [name, price] = line.split("|").map((part) => part.trim()); return { phaseNumber: index + 1, name, priceDzd: Number(price || 0) }; }), [draft.phases]);
  const clientName = clients.find((item) => item.id === draft.clientId)?.company || clients.find((item) => item.id === draft.clientId)?.name || leads.find((item) => item.id === draft.leadId)?.name || "Client name";

  useEffect(() => {
    if (!user) return;
    void Promise.all([adminApi.clientsList(), adminApi.leadsList()]).then(([clientRows, leadRows]) => { setClients(clientRows.data); setLeads(leadRows.data); }).catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load clients and leads."));
  }, [user]);

  function updateTranslation(patch: Partial<Translation>) { setTranslations((value) => ({ ...value, [language]: { ...value[language], ...patch } })); }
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
      <PageHeader eyebrow={t("proposal", "Proposal")} title={t("createTitle", "New proposal")} description="Compose the proposal while seeing the exact branded document your client will receive." action={<Button type="submit" form="proposal-workspace-form" disabled={busy}><Save size={15} />{busy ? t("saving", "Saving…") : t("create", "Save proposal")}</Button>} />
      {error && <div role="alert" className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}
      <form id="proposal-workspace-form" onSubmit={createProposal} className="grid gap-6 xl:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col gap-6">
          <SectionCard title="Proposal setup"><div className="grid gap-4 p-5"><Field label={t("titleField", "Proposal title")}><input className={fieldCls} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="A booking platform built for your team" required /></Field><Field label={t("projectName", "Project name")}><input className={fieldCls} value={draft.projectName} onChange={(event) => setDraft({ ...draft, projectName: event.target.value })} placeholder="Project name" required /></Field><div className="grid gap-3 sm:grid-cols-2"><Field label={t("existingClient", "Existing client")}><AdminSelect className={fieldCls} value={draft.clientId} onChange={(event) => setDraft({ ...draft, clientId: event.target.value, leadId: event.target.value ? "" : draft.leadId })}><option value="">{t("noneSelected", "None selected")}</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.company || client.name}</option>)}</AdminSelect></Field><Field label={t("lead", "Lead")}><AdminSelect className={fieldCls} value={draft.leadId} onChange={(event) => setDraft({ ...draft, leadId: event.target.value, clientId: event.target.value ? "" : draft.clientId })}><option value="">{t("noneSelected", "None selected")}</option>{leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.name}</option>)}</AdminSelect></Field></div><div className="grid gap-3 sm:grid-cols-2"><Field label={t("amountField", "Total amount (DZD)")}><input className={fieldCls} type="number" min="0" value={draft.totalAmount} onChange={(event) => setDraft({ ...draft, totalAmount: event.target.value })} /></Field><Field label={t("warranty", "Warranty days")}><input className={fieldCls} type="number" min="1" value={draft.warrantyDays} onChange={(event) => setDraft({ ...draft, warrantyDays: event.target.value })} /></Field></div><div className="grid gap-3 sm:grid-cols-2"><Field label={t("validDate", "Valid until")}><input className={fieldCls} type="date" value={draft.validUntil} onChange={(event) => setDraft({ ...draft, validUntil: event.target.value })} /></Field><Field label={t("language", "Primary language")}><AdminSelect className={fieldCls} value={draft.primaryLanguage} onChange={(event) => setDraft({ ...draft, primaryLanguage: event.target.value as Locale })}>{locales.map((item) => <option key={item} value={item}>{localeNames[item]}</option>)}</AdminSelect></Field></div><Field label="Phases and pricing"><textarea className={`${fieldCls} min-h-20`} value={draft.phases} onChange={(event) => setDraft({ ...draft, phases: event.target.value })} placeholder="Discovery | 50000\nDesign | 80000\nDevelopment | 250000" /></Field></div></SectionCard>
          <SectionCard title="Editable content" action={<div dir="ltr" className="flex gap-1">{locales.map((item) => <button type="button" key={item} onClick={() => setLanguage(item)} className={`rounded-md px-3 py-1.5 text-[11px] ${language === item ? "bg-accent text-accent-foreground" : "text-muted hover:bg-secondary"}`}>{localeNames[item]}</button>)}</div>}><div className="grid gap-4 p-5"><Field label="Executive summary"><textarea className={`${fieldCls} min-h-28`} value={current.summary} onChange={(event) => updateTranslation({ summary: event.target.value })} placeholder="The problem, proposed solution, expected outcome, and Qodily's value." /></Field><Field label="Project vision"><textarea className={`${fieldCls} min-h-24`} value={current.vision} onChange={(event) => updateTranslation({ vision: event.target.value })} placeholder="The north-star idea for this project." /></Field><Field label="About Qodily"><textarea className={`${fieldCls} min-h-24`} value={current.about} onChange={(event) => updateTranslation({ about: event.target.value })} /></Field><Field label="Functional requirements"><textarea className={`${fieldCls} min-h-24`} value={current.requirements} onChange={(event) => updateTranslation({ requirements: event.target.value })} placeholder="One requirement per line" /></Field></div></SectionCard>
        </div>
        <div className="min-w-0 xl:sticky xl:top-24 xl:self-start"><div className="overflow-hidden rounded-2xl border border-[#d8d8df] bg-[#f7f7f9] shadow-[0_18px_55px_rgba(8,9,11,.12)]"><div className="flex items-center justify-between gap-3 border-b border-[#d8d8df] bg-[#08090b] px-5 py-3 text-white"><div className="flex items-center gap-2 text-xs font-semibold"><span className="grid size-7 place-items-center rounded-lg bg-[#b7a9d2] text-[#08090b]">Q</span>Qodily Dev Agency</div><span className="inline-flex items-center gap-1.5 text-[10px] text-[#c7cbd6]"><Eye size={13} />Live preview</span></div><article className="p-3 sm:p-6"><section className="relative flex min-h-[430px] flex-col justify-between overflow-hidden rounded-2xl bg-[#08090b] p-7 text-white shadow-xl sm:min-h-[540px] sm:p-10"><div className="pointer-events-none absolute -right-24 -top-28 size-72 rounded-full border border-[#b7a9d2]/40 shadow-[0_0_0_38px_rgba(183,169,210,.07),0_0_0_76px_rgba(183,169,210,.04)]" /><div className="pointer-events-none absolute -bottom-20 -left-20 size-44 rounded-full bg-[#29238c]/80" /><div className="relative"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#b7a9d2]">Draft proposal · v1.0</p><h1 className="mt-8 max-w-xl text-4xl font-semibold leading-[1.05] tracking-[-.05em] sm:text-6xl">{draft.title || "Your proposal title"}</h1><p className="mt-5 max-w-xl text-sm leading-6 text-[#c7cbd6] sm:text-base">{current.summary || "Your executive summary will appear here as you write it."}</p></div><div className="relative grid grid-cols-2 gap-x-5 gap-y-4 border-t border-white/20 pt-5 text-xs sm:grid-cols-3"><PreviewMeta label="Prepared for" value={clientName} /><PreviewMeta label="Prepared by" value="Qodily Dev Agency" /><PreviewMeta label="Language" value={localeNames[language]} /><PreviewMeta label="Currency" value="DZD" /><PreviewMeta label="Warranty" value={`${draft.warrantyDays || 30} days`} /><PreviewMeta label="Status" value="Draft" /></div></section><ProposalSection index="01" kicker="Executive summary" title="The problem, in one view."><p>{current.summary || "Write a concise summary of the client problem, proposed solution, expected outcome, and Qodily's value."}</p></ProposalSection><ProposalSection index="02" kicker="Project vision" title="The north star for the project."><p>{current.vision || "Describe the product direction: website, web app, mobile experience, or another outcome."}</p><div className="mt-4 rounded-lg border-l-4 border-[#29238c] bg-[#e9e6f4] p-4 text-sm text-[#4e4764]">Client-facing content is translated before the proposal is sent.</div></ProposalSection><ProposalSection index="03" kicker="About Qodily" title="Why Qodily."><p>{current.about || "Your reusable Qodily introduction will appear here."}</p></ProposalSection><ProposalSection index="04" kicker="Phases and deliverables" title="How we will deliver."><div className="mt-3 divide-y divide-[#d8d8df]">{phaseRows.length ? phaseRows.map((phase) => <div key={`${phase.phaseNumber}-${phase.name}`} className="grid grid-cols-[34px_minmax(0,1fr)_auto] items-start gap-3 py-4"><span className="grid size-8 place-items-center rounded-full bg-[#b7a9d2] text-xs font-bold text-[#08090b]">{phase.phaseNumber}</span><div><h3 className="text-sm font-semibold text-[#08090b]">{phase.name}</h3><p className="mt-1 text-xs text-[#55565d]">Deliverables, acceptance criteria, meetings, and tasks for this phase.</p></div><span className="whitespace-nowrap text-xs font-bold text-[#29238c]">{phase.priceDzd.toLocaleString()} DZD</span></div>) : <p className="text-sm text-[#55565d]">Add phases on the left to preview them here.</p>}</div></ProposalSection><ProposalSection index="05" kicker="Functional requirements" title="What the system must do."><div className="space-y-2">{(current.requirements ? current.requirements.split("\n").filter(Boolean) : ["Requirements will appear here as bullet points."]).map((item, index) => <div key={`${item}-${index}`} className="flex gap-2 text-sm text-[#55565d]"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#29238c]" />{item}</div>)}</div></ProposalSection><ProposalSection index="06" kicker="Pricing and terms" title="Commercial baseline."><div className="overflow-hidden rounded-lg border border-[#d8d8df]"><div className="flex items-center justify-between bg-[#fbfbfd] px-4 py-3 text-xs font-semibold"><span>Project total</span><span className="text-[#29238c]">{Number(draft.totalAmount || 0).toLocaleString()} DZD</span></div><div className="flex items-center justify-between border-t border-[#d8d8df] px-4 py-3 text-xs text-[#187a58]"><span>Warranty</span><span>{draft.warrantyDays || 30} days after final acceptance</span></div></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><Term title="Scope boundary" text="Major changes require a revised proposal or paid change request." /><Term title="Acceptance" text="Each phase is reviewed internally, then submitted to the client for approval." /></div></ProposalSection><div className="mt-5 flex items-center gap-2 border-t border-[#d8d8df] pt-5 text-xs text-[#55565d]"><Check size={14} className="text-[#187a58]" /> Ready to become the client-facing proposal after saving</div></article></div></div>
      </form>
    </div>
  </AdminShell>;
}

function PreviewMeta({ label, value }: { label: string; value: string }) { return <div><p className="text-[9px] uppercase tracking-[.11em] text-[#a5aaba]">{label}</p><p className="mt-1 font-semibold text-white">{value}</p></div>; }
function ProposalSection({ index, kicker, title, children }: { index: string; kicker: string; title: string; children: React.ReactNode }) { return <section className="mt-4 rounded-xl border border-[#d8d8df] bg-white p-5 shadow-[0_8px_25px_rgba(8,9,11,.045)] sm:p-7"><div className="border-b border-[#d8d8df] pb-4"><p className="text-[10px] font-extrabold uppercase tracking-[.12em] text-[#29238c]">{index} · {kicker}</p><h2 className="mt-1 text-2xl font-semibold leading-tight tracking-[-.04em] text-[#08090b]">{title}</h2></div><div className="prose mt-4 max-w-none text-sm leading-6 text-[#55565d]">{children}</div></section>; }
function Term({ title, text }: { title: string; text: string }) { return <div className="rounded-lg border border-[#d8d8df] p-4"><h3 className="text-sm font-semibold text-[#08090b]">{title}</h3><p className="mt-1 text-xs leading-5 text-[#55565d]">{text}</p></div>; }
