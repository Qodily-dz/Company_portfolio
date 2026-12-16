"use client";

import { Plus, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AdminSelect } from "@/components/ui/Select";
import { executionCopy } from "@/lib/i18n/admin/client-projects/execution";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { adminApi, ApiError, type FreelancerRecord, type ProjectExecutionRecord, type ProjectPhaseRecord } from "../api";
import { Button, Field, StatusBadge, fieldCls } from "../ui";

const phaseStatuses: ProjectPhaseRecord["status"][] = ["NOT_STARTED", "IN_PROGRESS", "INTERNAL_REVIEW", "CLIENT_REVIEW", "REVISION_REQUESTED", "APPROVED", "COMPLETED", "BLOCKED", "ON_HOLD", "CANCELLED"];
const taskStatuses = ["BACKLOG", "AVAILABLE", "ASSIGNED", "IN_PROGRESS", "INTERNAL_REVIEW", "CHANGES_REQUESTED", "DONE", "BLOCKED", "ON_HOLD", "CANCELLED"] as const;
const phaseTones: Record<ProjectPhaseRecord["status"], "gray" | "blue" | "amber" | "green" | "red"> = {
  NOT_STARTED: "gray", IN_PROGRESS: "blue", INTERNAL_REVIEW: "amber", CLIENT_REVIEW: "amber", REVISION_REQUESTED: "red", APPROVED: "green", COMPLETED: "green", BLOCKED: "red", ON_HOLD: "amber", CANCELLED: "gray",
};

function readableStatus(value: string) { return value.replaceAll("_", " "); }

export default function ProjectExecution({ projectId, onError }: { projectId: string; onError: (message: string) => void }) {
  const locale = useAdminLocale();
  const t = (key: string, fallback: string) => executionCopy[locale]?.[key] || executionCopy.en[key] || fallback;
  const [execution, setExecution] = useState<ProjectExecutionRecord | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [freelancers, setFreelancers] = useState<FreelancerRecord[]>([]);
  const [phaseForm, setPhaseForm] = useState({ phaseNumber: "", name: "", priceDzd: "" });
  const [taskPhaseId, setTaskPhaseId] = useState<string | null>(null);
  const [taskForm, setTaskForm] = useState({ title: "", assigneeId: "", targetAt: "" });
  const [deliverablePhaseId, setDeliverablePhaseId] = useState<string | null>(null);
  const [deliverableTitle, setDeliverableTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const requestController = useRef<AbortController | null>(null);

  async function load() {
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setLoadingDetails(true);
    try {
      const summary = await adminApi.projectExecution(projectId, "summary", controller.signal);
      if (controller.signal.aborted) return;
      const summaryPhases = Array.isArray(summary.data.phases) ? summary.data.phases.map((phase) => ({
        ...phase,
        deliverables: Array.isArray(phase.deliverables) ? phase.deliverables : [],
        tasks: Array.isArray(phase.tasks) ? phase.tasks : [],
      })) : [];
      setExecution({ ...summary.data, phases: summaryPhases });
      // The summary is intentionally committed before the full tree request.
      // This keeps the tab interactive while the heavier deliverable/task tree loads.
      const result = await adminApi.projectExecution(projectId, undefined, controller.signal);
      if (controller.signal.aborted) return;
      const phases = Array.isArray(result.data.phases) ? result.data.phases.map((phase) => ({
        ...phase,
        deliverables: Array.isArray(phase.deliverables) ? phase.deliverables : [],
        tasks: Array.isArray(phase.tasks) ? phase.tasks : [],
      })) : [];
      setExecution({ ...result.data, phases });
      // Freelancer choices are only needed when creating a task. Do not block
      // the execution view on this secondary list request.
      try {
        const people = await adminApi.freelancersList(true);
        if (controller.signal.aborted) return;
        setFreelancers(Array.isArray(people.data) ? people.data : []);
      } catch (error) {
        if (controller.signal.aborted) return;
        onError(error instanceof ApiError ? error.message : t("loading", "Failed to load freelancer options."));
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      onError(error instanceof ApiError ? error.message : t("loading", "Failed to load project execution."));
    }
    finally { setLoadingDetails(false); }
  }
  useEffect(() => { void load(); return () => requestController.current?.abort(); }, [projectId]);

  async function createPhase(event: FormEvent) {
    event.preventDefault();
    if (!phaseForm.name.trim()) return;
    setBusy(true);
    try {
      await adminApi.projectPhaseCreate(projectId, { phaseNumber: Number(phaseForm.phaseNumber || (execution?.phases.length || 0) + 1), name: phaseForm.name.trim(), priceDzd: Number(phaseForm.priceDzd || 0) });
      setPhaseForm({ phaseNumber: "", name: "", priceDzd: "" }); await load();
    } catch (error) { onError(error instanceof ApiError ? error.message : "Failed to create phase."); }
    finally { setBusy(false); }
  }

  async function updatePhase(phaseId: string, patch: Record<string, unknown>) {
    try { await adminApi.projectPhaseUpdate(phaseId, patch); await load(); }
    catch (error) { onError(error instanceof ApiError ? error.message : "Failed to update phase."); }
  }

  async function createTask(event: FormEvent) {
    event.preventDefault();
    if (!taskPhaseId || !taskForm.title.trim()) return;
    setBusy(true);
    try {
      await adminApi.projectTaskCreate(taskPhaseId, { title: taskForm.title.trim(), assigneeId: taskForm.assigneeId || null, targetAt: taskForm.targetAt || null, status: taskForm.assigneeId ? "ASSIGNED" : "BACKLOG" });
      setTaskForm({ title: "", assigneeId: "", targetAt: "" }); setTaskPhaseId(null); await load();
    } catch (error) { onError(error instanceof ApiError ? error.message : "Failed to create task."); }
    finally { setBusy(false); }
  }

  async function createDeliverable(event: FormEvent) {
    event.preventDefault();
    if (!deliverablePhaseId || !deliverableTitle.trim()) return;
    setBusy(true);
    try {
      await adminApi.projectDeliverableCreate(deliverablePhaseId, { title: deliverableTitle.trim() });
      setDeliverableTitle(""); setDeliverablePhaseId(null); await load();
    } catch (error) { onError(error instanceof ApiError ? error.message : "Failed to create deliverable."); }
    finally { setBusy(false); }
  }

  async function updateTask(taskId: string, status: string) {
    try { await adminApi.projectTaskUpdate(taskId, { status }); await load(); }
    catch (error) { onError(error instanceof ApiError ? error.message : "Failed to update task."); }
  }

  if (!execution) return <div className="rounded-lg border border-dashed border-border p-4 text-xs text-muted">{t("loading", "Loading execution…")}</div>;
  return <section className="flex flex-col gap-4 border-t border-border pt-5">
    <div className="flex items-center justify-between gap-3"><div><h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-soft">{t("execution", "Execution")}</h3><p className="mt-1 text-[11px] text-muted">{loadingDetails ? `${t("loading", "Gathering details…")} · ` : ""}{execution.phases.length} {t("phases", "phases")} · {execution.phases.reduce((total, phase) => total + (phase.tasks?.length || 0), 0)} {t("tasks", "tasks")}</p></div><Button variant="ghost" type="button" onClick={() => void load()} aria-label={t("update", "Refresh execution")}><RefreshCw size={14} /></Button></div>
    <form className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-surface p-3 sm:grid-cols-[90px_minmax(0,1fr)_140px_auto]" onSubmit={createPhase}><Field label={t("phaseNumber", "Phase number")}><input className={fieldCls} type="number" min="1" value={phaseForm.phaseNumber} onChange={(event) => setPhaseForm({ ...phaseForm, phaseNumber: event.target.value })} /></Field><Field label={t("phaseName", "Phase name")}><input className={fieldCls} value={phaseForm.name} onChange={(event) => setPhaseForm({ ...phaseForm, name: event.target.value })} /></Field><Field label={t("phasePrice", "Phase price (DZD)")}><input className={fieldCls} type="number" min="0" value={phaseForm.priceDzd} onChange={(event) => setPhaseForm({ ...phaseForm, priceDzd: event.target.value })} /></Field><Button type="submit" className="self-end" disabled={busy}><Plus size={14} />{t("addPhase", "Add phase")}</Button></form>
    {execution.phases.length === 0 ? <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted">{t("noPhases", "No phases yet.")}</div> : <div className="flex flex-col gap-3">{execution.phases.map((phase) => <div key={phase.id} className="rounded-lg border border-border bg-surface p-3">
      <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex items-center gap-2"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-dim text-[10px] font-semibold text-accent-soft">{phase.phase_number}</span><h4 className="truncate text-sm font-semibold text-foreground">{phase.name}</h4></div><p className="mt-2 text-[11px] text-muted">{phase.description || phase.objective || "—"}</p></div><div className="flex items-center gap-2"><StatusBadge tone={phaseTones[phase.status]}>{t(`status_${phase.status}`, readableStatus(phase.status))}</StatusBadge><AdminSelect className="h-8 w-auto py-1 text-[11px]" value={phase.status} aria-label={t("phaseStatus", "Phase status")} onChange={(event) => void updatePhase(phase.id, { status: event.target.value })}>{phaseStatuses.map((status) => <option key={status} value={status}>{t(`status_${status}`, readableStatus(status))}</option>)}</AdminSelect></div></div>
      <div className="mt-3 flex items-center gap-3"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-accent-soft" style={{ width: `${Math.min(100, Math.max(0, Number(phase.progress_percent || 0)))}%` }} /></div><label className="flex items-center gap-1 text-[11px] text-muted"><span className="sr-only">{t("progress", "Progress")}</span><input className="w-14 rounded border border-border bg-transparent px-1.5 py-1 text-right tabular-nums text-foreground" type="number" min="0" max="100" value={Number(phase.progress_percent || 0)} onChange={(event) => void updatePhase(phase.id, { progressPercent: Number(event.target.value) })} />%</label></div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-[11px] text-muted">{phase.tasks?.length || 0} tasks · {phase.deliverables?.length || 0} {t("deliverable", "deliverables")}</span><div className="flex items-center gap-1"><Button type="button" variant="ghost" onClick={() => setDeliverablePhaseId(deliverablePhaseId === phase.id ? null : phase.id)}><Plus size={14} />{t("addDeliverable", "Add deliverable")}</Button><Button type="button" variant="ghost" onClick={() => setTaskPhaseId(taskPhaseId === phase.id ? null : phase.id)}><Plus size={14} />{t("addTask", "Add task")}</Button></div></div>
      {deliverablePhaseId === phase.id && <form className="mt-3 flex flex-col gap-2 rounded border border-border/70 p-3 sm:flex-row sm:items-end" onSubmit={createDeliverable}><Field label={t("deliverableTitle", "Deliverable title")}><input className={fieldCls} value={deliverableTitle} onChange={(event) => setDeliverableTitle(event.target.value)} /></Field><Button type="submit" disabled={busy}>{t("saveDeliverable", "Create deliverable")}</Button></form>}
      {taskPhaseId === phase.id && <form className="mt-3 grid grid-cols-1 gap-2 rounded border border-border/70 p-3 sm:grid-cols-[minmax(0,1fr)_150px_140px_auto]" onSubmit={createTask}><Field label={t("taskTitle", "Task title")}><input className={fieldCls} value={taskForm.title} onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })} /></Field><Field label={t("assignee", "Assignee")}><AdminSelect className={fieldCls} value={taskForm.assigneeId} onChange={(event) => setTaskForm({ ...taskForm, assigneeId: event.target.value })}><option value="">{t("unassigned", "Unassigned")}</option>{freelancers.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</AdminSelect></Field><Field label={t("target", "Target")}><input className={fieldCls} type="date" value={taskForm.targetAt} onChange={(event) => setTaskForm({ ...taskForm, targetAt: event.target.value })} /></Field><Button type="submit" className="self-end" disabled={busy}>{t("saveTask", "Create task")}</Button></form>}
      {phase.deliverables?.length ? <div className="mt-3 grid gap-2 sm:grid-cols-2">{phase.deliverables.map((deliverable) => <div key={deliverable.id} className="rounded border border-border/70 px-3 py-2"><p className="text-xs font-medium text-foreground">{deliverable.title}</p><p className="mt-1 text-[10px] text-muted">{t(`status_${deliverable.status}`, readableStatus(deliverable.status))}</p></div>)}</div> : null}
      {(phase.tasks || []).length > 0 && <div className="mt-3 divide-y divide-border rounded border border-border/70">{phase.tasks?.map((task) => <div key={task.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"><div className="min-w-0"><p className="truncate text-xs font-medium text-foreground">{task.title}</p><p className="text-[10px] text-muted">{task.assignee?.name || t("unassigned", "Unassigned")} {task.target_at ? `· ${task.target_at}` : ""}</p></div><AdminSelect className="h-8 w-auto py-1 text-[11px]" value={task.status} onChange={(event) => void updateTask(task.id, event.target.value)} aria-label={`${t("update", "Update")} ${task.title}`}>{taskStatuses.map((status) => <option key={status} value={status}>{t(`status_${status}`, readableStatus(status))}</option>)}</AdminSelect></div>)}</div>}
    </div>)}</div>}
  </section>;
}
