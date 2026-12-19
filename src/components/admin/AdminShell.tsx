"use client";

import { useEffect, useState, type ReactNode } from "react";
import {reducedMotion,useElasticScroll} from "./Motion";
import Link from "next/link";
import { ChevronDown, Moon, Sun, LogOut } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import type { AdminSection } from "./data";
import { type AdminUser } from "./api";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { NotificationBell, WorkspaceSearch, useUnreadMessages } from "./WorkspaceTools";
import { Icon } from "./ui";
import { AdminSelect } from "@/components/ui/Select";
import { ToastProvider } from "./Toast";
import { getAdminLocale, adminLocaleNames, adminVocabulary, type AdminLocale } from "@/lib/i18n/admin";

const navGroups = [
  {
    label: "Workspace",
    items: [
      ["dashboard", "Dashboard", "grid"],
      ["projects", "Projects", "folder"],
      ["case-studies", "Case studies", "briefcase"],
      ["services", "Services", "wrench"],
      ["insights", "Insights", "insights"],
      ["client-projects", "Client projects", "folder"],
      ["proposals", "Proposals", "file"],
      ["finance", "Finance", "wallet"],
      ["freelancers", "Freelancers", "users"],
      ["campaigns", "Campaigns", "globe"],
    ] as const,
  },
  {
    label: "Relationships",
    items: [
      ["media", "Media library", "image"],
      ["leads", "Leads", "target"],
      ["requests", "Contact requests", "mail"],
      ["messages","Team messages","users"],
    ] as const,
  },
  {
    label: "Website",
    items: [
      ["website", "Website content", "globe"],
      ["navigation", "Navigation", "layers"],
      ["seo", "SEO", "search"],
    ] as const,
  },
] as const;

export function AdminShell({
  active,
  onNavigate,
  collapsed,
  onToggle,
  newContacts,
  user,
  onLogout,
  navigationPending = false,
  children,
}: {
  active: AdminSection;
  onNavigate: (section: AdminSection) => void;
  collapsed: boolean;
  onToggle: () => void;
  newContacts?: number;
  user: AdminUser | null;
  onLogout: () => void;
  navigationPending?: boolean;
  children: ReactNode;
}) {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "light";
    const stored = window.localStorage.getItem("qodily-theme");
    return stored === "light" || stored === "dark" ? stored : "light";
  });
  const [mobileNav, setMobileNav] = useState<"hidden" | "rail" | "expanded">("hidden");
  const [adminLocale, setAdminLocale] = useState<AdminLocale>(() => typeof window === "undefined" ? "en" : getAdminLocale(window.localStorage.getItem("qodily-admin-locale")));
  const copy = adminVocabulary[adminLocale];
  const compact = mobileNav === "rail" || (collapsed && mobileNav !== "expanded");
  const { count: unreadMessages } = useUnreadMessages(true);


  const visibleNavGroups = navGroups;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  useEffect(() => { document.documentElement.lang = adminLocale; document.documentElement.dir = adminLocale === "ar" ? "rtl" : "ltr"; window.localStorage.setItem("qodily-admin-locale", adminLocale); window.dispatchEvent(new Event("qodily-admin-locale-change")); }, [adminLocale]);



  useElasticScroll();
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let fromRightEdge = false;
    const onStart = (event: TouchEvent) => {
      if (window.innerWidth >= 768 || (event.target instanceof Element && event.target.closest("input, textarea, select, [role=dialog]"))) return;
      startX = event.touches[0]?.clientX ?? 0;
      startY = event.touches[0]?.clientY ?? 0;
      const rtl = document.documentElement.dir === "rtl";
      // Arabic navigation is right-anchored: only a right-edge swipe opens it.
      // LTR keeps the existing anywhere-on-content gesture for backward compatibility.
      // Give mobile users a comfortable edge target; browser chrome and phone
      // bezels make a 24px zone too easy to miss.
      fromRightEdge = startX > window.innerWidth - 96;
      if (rtl && !fromRightEdge) startX = 0;
    };
    const onMove = (event: TouchEvent) => {
      if (window.innerWidth >= 768 || !startX) return;
      const dx = (event.touches[0]?.clientX ?? startX) - startX;
      const dy = Math.abs((event.touches[0]?.clientY ?? startY) - startY);
      if (dy > 42 || Math.abs(dx) < 56) return;
      const opening = fromRightEdge ? dx < 0 : dx > 0;
      if (mobileNav === "hidden" && opening) setMobileNav("rail");
      if (mobileNav === "rail" && opening) setMobileNav("expanded");
      if (mobileNav === "rail" && !opening) setMobileNav("hidden");
      startX = 0;
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    return () => { window.removeEventListener("touchstart", onStart); window.removeEventListener("touchmove", onMove); };
  }, [mobileNav]);

  function toggleNavigation() {
    if (window.innerWidth < 768) {
      setMobileNav((state) => state === "expanded" ? "hidden" : "expanded");
      return;
    }
    onToggle();
  }

  function closeMobileNavigation() {
    if (window.innerWidth < 768) setMobileNav("hidden");
  }
  function toggleTheme(event:React.MouseEvent<HTMLButtonElement>) {
    const rect=event.currentTarget.getBoundingClientRect();
    const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
    const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    function apply(){
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    window.localStorage.setItem("qodily-theme", next);
    }
    if(!document.startViewTransition || reducedMotion()){apply();return}
    const transition=document.startViewTransition(apply);
    void transition.ready.then(()=>document.documentElement.animate([
      {clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${radius}px at ${x}px ${y}px)`}
    ],{duration:520,easing:"cubic-bezier(.2,.7,.2,1)",pseudoElement:"::view-transition-new(root)"})).catch(()=>{});
  }

  return (
    <ToastProvider><div className={`admin-shell relative isolate flex min-h-screen bg-background text-foreground ${collapsed ? "admin-collapsed" : ""}`}>
      <a href="#admin-main" className="admin-skip-link">
        {copy.skipToContent}
      </a>
      {/* Mobile backdrop */}
      {mobileNav !== "hidden" && (
        <button
          type="button"
          className={`fixed inset-0 z-20 cursor-default border-0 md:hidden ${mobileNav === "expanded" ? "bg-background/80 backdrop-blur-sm" : "bg-transparent"}`}
          onClick={closeMobileNavigation}
          aria-label={copy.closeNav}
        />
      )}

      {/* Sidebar — sticky, pinned to viewport height, never stretches with content */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 rtl:left-auto rtl:right-0 md:sticky md:top-0 md:h-screen md:max-h-screen md:self-start flex-none border-r border-border rtl:border-r-0 rtl:border-l bg-secondary flex flex-col transition-all duration-200 overflow-hidden ${
          mobileNav === "hidden" ? (adminLocale === "ar" ? "max-md:translate-x-full" : "max-md:-translate-x-full") : mobileNav === "rail" ? "max-md:translate-x-0 max-md:w-[68px]" : "max-md:translate-x-0 max-md:w-64 shadow-2xl"
        } ${collapsed ? "md:w-[68px]" : "md:w-[255px] md:shadow-none"}`}
      >
        {/* Header / Brand */}
        <div
          className={`flex h-[64px] items-center border-b border-border transition-[padding,flex-direction,gap] duration-180 ${
            compact
              ? "flex-col justify-center gap-1.5 px-2"
              : "justify-between px-[19px]"
          }`}
        >
          <Logo
            showWordmark={!compact}
            markClassName={
              compact
                ? "h-4 w-auto md:h-4 text-foreground"
                : "h-[22px] w-auto md:h-[22px] text-foreground"
            }
          />
          <button
            type="button"
            onClick={toggleNavigation}
            className="inline-flex h-6 w-6 items-center justify-center rounded bg-transparent text-muted hover:text-foreground"
            aria-label={copy.toggleNav}
            title={copy.toggleNav}
          >
            <Icon name="menu" className={compact ? "h-3.5 w-3.5" : "h-[18px] w-[18px]"} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2 py-4">
          <div className="admin-sidebar-scroll-content">
          {visibleNavGroups.map((group) => (
            <div key={group.label} className="mb-4">
              {!compact && (
                <div className="mb-1 h-7 px-2 text-[11px] font-medium text-muted-more">
                  {copy.groups[group.label] || group.label}
                </div>
              )}
              {group.items.map(([id, label, icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onNavigate(id as AdminSection);
                    // Close on mobile after navigation
                    closeMobileNavigation();
                  }}
                  title={compact ? (copy.nav[id] || label) : undefined}
                  aria-current={active === id ? "page" : undefined}
                  className={`w-full flex items-center ${
                    compact ? "justify-center px-0" : "gap-2 px-2"
                  } min-h-10 rounded-md border-0 text-left text-[13px] transition-colors duration-150 ${
                    active === id
                      ? "admin-current bg-surface-elevated text-foreground font-semibold"
                      : "text-muted hover:bg-surface-elevated hover:text-foreground"
                  }`}
                >
                  <Icon name={icon} className="h-4 w-4 shrink-0" />
                  {!compact && <span>{copy.nav[id] || label}</span>}
                  {!compact && id === "requests" && (newContacts ?? 0) > 0 && (
                    <b className="ml-auto rounded-full bg-accent-dim px-1.5 py-0.5 text-[10px] font-medium text-accent-soft">
                      {newContacts}
                    </b>
                  )}
                  {!compact && id === "messages" && unreadMessages > 0 && (
                    <b className="ml-auto rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-medium text-white">
                      {unreadMessages > 99 ? "99+" : unreadMessages}
                    </b>
                  )}
                </button>
              ))}
            </div>
          ))}


          {!compact && (
            <div className="admin-sidebar-note mt-2 rounded-lg border border-border/80 p-3">
              <span className="text-[10px] font-medium text-accent-soft">{copy.todayPulse}</span>
              <p className="mt-1.5 text-xs leading-5 text-foreground-soft">
                {newContacts ? `${newContacts} ${copy.newRequests}` : copy.workspaceClear}
              </p>
              <button
                type="button"
                onClick={() => { onNavigate("requests"); closeMobileNavigation(); }}
                className="mt-2 inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[11px] font-medium text-accent-soft hover:text-foreground"
              >
                {copy.reviewInbox} <Icon name="arrow" className="h-3 w-3" />
              </button>
            </div>
          )}

          <div>
            {!compact && (
              <div className="mb-1 h-7 px-2 text-[11px] font-medium text-muted-more">
                {copy.groups.System}
              </div>
            )}
            {(user?.role === "ADMIN" || user?.role === "FOUNDER") && (
              <button
                type="button"
                onClick={() => {
                  onNavigate("users");
                  closeMobileNavigation();
                }}
                title={compact ? copy.nav.users : undefined}
                aria-current={active === "users" ? "page" : undefined}
                className={`w-full flex items-center ${
                  compact ? "justify-center px-0" : "gap-2 px-2"
                } min-h-10 rounded-md border-0 text-left text-[13px] transition-colors duration-150 ${
                  active === "users"
                    ? "admin-current bg-surface-elevated text-foreground font-semibold"
                    : "text-muted hover:bg-surface-elevated hover:text-foreground"
                }`}
              >
                <Icon name="users" className="h-4 w-4 shrink-0" />
                {!compact && <span>{copy.nav.users}</span>}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onNavigate("settings");
                closeMobileNavigation();
              }}
              title={compact ? copy.nav.settings : undefined}
              aria-current={active === "settings" ? "page" : undefined}
              className={`w-full flex items-center ${
                compact ? "justify-center px-0" : "gap-2 px-2"
              } min-h-10 rounded-md border-0 text-left text-[13px] transition-colors duration-150 ${
                active === "settings"
                  ? "admin-current bg-surface-elevated text-foreground font-semibold"
                  : "text-muted hover:bg-surface-elevated hover:text-foreground"
              }`}
            >
              <Icon name="settings" className="h-4 w-4 shrink-0" />
              {!compact && <span>{copy.nav.settings}</span>}
            </button>
          </div>
          </div>
        </div>

        {/* Footer / User Profile */}
        <div
          className={`flex items-center border-t border-border py-4 transition-[padding,justify-content,gap] duration-180 ${
            compact ? "justify-center px-2" : "gap-2.5 px-3.5"
          }`}
        >
          <div
            className="grid h-[30px] w-[30px] place-items-center rounded-full bg-accent-dim text-[10px] font-bold text-accent-soft shrink-0"
            title={user?.name || "Admin"}
          >
            {(user?.name || "Admin")
              .split(" ")
              .map((p) => p[0])
              .join("")
              .slice(0, 2)}
          </div>
          {!compact && (
            <div className="min-w-0 flex-1">
              <strong className="block truncate text-xs text-foreground" title={user?.name}>
                {user?.name || "Administrator"}
              </strong>
              <span className="block text-[10px] capitalize text-muted">
                {user?.role?.toLowerCase() || "role"}
              </span>
            </div>
          )}
          {!compact && (
            <button
              type="button"
              onClick={onLogout}
              aria-label={copy.signOut}
              className="ml-auto border-0 bg-transparent p-1 text-[10px] text-muted hover:text-foreground"
              title={copy.signOut}
            >
              <LogOut size={16}/>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-[100] isolate flex h-14 items-center justify-between gap-1 border-b border-border bg-background/98 px-3 shadow-[0_1px_0_var(--color-border)] backdrop-blur-xl sm:gap-3 sm:px-4 md:gap-5 md:px-6">
          {navigationPending && <span className="admin-navigation-progress" aria-hidden="true" />}
          <div className="flex min-w-0 flex-1 items-center gap-2 text-[13px] sm:gap-3">
            <button
              type="button"
              onClick={toggleNavigation}
              className="inline-flex md:hidden h-8 w-8 items-center justify-center rounded border border-border bg-surface text-muted hover:text-foreground"
              aria-label={copy.toggleNav}
            >
              <Icon name="menu" className="h-4 w-4" />
            </button>
            <span className="hidden sm:inline text-muted">{copy.controlCenter}</span>
            <span className="hidden sm:inline text-muted-more">/</span>
            <strong className="min-w-0 truncate text-foreground">
              {copy.nav[active] || active}
            </strong>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-3 md:gap-4">
            <Link href="/admin?section=search" className="rounded-md border border-border p-2 sm:hidden" aria-label={copy.searchWorkspace}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg></Link><div className="hidden w-[min(240px,24vw)] sm:block"><WorkspaceSearch/></div>
            <button
              type="button"
              onClick={toggleTheme}
              className="hidden h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-muted transition-colors hover:border-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent-soft min-[420px]:inline-flex"
              aria-label={theme === "dark" ? copy.switchLightMode : copy.switchDarkMode}
              title={theme === "dark" ? copy.switchLightMode : copy.switchDarkMode}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-[11px] text-foreground-soft transition-colors hover:border-accent hover:text-foreground"
            >
              <Icon name="globe" className="h-[13px] w-[13px]" />
              {copy.preview}
              <Icon name="arrow" className="h-[13px] w-[13px] text-accent-soft" />
            </Link>

            <label className="sr-only" htmlFor="admin-language">{copy.language}</label><AdminSelect id="admin-language" value={adminLocale} onChange={(event) => setAdminLocale(getAdminLocale(event.target.value))} className="h-8 min-w-[68px] px-1.5 text-[10px] font-semibold sm:min-w-[82px] sm:px-2" aria-label={copy.language}>{(Object.keys(adminLocaleNames) as AdminLocale[]).map((locale) => <option key={locale} value={locale}>{adminLocaleNames[locale]}</option>)}</AdminSelect><Menu.Root><Menu.Trigger asChild><button
              type="button"
              className="relative inline-flex items-center gap-1.5 rounded-full border border-transparent p-0.5 text-foreground transition-colors hover:border-border focus-visible:ring-2 focus-visible:ring-accent-soft"
              aria-haspopup="menu"
              aria-label={copy.accountSettings}
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-surface text-[11px] font-bold text-foreground shrink-0">
                {(user?.name || "A").split(" ").map((p) => p[0]).join("").slice(0, 2)}
              </span>
              <ChevronDown className={`hidden h-3.5 w-3.5 text-muted sm:block transition-transform `} aria-hidden="true" />
            </button>
            </Menu.Trigger>
            <Menu.Portal><Menu.Content align="end" sideOffset={8} className="z-[130] text-foreground w-56 rounded-xl border border-border bg-surface p-2 shadow-2xl" role="menu">
                <div className="border-b border-border px-3 py-2">
                  <p className="truncate text-xs font-semibold text-foreground">{user?.name || "Administrator"}</p>
                  <p className="truncate text-[10px] text-muted">{user?.email || ""}</p>
                </div>
                <Menu.Item asChild><button type="button" className="mt-1 flex w-full items-center rounded-lg px-3 py-2 text-left text-xs text-muted hover:bg-white/[.05] hover:text-foreground" onClick={() => { onNavigate("settings"); }}>{copy.accountSettings}</button></Menu.Item>
                {(user?.role === "ADMIN" || user?.role === "FOUNDER") && <Menu.Item asChild><button type="button" className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs text-muted hover:bg-white/[.05] hover:text-foreground" onClick={() => { onNavigate("users"); }}>{copy.manageUsers}</button></Menu.Item>}
                <Menu.Item asChild><button type="button" className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs text-error hover:bg-error/10" onClick={onLogout}>{copy.signOut}</button></Menu.Item>
              </Menu.Content></Menu.Portal></Menu.Root><NotificationBell unreadMessages={unreadMessages} notificationCount={unreadMessages + (newContacts ?? 0)}/>
          </div>
        </header>

        <main id="admin-main" tabIndex={-1} className="mx-auto w-full max-w-none px-4 py-6 sm:px-6 md:px-8 md:py-8 flex-1">{children}</main>
      </div>
    </div></ToastProvider>
  );
}

