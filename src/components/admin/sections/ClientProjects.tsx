"use client";
import {confirmHold} from "../Motion";
import {AdminSelect} from "@/components/ui/Select";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

import {Eye, Pencil, Plus, RefreshCw} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, ApiError, type ClientProjectRecord, type ClientRecord, type LeadRecord, type ProjectDocumentRecord, type ProjectRecord } from "../api";
import { Button, Drawer, EmptyState, Field, FilterBar, Loading, PageHeader, ProgressBar, SectionCard, StatusBadge, TableShell, fieldCls } from "../ui";
import ProjectExecution from "./ProjectExecution";
import ProjectWorkspace from "./ProjectWorkspace";

const statuses: ClientProjectRecord["status"][] = ["PLANNING", "AWAITING_DEPOSIT", "IN_PROGRESS", "ACTIVE", "ON_HOLD", "REVIEW", "BLOCKED", "DELIVERED", "CLOSED", "ARCHIVED", "CANCELLED"];
const documentTypes: ProjectDocumentRecord["document_type"][] = ["PROPOSAL", "CONTRACT", "BRIEF", "INVOICE", "OTHER"];
const statusTone: Record<ClientProjectRecord["status"], "amber" | "gray" | "blue" | "green" | "red"> = {
  PLANNING: "gray", AWAITING_DEPOSIT: "amber", IN_PROGRESS: "blue", ACTIVE: "blue", ON_HOLD: "amber", REVIEW: "amber", BLOCKED: "red", DELIVERED: "green", CLOSED: "green", ARCHIVED: "gray", CANCELLED: "gray",
};

type DocumentDraft = { name: string; documentType: ProjectDocumentRecord["document_type"]; url: string; mimeType: string; notes: string; file: File | null };
type DraftDocument = ProjectDocumentRecord & { file?: File | null };
type Draft = {
  name: string; description: string; clientId: string; leadId: string; portfolioProjectId: string; status: ClientProjectRecord["status"];
  progressPercent: string; agreedPrice: string; currency: string; startsAt: string; dueAt: string; notes: string;
  newClientName: string; newClientCompany: string; newClientEmail: string; newClientPhone: string; newClientCountry: string; newClientNotes: string;
  documents: DraftDocument[]; pendingDocument: DocumentDraft;
};
type ProjectPanelTab = "details" | "execution" | "workspace";

function blankDocument(): DocumentDraft { return { name: "", documentType: "PROPOSAL", url: "", mimeType: "application/pdf", notes: "", file: null }; }
function formatDueDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}
function blankDraft(): Draft {
  return { name: "", description: "", clientId: "", leadId: "", portfolioProjectId: "", status: "PLANNING", progressPercent: "0", agreedPrice: "", currency: "DZD", startsAt: "", dueAt: "", notes: "", newClientName: "", newClientCompany: "", newClientEmail: "", newClientPhone: "", newClientCountry: "", newClientNotes: "", documents: [], pendingDocument: blankDocument() };
}

function draftFromProject(row: ClientProjectRecord): Draft {
  return { ...blankDraft(), name: row.name, description: row.description || "", clientId: row.client?.id || "", leadId: row.lead?.id || "", portfolioProjectId: row.portfolio_project_id || "", status: row.status, progressPercent: String(row.progress_percent ?? 0), agreedPrice: String(row.agreed_price ?? 0), currency: row.currency || "DZD", startsAt: row.starts_at || "", dueAt: row.due_at || "", notes: row.notes || "", documents: row.documents || [] };
}

export default function ClientProjects() {
  const router = useRouter();
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("client-projects", locale);
  const ct = (key: string, fallback: string) => copy.labels[key] || fallback;
  const statusLabel = (value: string) => ct(`status${value}`, value.replaceAll("_", " "));
  const [rows, setRows] = useState<ClientProjectRecord[] | null>(null);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [portfolioProjects, setPortfolioProjects] = useState<ProjectRecord[]>([]);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [projectTab, setProjectTab] = useState<ProjectPanelTab>("details");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState(()=>typeof window==="undefined"?"":new URLSearchParams(location.search).get("find")||"");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [relationshipFilter, setRelationshipFilter] = useState("ALL");
  const [dueFilter, setDueFilter] = useState("ALL");
  const [now] = useState(() => Date.now());

  async function load() {
    try {
      const [projects, clientRows, leadRows, portfolioRows] = await Promise.all([adminApi.clientProjectsList(), adminApi.clientsList(), adminApi.leadsList(), adminApi.projectsList()]);
      setRows(projects.data); setClients(clientRows.data); setLeads(leadRows.data); setPortfolioProjects(portfolioRows.data); setError("");
    } catch (e) { setError(e instanceof ApiError ? e.message : "Failed to load client projects."); }
  }
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, []);
  function openCreate() { setEditingId(null); setProjectTab("details"); setDraft(blankDraft()); }
  function openView(row: ClientProjectRecord) { router.push(`/admin/client-projects/${row.id}`); }
  function openEdit(row: ClientProjectRecord) { router.push(`/admin/client-projects/${row.id}?edit=1`); }

  async function save() {
    if (!draft || !draft.name.trim()) return;
    let clientId = draft.clientId || null;
    setBusy(true); setError("");
    try {
      if (!clientId && draft.newClientName.trim()) {
        const created = await adminApi.clientCreate({ name: draft.newClientName.trim(), company: draft.newClientCompany.trim(), email: draft.newClientEmail.trim(), phone: draft.newClientPhone.trim(), country: draft.newClientCountry.trim(), notes: draft.newClientNotes.trim() });
        clientId = created.data.id;
      }
      if (!clientId && !draft.leadId) throw new Error("Link the project to an existing client, a new client, or a lead before saving.");
      const payload = { name: draft.name.trim(), description: draft.description.trim(), clientId, leadId: draft.leadId || null, portfolioProjectId: draft.portfolioProjectId || null, status: draft.status, progressPercent: Number(draft.progressPercent), agreedPrice: Number(draft.agreedPrice || 0), currency: draft.currency.toUpperCase(), startsAt: draft.startsAt || null, dueAt: draft.dueAt || null, notes: draft.notes.trim() };
      const saved = editingId ? await adminApi.clientProjectUpdate(editingId, payload) : await adminApi.clientProjectCreate(payload);
      const projectId = editingId || saved.data.id;
      for (const document of draft.documents.filter((document) => !document.id)) {
        if (document.file) await adminApi.projectDocumentUpload(projectId, { name: document.name, documentType: document.document_type, mimeType: document.mime_type || "application/pdf", notes: document.notes || "", file: document.file });
        else await adminApi.projectDocumentCreate(projectId, { name: document.name, documentType: document.document_type, url: document.url, mimeType: document.mime_type, notes: document.notes });
      }
      setDraft(null); await load();
    } catch (e) { setError(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Failed to save client project."); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!editingId || !await confirmHold("Delete this client project and its document links?")) return;
    setBusy(true);
    try { await adminApi.clientProjectDelete(editingId); setDraft(null); await load(); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to delete client project."); }
    finally { setBusy(false); }
  }

  async function removeDocument(id: string) {
    if (!editingId || !await confirmHold("Remove this project document?")) return;
    try { await adminApi.projectDocumentDelete(editingId, id); setDraft((current) => current ? { ...current, documents: current.documents.filter((document) => document.id !== id) } : current); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to remove document."); }
  }

  if (!rows && !error) return <Loading label="Loading client projects…" />;
  const filteredRows = (rows ?? []).filter((row) => {
    const haystack = [row.name, row.description, row.client?.name, row.client?.company, row.lead?.name].filter(Boolean).join(" ").toLowerCase();
    const hasRelationship = Boolean(row.client || row.lead);
    const dueDate = row.due_at ? new Date(row.due_at) : null;
    const isOverdue = Boolean(dueDate && !Number.isNaN(dueDate.getTime()) && dueDate.getTime() < now && !["DELIVERED", "CANCELLED"].includes(row.status));
    return (!query.trim() || haystack.includes(query.trim().toLowerCase()))
      && (statusFilter === "ALL" || row.status === statusFilter)
      && (relationshipFilter === "ALL" || (relationshipFilter === "LINKED" ? hasRelationship : !hasRelationship))
      && (dueFilter === "ALL" || (dueFilter === "OVERDUE" ? isOverdue : !isOverdue));
  });
  return <div className="flex flex-col gap-7">
    <PageHeader eyebrow={ct("eyebrow", "Delivery")} title={ct("title", "Client projects")} description={ct("description", "Connect each delivery project to a client or lead, then manage its brief, progress, status, dates, and proposal documents.")} action={<Button onClick={openCreate}><Plus size={15}/>{ct("newProject", "New client project")}</Button>} />
    {error && <div role="alert" className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}
    <SectionCard className="border-0 shadow-none md:border md:shadow-[0_1px_1.5px_rgba(10,10,10,.1)]" title={`${filteredRows.length} ${ct("projectsCount", "client projects")}`} action={<Button variant="ghost" aria-label={ct("refresh", "Refresh client projects")} onClick={()=>void load()}><RefreshCw size={15}/></Button>}>
      <FilterBar search={query} onSearchChange={setQuery} placeholder={ct("search", "Search projects…")}>
        <AdminSelect name="project-status-filter" aria-label={ct("statusFilter", "Filter by project status")} className={`${fieldCls} py-2`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="ALL">{ct("allStatuses", "All statuses")}</option>{statuses.map((status) => <option key={status}>{statusLabel(status)}</option>)}</AdminSelect>
        <AdminSelect name="project-relationship-filter" aria-label={ct("relationshipFilter", "Filter by relationship")} className={`${fieldCls} py-2`} value={relationshipFilter} onChange={(event) => setRelationshipFilter(event.target.value)}><option value="ALL">{ct("allRelationships", "All relationships")}</option><option value="LINKED">{ct("linked", "Linked")}</option><option value="UNLINKED">{ct("needsLink", "Needs link")}</option></AdminSelect>
        <AdminSelect name="project-due-filter" aria-label={ct("dueFilter", "Filter by due date")} className={`${fieldCls} py-2`} value={dueFilter} onChange={(event) => setDueFilter(event.target.value)}><option value="ALL">{ct("allDue", "All due dates")}</option><option value="OVERDUE">{ct("overdue", "Overdue")}</option><option value="ON_TRACK">{ct("onTrack", "On track")}</option></AdminSelect>
      </FilterBar>
      {!rows || rows.length === 0 ? <EmptyState icon="folder" title={ct("noProjects", "No client projects yet")} body={ct("createAfterLead", "Create a project after qualifying a lead or adding a client.")} /> : filteredRows.length === 0 ? <EmptyState icon="search" title={ct("noMatching", "No matching projects")} body={ct("tryFilters", "Try a different search or clear one of the filters.")} /> : <>
        <div className="hidden md:block"><TableShell headers={[ct("project", "Project"), ct("clientLead", "Client / lead"), ct("progress", "Progress"), ct("status", "Status"), ct("due", "Due"), ct("documents", "Documents"), ct("actions", "Actions")]}>{filteredRows.map((row) => <tr key={row.id} className="border-b border-border/60 last:border-0 hover:bg-white/[.02]">
          <td className="px-[19px] py-3"><button type="button" className="text-left" onClick={() => openView(row)}><span className="block text-[12px] font-medium text-foreground">{row.name}</span><span className="block max-w-[240px] truncate text-[10px] text-muted-more">{row.description || ct("noDescription", "No description yet")}</span></button></td>
          <td className="px-[19px] py-3 text-[12px] text-muted">{row.client?.company || row.client?.name || row.lead?.name || ct("needsLink", "Needs link")}</td>
          <td className="w-40 px-[19px] py-3"><ProgressBar value={Number(row.progress_percent)} /></td>
          <td className="px-[19px] py-3"><StatusBadge tone={statusTone[row.status]}>{statusLabel(row.status)}</StatusBadge></td>
          <td className="px-[19px] py-3 text-[12px] text-muted-more">{formatDueDate(row.due_at)}</td>
          <td className="px-[19px] py-3 text-[12px] text-muted">{row.documents?.length || 0}</td><td className="px-[19px] py-3"><div className="flex items-center gap-1"><Button variant="ghost" aria-label={"View "+row.name} onClick={()=>openView(row)}><Eye size={15}/></Button><Button variant="ghost" aria-label={"Edit "+row.name} onClick={()=>openEdit(row)}><Pencil size={15}/></Button></div></td>
        </tr>)}</TableShell></div>
        <div className="divide-y divide-border md:hidden">{filteredRows.map((row) => <article key={row.id} className="space-y-3 p-4"><div className="flex items-start justify-between gap-3"><button type="button" className="min-w-0 text-left" onClick={() => openView(row)}><h3 className="truncate text-sm font-semibold text-foreground">{row.name}</h3><p className="truncate text-xs text-muted">{row.client?.company || row.client?.name || row.lead?.name || ct("needsLink", "Needs link")}</p></button><StatusBadge tone={statusTone[row.status]}>{row.status}</StatusBadge></div><ProgressBar value={Number(row.progress_percent)} /><div className="grid grid-cols-2 gap-2 text-xs"><div><span className="block text-muted-more">{ct("due", "Due")}</span><span className="text-foreground-soft">{formatDueDate(row.due_at)}</span></div><div><span className="block text-muted-more">{ct("documents", "Documents")}</span><span className="text-foreground-soft">{row.documents?.length || 0}</span></div></div><div className="flex justify-end gap-1"><Button variant="ghost" aria-label={"View "+row.name} onClick={() => openView(row)}><Eye size={15}/></Button><Button variant="ghost" aria-label={"Edit "+row.name} onClick={() => openEdit(row)}><Pencil size={15}/></Button></div></article>)}</div>
      </>}
    </SectionCard>
    <Drawer open={!!draft} onClose={() => setDraft(null)} eyebrow={ct("deliveryProject", "Delivery project")} title={editingId ? ct("editProject", "Edit client project") : ct("newProject", "New client project")} footer={projectTab === "details" ? <><Button variant="ghost" onClick={() => setDraft(null)}>{ct("cancel", "Cancel")}</Button>{editingId && <Button variant="danger" onClick={() => void remove()} disabled={busy}>{ct("delete", "Delete")}</Button>}<Button onClick={() => void save()} disabled={busy}>{busy ? ct("saving", "Saving…") : editingId ? ct("saveChanges", "Save changes") : ct("createProject", "Create project")}</Button></> : <Button variant="ghost" onClick={() => setDraft(null)}>{ct("close", "Close")}</Button>}>
      {editingId && <div className="mb-5 grid grid-cols-3 rounded-lg bg-secondary p-1" role="tablist" aria-label={ct("projectSections", "Project sections")}><button type="button" role="tab" aria-selected={projectTab === "details"} onClick={() => setProjectTab("details")} className={`rounded-md px-2 py-2 text-[11px] ${projectTab === "details" ? "bg-surface text-foreground shadow-sm" : "text-muted hover:text-foreground"}`}>{ct("details", "Details")}</button><button type="button" role="tab" aria-selected={projectTab === "execution"} onClick={() => setProjectTab("execution")} className={`rounded-md px-2 py-2 text-[11px] ${projectTab === "execution" ? "bg-surface text-foreground shadow-sm" : "text-muted hover:text-foreground"}`}>{ct("execution", "Execution")}</button><button type="button" role="tab" aria-selected={projectTab === "workspace"} onClick={() => setProjectTab("workspace")} className={`rounded-md px-2 py-2 text-[11px] ${projectTab === "workspace" ? "bg-surface text-foreground shadow-sm" : "text-muted hover:text-foreground"}`}>{ct("workspace", "Workspace")}</button></div>}
      {draft && projectTab === "details" && <ProjectForm draft={draft} clients={clients} leads={leads} portfolioProjects={portfolioProjects} setDraft={setDraft} onRemoveDocument={removeDocument} />}
      {editingId && projectTab === "execution" && <ProjectExecution projectId={editingId} onError={setError} />}
      {editingId && projectTab === "workspace" && <ProjectWorkspace projectId={editingId} onError={setError} />}
    </Drawer>
  </div>;
}

function ProjectForm({ draft, clients, leads, portfolioProjects, setDraft, onRemoveDocument }: { draft: Draft; clients: ClientRecord[]; leads: LeadRecord[]; portfolioProjects: ProjectRecord[]; setDraft: (next: Draft) => void; onRemoveDocument: (id: string) => Promise<void> }) {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("client-projects", locale);
  const ct = (key: string, fallback: string) => copy.labels[key] || fallback;
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft({ ...draft, [key]: value });
  const setDocument = <K extends keyof DocumentDraft>(key: K, value: DocumentDraft[K]) => setDraft({ ...draft, pendingDocument: { ...draft.pendingDocument, [key]: value } });
  function addDocument() {
    const pending = draft.pendingDocument;
    const name = pending.name.trim() || pending.file?.name || "";
    if (!name || (!pending.url.trim() && !pending.file)) return;
    setDraft({ ...draft, documents: [...draft.documents, { id: "", name, document_type: pending.documentType, url: pending.url.trim(), mime_type: pending.file?.type || pending.mimeType || null, notes: pending.notes.trim() || null, created_at: new Date().toISOString(), file: pending.file }], pendingDocument: blankDocument() });
  }
  return <div className="flex flex-col gap-6">
    <section className="flex flex-col gap-3"><h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-soft">{ct("relationship", "Relationship")}</h3><div className="grid grid-cols-2 gap-3">
      <Field label={ct("existingClient", "Existing client")}><AdminSelect className={fieldCls} value={draft.clientId} onChange={(e) => set("clientId", e.target.value)}><option value="">{ct("noneSelected", "None selected")}</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.company || client.name}</option>)}</AdminSelect></Field>
      <Field label={ct("lead", "Lead")}><AdminSelect className={fieldCls} value={draft.leadId} onChange={(e) => set("leadId", e.target.value)}><option value="">{ct("noneSelected", "None selected")}</option>{leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.name} — {ct(lead.lead_stage, lead.lead_stage.replaceAll("_", " "))}</option>)}</AdminSelect></Field>
    </div><p className="text-[11px] text-muted-more">{ct("relationshipHelp", "A project must be linked to an existing client, a new client below, or a lead.")}</p><div className="grid grid-cols-2 gap-3">
      <Field label={ct("newClientName", "New client name")}><input className={fieldCls} value={draft.newClientName} onChange={(e) => set("newClientName", e.target.value)} placeholder={ct("newClientPlaceholder", "Only needed when creating a client here")} /></Field>
      <Field label={ct("company", "Company")}><input className={fieldCls} value={draft.newClientCompany} onChange={(e) => set("newClientCompany", e.target.value)} /></Field>
      <Field label={ct("email", "Email")}><input className={fieldCls} value={draft.newClientEmail} onChange={(e) => set("newClientEmail", e.target.value)} /></Field>
      <Field label={ct("phone", "Phone")}><input className={fieldCls} value={draft.newClientPhone} onChange={(e) => set("newClientPhone", e.target.value)} /></Field>
    </div></section>
    <section className="flex flex-col gap-3"><h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-soft">{ct("projectDetails", "Project details")}</h3><Field label={ct("projectName", "Project name")}><input className={fieldCls} value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder={ct("projectPlaceholder", "Atlas bilingual website")} /></Field><Field label={ct("descriptionField", "Description")}><textarea className={fieldCls} rows={5} value={draft.description} onChange={(e) => set("description", e.target.value)} placeholder={ct("descriptionPlaceholder", "What we are delivering, why it matters, and the agreed scope.")} /></Field><Field label={ct("portfolioReference", "Portfolio reference")}><AdminSelect className={fieldCls} value={draft.portfolioProjectId} onChange={(e) => set("portfolioProjectId", e.target.value)}><option value="">{ct("noPortfolio", "No portfolio case study")}</option>{portfolioProjects.map((project) => <option key={project.id} value={project.id}>{project.translations?.en?.title || project.slug}</option>)}</AdminSelect></Field></section>
    <section className="flex flex-col gap-3"><h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-soft">{ct("deliveryTracking", "Delivery tracking")}</h3><div className="grid grid-cols-2 gap-3"><Field label={ct("status", "Status")}><AdminSelect className={fieldCls} value={draft.status} onChange={(e) => set("status", e.target.value as Draft["status"])}>{statuses.map((status) => <option key={status}>{status}</option>)}</AdminSelect></Field><Field label={ct("progress", "Progress")} hint="0–100"><input className={fieldCls} type="number" min="0" max="100" value={draft.progressPercent} onChange={(e) => set("progressPercent", e.target.value)} /></Field><Field label={ct("starts", "Starts")}><input className={fieldCls} type="date" value={draft.startsAt} onChange={(e) => set("startsAt", e.target.value)} /></Field><Field label={ct("due", "Due")}><input className={fieldCls} type="date" value={draft.dueAt} onChange={(e) => set("dueAt", e.target.value)} /></Field><Field label={`${ct("agreedPrice", "Agreed price")} (${draft.currency})`}><input className={fieldCls} type="number" min="0" step="0.01" value={draft.agreedPrice} onChange={(e) => set("agreedPrice", e.target.value)} /></Field></div><Field label={ct("internalNotes", "Internal notes")}><textarea className={fieldCls} rows={4} value={draft.notes} onChange={(e) => set("notes", e.target.value)} placeholder={ct("notesPlaceholder", "Risks, decisions, payment context, and next delivery action.")} /></Field></section>
    <section className="flex flex-col gap-3"><div className="flex items-center justify-between"><h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-soft">{ct("documents", "Documents")}</h3><span className="text-[10px] text-muted-more">{ct("proposalDocs", "Private proposal PDFs or external links")}</span></div>{draft.documents.length > 0 && <div className="flex flex-col gap-2">{draft.documents.map((document) => <div key={`${document.id}-${document.url}-${document.name}`} className="flex items-center justify-between gap-3 rounded border border-border px-3 py-2"><div className="min-w-0"><a href={document.url || "#"} target="_blank" rel="noreferrer" className="block truncate text-[12px] text-accent-soft hover:text-foreground">{document.name}</a><span className="text-[10px] text-muted-more">{document.file ? ct("uploadQueued", "Upload queued") : document.document_type}</span></div>{document.id && <button type="button" className="text-[11px] text-error hover:text-foreground" onClick={() => void onRemoveDocument(document.id)}>{ct("remove", "Remove")}</button>}</div>)}</div>}<div className="grid grid-cols-2 gap-3 rounded border border-border bg-white/[.02] p-3"><Field label={ct("name", "Name")}><input name="project-document-name" autoComplete="off" className={fieldCls} value={draft.pendingDocument.name} onChange={(e) => setDocument("name", e.target.value)} placeholder={ct("documentPlaceholder", "Proposal — Atlas website.pdf")} /></Field><Field label={ct("type", "Type")}><AdminSelect name="project-document-type" className={fieldCls} value={draft.pendingDocument.documentType} onChange={(e) => setDocument("documentType", e.target.value as DocumentDraft["documentType"])}>{documentTypes.map((type) => <option key={type}>{type}</option>)}</AdminSelect></Field><Field label={ct("pdfFile", "PDF file (max 7 MB)" )} className="col-span-2"><input name="project-document-file" className={fieldCls} type="file" accept="application/pdf,.pdf" onChange={(e) => { const file = e.target.files?.[0] || null; setDraft({ ...draft, pendingDocument: { ...draft.pendingDocument, file, name: draft.pendingDocument.name || file?.name || "", mimeType: file?.type || draft.pendingDocument.mimeType } }); }} /></Field><Field label={ct("externalUrl", "External file URL (optional)")} className="col-span-2"><input name="project-document-url" autoComplete="url" className={fieldCls} type="url" value={draft.pendingDocument.url} onChange={(e) => setDocument("url", e.target.value)} placeholder="https://…/proposal.pdf" /></Field><Button type="button" variant="ghost" className="col-span-2 justify-self-start" onClick={addDocument}>{ct("queueDocument", "Queue document")}</Button></div></section>
  </div>;
}
