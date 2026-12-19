"use client";
import {confirmHold} from "../Motion";
import {AdminSelect} from "@/components/ui/Select";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowDownLeft, ArrowUpRight, CircleDollarSign, Download, Pencil, RefreshCw, Search, Undo2 } from "lucide-react";
import { adminApi, ApiError, type CampaignRecord, type ClientProjectRecord, type TransactionRecord } from "../api";
import { CountValue } from "../Motion";
import { CashChart, businessDay } from "./CashChart";
import { Drawer, Button, EmptyState, Field, Loading, MetricStrip, PageHeader, SectionCard, StatusBadge, TableShell, fieldCls } from "../ui";
import { downloadCsv, printReport } from "../export";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

type Draft = {
  direction: TransactionRecord["direction"];
  status: Exclude<TransactionRecord["status"], "VOIDED">;
  category: string;
  description: string;
  amount: string;
  currency: string;
  occurredOn: string;
  projectId: string;
  campaignId: string;
  externalReference: string;
  reversesTransactionId: string;
};

const emptyDraft = (): Draft => ({ direction: "EXPENSE", status: "SETTLED", category: "", description: "", amount: "", currency: "DZD", occurredOn: "", projectId: "", campaignId: "", externalReference: "", reversesTransactionId: "" });
const directions: Array<TransactionRecord["direction"] | "ALL"> = ["ALL", "INCOME", "EXPENSE", "REFUND"];
const statuses: Array<TransactionRecord["status"] | "ALL"> = ["ALL", "SETTLED", "PENDING", "PLANNED", "VOIDED"];

function formatCurrency(value: number, currency = "DZD") {
  const normalizedCurrency = currency.trim().toUpperCase() || "DZD";
  try {
    return new Intl.NumberFormat("en-DZ", { style: "currency", currency: normalizedCurrency, maximumFractionDigits: 2 }).format(value || 0);
  } catch {
    return `${normalizedCurrency} ${(value || 0).toFixed(2)}`;
  }
}

function formatCompactCurrency(value: number, currency = "DZD") {
  const normalizedCurrency = currency.trim().toUpperCase() || "DZD";
  const absolute = Math.abs(value || 0);
  if (absolute < 1000) return formatCurrency(value, normalizedCurrency);
  const compact = new Intl.NumberFormat("en-US", {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: absolute < 10000000 ? 1 : 0,
  }).format(absolute);
  return `${normalizedCurrency} ${value < 0 ? "−" : ""}${compact}`;
}

function formatDate(value: string, locale = "en") {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : locale === "fr" ? "fr-FR" : "en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function directionTone(direction: TransactionRecord["direction"]) { return direction === "INCOME" ? "green" as const : direction === "REFUND" ? "red" as const : "amber" as const; }
function statusTone(status: TransactionRecord["status"]) { return status === "SETTLED" ? "green" as const : status === "VOIDED" ? "red" as const : "amber" as const; }

function totalsByCurrency(rows: TransactionRecord[], valueForRow: (row: TransactionRecord) => number) {
  const totals = new Map<string, number>();
  rows.forEach((row) => totals.set(row.currency, (totals.get(row.currency) || 0) + valueForRow(row)));
  return Array.from(totals.entries());
}

function formatTotals(totals: Array<[string, number]>) {
  return totals.length ? totals.map(([currency, value]) => formatCompactCurrency(value, currency)).join(" · ") : formatCompactCurrency(0);
}

function netValue(row: TransactionRecord, rowById: Map<string, TransactionRecord>) {
  const amount = Math.abs(Number(row.amount) || 0);
  if (row.direction === "INCOME") return amount;
  if (row.direction === "EXPENSE") return -amount;
  const original = row.reverses_transaction_id ? rowById.get(row.reverses_transaction_id) : undefined;
  return original?.direction === "EXPENSE" ? amount : -amount;
}

function amountLabel(row: TransactionRecord, rowById: Map<string, TransactionRecord>) {
  const value = netValue(row, rowById);
  return `${value >= 0 ? "+" : "−"}${formatCompactCurrency(Math.abs(value), row.currency)}`;
}

function exactAmountLabel(row: TransactionRecord, rowById: Map<string, TransactionRecord>) {
  const value = netValue(row, rowById);
  return `${value >= 0 ? "+" : "−"}${formatCurrency(Math.abs(value), row.currency)}`;
}

export default function Finance() {
  const locale = useAdminLocale();
  const financeCopy = getAdminPageCopy("finance", locale);
  const ft = (key: string, fallback: string) => financeCopy.labels[key] || fallback;
  const directionLabel = (value: string) => ft(`direction${value}`, value.replaceAll("_", " "));
  const statusLabel = (value: string) => ft(`status${value}`, value.replaceAll("_", " "));
  const [period,setPeriod]=useState("This month");
  const [rows, setRows] = useState<TransactionRecord[] | null>(null);
  const [projects, setProjects] = useState<ClientProjectRecord[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [error, setError] = useState("");
  const [contextWarning, setContextWarning] = useState("");
  const [formError, setFormError] = useState("");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState(()=>typeof window==="undefined"?"":new URLSearchParams(location.search).get("find")||"");
  const [directionFilter, setDirectionFilter] = useState<(typeof directions)[number]>("ALL");
  const [statusFilter, setStatusFilter] = useState<(typeof statuses)[number]>("ALL");
  const [sheet,setSheet]=useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const labels = getAdminPageCopy("finance", locale).labels;
    const text = (key: string, fallback: string) => labels[key] || fallback;
    setLoading(true);
    setError("");
    setContextWarning("");
    try {
      const [finance, projectResponse, campaignResponse] = await Promise.all([
        adminApi.financeList(),
        adminApi.clientProjectsList().catch(() => { setContextWarning(text("contextWarning", "Project links are unavailable right now; transactions can still be recorded.")); return { data: [] as ClientProjectRecord[] }; }),
        adminApi.campaignsList().catch(() => { setContextWarning(text("contextWarning", "Project and campaign links are unavailable right now; transactions can still be recorded.")); return { data: [] as CampaignRecord[] }; }),
      ]);
      setRows(finance.data);
      setProjects(projectResponse.data);
      setCampaigns(campaignResponse.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : text("loadError", "Failed to load finances. Check the API connection and try again."));
    } finally {
      setLoading(false);
    }
  }, [locale]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const activeRows = rows || [];
  const rowById = new Map(activeRows.map((row) => [row.id, row]));
  const projectById = new Map(projects.map((project) => [project.id, project.name]));
  const campaignById = new Map(campaigns.map((campaign) => [campaign.id, campaign.name]));
  const filteredRows = activeRows.filter((row) => {
    const context = [projectById.get(row.project_id || ""),campaignById.get(row.campaign_id || "")].filter(Boolean).join(" ");
    const haystack = [row.direction, row.status, row.category, row.description, row.currency, row.external_reference || "", context || ""].join(" ").toLowerCase();
    return (directionFilter === "ALL" || row.direction === directionFilter) && (statusFilter === "ALL" || row.status === statusFilter) && haystack.includes(query.trim().toLowerCase());
  });
  const today=businessDay();
  const start=new Date(today+"T00:00:00Z"), end=new Date(start);
  if(period==="This week"){
    start.setUTCDate(start.getUTCDate()-(start.getUTCDay()+6)%7);
    end.setTime(start.getTime());end.setUTCDate(end.getUTCDate()+6);
  }else if(period==="This month"){
    start.setUTCDate(1);end.setUTCMonth(end.getUTCMonth()+1,0);
  }
  const from=start.toISOString().slice(0,10),to=end.toISOString().slice(0,10);
  const nonVoided=activeRows.filter(row=>row.currency==="DZD" && row.status!=="VOIDED" && row.occurred_on>=from && row.occurred_on<=to);
  const settled=nonVoided.filter(row=>row.status==="SETTLED" && row.occurred_on<=today);
  const total=(items:TransactionRecord[])=>items.reduce((sum,row)=>sum+Math.abs(Number(row.amount)),0);
  const income=total(settled.filter(row=>row.direction==="INCOME"));
  const expenses=total(settled.filter(row=>row.direction==="EXPENSE"));
  const net=settled.reduce((sum,row)=>sum+netValue(row,rowById),0);
  const pending=total(nonVoided.filter(row=>row.status==="PLANNED" || row.status==="PENDING"));
  const refunds = formatTotals(totalsByCurrency(nonVoided.filter((row) => row.status === "SETTLED" && row.direction === "REFUND"), (row) => Math.abs(Number(row.amount) || 0)));

  function contextLabel(row: TransactionRecord) {
    return row.project_id ? projectById.get(row.project_id) || ft("contextProject", "Linked project") : row.campaign_id ? campaignById.get(row.campaign_id) || ft("contextCampaign", "Linked campaign") : ft("noContext", "—");
  }

  function startEdit(row: TransactionRecord) {
    if (row.status !== "PLANNED" && row.status !== "PENDING") return;
    setSheet(true);
    setEditingId(row.id);
    setFormError("");
    setDraft({ direction: row.direction, status: row.status, category: row.category, description: row.description || "", amount: String(row.amount), currency: row.currency, occurredOn: row.occurred_on || "", projectId: row.project_id || "", campaignId: row.campaign_id || "", externalReference: row.external_reference || "", reversesTransactionId: row.reverses_transaction_id || "" });

  }

  function cancelEdit() {
    setSheet(false);
    setEditingId(null);
    setFormError("");
    setDraft(emptyDraft());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(draft.amount);
    const currency = draft.currency.trim().toUpperCase();
    if (!draft.category.trim()) return setFormError(ft("categoryRequired", "Add a category so this entry can be identified later."));
    if (!Number.isFinite(amount) || amount <= 0) return setFormError(ft("amountRequired", "Amount must be greater than zero."));
    if (currency!=="DZD") return setFormError(ft("convertDzd", "Convert this amount to DZD before recording it."));
    if (draft.direction === "REFUND" && !draft.reversesTransactionId) return setFormError(ft("originalRequired", "Select the original transaction for this refund."));
    setSaving(true);
    setFormError("");
    const payload = { direction: draft.direction, status: draft.status, category: draft.category.trim(), description: draft.description.trim(), amount, currency, occurredOn: draft.occurredOn || undefined, projectId: draft.projectId || null, campaignId: draft.campaignId || null, externalReference: draft.externalReference.trim() || null, reversesTransactionId: draft.reversesTransactionId || null };
    try {
      if (editingId) await adminApi.financeUpdate(editingId, payload);
      else await adminApi.financeCreate(payload);
      cancelEdit();
      await load();
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : ft("saveError", "Failed to save the transaction. Check the fields and try again."));
    } finally {
      setSaving(false);
    }
  }

  async function voidTransaction(id: string) {
    if (!await confirmHold(ft("voidConfirm", "Void this transaction? It will remain in the ledger and cannot be edited afterward."))) return;
    try { await adminApi.financeVoid(id); await load(); }
    catch (e) { setError(e instanceof ApiError ? e.message : ft("voidError", "Failed to void transaction. Try again.")); }
  }

  if (!rows && !error) return <Loading label={ft("loading", "Loading finances…")} />;
  const exportRows = filteredRows.map((row) => [row.occurred_on, row.direction, row.category, row.description, row.amount, row.currency, row.status, row.external_reference || ""]);

  return (
    <div className="flex flex-col gap-7">
      <PageHeader eyebrow={ft("operations", "Operations / Finance")} title={financeCopy.title} description={financeCopy.description || ft("description", "Track cash movement and keep the ledger audit-ready.")} action={<div className="flex flex-wrap gap-2"><details className="relative"><summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-md border border-border px-3 text-xs text-foreground hover:bg-surface-elevated"><Download className="h-3.5 w-3.5" />{ft("export", "Export")}</summary><div className="absolute right-0 z-20 mt-2 w-44 rounded-lg border border-border bg-surface p-1 shadow-xl"><button type="button" className="block w-full rounded px-3 py-2 text-left text-xs hover:bg-surface-elevated" onClick={() => downloadCsv(`qodily-finance-${new Date().toISOString().slice(0,10)}.csv`,["Date","Direction","Category","Description","Amount","Currency","Status","Reference"],exportRows)}>{ft("csv", "Download CSV")}</button><button type="button" className="block w-full rounded px-3 py-2 text-left text-xs hover:bg-surface-elevated" onClick={() => printReport("Qodily Finance Report",["Date","Direction","Category","Description","Amount","Currency","Status","Reference"],exportRows)}>{ft("pdf", "Print / Save PDF")}</button></div></details><Button onClick={()=>{cancelEdit();setSheet(true)}}>{ft("record", "Record transaction")}</Button><Button variant="secondary" aria-label={ft("refresh", "Refresh finances")} title={ft("refresh", "Refresh finances")} disabled={loading} onClick={() => void load()}><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /></Button></div>} />
      {error && <div role="alert" aria-live="polite" className="rounded-md border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}
      {contextWarning && <div role="status" aria-live="polite" className="rounded-md border border-warning/30 bg-warning/10 px-4 py-3 text-[12px] text-warning">{contextWarning}</div>}

      <MetricStrip items={[{ label: ft("income", "Income"), value: <CountValue value={income} format={formatCompactCurrency}/>, caption: `${ft("collected", "Collected")} ${period.toLowerCase()}`, tone: "success" }, { label: ft("expenses", "Expenses"), value: <CountValue value={expenses} format={formatCompactCurrency}/>, caption: `${ft("paid", "Paid")} ${period.toLowerCase()}`, tone: "warning" }, { label: ft("net", "Net movement"), value: <CountValue value={net} format={formatCompactCurrency}/>, caption: `${ft("settled", "Settled")} ${period.toLowerCase()}`, tone: "accent" }, { label: ft("pending", "Pending"), value: <CountValue value={pending} format={formatCompactCurrency}/>, caption: `${ft("expected", "Expected")} ${period.toLowerCase()}`, tone: "muted" }]} />

      <CashChart period={period} setPeriod={setPeriod} rows={activeRows} signed={row=>netValue(row,rowById)} labels={{ title: ft("chartTitle", "Income and expenses"), today: ft("today", "Today"), week: ft("week", "This week"), month: ft("month", "This month"), chartPeriod: ft("chartPeriod", "Chart period"), income: ft("income", "Income"), expenses: ft("expenses", "Expenses") }} />
      <Drawer open={sheet} onClose={cancelEdit} eyebrow={financeCopy.title} title={editingId ? ft("edit", "Edit transaction") : ft("record", "Record transaction")}>
        <form className="grid gap-4 finance-form sm:grid-cols-2" onSubmit={(event) => void submit(event)} noValidate>
          {formError && <div role="alert" aria-live="polite" className="rounded-md border border-error/30 bg-error/10 px-3 py-2 text-[12px] text-error md:col-span-12">{formError}</div>}
          <Field label={ft("direction", "Direction")} className="md:col-span-2"><AdminSelect name="transaction-direction" className={fieldCls} value={draft.direction} onChange={(event) => setDraft({ ...draft, reversesTransactionId:"", direction: event.target.value as TransactionRecord["direction"] })}><option value="INCOME">{ft("income", "INCOME")}</option><option value="EXPENSE">{ft("expenses", "EXPENSE")}</option><option value="REFUND">REFUND</option></AdminSelect></Field>
          <Field label={ft("status", "Status")} className="md:col-span-2"><AdminSelect name="transaction-status" className={fieldCls} value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as Draft["status"] })}><option value="SETTLED">{ft("settled", "SETTLED")}</option><option value="PENDING">{ft("pending", "PENDING")}</option><option value="PLANNED">PLANNED</option></AdminSelect></Field>
          <Field label={ft("category", "Category")} className="md:col-span-2"><input name="transaction-category" autoComplete="off" className={fieldCls} value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} placeholder={ft("addCategory", "Hosting, design…")} required /></Field>
          <Field label={ft("amount", "Amount (DZD)")} className="md:col-span-2"><input name="transaction-amount" autoComplete="off" className={fieldCls} type="number" min="0.01" step="0.01" inputMode="decimal" value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: event.target.value })} placeholder={ft("amountZero", "0.00")} required /></Field>
          <Field label={ft("date", "Date")} className="md:col-span-3"><input name="transaction-date" autoComplete="off" className={fieldCls} type="date" value={draft.occurredOn} onChange={(event) => setDraft({ ...draft, occurredOn: event.target.value })} /></Field>
          <Field label={ft("descriptionField", "Description")} className="md:col-span-5"><input name="transaction-description" autoComplete="off" className={fieldCls} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder={ft("whatFor", "What was this for…")} /></Field>
          <Field label={ft("project", "Project")} className="md:col-span-3"><AdminSelect name="transaction-project" className={fieldCls} value={draft.projectId} onChange={(event) => setDraft({ ...draft, projectId: event.target.value })}><option value="">{ft("noProject", "No project link")}</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</AdminSelect></Field>
          <Field label={ft("campaign", "Campaign")} className="md:col-span-2"><AdminSelect name="transaction-campaign" className={fieldCls} value={draft.campaignId} onChange={(event) => setDraft({ ...draft, campaignId: event.target.value })}><option value="">{ft("noCampaign", "No campaign link")}</option>{campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.name}</option>)}</AdminSelect></Field>
          <Field label={ft("reference", "Reference")} hint={ft("optional", "Optional")} className="md:col-span-2"><input name="transaction-reference" autoComplete="off" className={fieldCls} value={draft.externalReference} onChange={(event) => setDraft({ ...draft, externalReference: event.target.value })} placeholder={ft("invoice", "Invoice #…")} /></Field>
          {draft.direction === "REFUND" && <Field label={ft("original", "Original transaction")} className="md:col-span-4"><AdminSelect name="transaction-original" className={fieldCls} value={draft.reversesTransactionId} onChange={(event) => setDraft({ ...draft, reversesTransactionId: event.target.value })} required><option value="">{ft("selectOriginal", "Select the original entry…")}</option>{activeRows.filter((row) => row.status === "SETTLED" && row.direction !== "REFUND" && row.currency === "DZD" && row.id !== editingId).map((row) => <option key={row.id} value={row.id}>{formatDate(row.occurred_on, locale)} · {row.category} · {formatCurrency(Number(row.amount), row.currency)}</option>)}</AdminSelect></Field>}
          <div className="flex items-end gap-2 md:col-span-12"><Button type="submit" disabled={saving}>{saving ? ft("saving", "Saving…") : editingId ? ft("saveChanges", "Save changes") : ft("addTransaction", "Add transaction")}</Button>{editingId && <Button variant="ghost" type="button" onClick={cancelEdit}>{ft("cancel", "Cancel")}</Button>}</div>
        </form>
      </Drawer>

      <SectionCard title={ft("history", "Transaction history")} action={<span className="text-[10px] text-muted-more">{activeRows.length} {ft("totalRecords", "total records")}</span>}>
        <div className="flex flex-col gap-3 border-b border-border bg-secondary p-4 lg:flex-row lg:items-center"><label className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-muted focus-within:border-accent/60"><Search className="h-3.5 w-3.5" aria-hidden="true" /><input name="finance-search" autoComplete="off" className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-more" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={ft("search", "Search category, project, campaign, or reference…")} aria-label={ft("searchTransactions", "Search transactions")} /></label><div className="flex flex-wrap gap-2"><AdminSelect name="finance-direction-filter" aria-label={ft("directionFilter", "Filter by direction")} className={`${fieldCls} py-2`} value={directionFilter} onChange={(event) => setDirectionFilter(event.target.value as (typeof directions)[number])}>{directions.map((direction) => <option key={direction} value={direction}>{direction === "ALL" ? ft("allDirections", "All directions") : directionLabel(direction)}</option>)}</AdminSelect><AdminSelect name="finance-status-filter" aria-label={ft("statusFilter", "Filter by status")} className={`${fieldCls} py-2`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as (typeof statuses)[number])}>{statuses.map((status) => <option key={status} value={status}>{status === "ALL" ? ft("allStatuses", "All statuses") : statusLabel(status)}</option>)}</AdminSelect></div></div>
        {!rows || filteredRows.length === 0 ? <EmptyState icon={rows?.length ? "search" : "article"} title={rows?.length ? ft("noMatching", "No matching transactions") : ft("noTransactions", "No transactions yet")} body={rows?.length ? ft("tryFilter", "Try a different filter or search term.") : ft("firstEntry", "Record your first income or expense above.")} action={!rows?.length ? <Button onClick={() => { cancelEdit(); setSheet(true); }}>{ft("record", "Record transaction")}</Button> : undefined} /> : <>
          <div className="hidden md:block"><TableShell headers={[ft("date", "Date"), ft("direction", "Direction"), ft("category", "Category"), ft("descriptionField", "Description"), "Context", ft("amount", "Amount"), ft("status", "Status"), ""]}>{filteredRows.map((row) => <tr key={row.id} className="border-b border-border/60 last:border-0 hover:bg-surface-elevated/70"><td className="px-[19px] py-3 text-[12px] text-muted-more">{formatDate(row.occurred_on, locale)}</td><td className="px-[19px] py-3"><span className={`inline-flex items-center gap-1 text-[11px] font-medium ${row.direction === "INCOME" ? "text-success" : row.direction === "REFUND" ? "text-error" : "text-warning"}`}>{row.direction === "INCOME" ? <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" /> : row.direction === "REFUND" ? <Undo2 className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}{row.direction}</span></td><td className="px-[19px] py-3 text-[12px] font-medium text-foreground">{row.category}</td><td className="max-w-[230px] truncate px-[19px] py-3 text-[12px] text-muted">{row.description || ft("noContext", "—")}{row.external_reference && <span className="ml-2 text-[10px] text-muted-more">{row.external_reference}</span>}</td><td className="max-w-[160px] truncate px-[19px] py-3 text-[11px] text-muted-more">{contextLabel(row)}</td><td className={`px-[19px] py-3 text-[12px] font-semibold tabular-nums ${netValue(row, rowById) >= 0 ? "text-success" : "text-foreground"}`} title={exactAmountLabel(row, rowById)}>{amountLabel(row, rowById)}</td><td className="px-[19px] py-3"><StatusBadge tone={statusTone(row.status)}>{statusLabel(row.status)}</StatusBadge></td><td className="px-[19px] py-3"><div className="flex items-center gap-2">{(row.status === "PLANNED" || row.status === "PENDING") && <button type="button" className="inline-flex items-center gap-1 text-[11px] text-accent hover:text-accent/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40" onClick={() => startEdit(row)}><Pencil className="h-3 w-3" aria-hidden="true" />{ft("editAction", "Edit")}</button>}{row.status !== "VOIDED" && <button type="button" className="text-[11px] text-error hover:text-error/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/40" onClick={() => void voidTransaction(row.id)}>{ft("voidAction", "Void")}</button>}</div></td></tr>)}</TableShell></div>
          <div className="divide-y divide-border md:hidden" aria-label={ft("history", "Transaction history")}>{filteredRows.map((row) => <article key={row.id} className="space-y-3 p-4"><div className="flex min-w-0 items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-xs font-semibold text-foreground">{row.category}</p><p className="mt-1 truncate text-[11px] text-muted">{row.description || ft("noDescription", "No description")}</p></div><span className={`shrink-0 text-sm font-semibold tabular-nums ${netValue(row, rowById) >= 0 ? "text-success" : "text-foreground"}`} title={exactAmountLabel(row, rowById)}>{amountLabel(row, rowById)}</span></div><div className="flex min-w-0 flex-wrap items-center gap-2"><StatusBadge tone={directionTone(row.direction)}>{row.direction}</StatusBadge><StatusBadge tone={statusTone(row.status)}>{statusLabel(row.status)}</StatusBadge><span className="text-[10px] text-muted-more">{formatDate(row.occurred_on, locale)}</span></div><div className="flex min-w-0 items-center justify-between gap-3 text-[11px] text-muted-more"><span className="min-w-0 truncate">{contextLabel(row)}</span><span className="flex shrink-0 items-center gap-2">{(row.status === "PLANNED" || row.status === "PENDING") && <button type="button" className="inline-flex items-center gap-1 text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40" onClick={() => startEdit(row)}><Pencil className="h-3 w-3" aria-hidden="true" />{ft("editAction", "Edit")}</button>}{row.status !== "VOIDED" && <button type="button" className="text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/40" onClick={() => void voidTransaction(row.id)}>{ft("voidAction", "Void")}</button>}</span></div></article>)}</div>
        </>}
      </SectionCard>
      <div className="flex items-center gap-2 text-[11px] text-muted-more"><CircleDollarSign className="h-4 w-4 text-accent" aria-hidden="true" /><span>{ft("refunds", "Refunds tracked")}: {refunds}. {ft("refundHelp", "Refunds reverse the original transaction’s direction; voiding preserves the audit trail.")}</span></div>
    </div>
  );
}
