import { Router, Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { supabase } from "../../lib/supabase.js";

const router = Router();

router.get("/config", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("site_config").select("*").eq("id", 1).single();
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data });
});

router.put("/config", async (req: Request, res: Response) => {
  const { name, legalName, tagline, positioning, description, url, email, phone, whatsapp, addressCity, addressCountry, defaultLanguage, social, seoKeywords, contentTranslations, timeZone, weekendDays, dateFormat } = req.body;

  if (contentTranslations !== undefined && (typeof contentTranslations !== "object" || contentTranslations === null || Array.isArray(contentTranslations))) {
    return res.status(400).json({ error: "Invalid content translations" });
  }
  if (timeZone !== undefined && !["Africa/Algiers", "Europe/Paris", "UTC"].includes(timeZone)) return res.status(400).json({ error: "Invalid time zone" });
  if (weekendDays !== undefined && !["friday-saturday", "saturday-sunday"].includes(weekendDays)) return res.status(400).json({ error: "Invalid weekend" });
  if (dateFormat !== undefined && !["DD/MM/YYYY", "MM/DD/YYYY"].includes(dateFormat)) return res.status(400).json({ error: "Invalid date format" });

  // Partial updates prevent Settings and Website content from erasing each
  // other's social links, SEO keywords, or localized copy.
  const patch = {
    ...(name !== undefined ? { name } : {}),
    ...(legalName !== undefined ? { legal_name: legalName } : {}),
    ...(tagline !== undefined ? { tagline } : {}),
    ...(positioning !== undefined ? { positioning } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(url !== undefined ? { url } : {}),
    ...(email !== undefined ? { email } : {}),
    ...(phone !== undefined ? { phone } : {}),
    ...(whatsapp !== undefined ? { whatsapp } : {}),
    ...(addressCity !== undefined ? { address_city: addressCity } : {}),
    ...(addressCountry !== undefined ? { address_country: addressCountry } : {}),
    ...(defaultLanguage !== undefined ? { default_language: defaultLanguage } : {}),
    ...(social !== undefined ? { social } : {}),
    ...(seoKeywords !== undefined ? { seo_keywords: seoKeywords } : {}),
    ...(contentTranslations !== undefined ? { content_translations: contentTranslations } : {}),
    ...(timeZone !== undefined ? { time_zone: timeZone } : {}),
    ...(weekendDays !== undefined ? { weekend_days: weekendDays } : {}),
    ...(dateFormat !== undefined ? { date_format: dateFormat } : {}),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("site_config")
    .update(patch)
    .eq("id", 1).select("id").maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Site configuration not found" });
  res.json({ message: "Config updated" });
});

router.get("/navigation", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("navigation_items").select("*").order("order", { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data });
});

router.get("/navigation/:id", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("navigation_items").select("*").eq("id", req.params.id).single();
  if (error || !data) return res.status(404).json({ error: "Navigation item not found" });
  res.json({ data });
});

router.post("/navigation", async (req: Request, res: Response) => {
  const { label, href, location, visible, order } = req.body;
  const { data, error } = await supabase
    .from("navigation_items")
    .insert({ label, href, location: location || "header", visible: visible !== false, order: order || 0 })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ data });
});

router.put("/navigation/:id", async (req: Request, res: Response) => {
  const { label, href, location, visible, order } = req.body;
  const { error } = await supabase
    .from("navigation_items")
    .update({ label, href, location, visible, order })
    .eq("id", req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Navigation updated" });
});

router.delete("/navigation/:id", async (req: Request, res: Response) => {
  const { error } = await supabase.from("navigation_items").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Navigation deleted" });
});

router.get("/seo", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("seo_settings").select("*").order("page_path");
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data });
});

router.put("/seo", async (req: Request, res: Response) => {
  const { settings } = req.body;
  if (!Array.isArray(settings)) return res.status(400).json({ error: "Settings must be an array" });

  for (const s of settings) {
    await supabase
      .from("seo_settings")
      .upsert({
        page_path: s.pagePath,
        locale: s.locale,
        meta_title: s.metaTitle,
        meta_description: s.metaDescription,
        og_image: s.ogImage || null,
      }, { onConflict: "page_path,locale" });
  }

  res.json({ message: "SEO settings updated" });
});

router.get("/services", async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("pillars")
    .select(`
      *,
      translations:pillar_translations!pillar_translations_pillar_id_fkey(*),
      services:services!services_pillar_id_fkey(
        *,
        translations:service_translations!service_translations_service_id_fkey(*)
      )
    `)
    .order("order", { ascending: true });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ data });
});

router.get("/services/:id", async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("services")
    .select(`*, translations:service_translations!service_translations_service_id_fkey(*)`)
    .eq("id", req.params.id)
    .single();

  if (error || !data) return res.status(404).json({ error: "Service not found" });
  res.json({ data });
});

router.put("/services/:id", async (req: Request, res: Response) => {
  const { name, order, translations } = req.body;
  if (name === undefined && order === undefined && !translations) {
    return res.status(400).json({ error: "Nothing to update" });
  }

  if (name !== undefined || order !== undefined) {
    const { error } = await supabase
      .from("services")
      .update({
        ...(name !== undefined ? { name } : {}),
        ...(order !== undefined ? { order } : {}),
      })
      .eq("id", req.params.id);
    if (error) return res.status(500).json({ error: error.message });
  }

  if (translations) {
    await supabase.from("service_translations").delete().eq("service_id", req.params.id);
    const inserts = Object.entries(translations).map(([locale, t]: [string, any]) => ({
      service_id: req.params.id,
      locale,
      name: t.name,
    }));
    const { error } = await supabase.from("service_translations").insert(inserts);
    if (error) return res.status(500).json({ error: error.message });
  }

  res.json({ message: "Service updated" });
});

router.delete("/services/:id", async (req: Request, res: Response) => {
  const { error } = await supabase.from("services").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Service deleted" });
});

router.post("/pillars", async (req: Request, res: Response) => {
  const { name, order, translations } = req.body;
  const label = typeof name === "string" ? name.trim() : "";
  if (!label) return res.status(400).json({ error: "Pillar name is required" });

  // `pillars` stores the canonical identity in `id`; it does not have a
  // `name` column. The display name belongs in pillar_translations.label.
  // Keep the id readable for links while adding a short random suffix so two
  // pillars with the same label can still be created safely.
  const baseId = label
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "pillar";
  const pillarId = `${baseId}-${randomUUID().slice(0, 8)}`;
  const pillarOrder = Number.isFinite(Number(order)) ? Number(order) : 0;

  const { data: pillar, error } = await supabase
    .from("pillars")
    .insert({ id: pillarId, index: String(pillarOrder + 1).padStart(2, "0"), order: pillarOrder })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  if (translations) {
    const inserts = Object.entries(translations).map(([locale, t]: [string, any]) => ({
      pillar_id: pillar.id,
      locale,
      label: typeof t?.label === "string" && t.label.trim() ? t.label.trim() : label,
      tagline: t.tagline || "",
      lede: t.lede || "",
    }));
    const { error: translationsError } = await supabase.from("pillar_translations").insert(inserts);
    if (translationsError) {
      await supabase.from("pillars").delete().eq("id", pillar.id);
      return res.status(500).json({ error: translationsError.message });
    }
  }

  res.status(201).json({ data: pillar });
});

router.delete("/pillars/:id", async (req: Request, res: Response) => {
  const { error } = await supabase.from("pillars").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Pillar deleted" });
});

router.put("/pillars/:id", async (req: Request, res: Response) => {
  const { translations } = req.body;
  if (!translations) return res.status(400).json({ error: "Translations required" });

  await supabase.from("pillar_translations").delete().eq("pillar_id", req.params.id);

  const inserts = Object.entries(translations).map(([locale, t]: [string, any]) => ({
    pillar_id: req.params.id,
    locale,
    label: typeof t?.label === "string" ? t.label.trim() : "Pillar",
    tagline: typeof t?.tagline === "string" ? t.tagline.trim() : "",
    lede: typeof t?.lede === "string" ? t.lede.trim() : "",
  }));

  const { error } = await supabase.from("pillar_translations").insert(inserts);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Pillar updated" });
});

router.post("/services", async (req: Request, res: Response) => {
  const { pillarId, name, order, translations } = req.body;

  const { data: service, error } = await supabase
    .from("services")
    .insert({ pillar_id: pillarId, name, order: order || 0 })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  if (translations) {
    const inserts = Object.entries(translations).map(([locale, t]: [string, any]) => ({
      service_id: service.id,
      locale,
      name: t.name,
    }));
    await supabase.from("service_translations").insert(inserts);
  }

  res.status(201).json({ data: service });
});

export default router;
