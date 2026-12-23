"use client";
import {confirmHold} from "../Motion";
import {AdminSelect} from "@/components/ui/Select";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { formatAdminDate } from "@/lib/i18n/admin/format-date";

import { useEffect, useState } from "react";
import { adminApi, ApiError, type ArticleRecord } from "../api";
import { Button, Icon, PageHeader, StatusBadge, SectionCard, Field, Drawer, Loading, EmptyState, TableShell, fieldCls } from "../ui";

const LOCALES = ["en", "fr", "ar"] as const;
type Locale = (typeof LOCALES)[number];
const locLabels: Record<Locale, string> = { en: "English", fr: "Français", ar: "العربية" };
const emptyLoc = { title: "", summary: "", body: "", keywords: "" };

type Draft = {
  slug: string;
  category: string;
  readTime: string;
  status: "DRAFT" | "PUBLISHED";
  locale: Locale;
  locales: Record<Locale, { title: string; summary: string; body: string; keywords: string }>;
};

function blankDraft(): Draft {
  return {
    slug: "",
    category: "SOFTWARE",
    readTime: "4 min read",
    status: "DRAFT",
    locale: "en",
    locales: { en: { ...emptyLoc }, fr: { ...emptyLoc }, ar: { ...emptyLoc } },
  };
}

function toDraft(a?: ArticleRecord): Draft {
  const toLoc = (title: string, summary: string, body?: string[], keywords?: string[]) => ({
    title,
    summary,
    body: Array.isArray(body) ? body.join("\n") : "",
    keywords: Array.isArray(keywords) ? keywords.join(", ") : "",
  });
  return {
    slug: a?.slug || "",
    category: a?.category || "SOFTWARE",
    readTime: a?.readTime || "4 min read",
    status: a?.status || "DRAFT",
    locale: "en",
    locales: {
      en: toLoc(a?.translations?.en?.title || "", a?.translations?.en?.summary || "", a?.translations?.en?.body, a?.translations?.en?.keywords),
      fr: toLoc(a?.translations?.fr?.title || "", a?.translations?.fr?.summary || "", a?.translations?.fr?.body, a?.translations?.fr?.keywords),
      ar: toLoc(a?.translations?.ar?.title || "", a?.translations?.ar?.summary || "", a?.translations?.ar?.body, a?.translations?.ar?.keywords),
    },
  };
}

function buildPayload(d: Draft) {
  const translations = Object.fromEntries(
    LOCALES.map((loc) => [
      loc,
      {
        title: d.locales[loc].title,
        summary: d.locales[loc].summary,
        body: d.locales[loc].body.split("\n").map((s) => s.trim()).filter(Boolean),
        keywords: d.locales[loc].keywords.split(",").map((s) => s.trim()).filter(Boolean),
      },
    ])
  );
  return {
    slug: d.slug.trim().toLowerCase(),
    category: d.category,
    readTime: d.readTime,
    status: d.status,
    translations,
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

export default function Insights() {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("insights", locale);
  const it = (key: string, fallback: string) => copy.labels[key] || fallback;
  const [rows, setRows] = useState<ArticleRecord[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const load = async () => {
    try {
      const r = await adminApi.articlesList();
      setError("");
      setRows(r.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load articles.");
    }
  };

  useEffect(() => {
    adminApi
      .articlesList()
      .then((r) => {
        setError("");
        setRows(r.data);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load articles."));
  }, []);

  async function save() {
    if (!draft) return;
    const slug = normalizeSlug(draft.slug);
    const nextErrors: Record<string, string> = {};
    if (!slug) nextErrors.slug = it("slugRequired", "Slug is required.");
    if (!draft.readTime.trim()) nextErrors.readTime = it("readTimeRequired", "Read time is required.");
    if (!draft.locales.en.title.trim()) nextErrors.title = it("titleRequired", "English title is required.");
    if (!draft.locales.en.summary.trim()) nextErrors.summary = it("summaryRequired", "English summary is required.");
    if (!draft.locales.en.body.trim()) nextErrors.body = it("bodyRequired", "English body is required.");
    if (Object.keys(nextErrors).length) { setFieldErrors(nextErrors); setError(""); return; }
    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      const payload = buildPayload({ ...draft, slug });
      if (editingId) await adminApi.articleUpdate(editingId, payload);
      else await adminApi.articleCreate(payload);
      setDraft(null);
      await load();
    } catch (e) {
      if (e instanceof ApiError) {
        const parsed = apiFieldErrors(e.message);
        setFieldErrors(parsed);
        setError(Object.keys(parsed).length ? "Please fix the highlighted fields." : e.message);
      } else setError("Failed to save article.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(a: ArticleRecord) {
    if (!await confirmHold(`Delete “${a.translations?.en?.title || a.slug}”?`)) return;
    try {
      await adminApi.articleDelete(a.id);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to delete article.");
    }
  }

  if (!rows && !error) return <Loading label={it("loading", "Loading insights…")} />;

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={it("eyebrow", "Writing")}
        title={it("title", "Insights")}
        description={it("description", "The articles and research pieces published under Insights.")}
        action={
          <Button
            onClick={() => {
              setEditingId(null);
              setDraft(blankDraft());
            }}
          >
            <Icon name="plus" /> {it("newArticle", "New article")}
          </Button>
        }
      />

      {error && <div className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}

      <SectionCard title={`${rows?.length ?? 0} ${it("articles", "articles")}`}>
        {!rows ? (
          <EmptyState icon="article" title={it("loadError", "Couldn’t load articles")} body={it("tryAgain", "Try again in a moment.")} />
        ) : rows.length === 0 ? (
          <EmptyState icon="article" title={it("noArticles", "No articles yet")} body={it("publishFirst", "Publish your first insight.")} action={<Button onClick={() => { setEditingId(null); setDraft(blankDraft()); }}><Icon name="plus" />{it("newArticle", "New article")}</Button>} />
        ) : (
          <TableShell headers={[it("article", "Article"), it("category", "Category"), it("status", "Status"), ""]}>
            {rows.map((a) => (
              <tr key={a.id} className="border-b border-border/60 last:border-0">
                <td className="px-[19px] py-3">
                  <button className="text-left" onClick={() => { setEditingId(a.id); setDraft(toDraft(a)); }}>
                    <span className="block text-[12px] font-medium text-foreground">{a.translations?.en?.title || a.slug}</span>
                    <span className="block text-[10px] text-muted-more">
                      {formatAdminDate(a.date, locale)} · {a.readTime}
                    </span>
                  </button>
                </td>
                <td className="px-[19px] py-3 text-[12px] text-muted">{a.category}</td>
                <td className="px-[19px] py-3">
                  <StatusBadge tone={a.status === "PUBLISHED" ? "green" : "gray"}>{a.status}</StatusBadge>
                </td>
                <td className="px-[19px] py-3 text-right">
                  <button
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-error/50 hover:bg-error/10 hover:text-error"
                    onClick={() => remove(a)}
                    aria-label={it("delete", "Delete")}
                  >
                    <Icon name="close" className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </TableShell>
        )}
      </SectionCard>

      {draft && (
        <InsightsEditor
          draft={draft}
          editingId={editingId}
          busy={busy}
          onClose={() => setDraft(null)}
          onSave={save}
          fieldErrors={fieldErrors}
          clearFieldError={(key) => setFieldErrors((current) => { const next = { ...current }; delete next[key]; return next; })}
          update={(fn) => setDraft((d) => (d ? fn(d) : d))}
        />
      )}
    </div>
  );
}

function InsightsEditor({
  draft,
  editingId,
  busy,
  onClose,
  onSave,
  fieldErrors,
  clearFieldError,
  update,
}: {
  draft: Draft;
  editingId: string | null;
  busy: boolean;
  onClose: () => void;
  onSave: () => void;
  fieldErrors: Record<string, string>;
  clearFieldError: (key: string) => void;
  update: (fn: (d: Draft) => Draft) => void;
}) {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("insights", locale);
  const it = (key: string, fallback: string) => copy.labels[key] || fallback;
  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={it("insight", "Insight")}
      title={editingId ? it("editArticle", "Edit article") : it("newArticle", "New article")}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>{it("cancel", "Cancel")}</Button>
          <Button onClick={onSave} disabled={busy}>
            {busy ? it("saving", "Saving…") : editingId ? it("saveChanges", "Save changes") : it("createArticle", "Create article")}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-[14px]">
        <Field required error={fieldErrors.slug} label={it("slug", "Slug")}>
          <input required aria-invalid={Boolean(fieldErrors.slug)} className={fieldCls} value={draft.slug} onChange={(e) => { clearFieldError("slug"); update((d) => ({ ...d, slug: e.target.value })); }} onBlur={() => update((d) => ({ ...d, slug: normalizeSlug(d.slug) }))} placeholder={it("slugPlaceholder", "the-case-for-simple-software")} />
        </Field>
        <Field required error={fieldErrors.readTime} label={it("readTime", "Read time")}>
          <input required aria-invalid={Boolean(fieldErrors.readTime)} className={fieldCls} value={draft.readTime} onChange={(e) => { clearFieldError("readTime"); update((d) => ({ ...d, readTime: e.target.value })); }} placeholder={it("readTimePlaceholder", "4 min read")} />
        </Field>
        <Field label={it("category", "Category")}>
          <AdminSelect className={fieldCls} value={draft.category} onChange={(e) => update((d) => ({ ...d, category: e.target.value }))}>
            <option value="TECHNOLOGY">TECHNOLOGY</option>
            <option value="SOFTWARE">SOFTWARE</option>
            <option value="BUSINESS">BUSINESS</option>
            <option value="DESIGN">DESIGN</option>
            <option value="MARKETING">MARKETING</option>
            <option value="DIGITAL_TRANSFORMATION">DIGITAL_TRANSFORMATION</option>
          </AdminSelect>
        </Field>
        <Field label={it("status", "Status")}>
          <AdminSelect className={fieldCls} value={draft.status} onChange={(e) => update((d) => ({ ...d, status: e.target.value as Draft["status"] }))}>
            <option value="DRAFT">DRAFT</option>
            <option value="PUBLISHED">PUBLISHED</option>
          </AdminSelect>
        </Field>
      </div>

      <div dir="ltr" role="tablist" aria-label={it("languageTabs", "Article languages")} className="relative isolate grid w-full max-w-md grid-cols-3 rounded-lg bg-secondary p-1">
        <span aria-hidden="true" className="admin-tab-indicator" style={{ width: "calc((100% - .5rem) / 3)", translate: `${LOCALES.indexOf(draft.locale) * 100}% 0` }} />
        {LOCALES.map((loc) => (
          <button
            key={loc}
            type="button"
            role="tab"
            aria-selected={draft.locale === loc}
            data-state={draft.locale === loc ? "active" : "inactive"}
            onClick={() => update((d) => ({ ...d, locale: loc }))}
            className="relative z-10 rounded-md px-3 py-2 text-[11px] text-muted data-[state=active]:text-foreground"
          >
            {locLabels[loc]}
          </button>
        ))}
      </div>

      <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.title : undefined} label={`Title (${locLabels[draft.locale]})`}>
        <input
          className={fieldCls}
          value={draft.locales[draft.locale].title}
          required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.title) : undefined}
          onChange={(e) => { if (draft.locale === "en") clearFieldError("title"); update((d) => ({ ...d, locales: { ...d.locales, [d.locale]: { ...d.locales[d.locale], title: e.target.value } } })); }}
        />
      </Field>
      <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.summary : undefined} label={it("summary", "Summary")}>
        <textarea
          rows={3}
          className={fieldCls}
          value={draft.locales[draft.locale].summary}
          required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.summary) : undefined}
          onChange={(e) => { if (draft.locale === "en") clearFieldError("summary"); update((d) => ({ ...d, locales: { ...d.locales, [d.locale]: { ...d.locales[d.locale], summary: e.target.value } } })); }}
        />
      </Field>
      <Field label={it("keywords", "Keywords")} hint={it("commaSeparated", "comma separated")}>
        <input
          className={fieldCls}
          value={draft.locales[draft.locale].keywords}
          onChange={(e) =>
            update((d) => ({ ...d, locales: { ...d.locales, [d.locale]: { ...d.locales[d.locale], keywords: e.target.value } } }))
          }
        />
      </Field>
      <Field required={draft.locale === "en"} error={draft.locale === "en" ? fieldErrors.body : undefined} label={it("body", "Body")} hint={it("oneParagraph", "one paragraph per line")}>
        <textarea
          rows={14}
          className={fieldCls}
          value={draft.locales[draft.locale].body}
          required={draft.locale === "en"} aria-invalid={draft.locale === "en" ? Boolean(fieldErrors.body) : undefined}
          onChange={(e) => { if (draft.locale === "en") clearFieldError("body"); update((d) => ({ ...d, locales: { ...d.locales, [d.locale]: { ...d.locales[d.locale], body: e.target.value } } })); }}
        />
      </Field>
    </Drawer>
  );
}
