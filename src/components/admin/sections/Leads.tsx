"use client";
import {confirmHold} from "../Motion";
import {AdminSelect} from "@/components/ui/Select";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

import { useEffect, useState } from "react";
import { adminApi, ApiError, type AdminUserRecord, type LeadRecord } from "../api";
import { Button, Drawer, EmptyState, Field, FilterBar, Icon, Loading, PageHeader, SectionCard, StatusBadge, TableShell, fieldCls } from "../ui";

const stages: LeadRecord["lead_stage"][] = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST", "CLOSED"];
const leadTypes: LeadRecord["lead_type"][] = ["CLIENT", "PARTNER", "OTHER"];
const sources = ["website", "meta_ads", "instagram", "facebook", "whatsapp", "email", "referral", "event", "partner", "manual", "other"];
const stageTone: Record<LeadRecord["lead_stage"], "amber" | "gray" | "blue" | "green" | "red"> = {
  NEW: "amber", CONTACTED: "gray", QUALIFIED: "blue", PROPOSAL: "blue", WON: "green", LOST: "red", CLOSED: "gray",
};

type Draft = {
  name: string; email: string; company: string; phone: string; country: string;
  leadType: LeadRecord["lead_type"]; source: string; objective: string; notes: string;
  leadStage: LeadRecord["lead_stage"]; ownerId: string; receivedAt: string; nextFollowUpAt: string; lostReason: string;
};

function localDateTime(iso?: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

function isoDateTime(value: string) { return value ? new Date(value).toISOString() : null; }

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
}

function blankDraft(): Draft {
  return { name: "", email: "", company: "", phone: "", country: "", leadType: "CLIENT", source: "manual", objective: "", notes: "", leadStage: "NEW", ownerId: "", receivedAt: localDateTime(new Date().toISOString()), nextFollowUpAt: "", lostReason: "" };
}

function draftFromLead(lead: LeadRecord): Draft {
  return { name: lead.name, email: lead.email || "", company: lead.company || "", phone: lead.phone || "", country: lead.country || "", leadType: lead.lead_type, source: lead.source || "other", objective: lead.objective || "", notes: lead.notes || "", leadStage: lead.lead_stage, ownerId: lead.owner_id || "", receivedAt: localDateTime(lead.created_at), nextFollowUpAt: localDateTime(lead.next_follow_up_at), lostReason: lead.lost_reason || "" };
}

export default function Leads() {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("leads", locale);
  const lt = (key: string, fallback: string) => copy.labels[key] || fallback;
  const sourceLabel = (source: string) => lt(`source${source.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("")}`, source.replaceAll("_", " "));
  const stageLabel = (stage: string) => lt(stage, stage.replaceAll("_", " "));
  const typeLabel = (type: string) => lt(`type${type}`, type.replaceAll("_", " "));
  const [rows, setRows] = useState<LeadRecord[] | null>(null);
  const [owners, setOwners] = useState<AdminUserRecord[]>([]);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [viewingLead, setViewingLead] = useState<LeadRecord | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState(()=>typeof window==="undefined"?"":new URLSearchParams(location.search).get("find")||"");
  const [stageFilter, setStageFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [ownerFilter, setOwnerFilter] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  async function load() {
    try {
      const [leads, users] = await Promise.all([adminApi.leadsList(), adminApi.usersList()]);
      setRows(leads.data); setOwners(users.data); setError("");
    } catch (e) { setError(e instanceof ApiError ? e.message : "Failed to load leads."); }
  }
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, []);
  function openCreate() { setEditingId(null); setDraft(blankDraft()); }
  function openEdit(lead: LeadRecord) { setEditingId(lead.id); setDraft(draftFromLead(lead)); }
  function openView(lead: LeadRecord) { setViewingLead(lead); }

  async function save() {
    if (!draft || !draft.name.trim()) return;
    setBusy(true); setError("");
    const body = { name: draft.name.trim(), email: draft.email.trim(), company: draft.company.trim(), phone: draft.phone.trim(), country: draft.country.trim(), leadType: draft.leadType, source: draft.source, objective: draft.objective.trim(), notes: draft.notes.trim(), leadStage: draft.leadStage, ownerId: draft.ownerId || null, receivedAt: isoDateTime(draft.receivedAt), nextFollowUpAt: isoDateTime(draft.nextFollowUpAt), lostReason: draft.lostReason.trim() || null };
    try {
      if (editingId) await adminApi.leadUpdate(editingId, body); else await adminApi.leadCreate(body);
      setDraft(null); await load();
    } catch (e) { setError(e instanceof ApiError ? e.message : "Failed to save lead."); }
    finally { setBusy(false); }
  }

  async function archive() {
    if (!editingId || !await confirmHold("Archive this lead? It will leave the active pipeline.")) return;
    setBusy(true);
    try { await adminApi.leadArchive(editingId); setDraft(null); await load(); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to archive lead."); }
    finally { setBusy(false); }
  }

  async function convertToClient() {
    if (!editingId || !draft || !await confirmHold(`${lt("convert", "Convert to client")}: ${draft.name}?`)) return;
    setBusy(true); setError("");
    try {
      await adminApi.leadConvert(editingId, { name: draft.name.trim(), company: draft.company.trim(), email: draft.email.trim(), phone: draft.phone.trim(), country: draft.country.trim(), notes: draft.notes.trim() });
      setDraft(null); await load();
    } catch (e) { setError(e instanceof ApiError ? e.message : "Failed to convert lead."); }
    finally { setBusy(false); }
  }

  async function deleteLead(lead: LeadRecord) {
    if (!await confirmHold(`Delete ${lead.name}? This cannot be undone.`)) return;
    setBusy(true); setError("");
    try {
      await adminApi.leadDelete(lead.id);
      setViewingLead(null);
      if (editingId === lead.id) { setDraft(null); setEditingId(null); }
      await load();
    }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to delete lead."); }
    finally { setBusy(false); }
  }

  function toggleSelected(id: string) {
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  async function archiveSelected() {
    if (!selectedIds.length || !await confirmHold(`Archive ${selectedIds.length} selected leads? They will leave the active pipeline.`)) return;
    setBusy(true); setError("");
    try {
      await Promise.all(selectedIds.map((id) => adminApi.leadArchive(id)));
      setSelectedIds([]);
      await load();
    } catch (e) { setError(e instanceof ApiError ? e.message : "Failed to archive selected leads."); }
    finally { setBusy(false); }
  }

  if (!rows && !error) return <Loading label={lt("loading", "Loading leads…")} />;
  const filteredRows = (rows ?? []).filter((lead) => {
    const haystack = [lead.name, lead.email, lead.company, lead.source, lead.lead_stage].filter(Boolean).join(" ").toLowerCase();
    return (!query.trim() || haystack.includes(query.trim().toLowerCase()))
      && (stageFilter === "ALL" || lead.lead_stage === stageFilter)
      && (sourceFilter === "ALL" || lead.source === sourceFilter)
      && (ownerFilter === "ALL" || (lead.owner_id || "UNASSIGNED") === ownerFilter);
  });
  return (
    <div className="flex flex-col gap-7">
      <PageHeader eyebrow={lt("eyebrow", "Pipeline")} title={copy.title} description={lt("description", "Capture where an opportunity came from, keep the next action visible, and carry qualified leads into client projects.")} action={<Button onClick={openCreate}>{lt("add", "Add lead")}</Button>} />
      {error && <div role="alert" className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}
      <SectionCard title={`${filteredRows.length} ${lt("active", "active leads")}`} action={<button type="button" className="text-[11px] text-muted hover:text-foreground" onClick={() => void load()}>{lt("refresh", "Refresh")}</button>}>
        <FilterBar search={query} onSearchChange={setQuery} placeholder={lt("search", "Search leads…")}>
          <AdminSelect name="lead-stage-filter" aria-label="Filter by lead stage" className={`${fieldCls} py-2`} value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}>
            <option value="ALL">{lt("allStages", "All stages")}</option>{stages.map((stage) => <option key={stage}>{stageLabel(stage)}</option>)}
          </AdminSelect>
          <AdminSelect name="lead-source-filter" aria-label="Filter by lead source" className={`${fieldCls} py-2`} value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
            <option value="ALL">{lt("allSources", "All sources")}</option>{sources.map((source) => <option key={source} value={source}>{sourceLabel(source)}</option>)}
          </AdminSelect>
          <AdminSelect name="lead-owner-filter" aria-label="Filter by lead owner" className={`${fieldCls} py-2`} value={ownerFilter} onChange={(event) => setOwnerFilter(event.target.value)}>
            <option value="ALL">{lt("allOwners", "All owners")}</option><option value="UNASSIGNED">{lt("unassigned", "Unassigned")}</option>{owners.map((owner) => <option key={owner.id} value={owner.id}>{owner.name}</option>)}
          </AdminSelect>
        </FilterBar>
        {selectedIds.length > 0 && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3"><span className="text-xs text-foreground">{selectedIds.length} {lt("selected", "selected")}</span><div className="flex items-center gap-2"><Button type="button" variant="ghost" onClick={() => setSelectedIds([])}>{lt("clear", "Clear")}</Button><Button type="button" variant="danger" onClick={() => void archiveSelected()} disabled={busy}>{lt("archiveSelected", "Archive selected")}</Button></div></div>}
        {!rows || rows.length === 0 ? <EmptyState icon="users" title={lt("noActive", "No active leads")} body={lt("noActiveBody", "Website submissions and manually added opportunities will appear here.")} action={<Button onClick={openCreate}><Icon name="plus" />{lt("add", "Add lead")}</Button>} /> : filteredRows.length === 0 ? <EmptyState icon="search" title={lt("noMatching", "No matching leads")} body={lt("noMatchingBody", "Try a different search or clear one of the filters.")} /> : (
          <div>
          <div className="hidden md:block"><TableShell headers={["Select", "Lead", "Type", "Source", "Stage", "Follow-up", "Received", "Owner", "Actions"]}>
            {filteredRows.map((lead) => <tr key={lead.id} className="border-b border-border/60 last:border-0 hover:bg-white/[.02]">
              <td className="px-[19px] py-3"><input type="checkbox" checked={selectedIds.includes(lead.id)} onChange={() => toggleSelected(lead.id)} aria-label={`Select ${lead.name}`} /></td>
              <td className="px-[19px] py-3"><span className="block text-[12px] font-medium text-foreground">{lead.name}</span><span className="block text-[10px] text-muted-more">{lead.company || lead.email || "No contact details"}</span></td>
              <td className="px-[19px] py-3 text-[12px] text-muted">{typeLabel(lead.lead_type)}</td>
              <td className="px-[19px] py-3 text-[12px] text-muted">{sourceLabel(lead.source || "other")}</td>
              <td className="px-[19px] py-3"><StatusBadge tone={stageTone[lead.lead_stage]}>{stageLabel(lead.lead_stage)}</StatusBadge></td>
              <td className="px-[19px] py-3 text-[12px] text-muted-more">{formatDateTime(lead.next_follow_up_at)}</td>
              <td className="px-[19px] py-3 text-[12px] text-muted-more">{formatDateTime(lead.created_at)}</td>
              <td className="px-[19px] py-3 text-[12px] text-muted">{owners.find((owner) => owner.id === lead.owner_id)?.name || "Unassigned"}</td>
              <td className="px-[19px] py-3"><div className="flex items-center gap-1">
                <button type="button" title="View lead" aria-label={`View ${lead.name}`} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-elevated hover:text-foreground" onClick={() => openView(lead)}><Icon name="eye" /></button>
                <button type="button" title="Edit lead" aria-label={`Edit ${lead.name}`} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-elevated hover:text-foreground" onClick={() => openEdit(lead)}><Icon name="edit" /></button>
                <button type="button" title="Delete lead" aria-label={`Delete ${lead.name}`} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-error/10 hover:text-error" onClick={() => void deleteLead(lead)}><Icon name="trash" /></button>
              </div></td>
            </tr>)}
          </TableShell></div>
          <div className="divide-y divide-border md:hidden" aria-label="Leads list">{filteredRows.map((lead) => <article key={lead.id} className="min-w-0 space-y-3 p-4">
            <div className="flex min-w-0 items-start justify-between gap-3"><div className="flex min-w-0 items-start gap-2"><input type="checkbox" checked={selectedIds.includes(lead.id)} onChange={() => toggleSelected(lead.id)} aria-label={`Select ${lead.name}`} className="mt-1 shrink-0" /><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-foreground">{lead.name}</h3><p className="truncate text-xs text-muted">{lead.company || lead.email || "No contact details"}</p></div></div><span className="shrink-0"><StatusBadge tone={stageTone[lead.lead_stage]}>{stageLabel(lead.lead_stage)}</StatusBadge></span></div>
            <div className="grid min-w-0 grid-cols-2 gap-2 text-xs"><div className="min-w-0"><span className="block text-muted-more">{lt("source", "Source")}</span><span className="block truncate text-foreground-soft">{sourceLabel(lead.source || "other")}</span></div><div className="min-w-0"><span className="block text-muted-more">{lt("nextAction", "Next action")}</span><span className="block truncate text-foreground-soft">{formatDateTime(lead.next_follow_up_at) || lt("noNextAction", "—")}</span></div></div>
            <div className="flex items-center gap-1"><button type="button" aria-label={`View ${lead.name}`} className="admin-action-button" onClick={() => openView(lead)}><Icon name="eye" /></button><button type="button" aria-label={`Edit ${lead.name}`} className="admin-action-button" onClick={() => openEdit(lead)}><Icon name="edit" /></button><button type="button" aria-label={`Delete ${lead.name}`} className="admin-action-button text-error" onClick={() => void deleteLead(lead)}><Icon name="trash" /></button></div>
          </article>)}</div>
          </div>
        )}
      </SectionCard>
      <Drawer open={!!viewingLead} onClose={() => setViewingLead(null)} eyebrow={lt("leadRecord", "Lead record")} title={viewingLead?.name || lt("details", "Lead details")} footer={<><Button variant="ghost" onClick={() => setViewingLead(null)}>{lt("close", "Close")}</Button>{viewingLead && <Button variant="secondary" onClick={() => { openEdit(viewingLead); setViewingLead(null); }}>{lt("edit", "Edit lead")}</Button>}</>}>
        {viewingLead && <LeadDetails lead={viewingLead} ownerName={owners.find((owner) => owner.id === viewingLead.owner_id)?.name || "Unassigned"} />}
      </Drawer>
      <Drawer open={!!draft} onClose={() => setDraft(null)} eyebrow={lt("leadRecord", "Lead record")} title={editingId ? lt("edit", "Edit lead") : lt("addLead", "Add lead")} footer={<><Button variant="ghost" onClick={() => setDraft(null)}>{lt("close", "Close")}</Button>{editingId && <Button variant="secondary" onClick={() => void convertToClient()} disabled={busy}>{lt("convert", "Convert to client")}</Button>}{editingId && <Button variant="danger" onClick={() => void archive()} disabled={busy}>{lt("archive", "Archive")}</Button>}<Button onClick={() => void save()} disabled={busy}>{busy ? lt("saving", "Saving…") : editingId ? lt("saveChanges", "Save changes") : lt("createLead", "Create lead")}</Button></>}>
        {draft && <LeadForm draft={draft} owners={owners} setDraft={setDraft} />}
      </Drawer>
    </div>
  );
}

function LeadDetails({ lead, ownerName }: { lead: LeadRecord; ownerName: string }) {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("leads", locale);
  const lt = (key: string, fallback: string) => copy.labels[key] || fallback;
  const stageLabel = (stage: string) => lt(stage, stage.replaceAll("_", " "));
  const typeLabel = (type: string) => lt(`type${type}`, type.replaceAll("_", " "));
  const sourceLabel = (source: string) => lt(`source${source.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("")}`, source.replaceAll("_", " "));
  const rows = [
    [lt("email", "Email"), lead.email || "—"], [lt("phone", "Phone"), lead.phone || "—"], [lt("company", "Company"), lead.company || "—"], [lt("country", "Country"), lead.country || "—"],
    [lt("type", "Type"), typeLabel(lead.lead_type)], [lt("source", "Source"), lead.source ? sourceLabel(lead.source) : "—"], [lt("owner", "Owner"), ownerName], [lt("received", "Received"), formatDateTime(lead.created_at)],
    [lt("nextFollowUp", "Next follow-up"), formatDateTime(lead.next_follow_up_at)], [lt("lostReason", "Lost reason"), lead.lost_reason || "—"],
  ];
  return <div className="flex flex-col gap-5">
    <div className="flex items-center justify-between"><StatusBadge tone={stageTone[lead.lead_stage]}>{stageLabel(lead.lead_stage)}</StatusBadge><span className="text-[11px] text-muted">{lead.id}</span></div>
    <div className="grid grid-cols-2 gap-3">{rows.map(([label, value]) => <div key={label} className="rounded border border-border bg-white/[.02] p-3"><div className="text-[10px] uppercase tracking-[0.12em] text-muted-more">{label}</div><div className="mt-1 break-words text-[12px] text-foreground">{value}</div></div>)}</div>
    <div><div className="mb-1 text-[10px] uppercase tracking-[0.12em] text-muted-more">{lt("objective", "Objective")}</div><p className="whitespace-pre-wrap text-[12px] leading-5 text-muted">{lead.objective || lt("noObjective", "No objective recorded.")}</p></div>
    <div><div className="mb-1 text-[10px] uppercase tracking-[0.12em] text-muted-more">{lt("notes", "Notes")}</div><p className="whitespace-pre-wrap text-[12px] leading-5 text-muted">{lead.notes || lt("noNotes", "No notes recorded.")}</p></div>
  </div>;
}

function LeadForm({ draft, owners, setDraft }: { draft: Draft; owners: AdminUserRecord[]; setDraft: (next: Draft) => void }) {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("leads", locale);
  const lt = (key: string, fallback: string) => copy.labels[key] || fallback;
  const stageLabel = (stage: string) => lt(stage, stage.replaceAll("_", " "));
  const typeLabel = (type: string) => lt(`type${type}`, type.replaceAll("_", " "));
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft({ ...draft, [key]: value });
  return <div className="flex flex-col gap-5">
    <div className="rounded border border-border bg-white/[.02] p-4 text-[11px] leading-5 text-muted">{lt("formHelp", "A lead is an opportunity before delivery starts. Keep the original source and received date intact, then update stage, follow-up, notes, and ownership as the conversation moves forward.")}</div>
    <div className="grid grid-cols-2 gap-3">
       <Field label={lt("name", "Name")}><input name="lead-name" autoComplete="name" className={fieldCls} value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder={lt("namePlaceholder", "Nadia Benali")} /></Field>
       <Field label={lt("company", "Company")}><input name="lead-company" autoComplete="organization" className={fieldCls} value={draft.company} onChange={(e) => set("company", e.target.value)} placeholder={lt("companyPlaceholder", "Atlas Construction")} /></Field>
       <Field label={lt("email", "Email")}><input name="lead-email" autoComplete="email" className={fieldCls} type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} placeholder={lt("emailPlaceholder", "nadia@atlas.dz")} /></Field>
       <Field label={lt("phone", "Phone")}><input name="lead-phone" autoComplete="tel" className={fieldCls} value={draft.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+213 …" /></Field>
       <Field label={lt("country", "Country")}><input name="lead-country" autoComplete="country-name" className={fieldCls} value={draft.country} onChange={(e) => set("country", e.target.value)} placeholder={lt("countryPlaceholder", "Algeria")} /></Field>
      <Field label={lt("leadType", "Type")}><AdminSelect className={fieldCls} value={draft.leadType} onChange={(e) => set("leadType", e.target.value as Draft["leadType"])}>{leadTypes.map((type) => <option key={type}>{typeLabel(type)}</option>)}</AdminSelect></Field>
      <Field label={lt("source", "Source")}><AdminSelect className={fieldCls} value={draft.source} onChange={(e) => set("source", e.target.value)}>{sources.map((source) => <option key={source} value={source}>{lt(`source${source.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("")}`, source.replaceAll("_", " "))}</option>)}</AdminSelect></Field>
      <Field label={lt("owner", "Owner")}><AdminSelect className={fieldCls} value={draft.ownerId} onChange={(e) => set("ownerId", e.target.value)}><option value="">{lt("unassigned", "Unassigned")}</option>{owners.map((owner) => <option key={owner.id} value={owner.id}>{owner.name}</option>)}</AdminSelect></Field>
    </div>
     <Field label={lt("whatNeed", "What do they need?")}><textarea name="lead-objective" className={fieldCls} rows={3} value={draft.objective} onChange={(e) => set("objective", e.target.value)} placeholder={lt("objectivePlaceholder", "Bilingual website and internal dashboard for the sales team")} /></Field>
    <div className="grid grid-cols-2 gap-3">
      <Field label={lt("stage", "Stage")}><AdminSelect className={fieldCls} value={draft.leadStage} onChange={(e) => set("leadStage", e.target.value as Draft["leadStage"])}>{stages.map((stage) => <option key={stage}>{stageLabel(stage)}</option>)}</AdminSelect></Field>
      <Field label={lt("receivedDate", "Received date")}><input className={fieldCls} type="datetime-local" value={draft.receivedAt} onChange={(e) => set("receivedAt", e.target.value)} /></Field>
      <Field label={lt("nextFollowUp", "Next follow-up")}><input className={fieldCls} type="datetime-local" value={draft.nextFollowUpAt} onChange={(e) => set("nextFollowUpAt", e.target.value)} /></Field>
       <Field label={lt("lostReason", "Lost reason")} hint={lt("usedLost", "Used for LOST")}><input name="lead-lost-reason" className={fieldCls} value={draft.lostReason} onChange={(e) => set("lostReason", e.target.value)} placeholder={lt("lostReasonPlaceholder", "Budget, timing, no fit…")} /></Field>
    </div>
     <Field label={lt("notes", "Notes")}><textarea name="lead-notes" className={fieldCls} rows={6} value={draft.notes} onChange={(e) => set("notes", e.target.value)} placeholder={lt("notesPlaceholder", "Conversation history, decision makers, objections, and next action.")} /></Field>
  </div>;
}
