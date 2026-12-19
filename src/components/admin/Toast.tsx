"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, Info, WifiOff, X } from "lucide-react";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

export type AdminToastKind = "success" | "error" | "connection" | "info";
export type AdminToastDetail = { kind: AdminToastKind; message?: string };

const EVENT_NAME = "qodily-admin-toast";

export function emitAdminToast(detail: AdminToastDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<AdminToastDetail>(EVENT_NAME, { detail }));
}

const copy = {
  en: { success: "Completed", error: "Something went wrong", connection: "Connection problem", info: "Information", close: "Dismiss" },
  fr: { success: "Terminé", error: "Une erreur est survenue", connection: "Problème de connexion", info: "Information", close: "Fermer" },
  ar: { success: "تمت العملية", error: "حدث خطأ", connection: "مشكلة في الاتصال", info: "معلومة", close: "إغلاق" },
} as const;

const icons = {
  success: CheckCircle2,
  error: CircleAlert,
  connection: WifiOff,
  info: Info,
} as const;

const tone = {
  success: "border-success/30 bg-success/10 text-success",
  error: "border-error/30 bg-error/10 text-error",
  connection: "border-warning/30 bg-warning/10 text-warning",
  info: "border-accent/30 bg-accent-dim text-accent-soft",
} as const;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const locale = useAdminLocale();
  const [toasts, setToasts] = useState<Array<AdminToastDetail & { id: number }>>([]);

  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<AdminToastDetail>).detail;
      if (!detail?.kind) return;
      const id = Date.now() + Math.random();
      setToasts((current) => [...current.slice(-3), { ...detail, id }]);
      window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 5000);
    };
    window.addEventListener(EVENT_NAME, onToast);
    return () => window.removeEventListener(EVENT_NAME, onToast);
  }, []);

  const labels = copy[locale] || copy.en;
  return (
    <>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[300] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => {
          const Icon = icons[toast.kind];
          return (
            <div key={toast.id} role={toast.kind === "success" || toast.kind === "info" ? "status" : "alert"} className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur data-[state=open]:animate-in ${tone[toast.kind]}`}>
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">{labels[toast.kind]}</p>
                {toast.message && <p className="mt-0.5 break-words text-[11px] leading-4 text-foreground/75">{toast.message}</p>}
              </div>
              <button type="button" className="rounded-md p-1 text-current/60 transition-colors hover:bg-background/40 hover:text-current" onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} aria-label={labels.close}>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
