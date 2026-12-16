"use client";
const periods=["Today","This week","This month"];
import * as Tabs from "@radix-ui/react-tabs";
import {BarChart,Bar,CartesianGrid,ResponsiveContainer,Tooltip,XAxis,YAxis} from "recharts";
import type {TransactionRecord} from "../api";
import {SectionCard} from "../ui";
export function businessDay(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Algiers",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
export function CashChart({rows,signed,period,setPeriod,labels}:{period:string;setPeriod:(value:string)=>void;rows:TransactionRecord[];signed:(r:TransactionRecord)=>number;labels?:{title?:string;today?:string;week?:string;month?:string;chartPeriod?:string;income?:string;expenses?:string}}){
  const copy={title:labels?.title||"Income and expenses",today:labels?.today||"Today",week:labels?.week||"This week",month:labels?.month||"This month",chartPeriod:labels?.chartPeriod||"Chart period",income:labels?.income||"Income",expenses:labels?.expenses||"Expenses"};
  const translatedPeriods=[copy.today,copy.week,copy.month];

  const today=businessDay(), start=new Date(today+"T00:00:00Z");
  if(period==="This month") start.setUTCDate(1);
  if(period==="This week") start.setUTCDate(start.getUTCDate()-(start.getUTCDay()+6)%7);
  const buckets=new Map<string,{date:string;Income:number;Expenses:number}>();
  for(let day=start.toISOString().slice(0,10);day<=today;start.setUTCDate(start.getUTCDate()+1),day=start.toISOString().slice(0,10)){
    buckets.set(day,{date:day.slice(5),Income:0,Expenses:0});
  }
  for(const row of rows){
    const b=buckets.get(row.occurred_on);
    if(b && row.currency==="DZD" && row.status==="SETTLED"){
      const n=signed(row); b[n>=0?"Income":"Expenses"]+=Math.abs(n);
    }
  }
  const data=Array.from(buckets.values());
  return <SectionCard title={copy.title} action={<span className="text-xs text-muted">DZD</span>}>
    <Tabs.Root value={period} onValueChange={setPeriod} className="p-4">
      <Tabs.List aria-label={copy.chartPeriod} className="relative isolate grid w-full max-w-md grid-cols-3 rounded-lg bg-secondary p-1"><span aria-hidden="true" className="admin-tab-indicator" style={{ width: "calc((100% - .5rem) / 3)", translate: (periods.indexOf(period) * 100) + "% 0" }} />{periods.map((p,index)=><Tabs.Trigger key={p} value={p} className="relative z-10 rounded-md px-3 py-2 text-xs text-muted data-[state=active]:text-foreground">{translatedPeriods[index]}</Tabs.Trigger>)}</Tabs.List>
      <p className="my-4 flex gap-5 text-xs"><span><i className="inline-block size-2 rounded-sm bg-accent"/> {copy.income}</span><span><i className="inline-block size-2 rounded-sm bg-muted"/> {copy.expenses}</span></p>
      <div className="h-56 w-full min-w-0"><ResponsiveContainer><BarChart data={data}><CartesianGrid vertical={false} stroke="var(--color-border)"/><XAxis dataKey="date" tick={{fontSize:11,fill:"var(--color-muted)"}}/><YAxis width={55} tick={{fontSize:11,fill:"var(--color-muted)"}}/><Tooltip contentStyle={{background:"var(--color-surface)",borderColor:"var(--color-border)"}}/><Bar dataKey="Income" fill="var(--color-accent)" maxBarSize={36} radius={[3,3,0,0]}/><Bar dataKey="Expenses" fill="var(--color-muted)" maxBarSize={36} radius={[3,3,0,0]}/></BarChart></ResponsiveContainer></div>
    </Tabs.Root></SectionCard>;
}
