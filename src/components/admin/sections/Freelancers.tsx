"use client";
import {confirmHold} from "../Motion";

import { useEffect, useRef, useState } from "react";
import { adminApi, ApiError, type AdminUserRecord, type ClientProjectRecord, type FreelancerRecord, type PayoutRecord } from "../api";
import {Download,Eye,Pencil,Trash2,Plus,Wallet,FileText,ExternalLink,BriefcaseBusiness,UserPlus} from "lucide-react";
import {AdminSelect} from "@/components/ui/Select";
import { Drawer, Button, EmptyState, Field, Loading, PageHeader, SectionCard, StatusBadge, TableShell, fieldCls } from "../ui";
import { downloadCsv, printReport } from "../export";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { formatAdminDate } from "@/lib/i18n/admin/format-date";

function compactDzd(value: number | string | null | undefined) {
  const amount = Number(value) || 0;
  return `DZD ${new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "short", maximumFractionDigits: Math.abs(amount) < 10_000_000 ? 1 : 0 }).format(amount)}`;
}

export default function Freelancers() {
  const locale = useAdminLocale();
  const freelancerCopy = getAdminPageCopy("freelancers", locale);
  const ft = (key: string, fallback: string) => freelancerCopy.labels[key] || fallback;
  const statusLabel = (value: string) => ft(`status${value}`, value.replaceAll("_", " "));
  const [rows, setRows] = useState<FreelancerRecord[] | null>(null);
  const [payouts, setPayouts] = useState<PayoutRecord[]>([]);
  const [activeTab, setActiveTab] = useState<"freelancers" | "payouts">("freelancers");
  const [error, setError] = useState("");
  const [panel,setPanel]=useState<"add"|"edit"|"view"|"payout"|null>(null);
  const [person,setPerson]=useState<FreelancerRecord|null>(null);
  const [accountUserId,setAccountUserId]=useState("");
  const [accounts,setAccounts]=useState<AdminUserRecord[]>([]);
  const [accountLoading,setAccountLoading]=useState(false);
  const [accountError,setAccountError]=useState("");
  const accountLoadVersion=useRef(0);
  const [projects,setProjects]=useState<ClientProjectRecord[]>([]);
  useEffect(()=>{
    if(panel!=="view") return;
    let active=true;
    adminApi.clientProjectsList().then(r=>{if(active)setProjects(r.data)}).catch(()=>{if(active)setError("Could not load available projects.")});
    return ()=>{active=false};
  },[panel]);
  async function assignProject(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!person || busy)return;
    const data=new FormData(e.currentTarget);
    const project=projects.find(p=>p.id===data.get("project"));
    if(!project)return;
    setBusy(true);setError("");
    try{
      await adminApi.projectFreelancerAssign(project.id,{freelancerId:person.id,poolSharePercent:Number(data.get("share"))});
      const updated={...person,assignments:[...(person.assignments || []),{project}]};
      setPerson(updated);setRows(current=>current?.map(row=>row.id===updated.id?updated:row) ?? null);
    }catch(err){setError(err instanceof ApiError?err.message:"Could not assign project.")}finally{setBusy(false)}
  }
  const [files,setFiles]=useState<{url:string;name:string}[]>([]);
  useEffect(()=>{let live=true;if(person)adminApi.freelancerFiles(person.id).then(r=>{if(live)setFiles(r.data)}).catch(()=>{if(live)setError("Could not load PDFs.")});return()=>{live=false}},[person]);
  const [busy,setBusy]=useState(false);
  const [assignment,setAssignment]=useState("");
  function refreshAccounts(){
    const version=++accountLoadVersion.current;
    setAccountLoading(true);setAccountError("");
    adminApi.usersList().then((result)=>{if(version===accountLoadVersion.current)setAccounts(result.data.filter((account)=>account.role==="FREELANCER"))})
      .catch(()=>{if(version===accountLoadVersion.current)setAccountError(ft("accountLoadError","Could not load login accounts."))})
      .finally(()=>{if(version===accountLoadVersion.current)setAccountLoading(false)});
  }
  function open(mode:typeof panel,row:FreelancerRecord|null=null){setError("");setFiles([]);setPerson(row);setPanel(mode);setAssignment("");setAccountUserId(row?.account_user_id||"");setAccounts([]);++accountLoadVersion.current;if(mode==="add"||mode==="edit"||mode==="view")refreshAccounts();if(mode==="payout")setActiveTab("payouts");else if(mode!=="view")setActiveTab("freelancers");}
  async function save(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();if(busy)return;setBusy(true);setError("");
    const f=new FormData(e.currentTarget),v=(key:string)=>String(f.get(key)||"").trim();
    try{
      if(panel==="payout")await adminApi.payoutCreate({freelancerId:assignment,label:v("label"),amount:Number(v("amount")),dueAt:v("due")||null});
      else{
        const body={name:v("name"),email:v("email"),phone:v("phone"),country:v("country"),skills:v("skills").split(",").map(x=>x.trim()).filter(Boolean),notes:v("notes"),documents:v("documents").split(/\s+/).filter(Boolean),accountUserId:accountUserId||null};
        const pdf=f.get("pdf");
        if(pdf instanceof File && pdf.size>7*1024*1024)throw new ApiError("Choose a PDF under 7 MB.");
        const saved=person?await adminApi.freelancerUpdate(person.id,body):await adminApi.freelancerCreate(body);
        if(pdf instanceof File && pdf.size){
          setPerson(saved.data);setPanel("edit");
          const content=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(",")[1]);reader.onerror=reject;reader.readAsDataURL(pdf)});
          await adminApi.freelancerUpload(saved.data.id,{name:pdf.name,content});
        }
      }
      setPanel(null);await load();
    }catch(e){setError(e instanceof ApiError?e.message:"Could not save changes.")}finally{setBusy(false)}
  }

  async function load() {
    try { const [freelancers, payoutRows] = await Promise.all([adminApi.freelancersList(), adminApi.payoutsList()]); setRows(freelancers.data); setPayouts(payoutRows.data); setError(""); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to load freelancers."); }
  }
  useEffect(() => {
    Promise.all([adminApi.freelancersList(), adminApi.payoutsList()]).then(([freelancers, payoutRows]) => { setRows(freelancers.data); setPayouts(payoutRows.data); setError(""); }).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load freelancers."));
  }, []);
  async function markPaid(id: string) {
    try { await adminApi.payoutUpdate(id, { status: "PAID" }); await load(); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to update payout."); }
  }
  if (!rows && !error) return <Loading label="Loading freelancers…" />;
  const freelancerExport = (rows || []).map((row) => [row.name, row.email || "", row.phone || "", row.status, row.skills.join("; "), (row.assignments || []).map((a) => a.project.name).join("; ")]);
  const payoutExport = payouts.map((p) => [p.freelancer?.name || p.assignment?.freelancer?.name || "", p.label, p.status, p.amount_dzd ?? "", p.due_at || ""]);
  return <div className="admin-mobile-records flex min-w-0 flex-col gap-5">
    <PageHeader eyebrow={ft("people", "People")} title={freelancerCopy.title} description={ft("description", "Keep collaborator details, assignments, and payout status in one place.")} action={<div className="flex flex-wrap gap-2"><details className="relative"><summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-md border border-border px-3 text-xs text-foreground hover:bg-surface-elevated"><Download size={14}/>{ft("export", "Export")}</summary><div className="absolute right-0 z-20 mt-2 w-48 rounded-lg border border-border bg-surface p-1 shadow-xl"><button type="button" className="block w-full rounded px-3 py-2 text-left text-xs hover:bg-surface-elevated" onClick={() => downloadCsv(`qodily-${activeTab}.csv`,activeTab === "freelancers" ? ["Name","Email","Phone","Status","Skills","Projects"] : ["Freelancer","Installment","Status","Amount DZD","Due"],activeTab === "freelancers" ? freelancerExport : payoutExport)}>{ft("csv", "Download CSV")}</button><button type="button" className="block w-full rounded px-3 py-2 text-left text-xs hover:bg-surface-elevated" onClick={() => printReport(`Qodily ${activeTab === "freelancers" ? "Freelancers" : "Payouts"}` ,activeTab === "freelancers" ? ["Name","Email","Phone","Status","Skills","Projects"] : ["Freelancer","Installment","Status","Amount DZD","Due"],activeTab === "freelancers" ? freelancerExport : payoutExport)}>{ft("pdf", "Print / Save PDF")}</button></div></details><Button variant="secondary" onClick={()=>open("payout")}><Wallet size={16}/>{ft("addPayout", "Add payout")}</Button><Button onClick={()=>open("add")}><Plus size={16}/>{ft("addFreelancer", "Freelancer")}</Button></div>}/>
    {error && <div className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}
    <div role="tablist" aria-label={ft("workspace", "People workspace")} className="relative isolate grid w-full max-w-md grid-cols-2 rounded-lg bg-secondary p-1">
      <span aria-hidden="true" className="admin-tab-indicator" style={{ width: "calc((100% - .5rem) / 2)", translate: activeTab === "freelancers" ? "0 0" : "100% 0" }} />
      <button type="button" role="tab" aria-selected={activeTab === "freelancers"} onClick={() => setActiveTab("freelancers")} className="relative z-10 rounded-md px-3 py-2 text-xs text-muted data-[state=active]:text-foreground" data-state={activeTab === "freelancers" ? "active" : "inactive"}>{ft("freelancers", "Freelancers")} <span className="ml-1 text-[10px] text-muted-more">{rows?.length ?? 0}</span></button>
      <button type="button" role="tab" aria-selected={activeTab === "payouts"} onClick={() => setActiveTab("payouts")} className="relative z-10 rounded-md px-3 py-2 text-xs text-muted data-[state=active]:text-foreground" data-state={activeTab === "payouts" ? "active" : "inactive"}>{ft("payouts", "Payouts")} <span className="ml-1 text-[10px] text-muted-more">{payouts.length}</span></button>
    </div>
    <Drawer open={!!panel} onClose={()=>{if(!busy)setPanel(null)}} eyebrow={ft("people", "People")} title={panel==="payout"?ft("schedule", "Schedule payout"):panel==="add"?ft("newFreelancer", "New freelancer"):person?.name}>
    {error && <p role="alert" className="text-error">{error}</p>}
    {panel==="view" && person?<FreelancerDetails person={person} projects={projects} files={files} payouts={payouts} busy={busy} onAssign={assignProject} onEdit={()=>open("edit",person)} onSchedulePayout={()=>{open("payout",person);setAssignment(person.id)}}/>:<form key={panel} className="grid gap-4" onSubmit={save}>
    {panel==="payout"?<><Field label={ft("freelancer", "Freelancer")}><AdminSelect value={assignment} onChange={e=>setAssignment(e.target.value)} className={fieldCls}><option value="">{ft("chooseFreelancer", "Choose freelancer")}</option>{(rows||[]).map(a=><option value={a.id} key={a.id}>{a.name}</option>)}</AdminSelect></Field><Field label={ft("installment", "Installment name")}><input name="label" className={fieldCls} required/></Field><Field label={ft("payoutAmount", "Payout amount (DZD)")}><input name="amount" className={fieldCls} type="number" min=".01" max="9999999999.99" step=".01" required/></Field><Field label={ft("dueDate", "Due date")}><input className={fieldCls} name="due" type="date"/></Field></>:<>
    {(["name","email","phone","country","skills"] as const).map(k=><Field key={k} label={k==="skills"?"Skills (comma-separated)":k[0].toUpperCase()+k.slice(1)}><input name={k} required={k==="name"} type={k==="email"?"email":"text"} defaultValue={k==="skills"?person?.skills.join(", "):person?.[k]||""} className={fieldCls}/></Field>)}
    <Field label={ft("loginAccount", "Dashboard login account")} hint={ft("loginAccountHint", "Choose a Freelancer account from Users. The contact email above can be different.")}>
      {accountLoading ? <p className="rounded-lg border border-border px-3 py-2 text-xs text-muted">{ft("loadingAccounts", "Loading login accounts…")}</p> : <AdminSelect value={accountUserId} onChange={(event)=>setAccountUserId(event.target.value)} className={fieldCls} disabled={!!accountError}>
        <option value="">{ft("noLoginAccount", "No account linked")}</option>
        {accounts.filter((account)=>!rows?.some((row)=>row.id!==person?.id&&row.account_user_id===account.id)).map((account)=><option key={account.id} value={account.id}>{account.name} · {account.email}</option>)}
        {accountUserId&&!accounts.some((account)=>account.id===accountUserId)&&<option value={accountUserId}>{ft("unavailableAccount", "Previously linked account unavailable")}</option>}
      </AdminSelect>}
      {accountError&&<p role="alert" className="mt-2 text-xs text-error">{accountError} <button type="button" className="underline" onClick={refreshAccounts}>{ft("retry", "Retry")}</button></p>}
    </Field>
    <Field label="Description and availability"><textarea name="notes" className={fieldCls} defaultValue={person?.notes||""}/></Field><Field label="Attach CV or document (PDF, 7 MB max)"><input type="file" accept="application/pdf" className={fieldCls} name="pdf"/></Field><Field label="CV and document links" hint="One HTTPS link per line"><textarea name="documents" className={fieldCls} defaultValue={person?.documents?.join("\n")}/></Field></>}
    <Button disabled={busy || (panel==="payout"&&!assignment) || (panel!=="payout"&&(accountLoading||!!accountError))}>{busy?ft("saving", "Saving…"):ft("save", "Save")}</Button></form>}
    </Drawer>
    {activeTab === "freelancers" && <SectionCard title={`${rows?.length ?? 0} freelancers`}>{!rows || rows.length === 0 ? <EmptyState icon="users" title="No freelancers yet" body="Add the people who deliver your client projects." action={<Button onClick={()=>open("add")}><Plus size={14}/>{ft("addFreelancer", "Add freelancer")}</Button>} /> : <>
      <div className="hidden md:block"><TableShell headers={["Name", "Email", "Skills", "Status", "Actions"]}>{rows.map((row) => <tr key={row.id} className="border-b border-border/60 last:border-0"><td className="px-[19px] py-3 text-[12px] font-medium text-foreground">{row.name}</td><td className="px-[19px] py-3 text-[12px] text-muted">{row.email || "—"}</td><td className="px-[19px] py-3 text-[12px] text-muted">{row.skills?.join(", ") || "—"}</td><td className="px-[19px] py-3"><StatusBadge tone={row.status === "ACTIVE" ? "green" : "gray"}>{statusLabel(row.status)}</StatusBadge></td><td className="px-[19px] py-3"><div className="flex gap-1"><Button variant="ghost" aria-label={"View "+row.name} onClick={()=>open("view",row)}><Eye size={16}/></Button><Button variant="ghost" aria-label={"Edit "+row.name} onClick={()=>open("edit",row)}><Pencil size={16}/></Button><Button variant="ghost" aria-label={"Delete "+row.name} onClick={async()=>{if(!await confirmHold("Delete "+row.name+"?"))return;try{await adminApi.freelancerDelete(row.id);await load()}catch(e){setError(e instanceof ApiError?e.message:"Could not delete freelancer.")}}}><Trash2 size={16}/></Button></div></td></tr>)}</TableShell></div>
      <div className="divide-y divide-border md:hidden" aria-label="Freelancers list">{rows.map((row) => <article key={row.id} className="space-y-3 p-4"><div className="flex min-w-0 items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-foreground">{row.name}</h3><p className="truncate text-xs text-muted">{row.email || "No email recorded"}</p></div><StatusBadge tone={row.status === "ACTIVE" ? "green" : "gray"}>{statusLabel(row.status)}</StatusBadge></div><div className="grid min-w-0 grid-cols-2 gap-2 text-xs"><div className="min-w-0"><span className="block text-muted-more">Skills</span><span className="block truncate text-foreground-soft">{row.skills?.join(", ") || "—"}</span></div><div className="min-w-0"><span className="block text-muted-more">Projects</span><span className="block truncate text-foreground-soft">{row.assignments?.filter(a=>!['DELIVERED','CANCELLED'].includes(a.project.status)).map(a=>a.project.name).join(", ") || "No active projects"}</span></div></div><div className="flex items-center gap-1"><button type="button" className="admin-action-button" aria-label={`View ${row.name}`} onClick={()=>open("view",row)}><Eye size={16}/></button><button type="button" className="admin-action-button" aria-label={`Edit ${row.name}`} onClick={()=>open("edit",row)}><Pencil size={16}/></button><button type="button" className="admin-action-button text-error" aria-label={`Delete ${row.name}`} onClick={async()=>{if(!await confirmHold("Delete "+row.name+"?"))return;try{await adminApi.freelancerDelete(row.id);await load()}catch(e){setError(e instanceof ApiError?e.message:"Could not delete freelancer.")}}}><Trash2 size={16}/></button></div></article>)}</div>
    </>}</SectionCard>}
    {activeTab === "payouts" && <SectionCard title="Payouts"><div className="hidden md:block"><TableShell headers={["Freelancer", "Installment", "Status", ""]}>{payouts.length === 0 ? <tr><td colSpan={5} className="px-5 py-8 text-center text-[12px] text-muted">No payouts scheduled yet.</td></tr> : payouts.map((payout) => <tr key={payout.id} className="border-b border-border/60 last:border-0"><td className="px-[19px] py-3 text-[12px] text-foreground">{payout.freelancer?.name || payout.assignment?.freelancer?.name || "—"}</td><td className="px-[19px] py-3 text-[12px] text-muted">{payout.assignment?.project?.name && <strong className="block">{payout.assignment.project.name}</strong>}{payout.label} · {payout.amount_dzd!=null?compactDzd(payout.amount_dzd):payout.percent_of_payout+"%"}</td><td className="px-[19px] py-3"><StatusBadge tone={payout.status === "PAID" ? "green" : payout.status === "VOIDED" ? "red" : "amber"}>{statusLabel(payout.status)}</StatusBadge></td><td className="px-[19px] py-3">{payout.status !== "PAID" && payout.status !== "VOIDED" && <button className="text-[11px] text-accent-soft" onClick={() => void markPaid(payout.id)}>Mark paid</button>}</td></tr>)}</TableShell></div><div className="divide-y divide-border md:hidden" aria-label="Payouts list">{payouts.length === 0 ? <p className="px-4 py-8 text-center text-[12px] text-muted">No payouts scheduled yet.</p> : payouts.map((payout) => <article key={payout.id} className="space-y-3 p-4"><div className="flex min-w-0 items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-foreground">{payout.freelancer?.name || payout.assignment?.freelancer?.name || "—"}</h3><p className="truncate text-xs text-muted">{payout.assignment?.project?.name || "Unassigned project"}</p></div><StatusBadge tone={payout.status === "PAID" ? "green" : payout.status === "VOIDED" ? "red" : "amber"}>{statusLabel(payout.status)}</StatusBadge></div><div className="flex min-w-0 items-center justify-between gap-3 text-xs"><span className="min-w-0 truncate text-muted">{payout.label}</span><span className="shrink-0 font-semibold tabular-nums text-foreground">{payout.amount_dzd!=null?compactDzd(payout.amount_dzd):payout.percent_of_payout+"%"}</span></div>{payout.status !== "PAID" && payout.status !== "VOIDED" && <div className="flex justify-end"><button className="text-[11px] text-accent-soft" onClick={() => void markPaid(payout.id)}>Mark paid</button></div>}</article>)}</div></SectionCard>}
  </div>;
}

function FreelancerDetails({
  person,
  projects,
  files,
  payouts,
  busy,
  onAssign,
  onEdit,
  onSchedulePayout,
}: {
  person: FreelancerRecord;
  projects: ClientProjectRecord[];
  files: { url: string; name: string }[];
  payouts: PayoutRecord[];
  busy: boolean;
  onAssign: (event: React.FormEvent<HTMLFormElement>) => void;
  onEdit: () => void;
  onSchedulePayout: () => void;
}) {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("freelancers", locale);
  const ft = (key: string, fallback: string) => copy.labels[key] || fallback;
  const statusLabel = (value: string) => ft(`status${value}`, value.replaceAll("_", " "));
  const activeProjects = (person.assignments || []).filter(({ project }) => !["DELIVERED", "CANCELLED"].includes(project.status));
  const personPayouts = payouts.filter((payout) => payout.freelancer?.id === person.id || payout.assignment?.freelancer?.id === person.id);
  const documents = [
    ...files.map((file) => ({ label: file.name, href: file.url })),
    ...(person.documents || []).map((url) => ({ label: url.split("/").pop() || "Document link", href: url })),
  ];
  const statusTone = person.status === "ACTIVE" ? "green" as const : "gray" as const;
  const payoutTone = (status: PayoutRecord["status"]) => status === "PAID" ? "green" as const : status === "VOIDED" ? "red" as const : status === "DUE" ? "amber" as const : "blue" as const;

  return <div className="space-y-5">
    <section className="rounded-xl border border-border bg-secondary p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-medium text-accent-soft">{ft("profile", "Freelancer profile")}</p>
          <h2 className="mt-1 truncate text-lg font-semibold tracking-[-0.02em] text-foreground">{person.name}</h2>
          <p className="mt-1 truncate text-xs text-muted">{person.email || ft("noEmail", "No email recorded")}</p>
          <p className="mt-2 text-xs text-muted">{person.account_user_id ? ft("accountLinked", "Dashboard account linked") : ft("accountUnlinked", "No dashboard account linked")}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2"><StatusBadge tone={statusTone}>{statusLabel(person.status)}</StatusBadge><button type="button" className="admin-action-button" aria-label="Edit profile" title="Edit profile" onClick={onEdit}><Pencil className="h-4 w-4" aria-hidden="true" /></button></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {person.skills.length ? person.skills.map((skill) => <span key={skill} className="rounded-full border border-border bg-surface px-2.5 py-1 text-[10px] text-muted">{skill}</span>) : <span className="text-xs text-muted">{ft("noSkills", "No skills added")}</span>}
      </div>
    </section>

    <section>
      <h3 className="text-sm font-semibold text-foreground">{ft("contactAvailability", "Contact and availability")}</h3>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
        {[["Phone", person.phone || "—"], ["Country", person.country || "—"], ["Projects", String(activeProjects.length)], ["Documents", String(documents.length)]].map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-[10px] font-medium text-muted-more">{label}</dt><dd className="mt-1 truncate text-xs text-foreground">{value}</dd></div>)}
      </dl>
      <div className="mt-4 rounded-lg border border-border bg-surface p-3"><p className="text-[10px] font-medium text-muted-more">{ft("notes", "Description and availability")}</p><p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-foreground-soft">{person.notes || ft("noAvailability", "No availability notes recorded.")}</p></div>
    </section>

    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold text-foreground">{ft("currentProjects", "Current projects")}</h3><p className="mt-1 text-[11px] text-muted">{ft("assignmentProgress", "Assignments and delivery progress.")}</p></div><span className="rounded-full bg-accent-dim px-2 py-1 text-[10px] font-medium text-accent-soft">{activeProjects.length}</span></div>
      {activeProjects.length ? activeProjects.map(({ project }) => <div key={project.id} className="rounded-lg border border-border bg-surface p-3"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="flex items-center gap-2"><BriefcaseBusiness className="h-3.5 w-3.5 shrink-0 text-accent-soft" aria-hidden="true" /><strong className="truncate text-xs text-foreground">{project.name}</strong></div><p className="mt-1 text-[11px] capitalize text-muted">{project.status.replaceAll("_", " ").toLowerCase()}</p></div><span className="shrink-0 text-xs font-semibold tabular-nums text-accent">{project.progress_percent}%</span></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-accent-soft transition-[width]" style={{ width: `${Math.max(0, Math.min(100, project.progress_percent))}%` }} /></div></div>) : <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted">No active projects assigned.</div>}
    </section>

    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold text-foreground">Payout schedule</h3><p className="mt-1 text-[11px] text-muted">Payments are created here or automatically when a project assignment is added.</p></div><Button variant="secondary" onClick={onSchedulePayout}><Wallet className="h-3.5 w-3.5" aria-hidden="true" />Schedule</Button></div>
      {personPayouts.length ? <div className="overflow-hidden rounded-lg border border-border">{personPayouts.map((payout) => { const share = Number(payout.percent_of_payout); return <div key={payout.id} className="flex items-center justify-between gap-3 border-b border-border p-3 last:border-0"><div className="min-w-0"><p className="truncate text-xs font-medium text-foreground">{payout.label}</p><p className="mt-1 text-[11px] text-muted">{payout.due_at ? formatAdminDate(payout.due_at, locale) : "No due date"} · {share > 0 ? `${share}% of payout` : "Direct amount"}</p></div><div className="flex shrink-0 flex-col items-end gap-1"><span className="text-xs font-semibold tabular-nums text-foreground">{payout.amount_dzd != null ? compactDzd(payout.amount_dzd) : share > 0 ? `${share}%` : "—"}</span><StatusBadge tone={payoutTone(payout.status)}>{statusLabel(payout.status)}</StatusBadge></div></div>})}</div> : <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted">No payouts scheduled for this freelancer.</div>}
    </section>

    <section className="space-y-3"><div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold text-foreground">Documents</h3><p className="mt-1 text-[11px] text-muted">CVs and supporting files attached to this profile.</p></div><span className="text-[10px] text-muted-more">{documents.length} files</span></div>{documents.length ? <div className="space-y-2">{documents.map((document) => <a key={document.href} href={document.href} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-surface p-3 text-xs text-foreground transition-colors hover:border-accent/50 hover:bg-surface-elevated"><FileText className="h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" /><span className="min-w-0 flex-1 truncate">{document.label}</span><ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" /></a>)}</div> : <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted">No documents attached.</div>}</section>

    <form onSubmit={onAssign} className="space-y-3 rounded-xl border border-border bg-secondary p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-semibold text-foreground">Assign another project</h3><p className="mt-1 text-[11px] text-muted">Add this freelancer to another active delivery stream.</p></div><Button type="submit" variant="secondary" className="h-9 w-9 shrink-0 rounded-md p-0" aria-label="Assign project" title={busy ? "Assigning project" : "Assign project"} disabled={busy}><UserPlus className="h-4 w-4" aria-hidden="true" /></Button></div><Field label="Project"><AdminSelect name="project" required defaultValue="" className={fieldCls}><option value="">Choose project</option>{projects.filter((project) => !["DELIVERED", "CANCELLED"].includes(project.status) && !person.assignments?.some((assignment) => assignment.project.id === project.id)).map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</AdminSelect></Field><Field label="Share of freelancer pool (%)"><input required type="number" min="0" max="100" step=".01" name="share" className={fieldCls} placeholder="40" /></Field></form>
  </div>;
}
