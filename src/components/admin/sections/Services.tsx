"use client";
import {confirmHold} from "../Motion";
import {AdminSelect} from "@/components/ui/Select";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

import { useEffect, useState } from "react";
import { adminApi, ApiError, type PackRecord } from "../api";
import { Button, Icon, PageHeader, StatusBadge, SectionCard, Field, Toggle, Drawer, Loading, EmptyState, fieldCls } from "../ui";

type PillarService = { id: string; name: string; order: number; translations: { locale: string; name: string }[] };
type PillarRaw = {
  id: string;
  name?: string;
  order?: number;
  translations?: { locale: string; label: string; tagline: string; lede: string }[];
  services?: PillarService[];
};
type Pillar = Omit<PillarRaw, "translations"> & {
  translations: Record<string, { label: string; tagline: string; lede: string }>;
};

const LOCALES = ["en", "fr", "ar"] as const;
type Locale = (typeof LOCALES)[number];
const locLabels: Record<Locale, string> = { en: "English", fr: "Français", ar: "العربية" };

type LocEntry = { name: string; description: string; deliverables: string };

type PackDraft = {
  name: string;
  price: number | null;
  priceLabel: string;
  currency: string;
  period: string;
  featured: boolean;
  order: number;
  locale: Locale;
  locales: Record<Locale, LocEntry>;
};

function toPackDraft(p?: PackRecord): PackDraft {
  return {
    name: p?.name || "",
    price: p?.price ?? null,
    priceLabel: p?.priceLabel || "",
    currency: p?.currency || "DZD",
    period: p?.period || "one-off",
    featured: p?.featured || false,
    order: p?.order || 0,
    locale: "en",
    locales: {
      en: {
        name: p?.translations?.en?.name || "",
        description: p?.translations?.en?.description || "",
        deliverables: (p?.translations?.en?.deliverables || []).join("\n"),
      },
      fr: {
        name: p?.translations?.fr?.name || "",
        description: p?.translations?.fr?.description || "",
        deliverables: (p?.translations?.fr?.deliverables || []).join("\n"),
      },
      ar: {
        name: p?.translations?.ar?.name || "",
        description: p?.translations?.ar?.description || "",
        deliverables: (p?.translations?.ar?.deliverables || []).join("\n"),
      },
    },
  };
}

function shapePillar(p: PillarRaw): Pillar {
  const arr = p.translations || [];
  const tr = arr.reduce<Record<string, { label: string; tagline: string; lede: string }>>((acc, t) => {
    acc[t.locale] = t;
    return acc;
  }, {});
  return { ...p, translations: tr };
}

export default function Services() {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("services", locale);
  const st = (key: string, fallback: string) => copy.labels[key] || fallback;
  const [view, setView] = useState<"capabilities" | "packs">("packs");
  const [pillars, setPillars] = useState<Pillar[] | null>(null);
  const [packs, setPacks] = useState<PackRecord[] | null>(null);
  const [error, setError] = useState("");
  const [packDraft, setPackDraft] = useState<PackDraft | null>(null);
  const [packId, setPackId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [addServiceFor, setAddServiceFor] = useState<string | null>(null);
  const [newServiceName, setNewServiceName] = useState("");
  const [pillarPanelOpen, setPillarPanelOpen] = useState(false);
  const [editingPillarId, setEditingPillarId] = useState<string | null>(null);
  const [pillarName, setPillarName] = useState("");
  const [pillarTagline, setPillarTagline] = useState("");
  const [pillarDescription, setPillarDescription] = useState("");

  const loadPillars = async () => {
    try {
      const r = await adminApi.servicesGet();
      setError("");
      setPillars((r.data as unknown as PillarRaw[]).map(shapePillar));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : st("loadCapabilitiesError", "Failed to load capabilities."));
    }
  };

  const loadPacks = async () => {
    try {
      const r = await adminApi.packsList();
      setError("");
      setPacks(r.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : st("loadPacksError", "Failed to load service packs."));
    }
  };

  useEffect(() => {
    const labels = getAdminPageCopy("services", locale).labels;
    adminApi
      .servicesGet()
      .then((r) => {
        setError("");
        setPillars((r.data as unknown as PillarRaw[]).map(shapePillar));
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : labels.loadCapabilitiesError || "Failed to load capabilities."));
    adminApi
      .packsList()
      .then((r) => {
        setError("");
        setPacks(r.data);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : labels.loadPacksError || "Failed to load service packs."));
  }, [locale]);

  function setPackBase<V>(field: keyof PackDraft, value: V) {
    setPackDraft((d) => (d ? { ...d, [field]: value } : d));
  }

  function setPackLoc(field: keyof LocEntry, value: string) {
    setPackDraft((d) =>
      d ? { ...d, locales: { ...d.locales, [d.locale]: { ...d.locales[d.locale], [field]: value } } } : d
    );
  }

  async function savePack(id: string | null, draft: PackDraft) {
    setBusy(true);
    setError("");
    try {
      const translations = Object.fromEntries(
        LOCALES.map((loc) => [
          loc,
          {
            name: draft.locales[loc].name,
            description: draft.locales[loc].description,
            deliverables: draft.locales[loc].deliverables.split("\n").map((s) => s.trim()).filter(Boolean),
          },
        ])
      );
      const payload = {
        name: draft.name,
        price: draft.price,
        priceLabel: draft.priceLabel,
        currency: draft.currency,
        period: draft.period,
        featured: draft.featured,
        order: draft.order,
        translations,
      };
      if (id) await adminApi.packUpdate(id, payload);
      else await adminApi.packCreate(payload);
      setPackDraft(null);
      await loadPacks();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : st("saveError", "Failed to save pack."));
    } finally {
      setBusy(false);
    }
  }

  async function removePack(p: PackRecord) {
    if (!await confirmHold(`Delete pack “${p.name}”?`)) return;
    try {
      await adminApi.packDelete(p.id);
      await loadPacks();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : st("deleteError", "Failed to delete pack."));
    }
  }

  async function addService(pillarId: string) {
    if (!newServiceName.trim()) return;
    try {
      await adminApi.serviceCreate({
        pillarId,
        name: newServiceName.trim(),
        order: 0,
        translations: {
          en: { name: newServiceName.trim() },
          fr: { name: newServiceName.trim() },
          ar: { name: newServiceName.trim() },
        },
      });
      setNewServiceName("");
      setAddServiceFor(null);
      await loadPillars();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : st("addError", "Failed to add service."));
    }
  }

  async function removeService(serviceId: string) {
    if (!await confirmHold("Remove this service?")) return;
    try {
      await adminApi.serviceDelete(serviceId);
      await loadPillars();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : st("removeError", "Failed to remove service."));
    }
  }

  async function renameService(serviceId: string, current: string) {
    const next = window.prompt("Service name (applies to all locales):", current);
    if (!next || !next.trim() || next.trim() === current) return;
    try {
      await adminApi.serviceUpdate(serviceId, {
        name: next.trim(),
        translations: { en: { name: next.trim() }, fr: { name: next.trim() }, ar: { name: next.trim() } },
      });
      await loadPillars();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : st("renameError", "Failed to rename service."));
    }
  }

  function createPillar() {
    setEditingPillarId(null);
    setPillarName("");
    setPillarTagline("");
    setPillarDescription("");
    setPillarPanelOpen(true);
  }

  function editPillar(p: Pillar) {
    const translation = p.translations?.en;
    setEditingPillarId(p.id);
    setPillarName(translation?.label || p.name || "");
    setPillarTagline(translation?.tagline || "");
    setPillarDescription(translation?.lede || "");
    setPillarPanelOpen(true);
  }

  async function savePillar() {
    const name = pillarName.trim();
    if (!name) return;
    setBusy(true);
    try {
      const translations = Object.fromEntries(LOCALES.map((loc) => [loc, {
        label: name,
        tagline: pillarTagline.trim(),
        lede: pillarDescription.trim(),
      }]));
      if (editingPillarId) {
        await adminApi.pillarUpdate(editingPillarId, { translations });
      } else {
        await adminApi.pillarCreate({ name, order: pillars?.length ?? 0, translations });
      }
      setPillarPanelOpen(false);
      await loadPillars();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : st("createPillarError", "Failed to create pillar."));
    } finally {
      setBusy(false);
    }
  }

  async function removePillar(p: Pillar) {
    if (!await confirmHold(`Delete pillar “${p.translations?.en?.label || p.name}” and all its services?`)) return;
    try {
      await adminApi.pillarDelete(p.id!);
      await loadPillars();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : st("deletePillarError", "Failed to delete pillar."));
    }
  }

  function previewPack() {
    window.open(`${window.location.origin}/en/services`, "_blank", "noopener");
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={st("eyebrow", "Offerings")}
        title={st("title", "Services")}
        description={st("descriptionPage", "Manage the service menu, package pricing, currency, delivery period and localized pack copy shown on the public Services page.")}
      />

      {error && <div className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}

      <div dir="ltr" role="tablist" aria-label={st("workspace", "Services workspace")} className="relative isolate grid w-full max-w-md grid-cols-2 rounded-lg bg-secondary p-1">
        <span aria-hidden="true" className="admin-tab-indicator" style={{ width: "calc((100% - .5rem) / 2)", translate: view === "packs" ? "0 0" : "100% 0" }} />
        <button type="button" role="tab" aria-selected={view === "packs"} data-state={view === "packs" ? "active" : "inactive"} className="relative z-10 rounded-md px-3 py-2 text-xs text-muted data-[state=active]:text-foreground" onClick={() => setView("packs")}>{st("packs", "Packs")}</button>
        <button type="button" role="tab" aria-selected={view === "capabilities"} data-state={view === "capabilities" ? "active" : "inactive"} className="relative z-10 rounded-md px-3 py-2 text-xs text-muted data-[state=active]:text-foreground" onClick={() => setView("capabilities")}>{st("capabilities", "Capabilities")}</button>
      </div>

      {view === "packs" ? (
        <>
          <SectionCard
            title={`${packs?.length ?? 0} ${st("plans", "plans")}`}
            action={
              <Button
                onClick={() => {
                  setPackId(null);
                  setPackDraft(toPackDraft());
                }}
                className="h-[34px]"
              >
                <Icon name="plus" className="h-3.5 w-3.5" /> {st("newPack", "New pack")}
              </Button>
            }
          >
            {!packs ? (
            <Loading label={st("loadingPacks", "Loading service packs…")} />
            ) : packs.length === 0 ? (
              <EmptyState icon="layers" title={st("noPacks", "No service packs")} body={st("createPacks", "Create fixed-price plans clients can pick from.")} action={<Button onClick={() => { setPackId(null); setPackDraft(toPackDraft()); }}><Icon name="plus" />{st("newPack", "Create service pack")}</Button>} />
            ) : (
              <div className="divide-y divide-border/60">
                {packs.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 px-[19px] py-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-medium text-foreground">{p.translations?.en?.name || p.name}</span>
                        {p.featured && <StatusBadge tone="blue">{st("featured", "Featured")}</StatusBadge>}
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted">
                        {p.price === null ? p.priceLabel || st("custom", "Custom") : `${p.currency}${p.price}${p.period ? ` / ${p.period}` : ""}`}
                        {" — "}
                        {p.translations?.en?.description || st("untitled", "Untitled")}
                      </div>
                    </div>
                    <button
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-foreground"
                      onClick={() => previewPack()}
                      aria-label={st("preview", "Preview")}
                      title={st("openServices", "Open the services page")}
                    >
                      <Icon name="eye" className="h-4 w-4" />
                    </button>
                    <button
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-foreground"
                      onClick={() => {
                        setPackId(p.id);
                        setPackDraft(toPackDraft(p));
                      }}
                      aria-label={st("edit", "Edit")}
                    >
                      <Icon name="settings" className="h-4 w-4" />
                    </button>
                    <button className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-error/50 hover:bg-error/10 hover:text-error" onClick={() => removePack(p)} aria-label={st("delete", "Delete")}>
                      <Icon name="close" className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <Drawer
            open={!!packDraft}
            onClose={() => setPackDraft(null)}
            eyebrow={st("servicePack", "Service pack")}
            title={packId ? st("editPlan", "Edit plan") : st("newPlan", "New plan")}
            footer={
              <>
                <Button variant="ghost" onClick={() => setPackDraft(null)}>{st("cancel", "Cancel")}</Button>
                <Button onClick={() => packDraft && savePack(packId, packDraft)} disabled={busy}>
                  {busy ? st("saving", "Saving…") : packId ? st("saveChanges", "Save changes") : st("createPlan", "Create plan")}
                </Button>
              </>
            }
          >
            {packDraft && (
              <>
                <div className="grid grid-cols-2 gap-[14px]">
                  <Field label={`${st("name", "Name")} (base)`}>
                    <input className={fieldCls} value={packDraft.name} onChange={(e) => setPackBase("name", e.target.value)} />
                  </Field>
                  <Field label={st("price", "Price")} hint="leave blank for custom scope">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className={fieldCls}
                      value={packDraft.price ?? ""}
                      onChange={(e) => setPackBase("price", e.target.value === "" ? null : Number(e.target.value))}
                    />
                  </Field>
                  <Field label={st("priceLabel", "Price label")} hint="shown when price is blank">
                    <input className={fieldCls} value={packDraft.priceLabel} onChange={(e) => setPackBase("priceLabel", e.target.value)} placeholder={st("customPlaceholder", "Custom")} />
                  </Field>
                  <Field label={st("currency", "Currency")} hint="ISO code, e.g. DZD">
                    <input className={fieldCls} value={packDraft.currency} onChange={(e) => setPackBase("currency", e.target.value.toUpperCase())} placeholder={st("currencyPlaceholder", "DZD")} />
                  </Field>
                  <Field label={st("deliveryPeriod", "Delivery period")}>
                    <AdminSelect className={fieldCls} value={packDraft.period} onChange={(e) => setPackBase("period", e.target.value)}>
                      <option value="one-off">{st("oneOff", "One-off")}</option>
                      <option value="per project">{st("perProject", "Per project")}</option>
                      <option value="per month">{st("perMonth", "Per month")}</option>
                      <option value="custom">{st("customScope", "Custom scope")}</option>
                    </AdminSelect>
                  </Field>
                  <Field label={st("order", "Order")}>
                    <input type="number" className={fieldCls} value={packDraft.order} onChange={(e) => setPackBase("order", Number(e.target.value))} />
                  </Field>
                  <div className="col-span-2 flex items-center justify-between rounded border border-border px-4 py-3">
                    <span className="text-[12px] text-foreground-soft">{st("highlight", "Highlight on the services page")}</span>
                    <Toggle checked={packDraft.featured} onChange={(v) => setPackBase("featured", v)} />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {LOCALES.map((loc) => (
                    <button
                      key={loc}
                      onClick={() => setPackBase("locale", loc)}
                      className={`rounded border px-3 py-1.5 text-left text-[10px] ${packDraft.locale === loc ? "border-accent bg-accent/10 text-accent-soft" : "border-border text-muted"}`}
                    >
                      {locLabels[loc]}
                    </button>
                  ))}
                </div>

                <Field label={`Name (${locLabels[packDraft.locale]})`}>
                  <input className={fieldCls} value={packDraft.locales[packDraft.locale].name} onChange={(e) => setPackLoc("name", e.target.value)} />
                </Field>
                <Field label={st("description", "Description")}>
                  <textarea rows={3} className={fieldCls} value={packDraft.locales[packDraft.locale].description} onChange={(e) => setPackLoc("description", e.target.value)} />
                </Field>
                <Field label={st("deliverables", "Deliverables")} hint="one per line">
                  <textarea rows={6} className={fieldCls} value={packDraft.locales[packDraft.locale].deliverables} onChange={(e) => setPackLoc("deliverables", e.target.value)} />
                </Field>
              </>
            )}
          </Drawer>
        </>
      ) : (
        <div className="flex flex-col gap-4">
          <Drawer open={pillarPanelOpen} onClose={() => setPillarPanelOpen(false)} eyebrow={st("capabilities", "Capabilities")} title={editingPillarId ? st("editPillar", "Edit pillar") : st("newPillar", "New pillar")} footer={<><Button variant="ghost" onClick={() => setPillarPanelOpen(false)}>{st("cancel", "Cancel")}</Button><Button onClick={() => void savePillar()} disabled={busy || !pillarName.trim()}>{busy ? st("saving", "Saving…") : editingPillarId ? st("saveChanges", "Save changes") : st("createPillar", "Create pillar")}</Button></>}>
            <Field label={st("pillarName", "Pillar name")}><input autoFocus className={fieldCls} value={pillarName} onChange={(event) => setPillarName(event.target.value)} placeholder={st("pillarPlaceholder", "e.g. Product design")} /></Field>
            <Field label={st("pillarTagline", "Pillar tagline")}><input className={fieldCls} value={pillarTagline} onChange={(event) => setPillarTagline(event.target.value)} placeholder={st("pillarTaglinePlaceholder", "e.g. Digital products and systems")} /></Field>
            <Field label={st("pillarDescription", "Pillar description")}><textarea rows={5} className={fieldCls} value={pillarDescription} onChange={(event) => setPillarDescription(event.target.value)} placeholder={st("pillarDescriptionPlaceholder", "Explain what this service stream includes.")} /></Field>
            <p className="mt-3 text-xs leading-5 text-muted">{st("pillarHelp", "Pillars are the top-level service streams.")}</p>
          </Drawer>
          {!pillars ? (
            <Loading label={st("loadingCapabilities", "Loading capabilities…")} />
          ) : pillars.length === 0 ? (
            <SectionCard title={st("capabilities", "Capabilities")}>
              <EmptyState icon="layers" title={st("noPillars", "No pillars yet")} body={st("pillarHelp", "Pillars are the top-level service streams.")} action={<Button onClick={createPillar}><Icon name="plus" />{st("createPillar", "Create pillar")}</Button>} />
            </SectionCard>
          ) : (
            <>
              <div className="flex justify-end">
                <Button className="h-[34px]" onClick={createPillar}>
                  <Icon name="plus" className="h-3.5 w-3.5" /> {st("newPillar", "New pillar")}
                </Button>
              </div>
              {pillars.map((p) => {
              const label = p.translations?.en?.label || p.name || "Pillar";
              const services = (p.services || []).map((s: PillarService) => {
                const tr = (s.translations || []).reduce<Record<string, { name: string }>>((acc, t) => {
                  acc[t.locale] = { name: t.name };
                  return acc;
                }, {});
                return { ...s, translations: tr };
              });

              return (
                <SectionCard
                  key={p.id}
                  title={label}
                  action={
                    <span className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-more">{services.length} services</span>
                      <button className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-foreground" onClick={() => editPillar(p)} aria-label={st("editPillar", "Edit pillar")}>
                        <Icon name="settings" className="h-3.5 w-3.5" />
                      </button>
                      <button className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-error/50 hover:bg-error/10 hover:text-error" onClick={() => removePillar(p)} aria-label="Delete pillar">
                        <Icon name="close" className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  }
                >
                  <div className="flex flex-col">
                    {services.length === 0 && <p className="px-[19px] py-4 text-[11px] text-muted-more">{st("noServices", "No services in this pillar yet.")}</p>}
                    {services.map((s) => (
                      <div key={s.id} className="flex items-center justify-between border-b border-border/60 px-[19px] py-3 last:border-0">
                        <span className="text-[12px] text-foreground">{s.translations?.en?.name || s.name}</span>
                        <div className="flex gap-1">
                          <button className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-foreground" onClick={() => renameService(s.id, s.translations?.en?.name || s.name)} aria-label="Rename">
                            <Icon name="settings" className="h-3.5 w-3.5" />
                          </button>
                          <button className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-error/50 hover:bg-error/10 hover:text-error" onClick={() => removeService(s.id)} aria-label="Remove">
                            <Icon name="close" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {addServiceFor === p.id ? (
                      <div className="flex gap-2 border-t border-border px-[19px] py-3">
                        <input
                          className={fieldCls}
                          value={newServiceName}
                          onChange={(e) => setNewServiceName(e.target.value)}
                          placeholder={st("servicePlaceholder", "e.g. CI / CD pipelines")}
                          autoFocus
                        />
                        <Button className="h-[34px]" onClick={() => addService(p.id)}>{st("add", "Add")}</Button>
                        <Button variant="ghost" className="h-[34px]" onClick={() => setAddServiceFor(null)}>{st("cancel", "Cancel")}</Button>
                      </div>
                    ) : (
                      <button
                        className="flex items-center gap-2 border-t border-border px-[19px] py-3 text-left text-[11px] text-muted hover:text-foreground"
                        onClick={() => setAddServiceFor(p.id)}
                      >
                        <Icon name="plus" className="h-3 w-3" /> {st("addService", "Add service")}
                      </button>
                    )}
                  </div>
                </SectionCard>
              );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}
