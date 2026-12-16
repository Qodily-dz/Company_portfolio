"use client";

import { ArrowLeft, Ban, Check, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "../AdminShell";
import { LoginScreen } from "../LoginScreen";
import { confirmHold } from "../Motion";
import { adminApi, ApiError, type ClientProjectRecord } from "../api";
import { useAdminUser } from "../api";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { AdminSelect } from "@/components/ui/Select";
import { Button, Field, Loading, PageHeader, SectionCard, StatusBadge, fieldCls } from "../ui";
import ProjectExecution from "./ProjectExecution";
import ProjectWorkspace from "./ProjectWorkspace";

const statuses: ClientProjectRecord["status"][] = ["PLANNING", "AWAITING_DEPOSIT", "IN_PROGRESS", "ACTIVE", "ON_HOLD", "REVIEW", "BLOCKED", "DELIVERED", "CLOSED", "ARCHIVED", "CANCELLED"];
const tone: Record<ClientProjectRecord["status"], "amber" | "gray" | "blue" | "green" | "red"> = { PLANNING: "gray", AWAITING_DEPOSIT: "amber", IN_PROGRESS: "blue", ACTIVE: "blue", ON_HOLD: "amber", REVIEW: "amber", BLOCKED: "red", DELIVERED: "green", CLOSED: "green", ARCHIVED: "gray", CANCELLED: "gray" };
type Tab = "details" | "execution" | "workspace";

export default function ClientProjectPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const user = useAdminUser();
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("client-projects", locale);
  const t = (key: string, fallback: string) => copy.labels[key] || fallback;
  const [project, setProject] = useState<ClientProjectRecord | null>(null);
  const [tab, setTab] = useState<Tab>("details");
  const [editing, setEditing] = useState(searchParams.get("edit") === "1");
  const [draft, setDraft] = useState({ name: "", description: "", status: "PLANNING" as ClientProjectRecord["status"], progress: "0", price: "0", startsAt: "", dueAt: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    if (!params.id) return;
    try {
      const result = await adminApi.clientProjectGet(params.id);
      const value = {
        ...result.data,
        assignments: Array.isArray(result.data.assignments) ? result.data.assignments : [],
        documents: Array.isArray(result.data.documents) ? result.data.documents : [],
      };
      setError("");
      setProject(value);
      setDraft({ name: value.name || "", description: value.description || "", status: value.status || "PLANNING", progress: String(value.progress_percent || 0), price: String(value.agreed_price || 0), startsAt: value.starts_at || "", dueAt: value.due_at || "", notes: value.notes || "" });
    }
    catch (err) { setError(err instanceof ApiError ? err.message : "Failed to load client project."); }
  }
  useEffect(() => { if (user) void load(); }, [user, params.id]);
  useEffect(() => {
    if (!user || !params.id) return;
    // Warm the shared GET cache while the admin reads the project details.
    // Execution then opens immediately instead of starting its Supabase
    // request only after the tab is clicked.
    void adminApi.projectExecution(params.id, "summary").catch(() => {});
  }, [user, params.id]);

  async function save() {
    setBusy(true); setError("");
    try { await adminApi.clientProjectUpdate(params.id, { name: draft.name.trim(), description: draft.description.trim(), status: draft.status, progressPercent: Number(draft.progress), agreedPrice: Number(draft.price || 0), startsAt: draft.startsAt || null, dueAt: draft.dueAt || null, notes: draft.notes.trim() }); setEditing(false); router.replace(`/admin/client-projects/${params.id}`); await load(); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Failed to save project."); }
    finally { setBusy(false); }
  }
  async function cancelProject() {
    if (!project || project.status === "CANCELLED" || !await confirmHold("Cancel this project and unlink its freelancers?")) return;
    setBusy(true); setError("");
    try { await adminApi.clientProjectUpdate(project.id, { status: "CANCELLED" }); await load(); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Failed to cancel project."); }
    finally { setBusy(false); }
  }
  async function deleteProject() {
    if (!project || project.status !== "CANCELLED" || !await confirmHold("Delete this cancelled project permanently?")) return;
    setBusy(true); setError("");
    try { await adminApi.clientProjectDelete(project.id); router.replace("/admin?section=client-projects"); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Failed to delete project."); }
    finally { setBusy(false); }
  }

  if (!user) return <LoginScreen onSuccess={() => {}} />;
  if (!project && !error) return <AdminShell active="client-projects" onNavigate={(section) => router.push(`/admin?section=${section}`)} collapsed={false} onToggle={() => {}} user={user} onLogout={async () => { await adminApi.logout(); }}><Loading label="Loading project…" /></AdminShell>;
  return <AdminShell active="client-projects" onNavigate={(section) => router.push(`/admin?section=${section}`)} collapsed={false} onToggle={() => {}} user={user} onLogout={async () => { await adminApi.logout(); }}>
    <div className="flex flex-col gap-6 pb-10">
      <button type="button" className="inline-flex w-fit items-center gap-2 text-xs text-muted hover:text-foreground" onClick={() => router.push("/admin?section=client-projects")}><ArrowLeft size={14} />{t("backToProjects", "Back to client projects")}</button>
      <PageHeader eyebrow={t("deliveryProject", "Delivery project")} title={project?.name || "Project"} description={project?.client?.company || project?.client?.name || project?.lead?.name || t("needsLink", "Needs link")} action={<div className="flex items-center gap-2"><Button variant="ghost" aria-label={editing ? t("cancelEdit", "Cancel edit") : t("edit", "Edit project")} title={editing ? t("cancelEdit", "Cancel edit") : t("edit", "Edit project")} onClick={() => setEditing((value) => !value)}><Pencil size={15} /></Button><Button variant="secondary" disabled={busy || project?.status === "CANCELLED"} onClick={() => void cancelProject()}><Ban size={15} />{t("cancelProject", "Cancel project")}</Button><Button variant="danger" aria-label={t("delete", "Delete project")} title={project?.status === "CANCELLED" ? t("delete", "Delete project") : t("cancelBeforeDelete", "Cancel the project before deleting")} disabled={busy || project?.status !== "CANCELLED"} onClick={() => void deleteProject()}><Trash2 size={15} /></Button></div>} />
      {error && <div role="alert" className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}
      {project && <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3"><div className="flex items-center gap-3"><StatusBadge tone={tone[project.status]}>{project.status}</StatusBadge><span className="text-xs text-muted">{project.progress_percent || 0}% complete · {Number(project.agreed_price || 0).toLocaleString()} {project.currency || "DZD"}</span></div><Button variant="ghost" aria-label={t("refresh", "Refresh project")} onClick={() => void load()}><RefreshCw size={15} /></Button></div>}
      <nav className="grid grid-cols-3 rounded-lg bg-secondary p-1" role="tablist" aria-label={t("projectSections", "Project sections")}><TabButton active={tab === "details"} onClick={() => setTab("details")}>{t("details", "Details")}</TabButton><TabButton active={tab === "execution"} onClick={() => setTab("execution")}>{t("execution", "Execution")}</TabButton><TabButton active={tab === "workspace"} onClick={() => setTab("workspace")}>{t("workspace", "Workspace")}</TabButton></nav>
      {project && tab === "details" && <Details project={project} editing={editing} draft={draft} setDraft={setDraft} onSave={() => void save()} busy={busy} t={t} />}
      {project && tab === "execution" && <SectionCard title={t("execution", "Execution")}><div className="p-5"><ProjectExecution projectId={project.id} onError={setError} /></div></SectionCard>}
      {project && tab === "workspace" && <SectionCard title={t("workspace", "Workspace")}><div className="p-5"><ProjectWorkspace projectId={project.id} onError={setError} /></div></SectionCard>}
    </div>
  </AdminShell>;
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) { return <button type="button" role="tab" aria-selected={active} onClick={onClick} className={`rounded-md px-3 py-2 text-xs font-medium transition-colors ${active ? "bg-surface text-foreground shadow-sm" : "text-muted hover:text-foreground"}`}>{children}</button>; }
function Details({ project, editing, draft, setDraft, onSave, busy, t }: { project: ClientProjectRecord; editing: boolean; draft: { name: string; description: string; status: ClientProjectRecord["status"]; progress: string; price: string; startsAt: string; dueAt: string; notes: string }; setDraft: (value: typeof draft) => void; onSave: () => void; busy: boolean; t: (key: string, fallback: string) => string }) {
  return <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"><SectionCard title={t("projectDetails", "Project details")} action={editing ? <Button onClick={onSave} disabled={busy}><Check size={14} />{busy ? t("saving", "Saving…") : t("saveChanges", "Save changes")}</Button> : undefined}><div className="grid gap-5 p-5 sm:grid-cols-2">{editing ? <><Field label={t("projectName", "Project name")} className="sm:col-span-2"><input className={fieldCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field><Field label={t("descriptionField", "Description")} className="sm:col-span-2"><textarea className={`${fieldCls} min-h-32`} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field><Field label={t("status", "Status")}><AdminSelect className={fieldCls} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as ClientProjectRecord["status"] })}>{statuses.map((status) => <option key={status}>{status}</option>)}</AdminSelect></Field><Field label={t("progress", "Progress")}><input className={fieldCls} type="number" min="0" max="100" value={draft.progress} onChange={(e) => setDraft({ ...draft, progress: e.target.value })} /></Field><Field label={t("starts", "Starts")}><input className={fieldCls} type="date" value={draft.startsAt} onChange={(e) => setDraft({ ...draft, startsAt: e.target.value })} /></Field><Field label={t("due", "Due")}><input className={fieldCls} type="date" value={draft.dueAt} onChange={(e) => setDraft({ ...draft, dueAt: e.target.value })} /></Field><Field label={t("agreedPrice", "Agreed price (DZD)")}><input className={fieldCls} type="number" min="0" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></Field><Field label={t("internalNotes", "Internal notes")} className="sm:col-span-2"><textarea className={`${fieldCls} min-h-24`} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></Field></> : <><Info label={t("descriptionField", "Description")} value={project.description || "—"} wide /><Info label={t("clientLead", "Client / lead")} value={project.client?.company || project.client?.name || project.lead?.name || "—"} /><Info label={t("starts", "Starts")} value={project.starts_at || "—"} /><Info label={t("due", "Due")} value={project.due_at || "—"} /><Info label={t("agreedPrice", "Agreed price")} value={`${Number(project.agreed_price || 0).toLocaleString()} ${project.currency || "DZD"}`} /><Info label={t("internalNotes", "Internal notes")} value={project.notes || "—"} wide /></>}</div></SectionCard><div className="flex flex-col gap-6"><SectionCard title={t("freelancers", "Assigned freelancers")}><div className="divide-y divide-border">{project.assignments?.length ? project.assignments.map((assignment) => <div key={assignment.id} className="p-4"><p className="text-sm font-medium text-foreground">{assignment.freelancer?.name || "—"}</p><p className="mt-1 text-xs text-muted">{assignment.pool_share_percent}% of freelancer pool</p></div>) : <p className="p-4 text-xs text-muted">{project.status === "CANCELLED" ? t("unlinkedAfterCancel", "Freelancers were unlinked when the project was cancelled.") : t("noAssignments", "No freelancers assigned yet.")}</p>}</div></SectionCard><SectionCard title={t("documents", "Documents")}><div className="divide-y divide-border">{project.documents?.length ? project.documents.map((document) => <a key={document.id} href={document.url || "#"} target="_blank" rel="noreferrer" className="block p-4 text-xs text-accent-soft hover:bg-secondary">{document.name}</a>) : <p className="p-4 text-xs text-muted">{t("noDocuments", "No documents attached.")}</p>}</div></SectionCard></div></div>;
}
function Info({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) { return <div className={wide ? "sm:col-span-2" : ""}><dt className="text-[10px] uppercase tracking-[.1em] text-muted-more">{label}</dt><dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-foreground">{value}</dd></div>; }
