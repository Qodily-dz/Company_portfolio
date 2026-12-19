"use client";
import {useEffect,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import * as Dialog from "@radix-ui/react-dialog";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

export const reducedMotion=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The shared destructive-action confirmation window. */
export const HOLD_CONFIRM_MS=2000;

export function CountValue({value,format}:{value:number;format:(n:number)=>string}){
  const current=useRef(value);
  const [shown,setShown]=useState(value);
  useEffect(()=>{
    const start=current.current;
    let frame=0;
    const began=performance.now();
    function tick(time:number){
      const t=reducedMotion()?1:Math.min(1,(time-began)/480);
      current.current=t===1?value:start+(value-start)*(1-(1-t)**3);
      setShown(current.current);
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[value]);
  return <><span aria-hidden="true">{format(shown)}</span><span className="sr-only">{format(value)}</span></>;
}

function HoldDialog({message,finish}:{message:string;finish:(ok:boolean)=>void}){
  const locale = useAdminLocale();
  const copy = {
    en: { instruction: "Hold for 2 seconds to confirm. Release early to cancel.", cancel: "Cancel", confirm: "Hold to confirm" },
    fr: { instruction: "Maintenez pendant 2 secondes pour confirmer. Relâchez pour annuler.", cancel: "Annuler", confirm: "Maintenir pour confirmer" },
    ar: { instruction: "اضغط مطولاً لمدة ثانيتين للتأكيد. ارفع إصبعك للإلغاء.", cancel: "إلغاء", confirm: "اضغط مطولاً للتأكيد" },
  }[locale];
  const timer=useRef<number|null>(null);
  const [holding,setHolding]=useState(false);
  function stop(){
    if(timer.current!==null)clearTimeout(timer.current);
    timer.current=null;setHolding(false);
  }
  function start(){
    if(timer.current!==null)return;
    setHolding(true);
    timer.current=window.setTimeout(()=>{stop();finish(true)},HOLD_CONFIRM_MS);
  }
  useEffect(()=>{
    window.addEventListener("blur",stop);document.addEventListener("visibilitychange",stop);
    return ()=>{window.removeEventListener("blur",stop);document.removeEventListener("visibilitychange",stop);if(timer.current!==null)clearTimeout(timer.current)};
  },[]);
  return <Dialog.Root open onOpenChange={v=>{if(!v)finish(false)}}><Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-[105] bg-black/55"/>
    <Dialog.Content className="fixed left-1/2 top-1/2 z-[110] w-[min(90vw,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-surface p-5 text-foreground shadow-xl">
      <Dialog.Title className="font-semibold">{message}</Dialog.Title>
      <Dialog.Description className="my-3 text-sm text-muted">{copy.instruction}</Dialog.Description>
      <div className="flex justify-end gap-2"><Dialog.Close className="rounded-md border border-border px-3 py-2">{copy.cancel}</Dialog.Close>
      <button type="button" data-holding={holding} className="admin-hold relative isolate touch-none select-none overflow-hidden rounded-md border border-error px-3 py-2 text-foreground"
        onPointerDown={e=>{if(e.button===0 && e.isPrimary){e.currentTarget.setPointerCapture(e.pointerId);start()}}}
        onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onBlur={stop}
        onContextMenu={e=>e.preventDefault()} onKeyDown={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!e.repeat)start()}}}
        onKeyUp={e=>{if(e.key===" "||e.key==="Enter")stop()}}>{copy.confirm}</button></div>
    </Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function confirmHold(message:string):Promise<boolean>{
  return new Promise(resolve=>{
    const host=document.createElement("div");document.body.append(host);
    const root=createRoot(host);
    let settled=false;
    root.render(<HoldDialog message={message} finish={ok=>{
      if(settled)return;settled=true;
      root.unmount();host.remove();resolve(ok);
    }}/>);
  });
}

export function useElasticScroll(){
  useEffect(()=>{
    let y=0,last=0;
    let motion:Animation|undefined;
    let latchedBox: Element|null = null;
    let latchedDirection = 0;
    let edgeResetTimer: number|undefined;
    function edge(target:EventTarget|null,delta:number){
      if(reducedMotion()||!delta||!(target instanceof Element)||performance.now()-last<350)return;
      if(!target.closest(".admin-shell,[role=dialog],[role=listbox]"))return;
      let box:Element|null=target;
      while(box && !(box.scrollHeight>box.clientHeight+1 && /auto|scroll/.test(getComputedStyle(box).overflowY)))box=box.parentElement;
      box??=document.scrollingElement;
      if(!box)return;
      const atEdge=delta<0?box.scrollTop<=1:box.scrollTop+box.clientHeight>=box.scrollHeight-1;
      if(!atEdge){if(latchedBox===box){latchedBox=null;latchedDirection=0}return;}
      const direction=delta<0?-1:1;
      // Keep one cue latched to this edge. Repeated wheel/touch events while
      // the scroll position is pinned must not replay the bounce five times.
      if(latchedBox===box && latchedDirection===direction)return;
      latchedBox=box;latchedDirection=direction;
      window.clearTimeout(edgeResetTimer);
      // A new attempt after the user's gesture has gone idle is allowed to
      // cue again; continuous wheel/touch events remain collapsed into one.
      edgeResetTimer=window.setTimeout(()=>{latchedBox=null;latchedDirection=0},520);
      const movable=box===document.scrollingElement?document.querySelector("#admin-main > div"):box.firstElementChild;
      if(!movable)return;
      last=performance.now();motion?.cancel();
      const distance=delta<0?12:-12;
      // A damped rubber-band cue: one full outward spring, a smaller rebound,
      // then a clean settle. The latch above prevents replay while pinned.
      motion=movable.animate([
        {translate:"0 0"},
        {translate:"0 "+distance+"px",offset:.22},
        {translate:"0 "+(-distance*.45)+"px",offset:.52},
        {translate:"0 "+(distance*.14)+"px",offset:.72},
        {translate:"0 0"},
      ],{duration:420,easing:"cubic-bezier(.22,.72,.28,1)"});
    }
    const wheel=(e:WheelEvent)=>{if(!e.ctrlKey)edge(e.target,e.deltaY)};
    const down=(e:TouchEvent)=>{y=e.touches[0]?.clientY??0};
    const move=(e:TouchEvent)=>{const now=e.touches[0]?.clientY??y;if(Math.abs(y-now)>4){edge(e.target,y-now);y=now}};
    window.addEventListener("wheel",wheel,{passive:true});window.addEventListener("touchstart",down,{passive:true});window.addEventListener("touchmove",move,{passive:true});
    return ()=>{motion?.cancel();window.clearTimeout(edgeResetTimer);window.removeEventListener("wheel",wheel);window.removeEventListener("touchstart",down);window.removeEventListener("touchmove",move)};
  },[]);
}
