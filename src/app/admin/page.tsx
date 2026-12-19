"use client";

import { Suspense, useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { LoginScreen } from "@/components/admin/LoginScreen";
import { adminApi, getStoredToken, storeSession, useAdminUser } from "@/components/admin/api";
import type { AdminSection } from "@/components/admin/data";
import Overview from "@/components/admin/sections/Overview";
import Projects from "@/components/admin/sections/Projects";
import Services from "@/components/admin/sections/Services";
import Insights from "@/components/admin/sections/Insights";
import TeamMessages from "@/components/admin/sections/TeamMessages";
import {Notifications, WorkspaceSearch} from "@/components/admin/WorkspaceTools";
import Messages from "@/components/admin/sections/Messages";
import Media from "@/components/admin/sections/Media";
import Website from "@/components/admin/sections/Website";
import Navigation from "@/components/admin/sections/Navigation";
import Seo from "@/components/admin/sections/Seo";
import Users from "@/components/admin/sections/Users";
import Settings from "@/components/admin/sections/Settings";
import Leads from "@/components/admin/sections/Leads";
import Finance from "@/components/admin/sections/Finance";
import Freelancers from "@/components/admin/sections/Freelancers";
import Campaigns from "@/components/admin/sections/Campaigns";
import ClientProjects from "@/components/admin/sections/ClientProjects";
import Proposals from "@/components/admin/sections/Proposals";

const adminSections: AdminSection[] = [
  "dashboard", "projects", "case-studies", "services", "insights", "media", "messages","requests","search","notifications",
  "leads", "client-projects", "proposals", "finance", "freelancers", "campaigns", "website", "navigation",
  "seo", "users", "settings",
];

function isAdminSection(value: string | null): value is AdminSection {
  return Boolean(value && adminSections.includes(value as AdminSection));
}

function AdminPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useAdminUser();
  const [activeState, setActiveState] = useState<AdminSection>(() => {
    if (typeof window === "undefined") return "dashboard";
    const section = new URLSearchParams(window.location.search).get("section");
    return isAdminSection(section) ? section : "dashboard";
  });
  const [collapsed, setCollapsed] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const [newContacts, setNewContacts] = useState<number | undefined>(undefined);
  const [isNavigating, startNavigation] = useTransition();

  const querySection = searchParams.get("section");
  const active = isAdminSection(querySection) ? querySection : activeState;

  useEffect(() => {
    if (getStoredToken()) {
      adminApi
        .dashboard()
        .then((r) => setNewContacts(r.data.stats.newContacts))
        .catch(() => {});
    }
  }, [user]);

  function navigate(section: AdminSection) {
    setActiveState(section);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("find"); params.delete("q"); params.set("section", section);
    startNavigation(() => router.replace(`/admin?${params.toString()}`));
  }

  async function logout() {
    await adminApi.logout();
    storeSession(null, null);
  }

  if (!user) {
    return <LoginScreen onSuccess={() => {}} />;
  }

  return (
    <AdminShell
      active={active}
      onNavigate={navigate}
      collapsed={collapsed}
      onToggle={() => setCollapsed((v) => !v)}
      newContacts={newContacts}
      user={user}
      onLogout={logout}
      navigationPending={isNavigating}
    >
      <div key={active+":"+searchParams.toString()}>{active === "dashboard" && <Overview />}
      {active === "projects" && <Projects mode="projects" />}
      {active === "case-studies" && <Projects mode="case-studies" />}
      {active === "services" && <Services />}
      {active === "insights" && <Insights />}
      {active === "client-projects" && <ClientProjects />}
      {active === "proposals" && <Proposals />}
      {active === "finance" && <Finance />}
      {active === "freelancers" && <Freelancers />}
      {active === "campaigns" && <Campaigns />}
      {active === "leads" && <Leads />}
      {active === "messages" && <TeamMessages />}
      {active === "requests" && <Messages />}
      {active === "search" && <WorkspaceSearch page/>}
      {active === "notifications" && <Notifications/>}
      {active === "media" && <Media />}
      {active === "website" && <Website />}
      {active === "navigation" && <Navigation />}
      {active === "seo" && <Seo />}
      {active === "users" && (user?.role === "ADMIN" || user?.role === "FOUNDER") && <Users />}
      {active === "settings" && <Settings onLogout={logout} />}
      </div>
    </AdminShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-background text-sm text-muted">Loading workspace…</div>}>
      <AdminPageContent />
    </Suspense>
  );
}

