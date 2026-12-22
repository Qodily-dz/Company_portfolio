"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi, getStoredToken, storeSession } from "./api";

export function VerifiedSessionGate({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"checking" | "ready" | "error">("checking");
  const verify = useCallback(async (foreground = true) => {
    const token = getStoredToken();
    if (!token) { setState("ready"); return; }
    if (foreground) setState("checking");
    try {
      const result = await adminApi.me();
      storeSession(token, result.data);
      const config = await adminApi.publicPreferences().catch(() => null);
      if (config?.data) {
        try {
          const current = JSON.parse(window.localStorage.getItem("qodily-admin-preferences") || "{}");
          window.localStorage.setItem("qodily-admin-preferences", JSON.stringify({ ...current, timezone: config.data.time_zone || current.timezone, weekend: config.data.weekend_days || current.weekend, dateFormat: config.data.date_format || current.dateFormat }));
          window.dispatchEvent(new Event("qodily-admin-preferences-change"));
        } catch { /* A blocked storage device keeps its built-in defaults. */ }
      }
      setState("ready");
    } catch {
      setState(getStoredToken() ? "error" : "ready");
    }
  }, []);
  useEffect(() => { const timer = window.setTimeout(() => { void verify(); }, 0); return () => window.clearTimeout(timer); }, [verify]);
  useEffect(() => {
    const onFocus = () => { if (getStoredToken()) void verify(false); };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [verify]);

  if (state === "checking") return <div className="grid min-h-screen place-items-center bg-background text-sm text-muted" aria-live="polite">Checking account access…</div>;
  if (state === "error") return <div className="grid min-h-screen place-items-center bg-background p-5 text-center text-sm text-foreground"><div><p>Account access could not be checked.</p><button type="button" className="mt-4 rounded-lg bg-accent px-4 py-2 text-white" onClick={() => void verify()}>Retry</button></div></div>;
  return children;
}
