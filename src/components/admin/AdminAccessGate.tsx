"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminUser } from "./api";
import { LoginScreen } from "./LoginScreen";

export function AdminAccessGate({ children }: { children: React.ReactNode }) {
  const user = useAdminUser();
  const router = useRouter();
  useEffect(() => {
    if (user?.role === "EDITOR") router.replace("/editor-dashboard");
    if (user?.role === "FREELANCER") router.replace("/freelancer-dashboard");
  }, [router, user?.role]);

  if (!user) return <LoginScreen onSuccess={() => {}} />;
  if (user.role !== "ADMIN") return <div className="grid min-h-screen place-items-center bg-background text-sm text-muted" aria-live="polite">Loading workspace…</div>;
  return children;
}
