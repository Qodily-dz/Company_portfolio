"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../ui";

export default function ProjectActionDrawer({
  open,
  title,
  description,
  closeLabel,
  children,
  onClose,
  dir = "ltr",
}: {
  open: boolean;
  title: string;
  description?: string;
  closeLabel: string;
  children: ReactNode;
  onClose: () => void;
  dir?: "ltr" | "rtl";
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[130]" role="dialog" aria-modal="true" aria-label={title} dir={dir}>
      <button type="button" aria-label={closeLabel} onClick={onClose} className="absolute inset-0 bg-black/40" />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-border bg-surface shadow-2xl rtl:left-0 rtl:right-auto">
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            {description ? <p className="mt-1 text-xs leading-5 text-muted">{description}</p> : null}
          </div>
          <Button type="button" variant="ghost" onClick={onClose} aria-label={closeLabel} title={closeLabel}>
            <X size={16} />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  );
}
