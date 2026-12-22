"use client";
import {AdminSelect} from "@/components/ui/Select";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { adminApi, ApiError } from "../api";
import { Button, PageHeader, SectionCard, Field, Loading, fieldCls } from "../ui";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { getDictionary } from "@/lib/i18n/dictionaries";

type Language = "en" | "fr" | "ar";
type Translation = { tagline: string; positioning: string; description: string; heroTitle: string; heroDescription: string };
type Config = {
  name?: string;
  legal_name?: string;
  tagline?: string;
  positioning?: string;
  description?: string;
  url?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  address_city?: string;
  address_country?: string;
  default_language?: string;
  social?: Record<string, string>;
  seo_keywords?: string[];
  content_translations?: Partial<Record<Language, Translation>>;
};

function publicDefaults(language: Language): Translation {
  const dict = getDictionary(language);
  return { tagline: dict.hero.premiumEyebrow, positioning: dict.hero.premiumSupporting, description: dict.pages.about.intro, heroTitle: `${dict.hero.premiumHeadline1} ${dict.hero.premiumHeadline2} ${dict.hero.premiumHeadlineAccent}`, heroDescription: dict.hero.premiumSupporting };
}

export default function Website() {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("website", locale);
  const wt = (key: string, fallback: string) => copy.labels[key] || fallback;
  const [draft, setDraft] = useState<Config | null>(null);
  const [savedDraft, setSavedDraft] = useState<Config | null>(null);
  const [language, setLanguage] = useState<Language>("en");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const labels = getAdminPageCopy("website", "en").labels;
    adminApi
      .configGet()
      .then((r) => {
        setError("");
        const value = r.data as unknown as Config;
        setDraft(value);
        setSavedDraft(value);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : labels.loadError || "Failed to load website content."));
  }, []);

  function set(field: keyof Config, value: string) {
    setDraft((d) => (d ? { ...d, [field]: value } : d));
  }

  function setTranslation(field: keyof Translation, value: string) {
    setDraft((current) => current ? {
      ...current,
      content_translations: {
        ...current.content_translations,
        [language]: { ...publicDefaults(language), ...current.content_translations?.[language], [field]: value },
      },
    } : current);
  }
  const visibleTranslation = { ...publicDefaults(language), ...draft?.content_translations?.[language] };

  async function save() {
    if (!draft) return;
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      await adminApi.configUpdate({
        name: draft.name,
        legalName: draft.legal_name,
        tagline: draft.tagline,
        positioning: draft.positioning,
        description: draft.description,
        url: draft.url,
        email: draft.email,
        phone: draft.phone,
        whatsapp: draft.whatsapp,
        addressCity: draft.address_city,
        addressCountry: draft.address_country,
        defaultLanguage: draft.default_language,
        social: draft.social,
        seoKeywords: draft.seo_keywords,
        contentTranslations: draft.content_translations || {},
      });
      setSavedDraft(draft);
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : wt("saveError", "Failed to save website content."));
    } finally {
      setBusy(false);
    }
  }

  if (!draft && !error) return <Loading label={wt("loading", "Loading website content…")} />;
  if (!draft) return <div role="alert" className="rounded-xl border border-error/30 bg-error/10 p-5 text-sm text-error">{error}<button type="button" className="ms-3 underline" onClick={() => window.location.reload()}>{wt("retry", "Retry")}</button></div>;

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={wt("eyebrow", "Content")}
        title={wt("title", "Website content")}
        description={wt("description", "The global facts and contact details that show up across the site.")}
        action={editing ? <div className="flex gap-2"><Button variant="ghost" onClick={() => { setDraft(savedDraft); setEditing(false); }}>{wt("cancel", "Cancel")}</Button><Button onClick={save} disabled={busy}>{busy ? wt("saving", "Saving…") : wt("save", "Save changes")}</Button></div> : <button type="button" onClick={() => setEditing(true)} className="rounded-lg border border-border p-2 text-accent hover:bg-secondary" aria-label={wt("edit", "Edit website content")} title={wt("edit", "Edit website content")}><Pencil size={17} /></button>}
      />

      {error && <div className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}

      {saved && <p role="status" className="text-sm text-success">{wt("saved", "Saved ✓")}</p>}
      {draft && (
        <div className="space-y-6">
          <SectionCard title={wt("localized", "Localized website copy")} description={wt("localizedHint", "Edit what visitors see in each language.")}>
            <div className="p-5"><div role="tablist" aria-label={wt("localized", "Localized website copy")} dir="ltr" className="mb-5 inline-flex rounded-lg bg-secondary p-1">{(["en", "fr", "ar"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={language === item} onClick={() => setLanguage(item)} className={`rounded-md px-4 py-2 text-xs ${language === item ? "bg-surface font-semibold text-foreground shadow-sm" : "text-muted"}`}>{item === "en" ? "English" : item === "fr" ? "Français" : "العربية"}</button>)}</div>
              <div dir={language === "ar" ? "rtl" : "ltr"} className="grid gap-4 sm:grid-cols-2">
                <Field label={wt("heroTitle", "Homepage headline")}><input disabled={!editing} className={fieldCls} value={visibleTranslation.heroTitle} onChange={(e) => setTranslation("heroTitle", e.target.value)} /></Field>
                <Field label={wt("tagline", "Tagline")}><input disabled={!editing} className={fieldCls} value={visibleTranslation.tagline} onChange={(e) => setTranslation("tagline", e.target.value)} /></Field>
                <Field label={wt("heroDescription", "Homepage introduction")}><textarea disabled={!editing} rows={3} className={fieldCls} value={visibleTranslation.heroDescription} onChange={(e) => setTranslation("heroDescription", e.target.value)} /></Field>
                <Field label={wt("positioning", "Positioning")}><textarea disabled={!editing} rows={3} className={fieldCls} value={visibleTranslation.positioning} onChange={(e) => setTranslation("positioning", e.target.value)} /></Field>
                <div className="sm:col-span-2"><Field label={wt("about", "About / mission")}><textarea disabled={!editing} rows={4} className={fieldCls} value={visibleTranslation.description} onChange={(e) => setTranslation("description", e.target.value)} /></Field></div>
              </div>
            </div>
          </SectionCard>
          <SectionCard title={wt("identity", "Identity")}>
            <div className="grid grid-cols-1 gap-4 p-[19px] sm:grid-cols-2">
              <Field label={wt("studioName", "Studio name")}>
                <input disabled={!editing} className={fieldCls} value={draft.name || ""} onChange={(e) => set("name", e.target.value)} />
              </Field>
              <Field label={wt("legalName", "Legal name")}>
                <input disabled={!editing} className={fieldCls} value={draft.legal_name || ""} onChange={(e) => set("legal_name", e.target.value)} />
              </Field>
              <Field label={wt("tagline", "Tagline")}>
                <input disabled={!editing} className={fieldCls} value={draft.tagline || ""} onChange={(e) => set("tagline", e.target.value)} />
              </Field>
              <Field label={wt("positioning", "Positioning")}>
                <input disabled={!editing} className={fieldCls} value={draft.positioning || ""} onChange={(e) => set("positioning", e.target.value)} />
              </Field>
              <div className="sm:col-span-2">
                <Field label={wt("about", "About / mission")}>
                  <textarea disabled={!editing} rows={4} className={fieldCls} value={draft.description || ""} onChange={(e) => set("description", e.target.value)} />
                </Field>
              </div>
            </div>
          </SectionCard>

          <SectionCard title={wt("contact", "Contact & location")}>
            <div className="grid grid-cols-1 gap-4 p-[19px] sm:grid-cols-2">
              <Field label={wt("url", "Website URL")}>
                <input disabled={!editing} className={fieldCls} value={draft.url || ""} onChange={(e) => set("url", e.target.value)} />
              </Field>
              <Field label={wt("email", "Email")}>
                <input disabled={!editing} className={fieldCls} value={draft.email || ""} onChange={(e) => set("email", e.target.value)} />
              </Field>
              <Field label={wt("phone", "Phone")}>
                <input disabled={!editing} className={fieldCls} value={draft.phone || ""} onChange={(e) => set("phone", e.target.value)} />
              </Field>
              <Field label={wt("whatsapp", "WhatsApp")}>
                <input disabled={!editing} className={fieldCls} value={draft.whatsapp || ""} onChange={(e) => set("whatsapp", e.target.value)} />
              </Field>
              <Field label={wt("city", "City")}>
                <input disabled={!editing} className={fieldCls} value={draft.address_city || ""} onChange={(e) => set("address_city", e.target.value)} />
              </Field>
              <Field label={wt("country", "Country")}>
                <input disabled={!editing} className={fieldCls} value={draft.address_country || ""} onChange={(e) => set("address_country", e.target.value)} />
              </Field>
              <Field label={wt("defaultLanguage", "Default language")}>
                <AdminSelect disabled={!editing} className={fieldCls} value={draft.default_language || "en"} onChange={(e) => set("default_language", e.target.value)}>
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                  <option value="ar">العربية</option>
                </AdminSelect>
              </Field>
            </div>
          </SectionCard>
        </div>
      )}
    </div>
  );
}
