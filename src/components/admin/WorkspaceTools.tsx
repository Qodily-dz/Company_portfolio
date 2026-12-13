"use client";
import {useEffect,useState} from "react";
import {Command} from "cmdk";
import * as Popover from "@radix-ui/react-popover";
import {Search,Bell,ArrowUpRight} from "lucide-react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {adminApi,type AdminSearchResult} from "./api";
import {SectionCard} from "./ui";
import {getAdminPageCopy} from "@/lib/i18n/admin/index";
import {useAdminLocale} from "@/lib/i18n/admin/use-admin-locale";

export function WorkspaceSearch({page=false}:{page?:boolean}){
 const locale=useAdminLocale(); const copy=getAdminPageCopy("search",locale); const st=(key:string,fallback:string)=>copy.labels[key]||fallback;
 const router=useRouter();
 const go=(href:string)=>{setOpen(false);router.push(href)};
 const [q,setQ]=useState(()=>page && typeof window!=="undefined"?new URLSearchParams(location.search).get("q")||"":"");
 const [open,setOpen]=useState(false),[items,setItems]=useState<AdminSearchResult[]>([]),[status,setStatus]=useState("");
 const [offset,setOffset]=useState(0),[more,setMore]=useState(false);
 useEffect(()=>{let live=true;const timer=setTimeout(async()=>{
   if(q.trim().length<2){setItems([]);setMore(false);setStatus(st("minimum","Enter at least two characters."));return;}
   setStatus(st("searching","Searching…"));try{const r=await adminApi.globalSearch(q,offset);if(live){setItems(r.data);setMore(r.more);setStatus(r.data.length?"":st("none","No results found."));}}catch{if(live)setStatus(st("unavailable","Search unavailable. Try again."));}
 },180);return()=>{live=false;clearTimeout(timer)}},[q,offset]);
 const full="/admin?section=search&q="+encodeURIComponent(q);
 const results=<Command.List aria-label={st("results","Search results")} className="max-h-80 overflow-y-auto p-1">{status && <p className="p-3 text-xs text-muted">{status}</p>}{!status && items.map(r=><Command.Item key={r.kind+r.id} value={r.kind+r.id} onSelect={()=>go("/admin?section="+r.section+"&find="+encodeURIComponent(r.title))} className="cursor-pointer rounded-md px-3 py-2 text-sm data-[selected=true]:bg-secondary">{r.title}<small className="ml-2 text-muted">{r.kind} · {r.subtitle}</small></Command.Item>)}{!page && <Command.Item value="full-search" onSelect={()=>go(full)} className="cursor-pointer border-t border-border p-2 text-xs data-[selected=true]:bg-secondary">{st("go","Go to search page ↗")}</Command.Item>}</Command.List>;
 return <Command shouldFilter={false} label={st("workspace","Workspace search")} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}} onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}} className="relative"><div className="flex items-center gap-2 rounded-md border border-border bg-surface px-2"><Search size={14}/><Command.Input value={q} onFocus={()=>setOpen(true)} onValueChange={v=>{setQ(v);setOffset(0);setOpen(true)}} placeholder={st("placeholder","Search workspace…")} className="h-9 w-full min-w-0 bg-transparent text-xs"/></div>{page?results:open && <div className="absolute right-0 top-full z-50 mt-1 w-[min(360px,85vw)] rounded-lg border border-border bg-surface shadow-lg">{results}</div>}{page && <div className="flex gap-3 p-2 text-xs"><button disabled={!offset} onClick={()=>setOffset(offset-10)}>{st("previous","Previous")}</button><button disabled={!more} onClick={()=>setOffset(offset+10)}>{st("next","Next")}</button></div>}</Command>;
}
function Feed({compact=false}:{compact?:boolean}){
 const locale=useAdminLocale(); const copy=getAdminPageCopy("notifications",locale); const nt=(key:string,fallback:string)=>copy.labels[key]||fallback;
 const [rows,setRows]=useState<{id:string;date:string;title:string;body:string;href:string}[]>([]);
 const [status,setStatus]=useState(nt("loading","Loading notifications…"));
 useEffect(()=>{
   let active=true;
   Promise.all([adminApi.contactsList(),adminApi.inboxUpdates()]).then(([requests,inbox])=>{
     if(!active)return;
     const items=[
       ...requests.data.map(r=>({id:r.id,date:r.created_at,title:r.company || r.name,body:"Contact request · "+(r.objective || r.build),href:"/admin?section=requests&find="+encodeURIComponent(r.name)})),
       ...inbox.data.map(m=>({id:m.id,date:m.created_at,title:m.sender.name,body:m.body,href:"/admin?section=messages&peer="+encodeURIComponent(m.sender_id)}))
     ].sort((a,b)=>b.date.localeCompare(a.date));
     setRows(items);setStatus(items.length?"":nt("empty","No notifications yet."));
   }).catch(()=>{if(active)setStatus(nt("unavailable","Could not load notifications."))});
   return ()=>{active=false};
 },[]);
 return <div className={compact?"max-h-72 overflow-y-auto":"divide-y divide-border"}>{status && <p className="p-3 text-sm text-muted">{status}</p>}{rows.map(r=><Link key={r.id} href={r.href} className="block rounded-md p-3 hover:bg-secondary"><strong className="text-sm">{r.title}</strong><p className="text-xs text-muted">{r.body}</p><time className="text-xs text-muted">{new Date(r.date).toLocaleString()}</time></Link>)}</div>;
}
export function NotificationBell(){const locale=useAdminLocale();const copy=getAdminPageCopy("notifications",locale);const nt=(key:string,fallback:string)=>copy.labels[key]||fallback;return <Popover.Root><Popover.Trigger aria-label={nt("notifications","Notifications")} className="rounded-md border border-border bg-surface p-2"><Bell size={16}/></Popover.Trigger><Popover.Portal><Popover.Content sideOffset={8} align="end" className="z-50 w-[min(340px,90vw)] rounded-lg border border-border bg-surface p-2 text-foreground shadow-lg"><div className="flex items-center justify-between border-b border-border p-2"><strong>{nt("notifications","Notifications")}</strong><Popover.Close asChild><Link href="/admin?section=notifications" className="flex items-center gap-1 text-xs">{nt("open","Open center")} <ArrowUpRight size={14}/></Link></Popover.Close></div><Feed compact/></Popover.Content></Popover.Portal></Popover.Root>}
export function Notifications(){const locale=useAdminLocale();const copy=getAdminPageCopy("notifications",locale);return <SectionCard title={copy.labels.title||"Notification center"}><Feed/></SectionCard>}
