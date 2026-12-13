"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, RefreshCw, Search, Send, Trash2, X } from "lucide-react";
import { AdminSelect } from "@/components/ui/Select";
import { adminApi, ApiError, type ContactMessageRecord, type ContactRecord } from "../api";
import { confirmHold } from "../Motion";
import { Button, Drawer, EmptyState, Loading, PageHeader, StatusBadge, TableShell, fieldCls } from "../ui";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

const statuses: ContactRecord["status"][] = ["NEW", "CONTACTED", "IN_DISCUSSION", "CLOSED"];
const statusTone: Record<ContactRecord["status"], "amber" | "gray" | "blue" | "green"> = { NEW: "amber", CONTACTED: "gray", IN_DISCUSSION: "blue", CLOSED: "green" };

function initials(name: string) { return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "??"; }
function formatTime(value: string) { return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value)); }

export default function Messages() {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("contact-requests", locale);
  const mt = (key: string, fallback: string) => copy.labels[key] || fallback;
  const [rows, setRows] = useState<ContactRecord[] | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<ContactRecord | null>(null);
  const [draftStatus, setDraftStatus] = useState<ContactRecord["status"]>("NEW");
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [noteBody, setNoteBody] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteBody, setEditingNoteBody] = useState("");
  const [showNewNote, setShowNewNote] = useState(false);
  const [editingStatus, setEditingStatus] = useState(false);
  const [sending, setSending] = useState(false);
  const [query, setQuery] = useState(() => typeof window === "undefined" ? "" : new URLSearchParams(location.search).get("find") || "");

  const load = useCallback(async () => {
    try {
      const response = await adminApi.contactsList();
      setRows(response.data); setError("");
      setSelected((current) => current ? response.data.find((contact) => contact.id === current.id) || null : null);
    } catch (e) { setError(e instanceof ApiError ? e.message : "Failed to load requests."); }
  }, []);
  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, [load]);

  function open(contact: ContactRecord) {
    setError(""); setSelected(contact); setDraftStatus(contact.status); setMessages([]); setNoteBody(""); setShowNewNote(false); setEditingNoteId(null); setEditingStatus(false);
  }

  const selectedId = selected?.id;
  useEffect(() => {
    let current = true;
    if (selectedId) adminApi.contactMessages(selectedId).then((response) => { if (current) setMessages(response.data); }).catch(() => { if (current) setError("Could not load request history."); });
    return () => { current = false; };
  }, [selectedId]);

  const notes = useMemo(() => messages.filter((message) => message.channel === "NOTE").sort((a, b) => b.created_at.localeCompare(a.created_at)), [messages]);

  async function createNote() {
    if (!selected || !noteBody.trim()) return;
    setSending(true);
    try { const response = await adminApi.contactSendMessage(selected.id, { body: noteBody.trim(), channel: "NOTE" }); setMessages((current) => [...current, response.data]); setNoteBody(""); setShowNewNote(false); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to add note."); } finally { setSending(false); }
  }
  async function updateNote(note: ContactMessageRecord) {
    if (!selected || !editingNoteBody.trim()) return;
    try { const response = await adminApi.contactUpdateNote(selected.id, note.id, editingNoteBody.trim()); setMessages((current) => current.map((item) => item.id === note.id ? response.data : item)); setEditingNoteId(null); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to update note."); }
  }
  async function deleteNote(note: ContactMessageRecord) {
    if (!selected || !await confirmHold("Delete this internal note?")) return;
    try { await adminApi.contactDeleteNote(selected.id, note.id); setMessages((current) => current.filter((item) => item.id !== note.id)); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to delete note."); }
  }
  async function saveStatus() {
    if (!selected) return;
    try { await adminApi.contactSetStatus(selected.id, draftStatus); setSelected({ ...selected, status: draftStatus }); await load(); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to update status."); }
  }
  async function remove(contact: ContactRecord) {
    if (!await confirmHold(`Remove inbox request from “${contact.name}”? The linked lead and project history will be kept.`)) return;
    try { await adminApi.contactDelete(contact.id); if (selected?.id === contact.id) setSelected(null); await load(); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to remove request."); }
  }

  if (!rows && !error) return <Loading label={mt("loading", "Loading conversations…")} />;
  const filteredRows = (rows || []).filter((contact) => [contact.name, contact.email, contact.company, contact.objective, contact.status].filter(Boolean).join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  return <div className="admin-mobile-records flex min-w-0 flex-col gap-5">
    <PageHeader eyebrow={mt("eyebrow", "Inbox")} title={mt("title", "Contact requests")} description={mt("description", "Review website submissions and follow up on the linked leads.")} />
    {error && <div role="alert" className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}
    <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_1.5px_rgba(10,10,10,.1)]">
      <div className="flex items-center justify-between border-b border-border px-5 py-4"><h2 className="text-base font-semibold text-foreground">{filteredRows.length} {mt("requests", "requests")}</h2><Button variant="ghost" aria-label={mt("refresh", "Refresh requests")} onClick={() => void load()}><RefreshCw size={16} /></Button></div>
      <div className="relative mx-3 my-3 max-w-sm"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-more" /><input aria-label={mt("searchLabel", "Search requests")} className={`${fieldCls} w-full pl-9`} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={mt("search", "Search requests…")} /></div>
      {!rows ? <EmptyState icon="mail" title={mt("loadError", "Couldn’t load requests")} body={mt("tryAgain", "Try again in a moment.")} /> : rows.length === 0 ? <EmptyState icon="mail" title={mt("noRequests", "No contact requests")} body={mt("submitted", "Submitted leads will appear here.")} /> : filteredRows.length === 0 ? <EmptyState icon="search" title={mt("noMatching", "No matching conversations")} body={mt("noMatchingBody", "Try a different name, company, or status.")} /> : <>
        <div className="hidden sm:block"><TableShell headers={[mt("received", "Received"), mt("contact", "Contact"), mt("project", "Project"), mt("status", "Status"), ""]}>{filteredRows.map((contact) => <tr key={contact.id} className="border-t border-border text-sm"><td className="p-3">{formatTime(contact.created_at)}</td><td className="p-3">{contact.name}</td><td className="p-3">{contact.objective || contact.build}</td><td className="p-3"><StatusBadge tone={statusTone[contact.status]}>{contact.status}</StatusBadge></td><td className="p-3"><Button variant="ghost" aria-label={`${mt("view", "View request")} ${contact.name}`} title={mt("view", "View request")} onClick={() => open(contact)}><Eye size={16} /></Button></td></tr>)}</TableShell></div>
        <div className="divide-y divide-border sm:hidden" aria-label="Contact request list">{filteredRows.map((contact) => <div key={contact.id} className="grid grid-cols-[46px_minmax(0,1fr)_minmax(78px,1fr)_auto_auto] items-center gap-2 px-3 py-3"><time className="text-[10px] leading-3 text-muted">{formatTime(contact.created_at).replace(", ", "\n")}</time><span className="min-w-0 truncate text-[11px] font-medium text-foreground">{contact.name}</span><span className="min-w-0 truncate text-[11px] text-muted" title={contact.objective || contact.build}>{contact.objective || contact.build}</span><StatusBadge tone={statusTone[contact.status]}>{contact.status}</StatusBadge><Button variant="ghost" className="h-8 w-8 p-0" aria-label={`View request from ${contact.name}`} title="View request" onClick={() => open(contact)}><Eye size={15} /></Button></div>)}</div>
      </>}
    </section>

    {selected && <Drawer open onClose={() => setSelected(null)} eyebrow={mt("request", "Contact request")} title={selected.name}>
      {error && <p role="alert" className="text-xs text-error">{error}</p>}
      <section className="space-y-4" aria-label={mt("details", "Request details")}><div className="flex items-center justify-between border-b border-border pb-3"><h2 className="text-base font-semibold text-foreground">{mt("details", "Request details")}</h2><div className="flex items-center gap-1"><button type="button" className="rounded-md p-2 text-muted transition-colors hover:bg-secondary" aria-label={mt("editDetails", "Edit request details")} title={mt("editDetails", "Edit request details")} onClick={() => setEditingStatus((editing) => !editing)}><Pencil size={16} /></button><button type="button" className="rounded-md p-2 text-error transition-colors hover:bg-error/10" aria-label={mt("remove", "Remove request from inbox")} title={mt("remove", "Remove from inbox")} onClick={() => void remove(selected)}><Trash2 size={16} /></button></div></div><div className="grid grid-cols-2 gap-x-5 gap-y-4 text-[12px]"><Detail label={mt("email", "Email")} value={selected.email} /><Detail label={mt("phone", "Phone")} value={selected.phone} /><Detail label={mt("company", "Company")} value={selected.company} /><Detail label={mt("receivedAt", "Received")} value={formatTime(selected.created_at)} /><Detail label={mt("project", "Project")} value={selected.objective || selected.build} /><Detail label={mt("budget", "Budget")} value={selected.budget} /><Detail label={mt("timeline", "Timeline")} value={selected.timeline} /><Detail label={mt("status", "Status")} value={draftStatus.replaceAll("_", " ")} /><div className="col-span-2"><Detail label={mt("descriptionField", "Description")} value={selected.message || selected.objective || selected.build} /></div><div className="col-span-2"><Detail label={mt("needs", "Needs")} value={selected.needs?.join(", ")} /></div></div>{editingStatus && <div className="flex items-end gap-2 border-t border-border pt-4"><AdminSelect aria-label={mt("conversationStatus", "Conversation status")} className={`${fieldCls} flex-1`} value={draftStatus} onChange={(event) => setDraftStatus(event.target.value as ContactRecord["status"])}>{statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</AdminSelect><Button type="button" className="h-[34px]" onClick={() => { void saveStatus(); setEditingStatus(false); }}>{mt("apply", "Apply")}</Button></div>}</section>
      <section className="space-y-3" aria-label={mt("notes", "Request notes")}><div className="flex items-center justify-between"><h2 className="text-base font-semibold text-foreground">{mt("notes", "Request notes")}</h2><button type="button" className="rounded-md p-2 text-accent-soft transition-colors hover:bg-accent-dim" aria-label={mt("newNote", "New note")} title={mt("newNote", "New note")} onClick={() => setShowNewNote((open) => !open)}>{showNewNote ? <X size={16} /> : <Plus size={16} />}</button></div>{showNewNote && <div className="flex items-end gap-2 rounded-lg border border-accent/30 bg-accent-dim/30 p-3"><textarea aria-label={mt("newNote", "New note")} rows={3} className={`${fieldCls} min-w-0 flex-1 resize-none`} value={noteBody} onChange={(event) => setNoteBody(event.target.value)} placeholder={mt("notePlaceholder", "Add an internal note…")} /><Button type="button" className="h-[58px] shrink-0" onClick={() => void createNote()} disabled={sending || !noteBody.trim()} aria-label={mt("saveNote", "Save new note")}><Send size={16} /></Button></div>}{notes.length === 0 && !selected.notes ? <p className="rounded-lg border border-dashed border-border p-4 text-xs text-muted">{mt("noNotes", "No notes yet. Add a private reminder for the next follow-up.")}</p> : <div className="space-y-2">{notes.map((note) => <NoteBlock key={note.id} note={note} editingNoteId={editingNoteId} editingNoteBody={editingNoteBody} setEditingNoteBody={setEditingNoteBody} onEdit={() => { setEditingNoteId(note.id); setEditingNoteBody(note.body); }} onSave={() => updateNote(note)} onDelete={() => deleteNote(note)} />)}{selected.notes && <div className="order-last"><NoteBlock note={{ id: "legacy", body: selected.notes, created_at: selected.created_at, channel: "NOTE", sender_type: "ADMIN", status: "SENT", contact_request_id: selected.id, created_by: null }} editingNoteId={editingNoteId} editingNoteBody={editingNoteBody} setEditingNoteBody={setEditingNoteBody} onEdit={() => { setEditingNoteId("legacy"); setEditingNoteBody(selected.notes || ""); }} onSave={async () => { await adminApi.contactSetNotes(selected.id, editingNoteBody.trim()); setSelected({ ...selected, notes: editingNoteBody.trim() }); setEditingNoteId(null); }} onDelete={async () => { if (await confirmHold(mt("deleteNote", "Delete this internal note?"))) { await adminApi.contactSetNotes(selected.id, ""); setSelected({ ...selected, notes: null }); } }} /></div>}</div>}</section>
    </Drawer>}
  </div>;
}

function Detail({ label, value }: { label: string; value?: string | null }) { return <div className="min-w-0"><span className="text-[10px] uppercase tracking-wider text-muted-more">{label}</span><p className="mt-1 break-words text-foreground">{value || "—"}</p></div>; }

function NoteBlock({ note, editingNoteId, editingNoteBody, setEditingNoteBody, onEdit, onSave, onDelete }: { note: ContactMessageRecord; editingNoteId: string | null; editingNoteBody: string; setEditingNoteBody: (value: string) => void; onEdit: () => void; onSave: () => void; onDelete: () => void }) { const locale = useAdminLocale(); const copy = getAdminPageCopy("contact-requests", locale); const noteText = (key: string, fallback: string) => copy.labels[key] || fallback;
  const editing = editingNoteId === note.id;
  return <article className="rounded-lg border border-border bg-surface-elevated/50 p-3"><div className="flex items-start gap-3"><span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md bg-accent-dim text-accent-soft"><Pencil size={13} /></span><div className="min-w-0 flex-1">{editing ? <textarea autoFocus aria-label={noteText("editNote", "Edit note")} rows={3} className={`${fieldCls} w-full resize-none`} value={editingNoteBody} onChange={(event) => setEditingNoteBody(event.target.value)} /> : <p className="whitespace-pre-wrap break-words text-xs leading-5 text-foreground">{note.body}</p>}<time className="mt-2 block text-[10px] text-muted-more">{formatTime(note.created_at)}</time></div><div className="flex shrink-0 items-center gap-1">{editing ? <><button type="button" className="rounded-md p-1.5 text-success hover:bg-success/10" aria-label={noteText("saveNote", "Save note")} onClick={() => void onSave()}><Send size={14} /></button><button type="button" className="rounded-md p-1.5 text-muted hover:bg-secondary" aria-label={noteText("cancelEdit", "Cancel editing note")} onClick={onEdit}><X size={14} /></button></> : <button type="button" className="rounded-md p-1.5 text-muted hover:bg-secondary" aria-label={noteText("editNote", "Edit note")} onClick={onEdit}><Pencil size={14} /></button>}<button type="button" className="rounded-md p-1.5 text-error hover:bg-error/10" aria-label={noteText("deleteNote", "Delete note")} onClick={() => void onDelete()}><Trash2 size={14} /></button></div></div></article>;
}
