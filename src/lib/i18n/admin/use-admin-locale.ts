"use client";
import { useEffect, useState } from "react";
import { getAdminLocale, type AdminLocale } from "./index";
export function useAdminLocale(): AdminLocale {
  const [locale, setLocale] = useState<AdminLocale>(() => typeof window === "undefined" ? "en" : getAdminLocale(window.localStorage.getItem("qodily-admin-locale")));
  useEffect(() => { const sync = () => setLocale(getAdminLocale(window.localStorage.getItem("qodily-admin-locale"))); window.addEventListener("qodily-admin-locale-change", sync); return () => window.removeEventListener("qodily-admin-locale-change", sync); }, []);
  return locale;
}
