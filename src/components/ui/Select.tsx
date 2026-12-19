"use client";
import {Children,isValidElement,type ReactNode} from "react";
import * as Primitive from "@radix-ui/react-select";
import {Check,ChevronDown} from "lucide-react";
const empty="__empty_option__";
type Props={children:ReactNode;value?:string|number;defaultValue?:string;name?:string;id?:string;required?:boolean;disabled?:boolean;className?:string;"aria-label"?:string;onChange?:(event:{target:{value:string}})=>void};
export function AdminSelect({children,value,defaultValue,onChange,className,id,"aria-label":label,...props}:Props){
 return <Primitive.Root {...props} value={value===undefined?undefined:String(value)||empty} defaultValue={defaultValue} onValueChange={v=>onChange?.({target:{value:v===empty?"":v}})}>
  <Primitive.Trigger id={id} aria-label={label} className={className+" flex min-w-0 items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 text-foreground"}><Primitive.Value/><Primitive.Icon><ChevronDown size={14}/></Primitive.Icon></Primitive.Trigger>
  <Primitive.Portal><Primitive.Content position="popper" sideOffset={4} className="z-[200] max-h-[min(18rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-surface text-foreground shadow-lg"><Primitive.Viewport className="p-1">{Children.toArray(children).map(child=>{
   if(!isValidElement<{value?:string|number;disabled?:boolean;children:ReactNode}>(child))return null;
   const v=String(child.props.value??child.props.children)||empty;
   return <Primitive.Item key={v} value={v} disabled={child.props.disabled} className="relative cursor-default rounded-sm py-2 pl-7 pr-3 text-xs outline-none data-[highlighted]:bg-secondary"><Primitive.ItemIndicator className="absolute left-2"><Check size={12}/></Primitive.ItemIndicator><Primitive.ItemText>{child.props.children}</Primitive.ItemText></Primitive.Item>;
  })}</Primitive.Viewport></Primitive.Content></Primitive.Portal>
 </Primitive.Root>
}

import { forwardRef } from "react";
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, invalid, children, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            "h-11 w-full appearance-none rounded-md border bg-surface px-4 pr-10 text-sm text-foreground",
            "transition-all duration-200 cursor-pointer",
            "border-border focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30",
            invalid && "border-error focus:border-error focus:ring-error/30",
            "disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          aria-invalid={invalid || undefined}
          {...props}
        >
          {children}
        </select>
        <svg
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    );
  }
);

Select.displayName = "Select";
