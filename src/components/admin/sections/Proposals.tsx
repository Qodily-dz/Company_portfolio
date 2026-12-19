"use client";

import { Pencil, Plus, RefreshCw, ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminSelect } from "@/components/ui/Select";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { adminApi, ApiError, type ClientRecord, type LeadRecord, type ProposalRecord } from "../api";
import { Button, Drawer, EmptyState, Field, FilterBar, Loading, PageHeader, SectionCard, StatusBadge, TableShell, fieldCls } from "../ui";

const statuses = ["DRAFT", "SENT", "CLIENT_REVIEW", "REVISION_REQUESTED", "ACCEPTED", "ARCHIVED"] as const;
type ProposalStatus = typeof statuses[number];
const tones: Record<ProposalStatus, "gray" | "blue" | "amber" | "green" | "red"> = {
  DRAFT: "gray", SENT: "blue", CLIENT_REVIEW: "amber", REVISION_REQUESTED: "red", ACCEPTED: "green", ARCHIVED: "gray",
};

function money(value: number | null | undefined) {
  return `${new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 0 }).format(Number(value || 0))} DZD`;
}

function versionFor(row: ProposalRecord) {
  return row.versions?.find((version) => version.id === row.current_version_id) || row.versions?.[0] || null;
}

type ProposalTranslationDraft = { executiveSummary: string; projectVision: string };
function blankTranslations(): Record<"en" | "fr" | "ar", ProposalTranslationDraft> { return { en: { executiveSummary: "", projectVision: "" }, fr: { executiveSummary: "", projectVision: "" }, ar: { executiveSummary: "", projectVision: "" } }; }

export default function Proposals() {
  const router = useRouter();
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("proposals", locale);
  const t = (key: string, fallback: string) => copy.labels[key] || fallback;
  const [rows, setRows] = useState<ProposalRecord[] | null>(null);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [draft, setDraft] = useState({ title: "", projectName: "", clientId: "", leadId: "", primaryLanguage: locale, validUntil: "", totalAmount: "", warrantyDays: "30", summary: "" });
  const [translations, setTranslations] = useState(blankTranslations());
  const [phasesText, setPhasesText] = useState("");
  const [panel, setPanel] = useState<"create" | "view" | null>(null);
  const [selected, setSelected] = useState<ProposalRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [proposals, clientRows, leadRows] = await Promise.all([adminApi.proposalsList(), adminApi.clientsList(), adminApi.leadsList()]);
      setRows(proposals.data); setClients(clientRows.data); setLeads(leadRows.data); setError("");
    } catch (e) { setError(e instanceof ApiError ? e.message : "Failed to load proposals."); }
  }
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, []);

  const filtered = useMemo(() => (rows || []).filter((row) => {
    const haystack = [row.title, row.project_name, row.client?.name, row.client?.company, row.lead?.name].filter(Boolean).join(" ").toLowerCase();
    return (!query.trim() || haystack.includes(query.trim().toLowerCase())) && (statusFilter === "ALL" || row.status === statusFilter);
  }), [rows, query, statusFilter]);

  function openCreate() {
    router.push("/admin/proposals/new");
  }
  function openView(row: ProposalRecord) { router.push(`/admin/proposals/${row.id}`); }

  async function createProposal(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.title.trim() || !draft.projectName.trim() || (!draft.clientId && !draft.leadId)) return;
    setBusy(true); setError("");
    try {
      const phaseRows = phasesText.split("\n").map((line) => line.trim()).filter(Boolean).map((line, index) => { const [name, price] = line.split("|").map((part) => part.trim()); return { phaseNumber: index + 1, name, priceDzd: Number(price || 0) }; });
      const response = await adminApi.proposalCreate({
        title: draft.title.trim(), projectName: draft.projectName.trim(), clientId: draft.clientId || null, leadId: draft.leadId || null,
        primaryLanguage: draft.primaryLanguage, validUntil: draft.validUntil || null, totalAmount: Number(draft.totalAmount || 0),
        warrantyDays: Number(draft.warrantyDays || 30), summary: draft.summary.trim(), phases: phaseRows,
        translations: Object.fromEntries((Object.keys(translations) as Array<"en" | "fr" | "ar">).map((language) => [language, { coverTitle: draft.title.trim(), executiveSummary: translations[language].executiveSummary.trim(), projectVision: translations[language].projectVision.trim() }])),
      });
      setPanel(null); setSelected(null); await load(); openView(response.data);
    } catch (e) { setError(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to create proposal."); }
    finally { setBusy(false); }
  }

  async function updateStatus(status: ProposalStatus) {
    if (!selected) return;
    setBusy(true); setError("");
    try {
      const response = await adminApi.proposalStatus(selected.id, { status, acceptanceLanguage: selected.primary_language, acceptanceEvidence: status === "ACCEPTED" ? "Accepted by admin in dashboard" : undefined });
      setSelected({ ...selected, ...response.data, status }); await load();
    } catch (e) { setError(e instanceof ApiError ? e.message : "Failed to update proposal status."); }
    finally { setBusy(false); }
  }

  async function convertToProject() {
    if (!selected) return;
    setBusy(true); setError("");
    try { await adminApi.proposalConvertToProject(selected.id); await load(); setError(""); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to convert proposal to a project."); }
    finally { setBusy(false); }
  }

  if (!rows && !error) return <Loading label="Loading proposals…" />;
  const selectedVersion = selected ? versionFor(selected) : null;
  return <div className="flex flex-col gap-7">
    <PageHeader eyebrow={t("eyebrow", "Delivery foundation")} title={copy.title} description={copy.description || ""} action={<Button onClick={openCreate}><Plus size={15} />{t("newProposal", "New proposal")}</Button>} />
    {error && <div role="alert" className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}
    <SectionCard title={`${filtered.length} ${t("proposal", "proposals").toLowerCase()}`} action={<Button variant="ghost" aria-label={t("refresh", "Refresh proposals")} onClick={() => void load()}><RefreshCw size={15} /></Button>}>
      <FilterBar search={query} onSearchChange={setQuery} placeholder={t("search", "Search proposals…")}>
        <AdminSelect className={`${fieldCls} py-2`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label={t("allStatuses", "All statuses")}><option value="ALL">{t("allStatuses", "All statuses")}</option>{statuses.map((status) => <option key={status} value={status}>{t(status.toLowerCase(), status.replaceAll("_", " "))}</option>)}</AdminSelect>
      </FilterBar>
      {!rows || rows.length === 0 ? <EmptyState icon="file" title={t("noProposals", "No proposals yet")} body={t("createFirst", "Create a proposal from a qualified lead or client.")} action={<Button onClick={openCreate}><Plus size={14} />{t("newProposal", "New proposal")}</Button>} /> : filtered.length === 0 ? <EmptyState icon="search" title={t("noMatching", "No matching proposals")} body={t("tryDifferent", "Try a different search or status.")} /> : <>
        <div className="hidden md:block"><TableShell headers={[t("proposal", "Proposal"), t("clientLead", "Client / lead"), t("version", "Version"), t("amount", "Amount"), t("status", "Status"), t("validUntil", "Valid until"), ""]}>{filtered.map((row) => { const version = versionFor(row); return <tr key={row.id} className="border-b border-border/60 last:border-0 hover:bg-white/[.02]"><td className="px-[19px] py-3"><button type="button" className="text-left" onClick={() => openView(row)}><span className="block text-[12px] font-medium text-foreground">{row.title}</span><span className="block max-w-[240px] truncate text-[10px] text-muted-more">{row.project_name}</span></button></td><td className="px-[19px] py-3 text-[12px] text-muted">{row.client?.company || row.client?.name || row.lead?.name || "—"}</td><td className="px-[19px] py-3 text-[12px] text-muted">v{version?.version_number || 1}</td><td className="px-[19px] py-3 text-[12px] text-muted">{money(version?.total_amount)}</td><td className="px-[19px] py-3"><StatusBadge tone={tones[row.status]}>{t(row.status.toLowerCase(), row.status.replaceAll("_", " "))}</StatusBadge></td><td className="px-[19px] py-3 text-[12px] text-muted-more">{row.valid_until || "—"}</td><td className="px-[19px] py-3"><Button variant="ghost" aria-label={`Open ${row.title}`} onClick={() => openView(row)}><Pencil size={15} /></Button></td></tr>; })}</TableShell></div>
        <div className="divide-y divide-border md:hidden">{filtered.map((row) => { const version = versionFor(row); return <article key={row.id} className="space-y-3 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-foreground">{row.title}</h3><p className="truncate text-xs text-muted">{row.project_name} · {row.client?.company || row.client?.name || row.lead?.name || "—"}</p></div><StatusBadge tone={tones[row.status]}>{t(row.status.toLowerCase(), row.status.replaceAll("_", " "))}</StatusBadge></div><div className="grid grid-cols-2 gap-2 text-xs"><div><span className="block text-muted-more">{t("version", "Version")}</span><span className="text-foreground-soft">v{version?.version_number || 1}</span></div><div><span className="block text-muted-more">{t("amount", "Amount")}</span><span className="text-foreground-soft">{money(version?.total_amount)}</span></div></div><Button variant="ghost" onClick={() => openView(row)}>{t("open", "Open proposal")}<ArrowRight size={14} /></Button></article>; })}</div>
      </>}
    </SectionCard>
    <Drawer open={panel !== null} onClose={() => { setPanel(null); setSelected(null); }} eyebrow={panel === "view" ? t("proposal", "Proposal") : t("eyebrow", "Delivery foundation")} title={panel === "view" ? selected?.title || "" : t("createTitle", "New proposal")} footer={panel === "create" ? <><Button variant="ghost" onClick={() => setPanel(null)}>{t("cancel", "Cancel")}</Button><Button type="submit" form="proposal-form" disabled={busy}>{busy ? t("saving", "Saving…") : t("create", "Create proposal")}</Button></> : undefined}>
      {panel === "create" && <form id="proposal-form" className="flex flex-col gap-5" onSubmit={createProposal}><Field label={t("titleField", "Proposal title")}><input className={fieldCls} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required /></Field><Field label={t("projectName", "Project name")}><input className={fieldCls} value={draft.projectName} onChange={(event) => setDraft({ ...draft, projectName: event.target.value })} required /></Field><div className="grid grid-cols-2 gap-3"><Field label={t("existingClient", "Existing client")}><AdminSelect className={fieldCls} value={draft.clientId} onChange={(event) => setDraft({ ...draft, clientId: event.target.value, leadId: event.target.value ? "" : draft.leadId })}><option value="">{t("noneSelected", "None selected")}</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.company || client.name}</option>)}</AdminSelect></Field><Field label={t("lead", "Lead")}><AdminSelect className={fieldCls} value={draft.leadId} onChange={(event) => setDraft({ ...draft, leadId: event.target.value, clientId: event.target.value ? "" : draft.clientId })}><option value="">{t("noneSelected", "None selected")}</option>{leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.name}</option>)}</AdminSelect></Field></div><div className="grid grid-cols-2 gap-3"><Field label={t("amountField", "Total amount (DZD)")}><input className={fieldCls} type="number" min="0" step="1" value={draft.totalAmount} onChange={(event) => setDraft({ ...draft, totalAmount: event.target.value })} /></Field><Field label={t("warranty", "Warranty days")}><input className={fieldCls} type="number" min="1" max="3650" value={draft.warrantyDays} onChange={(event) => setDraft({ ...draft, warrantyDays: event.target.value })} /></Field></div><div className="grid grid-cols-2 gap-3"><Field label={t("validDate", "Valid until")}><input className={fieldCls} type="date" value={draft.validUntil} onChange={(event) => setDraft({ ...draft, validUntil: event.target.value })} /></Field><Field label={t("language", "Primary language")}><AdminSelect className={fieldCls} value={draft.primaryLanguage} onChange={(event) => setDraft({ ...draft, primaryLanguage: event.target.value as "en" | "fr" | "ar" })}><option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option></AdminSelect></Field></div><Field label={t("summary", "Executive summary")}><textarea className={fieldCls} rows={4} value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} /></Field><div className="rounded-lg border border-border p-3"><p className="mb-3 text-xs font-semibold text-foreground">{t("translations", "Required translations")}</p><div className="grid gap-3">{(["en", "fr", "ar"] as const).map((language) => <div key={language} className="grid gap-2 rounded border border-border/70 p-3"><p className="text-[11px] font-medium text-accent-soft">{language === "en" ? "English" : language === "fr" ? "Français" : "العربية"}</p><textarea className={`${fieldCls} min-h-16`} placeholder={t("summary", "Executive summary")} value={translations[language].executiveSummary} onChange={(event) => setTranslations({ ...translations, [language]: { ...translations[language], executiveSummary: event.target.value } })} /><textarea className={`${fieldCls} min-h-16`} placeholder={t("vision", "Project vision")} value={translations[language].projectVision} onChange={(event) => setTranslations({ ...translations, [language]: { ...translations[language], projectVision: event.target.value } })} /></div>)}</div></div><Field label={t("phasePlan", "Phase plan (one per line: name | price)")}><textarea className={`${fieldCls} min-h-20`} value={phasesText} onChange={(event) => setPhasesText(event.target.value)} placeholder="Discovery | 50000\nDesign | 80000" /></Field></form>}
      {panel === "view" && selected && <div className="flex flex-col gap-5"><div className="flex items-center justify-between gap-3"><StatusBadge tone={tones[selected.status]}>{t(selected.status.toLowerCase(), selected.status.replaceAll("_", " "))}</StatusBadge><span className="text-xs text-muted">v{selectedVersion?.version_number || 1} · {money(selectedVersion?.total_amount)}</span></div><dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm"><div><dt className="text-[10px] text-muted-more">{t("projectName", "Project name")}</dt><dd className="mt-1 text-foreground">{selected.project_name}</dd></div><div><dt className="text-[10px] text-muted-more">{t("clientLead", "Client / lead")}</dt><dd className="mt-1 text-foreground">{selected.client?.company || selected.client?.name || selected.lead?.name || "—"}</dd></div><div><dt className="text-[10px] text-muted-more">{t("warranty", "Warranty days")}</dt><dd className="mt-1 text-foreground">{selectedVersion?.warranty_days || "—"}</dd></div><div><dt className="text-[10px] text-muted-more">{t("validUntil", "Valid until")}</dt><dd className="mt-1 text-foreground">{selected.valid_until || "—"}</dd></div></dl><div className="flex flex-wrap gap-2 border-t border-border pt-4">{selected.status !== "ACCEPTED" && <Button onClick={() => void updateStatus("ACCEPTED")} disabled={busy}>{t("accept", "Mark accepted")}</Button>}{selected.status === "ACCEPTED" && <Button onClick={() => void convertToProject()} disabled={busy}>{t("convert", "Convert to project")}<ArrowRight size={14} /></Button>}{selected.status === "DRAFT" && <Button variant="secondary" onClick={() => void updateStatus("SENT")} disabled={busy}>{t("sent", "Sent")}</Button>}</div></div>}
    </Drawer>
  </div>;
}
