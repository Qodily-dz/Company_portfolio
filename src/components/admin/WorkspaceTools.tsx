"use client";
import {useEffect,useRef,useState} from "react";
import {Command} from "cmdk";
import * as Popover from "@radix-ui/react-popover";
import {Search,Bell,ArrowUpRight,MessageCircle,ChevronRight,Inbox} from "lucide-react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {adminApi,type AdminSearchResult} from "./api";
import {SectionCard} from "./ui";
import {getAdminPageCopy} from "@/lib/i18n/admin/index";
import {useAdminLocale} from "@/lib/i18n/admin/use-admin-locale";

type InboxNotice = {id:string;sender_id:string;sender:{name:string};body:string;created_at:string};

/** Polls the signed-in admin's inbox so badges and the header stay useful
 * even when the message thread itself is not open. */
export function useUnreadMessages(playSound = false){
 const [rows,setRows]=useState<InboxNotice[]>([]);
 const previous=useRef<number|null>(null);
 const latest=useRef<InboxNotice[]>([]);
 useEffect(()=>{
   let active=true;
   const read=()=>{
     const ids=latest.current.map((row)=>row.id);
     if(ids.length)window.localStorage.setItem("qodily-read-team-message-ids",JSON.stringify(ids.slice(-200)));
     previous.current=0;setRows([]);
   };
   const notify=()=>{
     if(!playSound || typeof window === "undefined" || !window.AudioContext)return;
     try{
       const audio=new window.AudioContext();
       const oscillator=audio.createOscillator();
       const gain=audio.createGain();
       oscillator.type="sine"; oscillator.frequency.value=740;
       gain.gain.setValueAtTime(0.0001,audio.currentTime);
       gain.gain.exponentialRampToValueAtTime(0.045,audio.currentTime+0.015);
       gain.gain.exponentialRampToValueAtTime(0.0001,audio.currentTime+0.22);
       oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime+0.24);
       window.setTimeout(()=>void audio.close(),300);
     }catch{}
   };
   const load=()=>{ adminApi.inboxUpdates().then((response)=>{ if(!active)return; const next=response.data||[]; latest.current=next; let readIds:Set<string>=new Set(); try{readIds=new Set(JSON.parse(window.localStorage.getItem("qodily-read-team-message-ids")||"[]"));}catch{} const unread=next.filter((row)=>!readIds.has(row.id)); if(previous.current!==null && unread.length>previous.current)notify(); previous.current=unread.length; setRows(unread); }).catch(()=>{}); };
   window.addEventListener("qodily-messages-read",read); load(); const timer=window.setInterval(load,30000);
   return()=>{active=false;window.clearInterval(timer);window.removeEventListener("qodily-messages-read",read)};
 },[playSound]);
 return {rows,count:rows.length};
}

export function WorkspaceSearch({page=false}:{page?:boolean}){
 const locale=useAdminLocale(); const copy=getAdminPageCopy("search",locale); const st=(key:string,fallback:string)=>copy.labels[key]||fallback;
 const router=useRouter();
 const go=(href:string)=>{setOpen(false);router.push(href)};
 const [q,setQ]=useState(()=>page && typeof window!=="undefined"?new URLSearchParams(location.search).get("q")||"":"");
 const [open,setOpen]=useState(false),[items,setItems]=useState<AdminSearchResult[]>([]),[status,setStatus]=useState("");
 const [offset,setOffset]=useState(0),[more,setMore]=useState(false);
 useEffect(()=>{let live=true;const labels=getAdminPageCopy("search",locale).labels;const text=(key:string,fallback:string)=>labels[key]||fallback;const timer=setTimeout(async()=>{
   if(q.trim().length<2){setItems([]);setMore(false);setStatus(text("minimum","Enter at least two characters."));return;}
   setStatus(text("searching","Searching…"));try{const r=await adminApi.globalSearch(q,offset);if(live){setItems(r.data);setMore(r.more);setStatus(r.data.length?"":text("none","No results found."));}}catch{if(live)setStatus(text("unavailable","Search unavailable. Try again."));}
 },180);return()=>{live=false;clearTimeout(timer)}},[q,offset,locale]);
 const full="/admin?section=search&q="+encodeURIComponent(q);
 const results=<Command.List aria-label={st("results","Search results")} className="max-h-80 overflow-y-auto p-1">{status && <p className="p-3 text-xs text-muted">{status}</p>}{!status && items.map(r=><Command.Item key={r.kind+r.id} value={r.kind+r.id} onSelect={()=>go("/admin?section="+r.section+"&find="+encodeURIComponent(r.title))} className="cursor-pointer rounded-md px-3 py-2 text-sm data-[selected=true]:bg-secondary">{r.title}<small className="ml-2 text-muted">{r.kind} · {r.subtitle}</small></Command.Item>)}{!page && <Command.Item value="full-search" onSelect={()=>go(full)} className="cursor-pointer border-t border-border p-2 text-xs data-[selected=true]:bg-secondary">{st("go","Go to search page ↗")}</Command.Item>}</Command.List>;
 return <Command shouldFilter={false} label={st("workspace","Workspace search")} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}} onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}} className="relative"><div className="flex items-center gap-2 rounded-md border border-border bg-surface px-2"><Search size={14}/><Command.Input value={q} onFocus={()=>setOpen(true)} onValueChange={v=>{setQ(v);setOffset(0);setOpen(true)}} placeholder={st("placeholder","Search workspace…")} className="h-9 w-full min-w-0 bg-transparent text-xs"/></div>{page?results:open && <div className="absolute right-0 top-full z-50 mt-1 w-[min(360px,85vw)] rounded-lg border border-border bg-surface shadow-lg">{results}</div>}{page && <div className="flex gap-3 p-2 text-xs"><button disabled={!offset} onClick={()=>setOffset(offset-10)}>{st("previous","Previous")}</button><button disabled={!more} onClick={()=>setOffset(offset+10)}>{st("next","Next")}</button></div>}</Command>;
}
function formatNoticeTime(value:string, locale:string){
 const date=new Date(value); if(Number.isNaN(date.getTime()))return value;
 const minutes=Math.max(0,Math.round((Date.now()-date.getTime())/60000));
 const rtf=new Intl.RelativeTimeFormat(locale==="ar"?"ar-DZ":locale==="fr"?"fr-FR":"en",{numeric:"auto"});
 if(minutes<60)return rtf.format(-minutes,"minute");
 const hours=Math.round(minutes/60); if(hours<24)return rtf.format(-hours,"hour");
 const days=Math.round(hours/24); if(days<7)return rtf.format(-days,"day");
 return date.toLocaleDateString(locale==="ar"?"ar-DZ":locale==="fr"?"fr-FR":"en-GB",{day:"numeric",month:"short"});
}
function Feed({compact=false}:{compact?:boolean}){
 const locale=useAdminLocale(); const copy=getAdminPageCopy("notifications",locale); const nt=(key:string,fallback:string)=>copy.labels[key]||fallback;
 const [rows,setRows]=useState<{id:string;date:string;title:string;body:string;href:string}[]>([]);
 const [status,setStatus]=useState(nt("loading","Loading notifications…"));
 useEffect(()=>{
   const labels=getAdminPageCopy("notifications",locale).labels;
   const text=(key:string,fallback:string)=>labels[key]||fallback;
   let active=true;
   // Team messages are intentionally not part of the notification feed. They
   // have their own persistent Messages block and unread counter above it.
   adminApi.contactsList().then((requests)=>{
     if(!active)return;
     const items=[
       ...requests.data.map(r=>({id:r.id,date:r.created_at,title:r.company || r.name,body:`${text("contactRequest","Contact request")} · ${r.objective || r.build}`,href:"/admin?section=requests&find="+encodeURIComponent(r.name)}))
     ].sort((a,b)=>b.date.localeCompare(a.date));
   setRows(items);setStatus(items.length?"":text("empty","No notifications yet."));
   }).catch(()=>{if(active)setStatus(text("unavailable","Could not load notifications."))});
   return ()=>{active=false};
 },[locale]);
 return <div className={compact?"max-h-[18rem] overflow-y-auto pr-1":"divide-y divide-border"} role="list">{status && <p className="p-4 text-sm text-muted">{status}</p>}{rows.map(r=><Link key={r.id} href={r.href} className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft" role="listitem"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent-dim text-accent-soft"><Inbox size={15} aria-hidden="true"/></span><span className="min-w-0 flex-1"><strong className="block truncate text-sm font-medium text-foreground">{r.title}</strong><span className="mt-0.5 block truncate text-xs text-muted">{r.body}</span><time className="mt-1 block text-[10px] text-muted-more">{formatNoticeTime(r.date,locale)}</time></span><ChevronRight size={14} className="mt-2 shrink-0 text-muted-more transition-transform group-hover:translate-x-0.5 rtl:rotate-180" aria-hidden="true"/></Link>)}</div>;
}
export function NotificationBell({unreadMessages=0,notificationCount=unreadMessages}:{unreadMessages?:number;notificationCount?:number}){const locale=useAdminLocale();const copy=getAdminPageCopy("notifications",locale);const nt=(key:string,fallback:string)=>copy.labels[key]||fallback;return <Popover.Root><Popover.Trigger aria-label={nt("notifications","Notifications")} title={nt("notifications","Notifications")} className="group relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:border-accent/50 hover:text-foreground data-[state=open]:border-accent/60 data-[state=open]:bg-accent-dim data-[state=open]:text-foreground"><Bell size={16}/>{notificationCount>0&&<span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[9px] font-bold text-white shadow-sm" aria-label={`${notificationCount} new notifications`}>{notificationCount>99?"99+":notificationCount}</span>}</Popover.Trigger><Popover.Portal><Popover.Content side="bottom" sideOffset={10} align="end" collisionPadding={12} avoidCollisions className="z-[130] w-[min(390px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-border bg-surface text-foreground shadow-[0_20px_60px_rgba(0,0,0,.22)] outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"><Popover.Arrow className="fill-surface"/><div className="flex items-center justify-between border-b border-border bg-background/60 px-4 py-3"><div><p className="text-[10px] font-medium uppercase tracking-[.12em] text-accent-soft">{nt("notifications","Notifications")}</p><strong className="mt-0.5 block text-sm">{nt("stayInformed","Stay in the loop")}</strong></div><Popover.Close asChild><Link href="/admin?section=notifications" className="rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-secondary hover:text-foreground">{nt("open","Open center")} <ArrowUpRight size={13} className="ml-1 inline"/></Link></Popover.Close></div><Link href="/admin?section=messages" className="mx-3 my-3 block rounded-xl border border-accent/30 bg-accent-dim p-3 transition-colors hover:border-accent/60 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft"><span className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-white"><MessageCircle size={15} aria-hidden="true"/></span><span className="min-w-0 flex-1"><strong className="block text-sm">{nt("messages","Messages")}</strong><span className="mt-0.5 block text-xs text-muted">{unreadMessages>0?`${unreadMessages} ${nt("unreadMessages","unread message(s) — open Messages")}`:nt("noNewMessages","No new messages")}</span></span><ChevronRight size={16} className="shrink-0 text-accent-soft rtl:rotate-180" aria-hidden="true"/></span></Link><div className="flex items-center justify-between px-4 pb-2"><span className="text-[10px] font-medium uppercase tracking-[.12em] text-muted-more">{nt("latest","Latest activity")}</span><span className="text-[10px] text-muted-more">{rowsLabel(unreadMessages,notificationCount,nt)}</span></div><Feed compact/><div className="border-t border-border bg-background/40 px-4 py-2"><Popover.Close asChild><Link href="/admin?section=notifications" className="block text-center text-xs font-medium text-accent-soft hover:text-foreground">{nt("viewAll","View all notifications")}</Link></Popover.Close></div></Popover.Content></Popover.Portal></Popover.Root>}

function rowsLabel(unreadMessages:number,notificationCount:number,nt:(key:string,fallback:string)=>string){
 const count=Math.max(0,notificationCount-unreadMessages);
 return count?`${count} ${nt("updates","updates")}`:nt("upToDate","Up to date");
}
export function Notifications(){const locale=useAdminLocale();const copy=getAdminPageCopy("notifications",locale);return <SectionCard title={copy.labels.title||"Notification center"}><Feed/></SectionCard>}
