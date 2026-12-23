"use client";
import {confirmHold} from "../Motion";

import { useEffect, useMemo, useState } from "react";
import { adminApi, ApiError, type NavItemRecord } from "../api";
import { Button, Icon, PageHeader, SectionCard, Field, Toggle, Loading, EmptyState, fieldCls } from "../ui";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";

const LOCATIONS = ["header", "footer"] as const;

export default function Navigation() {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("navigation", locale);
  const nt = (key: string, fallback: string) => copy.labels[key] || fallback;
  const [rows, setRows] = useState<NavItemRecord[] | null>(null);
  const [error, setError] = useState("");
  const [location, setLocation] = useState<(typeof LOCATIONS)[number]>("header");
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState("");
  const [href, setHref] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const load = async () => {
    try {
      const r = await adminApi.navigationList();
      setError("");
      setRows(r.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load navigation.");
    }
  };

  useEffect(() => {
    adminApi
      .navigationList()
      .then((r) => {
        setError("");
        setRows(r.data);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load navigation."));
  }, []);

  const filtered = useMemo(
    () => (rows || []).filter((n) => n.location === location).sort((a, b) => a.order - b.order),
    [rows, location]
  );

  async function create() {
    const nextErrors = { ...(label.trim() ? {} : { label: nt("labelRequired", "Label is required.") }), ...(href.trim() ? {} : { href: nt("hrefRequired", "Href is required.") }) };
    if (Object.keys(nextErrors).length) { setFieldErrors(nextErrors); return; }
    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      await adminApi.navigationCreate({ label: label.trim(), href: href.trim(), location, order: filtered.length });
      setLabel("");
      setHref("");
      setShowAdd(false);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to add link.");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(n: NavItemRecord, visible: boolean) {
    try {
      await adminApi.navigationUpdate(n.id, { label: n.label, href: n.href, location: n.location, visible, order: n.order });
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to update link.");
    }
  }

  async function remove(n: NavItemRecord) {
    if (!await confirmHold(`Remove “${n.label}”?`)) return;
    try {
      await adminApi.navigationDelete(n.id);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to remove link.");
    }
  }

  if (!rows && !error) return <Loading label={nt("loading", "Loading navigation…")} />;

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={nt("eyebrow", "Menus")}
        title={nt("title", "Navigation")}
        description={nt("description", "Header and footer links. Order follows the numbered position.")}
        action={
          <Button onClick={() => setShowAdd((v) => !v)}>
            <Icon name="plus" /> {showAdd ? nt("close", "Close") : nt("addLink", "Add link")}
          </Button>
        }
      />

      {error && <div className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}

      <div role="tablist" aria-label={nt("location", "Navigation location")} className="relative isolate grid w-full max-w-md grid-cols-2 rounded-lg bg-secondary p-1">
        <span aria-hidden="true" className="admin-tab-indicator" style={{ width: "calc((100% - .5rem) / 2)", translate: location === "header" ? "0 0" : "100% 0" }} />
        {LOCATIONS.map((loc) => (
          <button
            key={loc}
            type="button"
            role="tab"
            aria-selected={location === loc}
            data-state={location === loc ? "active" : "inactive"}
            className="relative z-10 rounded-md px-3 py-2 text-xs text-muted data-[state=active]:text-foreground"
            onClick={() => setLocation(loc)}
          >
            {nt(`location${loc[0].toUpperCase()}${loc.slice(1)}`, loc === "header" ? "Header" : "Footer")}
          </button>
        ))}
      </div>

      {showAdd && (
        <SectionCard title={nt("addSection", "Add link")}>
          <div className="grid grid-cols-1 items-end gap-4 p-[19px] sm:grid-cols-3">
            <Field required error={fieldErrors.label} label={nt("label", "Label")}>
              <input required aria-invalid={Boolean(fieldErrors.label)} className={fieldCls} value={label} onChange={(e) => { setFieldErrors((current) => ({ ...current, label: "" })); setLabel(e.target.value); }} placeholder="About" />
            </Field>
            <Field required error={fieldErrors.href} label={nt("href", "Href")}>
              <input required aria-invalid={Boolean(fieldErrors.href)} className={fieldCls} value={href} onChange={(e) => { setFieldErrors((current) => ({ ...current, href: "" })); setHref(e.target.value); }} placeholder="/about" />
            </Field>
            <Button onClick={create} disabled={busy} className="w-fit">{busy ? nt("adding", "Adding…") : nt("addLink", "Add link")}</Button>
          </div>
        </SectionCard>
      )}

      <SectionCard title={`${location === "header" ? nt("locationHeader", "Header") : nt("locationFooter", "Footer")} · ${filtered.length} ${nt("links", "links")}`}>
        {filtered.length === 0 ? (
          <EmptyState icon="layers" title={`${nt("noLinks", "No links in the")} ${location === "header" ? nt("locationHeader", "Header") : nt("locationFooter", "Footer")}`} body={nt("addFirst", "Add the first one above.")} action={<Button onClick={() => setShowAdd(true)}><Icon name="plus" />{nt("addLink", "Add link")}</Button>} />
        ) : (
          <div className="divide-y divide-border/60">
            {filtered.map((n) => (
              <div key={n.id} className="flex items-center gap-4 px-[19px] py-3.5">
                <span className="w-8 text-[11px] text-muted-more">#{n.order + 1}</span>
                <div className="min-w-0 flex-1">
                  <strong className="block text-[12px] text-foreground">{n.label}</strong>
                  <span className="block text-[10px] text-muted-more">{n.href}</span>
                </div>
                <Toggle checked={n.visible} onChange={(v) => toggle(n, v)} label={`${nt("toggle", "Toggle")} ${n.label}`} />
                <button className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-error/50 hover:bg-error/10 hover:text-error" onClick={() => remove(n)} aria-label={nt("remove", "Remove")}>
                  <Icon name="close" className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
