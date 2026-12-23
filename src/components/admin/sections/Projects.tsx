"use client";
import {confirmHold} from "../Motion";
import {AdminSelect} from "@/components/ui/Select";

import { useEffect, useMemo, useRef, useState } from "react";
import { Grid2X2, ImagePlus, List, LoaderCircle, Search, Upload, X } from "lucide-react";
import { adminApi, ApiError, type ProjectRecord, type GalleryImage, type ProjectTranslation } from "../api";
import {
  Button,
  Icon,
  PageHeader,
  StatusBadge,
  SectionCard,
  Field,
  Toggle,
  Drawer,
  Loading,
  EmptyState,
  TableShell,
  fieldCls,
} from "../ui";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

const LOCALES = ["en", "fr", "ar"] as const;
type Locale = (typeof LOCALES)[number];

const emptyLoc: ProjectTranslation = {
  title: "",
  category: "",
  short: "",
  summary: "",
  problem: "",
  solution: "",
  approach: "",
  architecture: "",
  design: "",
  product: "",
  outcome: "",
};

const locLabels: Record<Locale, string> = { en: "English", fr: "Français", ar: "العربية" };

type Draft = {
  slug: string;
  client: string;
  status: "DRAFT" | "IN_PROGRESS" | "PUBLISHED";
  featured: boolean;
  order: number;
  accentA: string;
  accentB: string;
  span: string;
  category: string;
  technologies: string;
  gallery: GalleryImage[];
  locale: Locale;
  locales: Record<Locale, ProjectTranslation>;
};

function blankDraft(): Draft {
  return {
    slug: "",
    client: "",
    status: "DRAFT",
    featured: false,
    order: 0,
    accentA: "#0A5563",
    accentB: "#0E7C8B",
    span: "col-span-1",
    category: "",
    technologies: "",
    gallery: [],
    locale: "en",
    locales: { en: { ...emptyLoc }, fr: { ...emptyLoc }, ar: { ...emptyLoc } },
  };
}

function buildPayload(d: Draft) {
  const translations = Object.fromEntries(
    LOCALES.map((loc) => [loc, { ...d.locales[loc], category: d.category }])
  );
  return {
    slug: d.slug.trim().toLowerCase(),
    category: d.category,
    short: d.locales.en.short,
    summary: d.locales.en.summary,
    problem: d.locales.en.problem,
    solution: d.locales.en.solution,
    approach: d.locales.en.approach,
    architecture: d.locales.en.architecture,
    design: d.locales.en.design,
    product: d.locales.en.product,
    outcome: d.locales.en.outcome,
    gallery: d.gallery,
    accentA: d.accentA,
    accentB: d.accentB,
    span: d.span,
    client: d.client,
    status: d.status,
    featured: d.featured,
    order: d.order,
    translations,
    technologies: d.technologies.split(",").map((s) => s.trim()).filter(Boolean),
  };
}

function normalizeSlug(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function apiFieldErrors(message: string): Record<string, string> {
  try {
    const parsed = JSON.parse(message) as { fieldErrors?: Record<string, string[]> };
    return Object.fromEntries(Object.entries(parsed.fieldErrors || {}).map(([key, values]) => [key, values[0] || "Invalid value"]));
  } catch {
    return {};
  }
}

const statusTone = { DRAFT: "gray", IN_PROGRESS: "amber", PUBLISHED: "green" } as const;
const caseParts = ["problem", "solution", "design", "architecture", "product", "outcome"] as const;

export default function Projects({ mode }: { mode: "projects" | "case-studies" }) {
  const locale = useAdminLocale();
  const projectCopy = getAdminPageCopy(mode === "case-studies" ? "case-studies" : "projects", locale);
  const pt = (key: string, fallback: string) => projectCopy.labels[key] || fallback;
  const [rows, setRows] = useState<ProjectRecord[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | Draft["status"]>("ALL");
  const [view, setView] = useState<"cards" | "table">("cards");

  async function load() {
    try {
      const r = await adminApi.projectsList();
      setError("");
      setRows(r.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load projects.");
    }
  }

  useEffect(() => {
    adminApi
      .projectsList()
      .then((r) => {
        setError("");
        setRows(r.data);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load projects."));
  }, []);

  const completeness = useMemo(() => {
    if (!rows) return new Map<string, number>();
    const map = new Map<string, number>();
    for (const p of rows) {
      const t = p.translations?.en ?? {};
      const filled = caseParts.filter((k) => (t[k as keyof typeof t] || "").toString().trim().length > 0);
      let score = Math.round((filled.length / caseParts.length) * 100);
      if (Array.isArray(p.gallery) && p.gallery.length > 0) score = Math.min(100, score + 5);
      map.set(p.id, score);
    }
    return map;
  }, [rows]);

  const filteredRows = useMemo(() => {
    if (!rows) return [];
    const needle = query.trim().toLowerCase();
    return rows.filter((project) => {
      const name = project.translations?.en?.title || project.slug;
      const matchesStatus = statusFilter === "ALL" || project.status === statusFilter;
      const matchesQuery = !needle || [name, project.slug, project.client, project.translations?.en?.category].some((value) => (value || "").toLowerCase().includes(needle));
      return matchesStatus && matchesQuery;
    });
  }, [query, rows, statusFilter]);

  const statusCounts = useMemo(() => ({
    all: rows?.length || 0,
    published: rows?.filter((project) => project.status === "PUBLISHED").length || 0,
    progress: rows?.filter((project) => project.status === "IN_PROGRESS").length || 0,
    draft: rows?.filter((project) => project.status === "DRAFT").length || 0,
  }), [rows]);

  const readinessStats = useMemo(() => ({
    ready: rows?.filter((project) => (completeness.get(project.id) || 0) >= 100).length || 0,
    needsWork: rows?.filter((project) => (completeness.get(project.id) || 0) < 100).length || 0,
    translated: rows?.filter((project) => Boolean(project.translations?.fr?.title && project.translations?.ar?.title)).length || 0,
  }), [completeness, rows]);

  function openCreate() {
    setEditingId(null);
    setFieldErrors({});
    setDraft(blankDraft());
  }

  function openEdit(p: ProjectRecord) {
    setEditingId(p.id);
    setFieldErrors({});
    const en = p.translations?.en ?? emptyLoc;
    setDraft({
      slug: p.slug,
      client: p.client || "",
      status: p.status,
      featured: p.featured,
      order: p.order,
      accentA: p.accentA,
      accentB: p.accentB,
      span: p.span,
      category: p.translations?.en?.category || "",
      technologies: (p.technologies || []).join(", "),
      gallery: Array.isArray(p.gallery) ? p.gallery : [],
      locale: "en",
      locales: {
        en: { ...emptyLoc, ...en },
        fr: { ...emptyLoc, ...(p.translations?.fr ?? {}) },
        ar: { ...emptyLoc, ...(p.translations?.ar ?? {}) },
      },
    });
  }

  async function save() {
    if (!draft) return;
    const slug = normalizeSlug(draft.slug);
    const nextErrors: Record<string, string> = {};
    if (!slug) nextErrors.slug = pt("slugRequired", "Slug is required.");
    if (!draft.category.trim()) nextErrors.category = pt("categoryRequired", "Category is required.");
    if (!draft.locales.en.title.trim()) nextErrors.title = pt("titleRequired", "English title is required.");
    for (const field of ["short", "summary", "problem", "solution", "design", "product", "outcome"] as const) {
      if (!draft.locales.en[field].trim()) nextErrors[field] = pt(`${field}Required`, `${field[0].toUpperCase()}${field.slice(1)} is required.`);
    }
    if (Object.keys(nextErrors).length) {
      setFieldErrors(nextErrors);
      setError("");
      return;
    }
    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      const payload = buildPayload({ ...draft, slug });
      if (editingId) await adminApi.projectUpdate(editingId, payload);
      else await adminApi.projectCreate(payload);
      setDraft(null);
      await load();
    } catch (e) {
      if (e instanceof ApiError) {
        const parsed = apiFieldErrors(e.message);
        setFieldErrors(parsed);
        setError(Object.keys(parsed).length ? "Please fix the highlighted fields." : e.message);
      } else setError("Failed to save project.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(p: ProjectRecord) {
    if (!await confirmHold(`Delete “${p.slug}”? This cannot be undone.`)) return;
    try {
      await adminApi.projectDelete(p.id);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to delete project.");
    }
  }

  function preview(p: ProjectRecord) {
    window.open(`${window.location.origin}/en/work/${p.slug}`, "_blank", "noopener");
  }

  function statusLabel(status: ProjectRecord["status"]) {
    return pt(status === "IN_PROGRESS" ? "inProgress" : status.toLowerCase(), status.replaceAll("_", " "));
  }

  async function toggleFeatured(p: ProjectRecord, next: boolean) {
    try {
      await adminApi.projectSetFeatured(p.id, next);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to update.");
    }
  }

  if (!rows) {
    return error ? (
        <SectionCard title={mode === "case-studies" ? pt("caseStudies", "Case studies") : pt("projects", "Projects")}>
        <EmptyState icon="folder" title={pt("loadError", "Couldn’t load projects")} body={error} />
      </SectionCard>
    ) : (
      <Loading label={pt("loading", "Loading projects…")} />
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={mode === "case-studies" ? pt("caseStudies", "Case studies") : pt("portfolio", "Portfolio")}
        title={mode === "case-studies" ? pt("caseStudies", "Project case studies") : pt("projects", "Projects")}
        description={
          mode === "case-studies"
            ? pt("caseDescription", "Each project pairs with a full case study — challenge, solution, design, architecture, product and results.")
            : pt("projectDescription", "Manage the work you showcase on the portfolio — content, translations, order and featured picks.")
        }
        action={
          <Button onClick={openCreate}>
            <Icon name="plus" />
            {mode === "case-studies" ? pt("newCaseStudy", "New case study") : pt("newProject", "New project")}
          </Button>
        }
      />

      {mode === "case-studies" && <section className="case-study-command rounded-2xl border border-border bg-surface p-4 sm:p-5" aria-labelledby="case-study-command-title"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-[10px] font-medium uppercase tracking-[.12em] text-accent-soft">{pt("caseWorkspace", "Editorial workspace")}</p><h2 id="case-study-command-title" className="mt-1 text-lg font-semibold tracking-[-.03em] text-foreground">{pt("caseWorkspaceTitle", "Turn delivery into a story worth showing.")}</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-muted">{pt("caseWorkspaceBody", "Use each case study to explain the challenge, the decisions, and the result—not just the final screenshot.")}</p></div><div className="grid grid-cols-3 gap-2 lg:min-w-[330px]"><CaseStat value={readinessStats.ready} label={pt("readyToPublish", "Ready")} tone="success" /><CaseStat value={readinessStats.needsWork} label={pt("needsWork", "Needs work")} tone="warning" /><CaseStat value={readinessStats.translated} label={pt("translated", "Tri-lingual")} tone="accent" /></div></div></section>}

      {error && (
        <div className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>
      )}

      {rows.length === 0 ? (
        <SectionCard title={mode === "case-studies" ? pt("caseStudies", "Case studies") : pt("projects", "Projects")}>
        <EmptyState icon="folder" title={pt("nothing", "Nothing here yet")} body={pt("createFirst", "Create your first project to get started.")} action={<Button onClick={openCreate}><Icon name="plus" />{mode === "case-studies" ? pt("newCaseStudy", "New case study") : pt("newProject", "New project")}</Button>} />
        </SectionCard>
      ) : (
        <SectionCard
          title={`${filteredRows.length} ${filteredRows.length === 1 ? pt("record", "record") : pt("records", "records")}`}
          action={
            <button className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-[11px] text-muted transition-colors hover:border-accent/50 hover:text-foreground" onClick={load}>
              <Icon name="refresh" className="h-3.5 w-3.5" />{pt("refresh", "Refresh")}
            </button>
          }
        >
          <div className="border-b border-border bg-secondary/45 p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-muted focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/15"><Search size={14} aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={pt("search", "Search projects…")} aria-label={pt("search", "Search projects…")} className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-more" /></label>
              <div className="flex flex-wrap items-center gap-2">
                <AdminSelect className={`${fieldCls} h-9 min-w-[135px] py-2`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} aria-label={pt("filterStatus", "Filter by status")}><option value="ALL">{pt("allStatuses", "All statuses")}</option><option value="PUBLISHED">{pt("published", "Published")}</option><option value="IN_PROGRESS">{pt("inProgress", "In progress")}</option><option value="DRAFT">{pt("draft", "Draft")}</option></AdminSelect>
                <div className="flex rounded-lg border border-border bg-surface p-1" role="group" aria-label={pt("view", "View") }><button type="button" onClick={() => setView("cards")} aria-label={pt("cards", "Card view")} className={`rounded-md p-1.5 ${view === "cards" ? "bg-accent-dim text-accent-soft" : "text-muted hover:text-foreground"}`}><Grid2X2 size={15} /></button><button type="button" onClick={() => setView("table")} aria-label={pt("table", "Table view")} className={`rounded-md p-1.5 ${view === "table" ? "bg-accent-dim text-accent-soft" : "text-muted hover:text-foreground"}`}><List size={15} /></button></div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-muted"><span className="rounded-full bg-surface px-2.5 py-1">{statusCounts.all} {pt("total", "total")}</span><span className="rounded-full bg-success/10 px-2.5 py-1 text-success">{statusCounts.published} {pt("published", "published")}</span><span className="rounded-full bg-warning/10 px-2.5 py-1 text-warning">{statusCounts.progress} {pt("inProgress", "in progress")}</span><span className="rounded-full bg-surface-elevated px-2.5 py-1">{statusCounts.draft} {pt("draft", "draft")}</span></div>
          </div>
          {filteredRows.length === 0 ? <EmptyState icon="search" title={pt("noMatching", "No matching projects")} body={pt("tryDifferent", "Try a different search or status filter.")} /> : view === "cards" ? <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">{filteredRows.map((p) => <ProjectCard key={p.id} project={p} completion={completeness.get(p.id) ?? 0} readinessLabel={mode === "case-studies" ? pt("caseReadiness", "Story readiness") : pt("contentReadiness", "Content readiness")} statusLabel={statusLabel} translate={pt} onEdit={() => openEdit(p)} onPreview={() => preview(p)} onDelete={() => void remove(p)} onFeatured={(value) => void toggleFeatured(p, value)} />)}</div> : <TableShell headers={[pt("project", "Project"), pt("client", "Client"), pt("status", "Status"), pt("featured", "Featured"), pt("cases", "Cases"), pt("edited", "Edited"), pt("actions", "Actions")]}>
            {filteredRows.map((p) => {
              const name = p.translations?.en?.title || p.slug;
              return (
                <tr key={p.id} className="border-b border-border/60 last:border-0 hover:bg-white/[.02]">
                  <td className="px-[19px] py-3">
                    <button className="text-start" onClick={() => openEdit(p)}>
                      <span className="block text-[12px] font-medium text-foreground">{name}</span>
                      <span className="block text-[10px] text-muted-more">{p.slug}</span>
                    </button>
                  </td>
                  <td className="px-[19px] py-3 text-[12px] text-muted">{p.client || "—"}</td>
                  <td className="px-[19px] py-3">
                    <StatusBadge tone={statusTone[p.status]}>{statusLabel(p.status)}</StatusBadge>
                  </td>
                  <td className="px-[19px] py-3">
                    <Toggle checked={p.featured} onChange={(v) => toggleFeatured(p, v)} />
                  </td>
                  <td className="px-[19px] py-3">
                    <span className="text-[11px] text-muted">
                      {completeness.get(p.id) ?? 0}%{" "}
                      <span className="text-muted-more">{pt("complete", "complete")}</span>
                    </span>
                  </td>
                  <td className="px-[19px] py-3 text-[12px] text-muted-more">—</td>
                  <td className="px-[19px] py-3">
                    <div className="flex gap-1">
                      <button
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-foreground"
                        onClick={() => preview(p)}
                        aria-label={pt("preview", "Preview")}
                        title={pt("openPublic", "Open on the public site")}
                      >
                        <Icon name="eye" className="h-3.5 w-3.5" />
                      </button>
                      <button
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-foreground"
                        onClick={() => openEdit(p)}
                        aria-label={pt("edit", "Edit")}
                      >
                        <Icon name="settings" className="h-3.5 w-3.5" />
                      </button>
                      <button
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-error/50 hover:bg-error/10 hover:text-error"
                        onClick={() => remove(p)}
                        aria-label={pt("delete", "Delete")}
                      >
                        <Icon name="close" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </TableShell>}
        </SectionCard>
      )}

      <Drawer
        open={!!draft}
        onClose={() => setDraft(null)}
        eyebrow={mode === "case-studies" ? pt("caseStudy", "Case study") : pt("project", "Project")}
        title={editingId ? pt("editRecord", "Edit record") : pt("newRecord", "New record")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDraft(null)}>
              {pt("cancel", "Cancel")}
            </Button>
            <Button onClick={save} disabled={busy}>
              {busy ? pt("saving", "Saving…") : editingId ? pt("saveChanges", "Save changes") : pt("createProject", "Create project")}
            </Button>
          </>
        }
      >
        {draft && (
          <ProjectForm
            draft={draft}
            setDraft={(fn) => setDraft((d) => (d ? fn(d) : d))}
            fieldErrors={fieldErrors}
            clearFieldError={(key) => setFieldErrors((current) => { const next = { ...current }; delete next[key]; return next; })}
            translate={pt}
          />
        )}
      </Drawer>
    </div>
  );
}

function ProjectForm({
  draft,
  setDraft,
  fieldErrors,
  clearFieldError,
  translate,
}: {
  draft: Draft;
  setDraft: (updater: (d: Draft) => Draft) => void;
  fieldErrors: Record<string, string>;
  clearFieldError: (key: string) => void;
  translate: (key: string, fallback: string) => string;
}) {
  const pt = translate;
  const locale = useAdminLocale();
  const t = draft.locales[draft.locale];

  function setBase<V>(field: keyof Draft, value: V) {
    setDraft((d) => ({ ...d, [field]: value }));
  }

  function setLoc(field: keyof ProjectTranslation, value: string) {
    setDraft((d) => ({
      ...d,
      locales: { ...d.locales, [d.locale]: { ...d.locales[d.locale], [field]: value } },
    }));
  }

  function setGalleryAt(i: number, patch: Partial<GalleryImage>) {
    setDraft((d) => {
      const gallery = d.gallery.map((g, idx) => (idx === i ? { ...g, ...patch } : g));
      return { ...d, gallery };
    });
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
        <Field required error={fieldErrors.slug} label={pt("slug", "Slug")} hint={pt("slugHint", "lowercase, hyphens")}>
          <input required aria-invalid={Boolean(fieldErrors.slug)} className={fieldCls} value={draft.slug} onChange={(e) => { clearFieldError("slug"); setBase("slug", e.target.value); }} onBlur={() => setBase("slug", normalizeSlug(draft.slug))} placeholder="restaurant-management" />
        </Field>
        <Field label={pt("client", "Client")}>
          <input className={fieldCls} value={draft.client} onChange={(e) => setBase("client", e.target.value)} placeholder={pt("optional", "Optional")} />
        </Field>
        <Field required error={fieldErrors.category} label={pt("category", "Category")}>
          <input required aria-invalid={Boolean(fieldErrors.category)} className={fieldCls} value={draft.category} onChange={(e) => { clearFieldError("category"); setBase("category", e.target.value); }} placeholder={pt("categoryPlaceholder", "Web App")} />
        </Field>
        <Field label={pt("order", "Order")}>
          <input type="number" className={fieldCls} value={draft.order} onChange={(e) => setBase("order", Number(e.target.value))} />
        </Field>
        <Field label={pt("status", "Status")}>
          <AdminSelect className={fieldCls} value={draft.status} onChange={(e) => setBase("status", e.target.value)}>
            <option value="DRAFT">{pt("draft", "Draft")}</option>
            <option value="IN_PROGRESS">{pt("inProgress", "In progress")}</option>
            <option value="PUBLISHED">{pt("published", "Published")}</option>
          </AdminSelect>
          <p className="mt-2 text-[11px] text-muted">{{ en: "Only published projects appear on the public portfolio. Save with Published to make this project visible.", fr: "Seuls les projets publiés apparaissent sur le portfolio public. Enregistrez avec le statut Publié pour le rendre visible.", ar: "تظهر المشاريع المنشورة فقط في معرض الأعمال العام. احفظ المشروع بحالة منشور لإظهاره." }[locale]}</p>
        </Field>
        <Field label={pt("highlight", "Highlight colour")}>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <input type="color" className="h-[38px] w-[44px] shrink-0 cursor-pointer rounded border border-border bg-transparent p-0.5" value={draft.accentA} onChange={(e) => setBase("accentA", e.target.value)} />
            <input type="color" className="h-[38px] w-[44px] shrink-0 cursor-pointer rounded border border-border bg-transparent p-0.5" value={draft.accentB} onChange={(e) => setBase("accentB", e.target.value)} />
            <AdminSelect aria-label={pt("layout", "Card width")} className={`${fieldCls} min-w-0 flex-1 basis-[12rem]`} value={draft.span} onChange={(e) => setBase("span", e.target.value)}>
              <option value="col-span-1">{pt("oneColumn", "One column")}</option>
              <option value="col-span-2">{pt("twoColumns", "Two columns")}</option>
            </AdminSelect>
          </div>
        </Field>
        <div className="col-span-2 flex items-center justify-between rounded border border-border px-4 py-3">
          <span className="text-[12px] text-foreground-soft">{pt("featureRail", "Feature on the highlights rail")}</span>
          <Toggle checked={draft.featured} onChange={(v) => setBase("featured", v)} />
        </div>
      </div>

      <div className="rounded border border-border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">{pt("caseStudy", "Case study")}</span>
          <div dir="ltr" role="tablist" aria-label={pt("languageTabs", "Project languages")} className="relative isolate grid grid-cols-3 rounded-lg bg-secondary p-1">
            <span aria-hidden="true" className="admin-tab-indicator" style={{ width: "calc((100% - .5rem) / 3)", translate: `${LOCALES.indexOf(draft.locale) * 100}% 0` }} />
            {LOCALES.map((loc) => (
              <button
                key={loc}
                type="button"
                role="tab"
                aria-selected={draft.locale === loc}
                data-state={draft.locale === loc ? "active" : "inactive"}
                onClick={() => setDraft((d) => ({ ...d, locale: loc }))}
                className="relative z-10 rounded-md px-2 py-2 text-[11px] text-muted data-[state=active]:text-foreground"
              >
                {locLabels[loc]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-[14px]">
          <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.title : undefined} label={`${pt("title", "Title")} (${locLabels[draft.locale]})`}>
            <input required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.title) : undefined} className={fieldCls} value={t.title} onChange={(e) => { if (draft.locale === "en") clearFieldError("title"); setLoc("title", e.target.value); }} aria-label={pt("title", "Title")} />
          </Field>
          <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.short : undefined} label={pt("short", "Short description")}>
            <input required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.short) : undefined} className={fieldCls} value={t.short} onChange={(e) => { if (draft.locale === "en") clearFieldError("short"); setLoc("short", e.target.value); }} />
          </Field>
          <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.summary : undefined} label={pt("summary", "Summary")}>
            <textarea required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.summary) : undefined} rows={2} className={fieldCls} value={t.summary} onChange={(e) => { if (draft.locale === "en") clearFieldError("summary"); setLoc("summary", e.target.value); }} />
          </Field>
          <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.problem : undefined} label={pt("challenge", "The challenge")}>
            <textarea required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.problem) : undefined} rows={3} className={fieldCls} value={t.problem} onChange={(e) => { if (draft.locale === "en") clearFieldError("problem"); setLoc("problem", e.target.value); }} />
          </Field>
          <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.solution : undefined} label={pt("solution", "The solution")}>
            <textarea required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.solution) : undefined} rows={3} className={fieldCls} value={t.solution} onChange={(e) => { if (draft.locale === "en") clearFieldError("solution"); setLoc("solution", e.target.value); }} />
          </Field>
          <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.design : undefined} label={pt("design", "Design")}>
            <textarea required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.design) : undefined} rows={3} className={fieldCls} value={t.design} onChange={(e) => { if (draft.locale === "en") clearFieldError("design"); setLoc("design", e.target.value); }} />
          </Field>
          <Field label={pt("architecture", "Architecture")}>
            <textarea rows={3} className={fieldCls} value={t.architecture} onChange={(e) => setLoc("architecture", e.target.value)} placeholder={pt("architecturePlaceholder", "Falls back to approach")} />
          </Field>
          <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.product : undefined} label={pt("product", "The product")}>
            <textarea required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.product) : undefined} rows={3} className={fieldCls} value={t.product} onChange={(e) => { if (draft.locale === "en") clearFieldError("product"); setLoc("product", e.target.value); }} />
          </Field>
          <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.outcome : undefined} label={pt("outcome", "Outcome / results")}>
            <textarea required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.outcome) : undefined} rows={3} className={fieldCls} value={t.outcome} onChange={(e) => { if (draft.locale === "en") clearFieldError("outcome"); setLoc("outcome", e.target.value); }} />
          </Field>
          <Field label={pt("technologies", "Technologies")} hint={pt("commaSeparated", "comma separated")}>
            <input className={fieldCls} value={draft.technologies} onChange={(e) => setBase("technologies", e.target.value)} placeholder={pt("technologiesPlaceholder", "Next.js, Supabase, TypeScript")} />
          </Field>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="h-[30px] rounded-md text-[10px]"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  locales: { ...d.locales, fr: { ...d.locales.en }, ar: { ...d.locales.en } },
                }))
              }
            >
              {pt("copyEnglish", "Copy English → FR / AR")}
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded border border-border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">{pt("gallery", "Product gallery")}</span>
          <Button
            variant="ghost"
            className="h-[28px] rounded-md text-[10px]"
            onClick={() => setDraft((d) => ({ ...d, gallery: [...d.gallery, { url: "", alt: "", caption: "" }] }))}
          >
            <Icon name="plus" className="h-3 w-3" /> {pt("addImage", "Add image")}
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          {draft.gallery.length === 0 && (
            <p className="text-[11px] text-muted-more">{pt("noImages", "No images yet — add product screenshots or photos.")}</p>
          )}
          {draft.gallery.map((g, i) => (
            <div key={i} className="grid gap-3 rounded-xl border border-border/70 bg-background/40 p-3">
              <ImageUploadField
                value={g.url}
                onChange={(url) => setGalleryAt(i, { url })}
                uploadLabel={pt("uploadImage", "Upload image")}
                replaceLabel={pt("replaceImage", "Replace image")}
                removeLabel={pt("removeImage", "Remove image")}
                helper={pt("imageUploadHelper", "JPG, PNG, WebP or GIF · max 8 MB")}
              />
              <div className="grid flex-1 grid-cols-1 gap-2">
                <input className={fieldCls} value={g.url} onChange={(e) => setGalleryAt(i, { url: e.target.value })} placeholder={pt("imageUrlPlaceholder", "Or paste an image URL") } />
                <div className="grid grid-cols-2 gap-2">
                  <input className={fieldCls} value={g.alt} onChange={(e) => setGalleryAt(i, { alt: e.target.value })} placeholder={pt("alt", "Alt text")} />
                  <input className={fieldCls} value={g.caption} onChange={(e) => setGalleryAt(i, { caption: e.target.value })} placeholder={pt("caption", "Caption")} />
                </div>
              </div>
              <button
                type="button"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-error/50 hover:bg-error/10 hover:text-error"
                onClick={() => setDraft((d) => ({ ...d, gallery: d.gallery.filter((_, idx) => idx !== i) }))}
                aria-label={pt("removeImage", "Remove image")}
                title={pt("removeImage", "Remove image")}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ImageUploadField({
  value,
  onChange,
  uploadLabel,
  replaceLabel,
  removeLabel,
  helper,
}: {
  value: string;
  onChange: (url: string) => void;
  uploadLabel: string;
  replaceLabel: string;
  removeLabel: string;
  helper: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [temporaryPreview, setTemporaryPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const preview = temporaryPreview || value;

  useEffect(() => () => {
    if (temporaryPreview) URL.revokeObjectURL(temporaryPreview);
  }, [temporaryPreview]);

  async function upload(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Images must be 8 MB or smaller.");
      return;
    }
    const temporaryUrl = URL.createObjectURL(file);
    setTemporaryPreview(temporaryUrl);
    setError("");
    setBusy(true);
    try {
      const response = await adminApi.projectImageUpload({ name: file.name, mimeType: file.type, file });
      onChange(response.data.url);
      setTemporaryPreview("");
    } catch (uploadError) {
      URL.revokeObjectURL(temporaryUrl);
      setTemporaryPreview("");
      setError(uploadError instanceof ApiError ? uploadError.message : "Image upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function clear() {
    setError("");
    setTemporaryPreview("");
    onChange("");
  }

  return (
    <div className="grid gap-2">
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); }} />
      {preview ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="" className="h-28 w-full rounded-lg border border-border object-cover sm:h-20 sm:w-32" />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="ghost" className="h-8 rounded-md text-[11px]" onClick={() => inputRef.current?.click()} disabled={busy}>
              {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {busy ? "Uploading…" : replaceLabel}
            </Button>
            <Button type="button" variant="ghost" className="h-8 rounded-md text-[11px] text-error hover:text-error" onClick={clear} disabled={busy}>
              <X className="h-3.5 w-3.5" />{removeLabel}
            </Button>
          </div>
        </div>
      ) : (
        <button type="button" className="group flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface px-4 py-5 text-center transition-colors hover:border-accent/60 hover:bg-accent-dim/30" onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files?.[0]; if (file) void upload(file); }} disabled={busy}>
          {busy ? <LoaderCircle className="h-6 w-6 animate-spin text-accent-soft" /> : <ImagePlus className="h-6 w-6 text-muted transition-colors group-hover:text-accent-soft" />}
          <span className="text-xs font-medium text-foreground">{busy ? "Uploading…" : uploadLabel}</span>
          <span className="text-[10px] text-muted-more">{helper}</span>
        </button>
      )}
      {error && <p role="alert" className="text-[11px] text-error">{error}</p>}
    </div>
  );
}

function CaseStat({ value, label, tone }: { value: number; label: string; tone: "success" | "warning" | "accent" }) {
  return <div className={`rounded-xl border p-2.5 text-center ${tone === "success" ? "border-success/25 bg-success/10" : tone === "warning" ? "border-warning/25 bg-warning/10" : "border-accent/25 bg-accent-dim"}`}><strong className="block text-lg font-semibold tabular-nums text-foreground">{value}</strong><span className="text-[10px] text-muted">{label}</span></div>;
}

function ProjectCard({ project, completion, readinessLabel, statusLabel, translate, onEdit, onPreview, onDelete, onFeatured }: { project: ProjectRecord; completion: number; readinessLabel: string; statusLabel: (status: ProjectRecord["status"]) => string; translate: (key: string, fallback: string) => string; onEdit: () => void; onPreview: () => void; onDelete: () => void; onFeatured: (value: boolean) => void }) {
  const name = project.translations?.en?.title || project.slug;
  return <article className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-4 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_16px_34px_rgba(0,0,0,.12)] motion-reduce:transform-none">
    <div className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${project.accentA || "#29238C"}, ${project.accentB || "#fbbf24"})` }} aria-hidden="true" />
    <div className="flex items-start justify-between gap-3 pt-1"><div className="min-w-0"><button type="button" onClick={onEdit} className="block max-w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft"><span className="block truncate text-sm font-semibold text-foreground">{name}</span><span className="mt-1 block truncate text-[10px] text-muted-more">/{project.slug}</span></button></div><StatusBadge tone={statusTone[project.status]}>{statusLabel(project.status)}</StatusBadge></div>
    <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] text-muted"><span className="rounded-full bg-secondary px-2 py-1">{project.client || translate("noClient", "No client")}</span>{project.translations?.en?.category && <span className="rounded-full bg-secondary px-2 py-1">{project.translations.en.category}</span>}</div>
    <div className="mt-5"><div className="mb-1.5 flex items-center justify-between text-[10px] text-muted"><span>{readinessLabel}</span><strong className="tabular-nums text-foreground">{completion}%</strong></div><div className="h-1.5 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-accent-soft transition-[width] duration-300" style={{ width: `${completion}%` }} /></div></div>
    <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3"><label className="flex items-center gap-2 text-[10px] text-muted"><Toggle checked={project.featured} onChange={onFeatured} label={translate("featureRail", "Feature on highlights rail")} />{translate("featured", "Featured")}</label><div className="flex items-center gap-1"><button type="button" onClick={onPreview} className="admin-action-button h-8 w-8" aria-label={translate("preview", "Preview")} title={translate("openPublic", "Open on the public site")}><Icon name="eye" className="h-3.5 w-3.5" /></button><button type="button" onClick={onEdit} className="admin-action-button h-8 w-8" aria-label={translate("edit", "Edit")} title={translate("edit", "Edit")}><Icon name="settings" className="h-3.5 w-3.5" /></button><button type="button" onClick={onDelete} className="admin-action-button h-8 w-8 text-error hover:bg-error/10" aria-label={translate("delete", "Delete")} title={translate("delete", "Delete")}><Icon name="trash" className="h-3.5 w-3.5" /></button></div></div>
  </article>;
}
