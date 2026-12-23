"use client";

import { isValidElement, type ReactNode } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { Button as CoreButton, type ButtonProps as CoreButtonProps } from "@/components/ui/Button";
import { Switch } from "@/components/ui/switch";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

const accessibilityCopy = {
  en: { close: "Close panel", metrics: "Workspace metrics", progress: "Project progress", table: "Data table" },
  fr: { close: "Fermer le panneau", metrics: "Indicateurs de l’espace de travail", progress: "Avancement du projet", table: "Tableau de données" },
  ar: { close: "إغلاق اللوحة", metrics: "مؤشرات مساحة العمل", progress: "تقدم المشروع", table: "جدول البيانات" },
};

/* ── Icons ──────────────────────────────────────────── */

const paths: Record<string, string> = {
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  folder: "M3 6h7l2 2h9v10H3z",
  layers: "m4 8 8-4 8 4-8 4-8-4Zm0 4 8 4 8-4M4 16l8 4 8-4",
  briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 12h16M10 12v2h4v-2",
  wrench: "m14.7 6.3 3 3M5 19l7.7-7.7m-1.4-1.4a4 4 0 0 1 5.7-5.7l-2 2 2.4 2.4 2-2a4 4 0 0 1-5.7 5.7l-1.4-1.4L7 19H5v-2Z",
  article: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5",
  insights: "M9 18h6M10 21h4M8 14.5a6 6 0 1 1 8 0c-.8.6-1 1.3-1 2.5H9c0-1.2-.2-1.9-1-2.5ZM12 3v1",
  wallet: "M4 7h16v12H4zM4 7V5h13M16 13h4M17 13h.01",
  users: "M16 20v-1.5a3.5 3.5 0 0 0-7 0V20M12.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12a2.5 2.5 0 0 0 0-5",
  image: "M4 5h16v14H4zM7 15l3-3 2 2 2-3 3 4M8 9h.01",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  search: "m20 20-4-4m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  target: "M12 3v3m0 12v3M3 12h3m12 0h3M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-3a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
  plus: "M12 5v14M5 12h14",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  refresh: "M20 11a8 8 0 1 0 1 4M20 5v6h-6",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "m6 6 12 12M18 6 6 18",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  check: "m5 12 4 4L19 6",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  link: "M10 14a4 4 0 0 0 5.7.5l3-3a4 4 0 1 0-5.7-5.7l-1.4 1.4M14 10a4 4 0 0 0-5.7-.5l-3 3a4 4 0 1 0 5.7 5.7l1.4-1.4",
  settings: "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm0-12v2m0 13v2m9-8h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  edit: "M4 16.5V20h3.5L18 9.5 14.5 6 4 16.5ZM16.5 4a1.4 1.4 0 0 1 2 0l1.5 1.5a1.4 1.4 0 0 1 0 2L18.5 9.5 15 6l1.5-2Z",
  trash: "M5 7h14M10 11v5m4-5v5M9 7V4h6v3m-9 0 1 13h10l1-13",
};

export function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg
      className={cn("h-[17px] w-[17px] shrink-0", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name] ?? paths.grid} />
    </svg>
  );
}

/* ── Button ─────────────────────────────────────────── */

type AdminButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type AdminButtonProps = Omit<CoreButtonProps, "variant" | "size"> & { variant?: AdminButtonVariant };

export function Button({ children, variant = "primary", className, ...props }: AdminButtonProps) {
  const mappedVariant = variant === "primary" ? "default" : variant === "danger" ? "destructive" : variant;
  return <CoreButton variant={mappedVariant} size="sm" className={cn("font-semibold", className)} {...props}>{children}</CoreButton>;
}

/* ── PageHeader ─────────────────────────────────────── */

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="admin-page-header mb-5 flex flex-col items-start gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div className="min-w-0">
        <div className="admin-page-eyebrow mb-2 flex items-center gap-2 text-[11px] font-medium text-muted">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-soft" aria-hidden="true" />
          {eyebrow}
        </div>
        <h1 className="text-[clamp(1.55rem,3vw,2rem)] font-semibold leading-tight tracking-[-0.04em] text-foreground text-balance">
          {title}
        </h1>
        <p className="mt-2 max-w-[68ch] text-sm leading-6 text-muted">{description}</p>
      </div>
      {action && <div className="flex max-w-full flex-wrap items-center gap-2 self-stretch sm:self-auto">{action}</div>}
    </div>
  );
}

/* ── StatusBadge ────────────────────────────────────── */

type Tone = "blue" | "green" | "amber" | "red" | "gray";

const toneStyles: Record<Tone, string> = {
  blue: "text-accent-soft bg-accent-dim",
  green: "text-success bg-success/10",
  amber: "text-warning bg-warning/10",
  red: "text-error bg-error/10",
  gray: "text-muted bg-surface-elevated border border-border",
};

export function StatusBadge({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium",
        toneStyles[tone]
      )}
    >
      <span className="h-[5px] w-[5px] rounded-full bg-current" />
      {children}
    </span>
  );
}

/* ── SectionCard ────────────────────────────────────── */

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "admin-section-card min-w-0 overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_1.5px_rgba(10,10,10,.1)]",
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-[-0.02em] text-foreground">
            {title}
          </h2>
          {description && <p className="mt-1 max-w-[68ch] text-xs leading-5 text-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/* ── Form primitives ────────────────────────────────── */

export const fieldCls =
  "rounded-md border border-border bg-surface px-3 py-[11px] text-[12px] text-foreground outline-none transition-colors focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/25 focus-visible:ring-offset-1 focus-visible:ring-offset-background placeholder:text-muted-more";

export function Field({
  label,
  hint,
  required = false,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  const childRequired = isValidElement(children) && Boolean((children.props as { required?: boolean }).required);
  const isRequired = required || childRequired;
  return (
    <label className={cn("flex flex-col gap-[7px] text-[11px] text-foreground-soft", className)}>
      <span className="flex items-center justify-between">
        <span>{label}{isRequired && <span className="ml-1 text-error" aria-hidden="true">*</span>}</span>
        {hint && <span className="text-[10px] text-muted-more">{hint}</span>}
      </span>
      {children}
      {error && <span role="alert" className="text-[11px] font-medium text-error">{error}</span>}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label = "Toggle setting",
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <Switch
      checked={checked}
      aria-label={label}
      dir="ltr"
      onCheckedChange={onChange}
      className="admin-toggle"
    />
  );
}

export function Drawer({
  open,
  onClose,
  eyebrow,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  eyebrow: string;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const a11y = accessibilityCopy[useAdminLocale()];
  return <Dialog.Root open={open} onOpenChange={next=>{if(!next)onClose()}}>
    <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[105] bg-black/50 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"/>
    <Dialog.Content aria-describedby={undefined} className="admin-drawer fixed inset-y-0 right-0 z-[110] flex w-full max-w-xl flex-col border-l border-border bg-background text-foreground shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right duration-200">
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border bg-surface px-4 py-4 sm:px-6 sm:py-5"><div className="min-w-0"><small className="text-[11px] font-medium text-accent-soft">{eyebrow}</small><Dialog.Title className="mt-1 text-xl font-semibold leading-tight tracking-tight text-balance">{title}</Dialog.Title></div><Dialog.Close aria-label={a11y.close} className="shrink-0 rounded-md border border-border bg-background p-2 text-muted transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft"><Icon name="close"/></Dialog.Close></div>
      <div className="min-h-0 min-w-0 flex flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto overscroll-contain p-4 sm:p-6">{children}</div>{footer && <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border bg-surface px-4 py-3 sm:px-6 sm:py-4">{footer}</footer>}
    </Dialog.Content></Dialog.Portal></Dialog.Root>;
}

export function Loading({
  label = "Loading…",
}: {
  label?: string;
}) {
  return (
    <div className="space-y-4 py-5" role="status" aria-busy="true"><span className="sr-only">{label}</span>
      <div aria-hidden="true" className="admin-skeleton h-6 w-40 rounded-md"/>
      <div aria-hidden="true" className="grid grid-cols-2 gap-3 md:grid-cols-4">{[0,1,2,3].map(i=><div key={i} className="admin-skeleton h-20 rounded-lg"/>)}</div>
      <div aria-hidden="true" className="space-y-3 rounded-lg border border-border p-4">{[0,1,2].map(i=><div key={i} className="admin-skeleton h-5 rounded"/>)}</div>
    </div>
  );
}

export function EmptyState({
  icon = "folder",
  title,
  body,
  action,
}: {
  icon?: string;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-4 my-4 flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-background/60 px-5 py-10 text-center text-muted sm:py-12">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-dim text-accent-soft">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <strong className="text-sm font-semibold text-foreground-soft">{title}</strong>
      <span className="max-w-md text-xs leading-5">{body}</span>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function MetricStrip({
  items,
}: {
  items: Array<{ label: string; value: ReactNode; caption: string; tone?: "accent" | "success" | "warning" | "muted"; featured?: boolean; href?: string }>;
}) {
  const a11y = accessibilityCopy[useAdminLocale()];
  const toneClasses = {
    accent: "border-accent/30 text-accent",
    success: "border-success/30 text-success",
    warning: "border-warning/30 text-warning",
    muted: "border-border text-muted",
  };
  return (
    <div className="admin-metric-strip grid grid-cols-2 gap-4 lg:grid-cols-[minmax(0,1.45fr)_repeat(2,minmax(0,1fr))] lg:grid-rows-2" aria-label={a11y.metrics}>
      {items.map((item) => (
        item.href ? <Link key={item.label} href={item.href} className={cn("group flex min-w-0 items-start justify-between gap-3 p-4 md:p-5", item.featured && "admin-metric-primary col-span-2 row-span-2 flex-col justify-between lg:col-span-1 md:p-6")} aria-label={`${item.label}: ${typeof item.value === "string" ? item.value : item.caption}`}>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-muted group-hover:text-foreground">{item.label}</p>
            <p className={cn("mt-2 max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-semibold tracking-[-0.04em] text-accent tabular-nums", item.featured ? "text-[clamp(1.65rem,5vw,2.5rem)]" : "text-[clamp(1.05rem,5vw,1.5rem)]")} title={`${item.label}: ${typeof item.value === "string" ? item.value : "Open the transaction history for the exact amount"}`}>{item.value}</p>
            <p className="mt-1 text-[10px] text-muted-more">{item.caption}</p>
          </div>
          <span className={cn("grid h-6 min-w-7 shrink-0 place-items-center rounded-md border bg-transparent text-xs transition-transform group-hover:translate-x-0.5", item.featured && "h-8 min-w-8 rounded-lg text-sm", toneClasses[item.tone ?? "muted"])} aria-hidden="true">
            ↗
          </span>
        </Link> : <div key={item.label} className={cn("flex min-w-0 items-start justify-between gap-3 p-4 md:p-5", item.featured && "admin-metric-primary col-span-2 row-span-2 flex-col justify-between lg:col-span-1 md:p-6")}>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-medium text-muted">{item.label}</p>
            <p className={cn("mt-2 max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-semibold tracking-[-0.04em] text-accent tabular-nums", item.featured ? "text-[clamp(1.65rem,5vw,2.5rem)]" : "text-[clamp(1.05rem,5vw,1.5rem)]")} title={`${item.label}: ${typeof item.value === "string" ? item.value : "Open the transaction history for the exact amount"}`}>{item.value}</p>
            <p className="mt-1 text-[10px] text-muted-more">{item.caption}</p>
          </div>
          <span className={cn("grid h-6 min-w-7 shrink-0 place-items-center rounded-md border bg-transparent text-xs", item.featured && "h-8 min-w-8 rounded-lg text-sm", toneClasses[item.tone ?? "muted"])} aria-hidden="true">↗</span>
        </div>
      ))}
    </div>
  );
}

export function FilterBar({
  search,
  onSearchChange,
  placeholder = "Search…",
  children,
}: {
  search?: string;
  onSearchChange?: (value: string) => void;
  placeholder?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 border-b border-border bg-secondary p-4 sm:flex-row sm:items-center">
      {onSearchChange && (
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-muted focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/10">
          <Icon name="search" className="h-3.5 w-3.5" />
          <input
            name="table-search"
            autoComplete="off"
            value={search ?? ""}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={placeholder}
            aria-label={placeholder.replace(/…$/, "")}
            className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-more"
          />
        </label>
      )}
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const a11y = accessibilityCopy[useAdminLocale()];
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className="flex items-center gap-2"
      role="progressbar"
      aria-label={a11y.progress}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
        <div className="h-full rounded-full bg-accent-soft transition-[width] duration-200" style={{ width: `${clamped}%` }} />
      </div>
      <span className="text-xs tabular-nums text-muted">{clamped}%</span>
    </div>
  );
}

export function TableShell({
  headers,
  children,
}: {
  headers: string[];
  children: ReactNode;
}) {
  const a11y = accessibilityCopy[useAdminLocale()];
  return (
    <div className="admin-table-scroll overflow-x-auto overscroll-x-contain" role="region" aria-label={a11y.table} tabIndex={0}>
      <table className="admin-data-table w-full min-w-[760px] border-collapse" aria-label={a11y.table}>
        <thead>
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                className="border-b border-border px-[19px] py-3 text-start text-[10px] font-medium text-muted whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
