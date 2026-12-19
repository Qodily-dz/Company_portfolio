"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BellRing,
  CircleAlert,
  FilePlus2,
  FolderOpen,
  Megaphone,
  Inbox,
  RefreshCw,
} from "lucide-react";
import { adminApi, ApiError, type ActivityRecord, type DashboardData } from "../api";
import { EmptyState, Loading, MetricStrip } from "../ui";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Separator } from "@/components/ui/separator";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

const statusTone: Record<string, "warning" | "secondary" | "default" | "success"> = {
  NEW: "warning",
  CONTACTED: "secondary",
  IN_DISCUSSION: "default",
  CLOSED: "success",
};

const projectTone: Record<string, "warning" | "secondary" | "success"> = {
  DRAFT: "secondary",
  IN_PROGRESS: "warning",
  PUBLISHED: "success",
};

function formatDate(value: string, includeYear = false, locale = "en") {
  const dateLocale = locale === "ar" ? "ar-DZ" : locale === "fr" ? "fr-FR" : "en-GB";
  return new Intl.DateTimeFormat(dateLocale, { day: "numeric", month: "short", ...(includeYear ? { year: "numeric" } : {}) }).format(new Date(value));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-DZ", { style: "currency", currency: "DZD", maximumFractionDigits: 0 }).format(value || 0);
}

function TrendChart({ points, formatter = (value: number) => value.toLocaleString(), color = "#29238C", peakLabel = "Peak", noPeriod = "No period", ariaLabel = "Trend chart" }: { points: { label: string; value: number }[]; formatter?: (value: number) => string; color?: string; peakLabel?: string; noPeriod?: string; ariaLabel?: string }) {
  const width = 640;
  const height = 230;
  const padX = 28;
  const padTop = 20;
  const padBottom = 30;
  const chartHeight = height - padTop - padBottom;
  const max = Math.max(...points.map((point) => point.value), 1);
  const coordinates = points.map((point, index) => ({
    ...point,
    x: padX + (index / Math.max(points.length - 1, 1)) * (width - padX * 2),
    y: padTop + chartHeight - (point.value / max) * chartHeight,
  }));
  const line = coordinates.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const area = `${line} L ${coordinates.at(-1)?.x ?? padX} ${height - padBottom} L ${coordinates[0]?.x ?? padX} ${height - padBottom} Z`;

  return (
    <div className="mt-5 min-w-0">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full overflow-visible" role="img" aria-label={ariaLabel}>
        {[0, 0.25, 0.5, 0.75, 1].map((step) => {
          const y = padTop + chartHeight * step;
          return <line key={step} x1={padX} x2={width - padX} y1={y} y2={y} stroke="currentColor" className="text-border/70" strokeDasharray="3 5" />;
        })}
        <path d={area} fill={color} opacity="0.1" />
        <path d={line} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
        {coordinates.map((point) => <g key={point.label}><circle cx={point.x} cy={point.y} r="4" fill={color} stroke="var(--surface)" strokeWidth="3" /><text x={point.x} y={height - 8} textAnchor="middle" className="fill-muted text-[11px]">{point.label}</text></g>)}
      </svg>
      <div className="flex items-center justify-between border-t border-border/70 pt-3 text-[11px] text-muted">
        <span>{peakLabel} {formatter(max)}</span>
        <span>{points.length ? `${points[0].label} – ${points.at(-1)?.label}` : noPeriod}</span>
      </div>
    </div>
  );
}

function DonutChart({ segments, projectsLabel = "Projects", emptyLabel = "No project statuses yet.", ariaLabel = "Project status breakdown", translateLabel = (label) => label }: { segments: { label: string; value: number }[]; projectsLabel?: string; emptyLabel?: string; ariaLabel?: string; translateLabel?: (label: string) => string }) {
  const colors = ["#29238C", "#fbbf24", "#737373", "#a3a3a3", "#d4d4d4"];
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="mt-5 grid items-center gap-6 sm:grid-cols-[150px_minmax(0,1fr)]">
      <div className="relative mx-auto h-36 w-36">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={ariaLabel}>
          <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor" strokeWidth="14" className="text-border/60" />
          {segments.map((segment, index) => {
            const length = total ? (segment.value / total) * circumference : 0;
            const priorLength = segments.slice(0, index).reduce((sum, previous) => sum + (total ? (previous.value / total) * circumference : 0), 0);
            const dashOffset = -priorLength;
            return <circle key={segment.label} cx="60" cy="60" r={radius} fill="none" stroke={colors[index % colors.length]} strokeWidth="14" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={dashOffset} strokeLinecap="butt" />;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-2xl font-semibold tracking-[-0.05em] text-foreground">{total}</p><p className="text-[10px] uppercase tracking-[0.12em] text-muted">{projectsLabel}</p></div></div>
      </div>
      <div className="space-y-3">
        {segments.length === 0 ? <p className="text-sm text-muted">{emptyLabel}</p> : segments.map((segment, index) => <div key={segment.label} className="flex items-center gap-2.5 text-xs"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} /><span className="min-w-0 flex-1 truncate capitalize text-muted">{translateLabel(segment.label)}</span><span className="font-medium tabular-nums text-foreground">{segment.value}</span></div>)}
      </div>
    </div>
  );
}

export default function Overview() {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("dashboard", locale);
  const t = (key: string, fallback: string) => copy.labels[key] || fallback;
  const translateActivity = (value: string) => t(`activity_${value.toLowerCase().replaceAll(" ", "_")}`, value.replaceAll("_", " "));
  const translateEntity = (value: string) => t(`entity_${value.toLowerCase().replaceAll(" ", "_")}`, value.replaceAll("_", " "));
  const translateStatus = (value: string) => {
    const normalized = value.toUpperCase().replaceAll(" ", "_");
    return t(normalized, t(`status_${normalized.toLowerCase()}`, value.replaceAll("_", " ")));
  };
  const [data, setData] = useState<DashboardData | null>(null);
  const [activity, setActivity] = useState<ActivityRecord[]>([]);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    setRefreshing(true);
    try {
      const [response, activityResponse] = await Promise.all([
        adminApi.dashboard(),
        adminApi.activityList().catch(() => null),
      ]);
      setData(response.data);
      if (activityResponse) setActivity(activityResponse.data);
      setError("");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load dashboard.");
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!data && !error) return <Loading label={t("loading", "Loading workspace…")} />;
  if (error && !data) return <EmptyState icon="bell" title={t("loadErrorTitle", "Couldn’t load the dashboard")} body={error} />;
  if (!data) return null;

  const attentionItems = [
    { icon: BellRing, label: t("followUps", "Follow-ups due"), value: data.stats.followUpsDue ?? 0, detail: t("leadsNextAction", "Leads waiting for a next action"), tone: "warning" as const, href: "/admin?section=leads" },
    { icon: Inbox, label: t("newRequests", "New requests"), value: data.stats.newContacts ?? 0, detail: t("freshOpportunities", "Fresh opportunities to review"), tone: "accent" as const, href: "/admin?section=requests" },
    { icon: CircleAlert, label: t("blockedProjects", "Blocked projects"), value: data.stats.blockedProjects ?? 0, detail: t("deliveryAttention", "Delivery work that needs attention"), tone: "danger" as const, href: "/admin?section=client-projects" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex items-start gap-3.5">
          <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border bg-surface text-accent-soft">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="mb-2 text-[11px] font-medium text-accent-soft">{t("commandCenter", "Workspace / Overview")}</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-[-0.04em] text-foreground text-balance">{copy.title}</h1>
              <Badge variant="success" size="xs">{copy.labels.onTrack || "On track"}</Badge>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{copy.description}</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={refreshing} aria-label={t("refresh", "Refresh dashboard")}>
          <RefreshCw className={refreshing ? "animate-spin" : ""} />
          {refreshing ? (copy.labels.refreshing || "Refreshing…") : (copy.labels.refresh || "Refresh")}
        </Button>
      </header>

      <section className="admin-focus-panel relative overflow-hidden rounded-2xl border border-border p-5 md:p-6">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
          <Badge variant="default">{t("focus", "Today’s focus")}</Badge>
            <h2 className="mt-4 text-xl font-semibold tracking-[-0.03em] text-foreground text-balance">{t("focusTitle", "Keep the next action visible.")}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{t("focusBody", "Start with the requests and delivery work that can move Qodily forward today.")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button href="/admin?section=requests" variant="secondary" size="sm">{t("reviewRequests", "Review requests")}</Button>
            <Button href="/admin?section=leads" variant="ghost" size="sm">{t("openLeads", "Open leads")}</Button>
          </div>
        </div>
      </section>

      <MetricStrip items={[
        { label: t("collectedIncome", "Collected income"), value: formatCurrency(data.stats.collectedIncome), caption: t("settledTransactions", "Settled transactions"), tone: "success", featured: true, href: "/admin?section=finance" },
        { label: t("portfolioProjects", "Portfolio projects"), value: data.stats.totalProjects, caption: t("publishedProgress", "Published and in progress"), tone: "accent", href: "/admin?section=projects" },
        { label: t("insights", "Insights"), value: data.stats.totalArticles, caption: t("articlesLibrary", "Articles in the library"), tone: "muted", href: "/admin?section=insights" },
        { label: t("contactRequests", "Contact requests"), value: data.stats.totalContacts, caption: t("allTimeConversations", "All-time conversations"), tone: "accent", href: "/admin?section=requests" },
      ]} />

      <section className="admin-action-rail rounded-2xl border border-border bg-surface p-4 sm:p-5" aria-labelledby="dashboard-quick-actions">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div><h2 id="dashboard-quick-actions" className="text-sm font-semibold text-foreground">{t("quickActions", "Move work forward")}</h2><p className="mt-1 text-xs text-muted">{t("quickActionsBody", "Jump straight to the places where today’s work starts.")}</p></div>
          <span className="text-[10px] font-medium text-accent-soft">{t("controlCenter", "Workspace / Overview")}</span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <QuickAction href="/admin?section=projects" icon={FolderOpen} title={t("openProjects", "Open projects")} body={t("openProjectsBody", "Review portfolio work and publishing status.")} />
          <QuickAction href="/admin/proposals/new" icon={FilePlus2} title={t("newProposal", "New proposal")} body={t("newProposalBody", "Start a client-ready proposal in the editor.")} />
          <QuickAction href="/admin?section=campaigns" icon={Megaphone} title={t("openCampaigns", "Open campaigns")} body={t("openCampaignsBody", "Plan content and keep every channel moving.")} />
          <QuickAction href="/admin?section=requests" icon={Inbox} title={t("reviewInbox", "Review inbox")} body={t("reviewInboxBody", "Turn the next request into a clear action.")} />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(310px,.55fr)]">
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-start justify-between border-b border-border/80">
            <div><CardTitle>{t("contactMomentum", "Contact momentum")}</CardTitle><CardDescription>{t("inbound", "Inbound requests over the last six months.")}</CardDescription></div>
            <Badge variant="secondary" size="xs">{t("liveData", "Live data")}</Badge>
          </CardHeader>
          <CardContent><TrendChart points={data.analytics.contactsTrend} peakLabel={t("peak", "Peak")} noPeriod={t("noPeriod", "No period")} ariaLabel={t("trendChart", "Trend chart")} /></CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border/80"><CardTitle>{t("projectPipeline", "Project pipeline")}</CardTitle><CardDescription>{t("deliveryToday", "Where delivery work sits today.")}</CardDescription></CardHeader>
          <CardContent><DonutChart segments={data.analytics.projectStatus} projectsLabel={copy.labels.projects} emptyLabel={t("noStatuses", "No project statuses yet.")} ariaLabel={t("statusBreakdown", "Project status breakdown")} translateLabel={translateStatus} /></CardContent>
        </Card>
      </section>

      <Card className="overflow-hidden">
        <CardHeader className="flex-row items-start justify-between border-b border-border/80">
          <div><CardTitle>{t("settledIncome", "Settled income")}</CardTitle><CardDescription>{t("settledDescription", "Monthly income recognized from settled transactions.")}</CardDescription></div>
          <span className="text-xs font-medium tabular-nums text-success">{formatCurrency(data.stats.collectedIncome)} {t("total", "total")}</span>
        </CardHeader>
        <CardContent><TrendChart points={data.analytics.incomeTrend} formatter={formatCurrency} color="#168f50" peakLabel={t("peak", "Peak")} noPeriod={t("noPeriod", "No period")} ariaLabel={t("incomeChart", "Income trend chart")} /></CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-start justify-between border-b border-border/80">
            <div><CardTitle>{t("recentRequests", "Recent requests")}</CardTitle><CardDescription>{t("newConversations", "New conversations entering the pipeline.")}</CardDescription></div>
            <Link href="/admin?section=requests" className="inline-flex items-center gap-1 text-xs font-medium text-accent-soft hover:text-foreground">{t("viewAll", "View all")} <span aria-hidden="true">→</span></Link>
          </CardHeader>
          <CardContent className="p-0">
            {data.recentContacts.length === 0 ? <EmptyState icon="mail" title={t("noRequests", "No contact requests yet")} body={t("submittedLeads", "Submitted leads will appear here.")} /> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-sm">
                  <thead><tr className="border-b border-border/80 text-start text-[10px] font-medium text-muted"><th className="px-5 py-3">{t("contact", "Contact")}</th><th className="px-5 py-3">{t("request", "Request")}</th><th className="px-5 py-3">{t("status", "Status")}</th><th className="px-5 py-3 text-end">{t("received", "Received")}</th></tr></thead>
                  <tbody>{data.recentContacts.map((contact) => <tr key={contact.id} className="border-b border-border/60 last:border-0 hover:bg-white/[.025]">
                    <td className="px-5 py-3.5"><span className="block font-medium text-foreground">{contact.name}</span><span className="block max-w-[220px] truncate text-xs text-muted">{contact.email || t("noEmail", "No email")}</span></td>
                    <td className="px-5 py-3.5 text-xs text-muted">{contact.build || t("generalInquiry", "General inquiry")}</td>
                    <td className="px-5 py-3.5"><Badge variant={statusTone[contact.status] ?? "secondary"}>{t(contact.status, contact.status.replaceAll("_", " "))}</Badge></td>
                    <td className="px-5 py-3.5 text-end text-xs text-muted tabular-nums">{formatDate(contact.created_at, false, locale)}</td>
                  </tr>)}</tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>{t("needsAttention", "Needs attention")}</CardTitle><CardDescription>{t("signals", "Signals worth acting on today.")}</CardDescription></CardHeader>
          <CardContent className="space-y-1">
            {attentionItems.map(({ icon: Icon, label, value, detail, tone, href }) => <Link key={label} href={href} className="flex items-center gap-3 rounded-md px-2 py-3 transition-colors hover:bg-white/[.025] focus-visible:ring-2 focus-visible:ring-accent-soft">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${tone === "danger" ? "bg-error/10 text-error" : tone === "warning" ? "bg-warning/10 text-warning" : "bg-accent-dim text-accent-soft"}`}><Icon className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1"><p className="text-sm font-medium text-foreground">{label}</p><p className="truncate text-xs text-muted">{detail}</p></div>
              <span className="text-lg font-semibold tabular-nums text-foreground">{value}</span>
            </Link>)}
            <Separator className="my-2" />
            <div className="flex items-center justify-between px-2 pt-2 text-xs"><span className="text-muted">{t("outstanding", "Outstanding balances")}</span><span className="font-medium text-foreground">{formatCurrency(data.stats.outstandingClientBalances)}</span></div>
            <div className="flex items-center justify-between px-2 pt-2 text-xs"><span className="text-muted">{t("upcomingPayouts", "Upcoming payouts")}</span><span className="font-medium text-foreground">{formatCurrency(data.stats.upcomingPayouts)}</span></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-start justify-between border-b border-border/80">
          <div><CardTitle>{copy.labels.recentActivity}</CardTitle><CardDescription>{t("changes", "Changes made across the workspace.")}</CardDescription></div>
          <span className="text-xs text-muted">{t("lastActions", "Last 10 actions")}</span>
        </CardHeader>
        <CardContent className="p-0">
          {activity.length === 0 ? <EmptyState icon="article" title={t("noActivity", "No activity yet")} body={t("workspaceChanges", "Workspace changes will appear here as your team works.")} /> : <div className="divide-y divide-border/70">{activity.map((item) => <div key={item.id} className="flex items-center gap-3 px-5 py-3.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-dim text-[10px] font-semibold uppercase text-accent-soft">{(item.actor?.name || "S").slice(0, 1)}</span><div className="min-w-0 flex-1"><p className="truncate text-sm text-foreground"><span className="font-medium">{item.actor?.name || t("system", "System")}</span> {translateActivity(item.action)} <span className="text-muted">{translateEntity(item.entity_type)}</span></p><p className="text-xs text-muted">{formatDate(item.created_at, true, locale)}</p></div><span className="hidden rounded-full border border-border px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-muted sm:inline">{translateActivity(item.action)}</span></div>)}</div>}
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="flex-row items-start justify-between border-b border-border/80">
          <div><CardTitle>{t("portfolioPulse", "Portfolio pulse")}</CardTitle><CardDescription>{t("recentWork", "Recent work across the public portfolio.")}</CardDescription></div>
          <Link href="/admin?section=projects" className="inline-flex items-center gap-1 text-xs font-medium text-accent-soft hover:text-foreground">{t("viewAll", "View all")} <span aria-hidden="true">→</span></Link>
        </CardHeader>
        <CardContent className="p-0">
          {data.recentProjects.length === 0 ? <EmptyState icon="folder" title={t("noProjects", "No projects yet")} body={t("createProject", "Create your first project in the Projects area.")} /> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead><tr className="border-b border-border/80 text-start text-[10px] font-medium text-muted"><th className="px-5 py-3">{t("project", "Project")}</th><th className="px-5 py-3">{t("status", "Status")}</th><th className="px-5 py-3">{t("featured", "Featured")}</th><th className="px-5 py-3 text-end">{t("updated", "Updated")}</th></tr></thead>
                <tbody>{data.recentProjects.map((project) => <tr key={project.id} className="border-b border-border/60 last:border-0 hover:bg-white/[.025]">
                  <td className="px-5 py-3.5 font-medium text-foreground">{project.name}</td>
                  <td className="px-5 py-3.5"><Badge variant={projectTone[project.status] ?? "secondary"}>{t(project.status, project.status.replaceAll("_", " "))}</Badge></td>
                  <td className="px-5 py-3.5 text-xs text-muted">{project.featured ? t("featured", "Featured") : "—"}</td>
                  <td className="px-5 py-3.5 text-end text-xs text-muted tabular-nums">{formatDate(project.updated, true, locale)}</td>
                </tr>)}</tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function QuickAction({ href, icon: Icon, title, body }: { href: string; icon: typeof FolderOpen; title: string; body: string }) {
  return <Link href={href} className="group flex min-w-0 items-center gap-3 rounded-xl border border-border/80 bg-background/50 p-3 transition-[border-color,background-color,transform] hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft motion-reduce:transform-none">
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent-dim text-accent-soft"><Icon className="h-4 w-4" aria-hidden="true" /></span>
    <span className="min-w-0 flex-1"><strong className="block truncate text-xs font-semibold text-foreground">{title}</strong><span className="mt-0.5 block line-clamp-2 text-[10px] leading-4 text-muted">{body}</span></span>
    <span className="text-xs text-muted-more transition-transform group-hover:translate-x-0.5" aria-hidden="true">↗</span>
  </Link>;
}
