"use client";

import { Suspense, useEffect, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminSectionBoundary } from "@/components/admin/AdminSectionBoundary";
import { LoginScreen } from "@/components/admin/LoginScreen";
import { adminApi, getStoredToken, storeSession, useAdminUser } from "@/components/admin/api";
import type { AdminSection } from "@/components/admin/data";
import { Loading } from "@/components/admin/ui";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

function SectionLoading() {
  const locale = useAdminLocale();
  const labels = { en: "Loading section…", fr: "Chargement de la section…", ar: "جارٍ تحميل القسم…" };
  return <Loading label={labels[locale]} />;
}
const sectionLoading = () => <SectionLoading />;
const Overview = dynamic(() => import("@/components/admin/sections/Overview"), { loading: sectionLoading });
const Projects = dynamic(() => import("@/components/admin/sections/Projects"), { loading: sectionLoading });
const Services = dynamic(() => import("@/components/admin/sections/Services"), { loading: sectionLoading });
const Insights = dynamic(() => import("@/components/admin/sections/Insights"), { loading: sectionLoading });
const TeamMessages = dynamic(() => import("@/components/admin/sections/TeamMessages"), { loading: sectionLoading });
const Messages = dynamic(() => import("@/components/admin/sections/Messages"), { loading: sectionLoading });
const Media = dynamic(() => import("@/components/admin/sections/Media"), { loading: sectionLoading });
const Website = dynamic(() => import("@/components/admin/sections/Website"), { loading: sectionLoading });
const Navigation = dynamic(() => import("@/components/admin/sections/Navigation"), { loading: sectionLoading });
const Seo = dynamic(() => import("@/components/admin/sections/Seo"), { loading: sectionLoading });
const Users = dynamic(() => import("@/components/admin/sections/Users"), { loading: sectionLoading });
const Settings = dynamic(() => import("@/components/admin/sections/Settings"), { loading: sectionLoading });
const Leads = dynamic(() => import("@/components/admin/sections/Leads"), { loading: sectionLoading });
const Finance = dynamic(() => import("@/components/admin/sections/Finance"), { loading: sectionLoading });
const Freelancers = dynamic(() => import("@/components/admin/sections/Freelancers"), { loading: sectionLoading });
const Campaigns = dynamic(() => import("@/components/admin/sections/Campaigns"), { loading: sectionLoading });
const ClientProjects = dynamic(() => import("@/components/admin/sections/ClientProjects"), { loading: sectionLoading });
const Proposals = dynamic(() => import("@/components/admin/sections/Proposals"), { loading: sectionLoading });
const Notifications = dynamic(() => import("@/components/admin/WorkspaceTools").then((module) => module.Notifications), { loading: sectionLoading });
const WorkspaceSearch = dynamic(() => import("@/components/admin/WorkspaceTools").then((module) => module.WorkspaceSearch), { loading: sectionLoading });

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
  const [pendingSection, setPendingSection] = useState<{ from: string | null; to: AdminSection } | null>(null);
  const [collapsed, setCollapsed] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const [newContacts, setNewContacts] = useState<number | undefined>(undefined);
  const [isNavigating, startNavigation] = useTransition();

  useEffect(() => {
    if (user?.role === "EDITOR") router.replace("/editor-dashboard");
    if (user?.role === "FREELANCER") router.replace("/freelancer-dashboard");
  }, [router, user?.role]);

  const querySection = searchParams.get("section");
  const active = pendingSection?.from === querySection
    ? pendingSection.to
    : isAdminSection(querySection) ? querySection : "dashboard";

  useEffect(() => {
    if (user?.role === "ADMIN" && getStoredToken()) {
      adminApi
        .dashboard()
        .then((r) => setNewContacts(r.data.stats.newContacts))
        .catch(() => {});
    }
  }, [user]);

  function navigate(section: AdminSection) {
    setPendingSection({ from: querySection, to: section });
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

  if (user.role !== "ADMIN") return <SectionLoading />;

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
      <AdminSectionBoundary key={active}><div>{active === "dashboard" && <Overview />}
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
      {active === "users" && <Users />}
      {active === "settings" && <Settings onLogout={logout} />}
      </div></AdminSectionBoundary>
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

