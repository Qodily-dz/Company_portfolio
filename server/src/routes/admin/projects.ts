import { Router, Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { supabase } from "../../lib/supabase.js";
import { projectSchema } from "../../validators/schemas.js";
import { isValidBase64Payload } from "../../lib/attachmentLimits.js";

const router = Router();
const CASE_STUDY_IMAGE_BUCKET = "case-study-images";
const MAX_CASE_STUDY_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function publicStorageUrl(bucket: string, path: string) {
  const base = process.env.SUPABASE_URL?.replace(/\/$/, "");
  return base ? `${base}/storage/v1/object/public/${bucket}/${path}` : "";
}

function shapeProject(p: any) {
  return {
    id: p.id,
    slug: p.slug,
    status: p.status,
    featured: p.featured,
    order: p.order,
    client: p.client,
    accentA: p.accent_a,
    accentB: p.accent_b,
    span: p.span,
    category: p.category,
    short: p.short,
    summary: p.summary,
    problem: p.problem,
    solution: p.solution,
    approach: p.approach,
    architecture: p.architecture || p.approach,
    design: p.design,
    product: p.product,
    outcome: p.outcome,
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
    technologies: (p.technologies || []).map((t: any) => t.technology),
    translations: (p.translations || []).reduce((acc: any, t: any) => {
      acc[t.locale] = { title: t.title, category: t.category, short: t.short, summary: t.summary, problem: t.problem, solution: t.solution, approach: t.approach, architecture: t.architecture || t.approach, design: t.design, product: t.product, outcome: t.outcome };
      return acc;
    }, {}),
  };
}

async function fetchProjectById(id: string) {
  return supabase
    .from("projects")
    .select(`
      *,
      translations:project_translations!project_translations_project_id_fkey(*),
      technologies:project_technologies!project_technologies_project_id_fkey(technology)
    `)
    .eq("id", id)
    .single();
}

/** Upload a case-study image to public storage and return a URL that can be
 * saved in the project's gallery JSON. The editor uploads before saving the
 * project, so the preview is a real hosted asset rather than a temporary blob.
 */
router.post("/images/upload", async (req: Request, res: Response) => {
  const { name, mimeType, fileBase64 } = req.body || {};
  if (typeof name !== "string" || typeof fileBase64 !== "string" || !fileBase64) {
    return res.status(400).json({ error: "Choose an image to upload." });
  }

  const normalizedMime = typeof mimeType === "string" ? mimeType.toLowerCase() : "";
  if (!ALLOWED_IMAGE_TYPES.has(normalizedMime)) {
    return res.status(400).json({ error: "Use a JPG, PNG, WebP, or GIF image." });
  }

  const encoded = fileBase64.replace(/^data:[^;]+;base64,/, "");
  if (!isValidBase64Payload(encoded)) return res.status(400).json({ error: "Could not read this image." });
  let buffer: Buffer;
  try {
    buffer = Buffer.from(encoded, "base64");
  } catch {
    return res.status(400).json({ error: "Could not read this image." });
  }
  if (!buffer.length) return res.status(400).json({ error: "The uploaded image is empty." });
  if (buffer.length > MAX_CASE_STUDY_IMAGE_BYTES) return res.status(413).json({ error: "Images must be 8 MB or smaller." });

  const safeName = name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120) || "case-study-image";
  const storagePath = `projects/${randomUUID()}-${safeName}`;
  try {
    // The bucket is created lazily so existing installations do not require a
    // separate migration before the first image upload.
    await supabase.storage.createBucket(CASE_STUDY_IMAGE_BUCKET, { public: true });
    const uploaded = await supabase.storage.from(CASE_STUDY_IMAGE_BUCKET).upload(storagePath, buffer, {
      contentType: normalizedMime,
      cacheControl: "31536000",
      upsert: false,
    });
    if (uploaded.error) return res.status(500).json({ error: uploaded.error.message });

    const url = publicStorageUrl(CASE_STUDY_IMAGE_BUCKET, storagePath);
    if (!url) {
      await supabase.storage.from(CASE_STUDY_IMAGE_BUCKET).remove([storagePath]);
      return res.status(500).json({ error: "Image storage is not configured." });
    }

    // Keep the asset discoverable in the existing media library as well.
    const media = await supabase.from("media").insert({ name: safeName, type: "image", size: buffer.length, url, uploaded_by: req.user?.userId || null }).select().single();
    if (media.error) {
      await supabase.storage.from(CASE_STUDY_IMAGE_BUCKET).remove([storagePath]);
      return res.status(500).json({ error: media.error.message });
    }
    return res.status(201).json({ data: { url, name: safeName, size: buffer.length, media: media.data } });
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Image upload failed." });
  }
});

router.get("/", async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("projects")
    .select(`
      *,
      translations:project_translations!project_translations_project_id_fkey(*),
      technologies:project_technologies!project_technologies_project_id_fkey(technology)
    `)
    .order("order", { ascending: true });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: (data || []).map(shapeProject) });
});

router.get("/:id", async (req: Request, res: Response) => {
  const { data, error } = await fetchProjectById(String(req.params.id));
  if (error || !data) return res.status(404).json({ error: "Project not found" });
  res.json({ data: shapeProject(data) });
});

router.post("/", async (req: Request, res: Response) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { translations, technologies, ...projectData } = parsed.data;

  const { data: project, error } = await supabase
    .from("projects")
    .insert({
      slug: projectData.slug,
      category: projectData.category,
      short: projectData.short,
      summary: projectData.summary,
      problem: projectData.problem,
      solution: projectData.solution,
      approach: projectData.approach,
      architecture: projectData.architecture || projectData.approach,
      design: projectData.design,
      product: projectData.product,
      outcome: projectData.outcome,
      gallery: Array.isArray(projectData.gallery) ? projectData.gallery : [],
      accent_a: projectData.accentA,
      accent_b: projectData.accentB,
      span: projectData.span,
      client: projectData.client,
      status: "DRAFT",
      featured: projectData.featured,
      order: projectData.order,
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  const translationsInserts = Object.entries(translations).map(([locale, t]) => ({
    project_id: project.id,
    locale,
    title: t.title,
    category: t.category,
    short: t.short,
    summary: t.summary,
    problem: t.problem,
    solution: t.solution,
    approach: t.approach,
    architecture: t.architecture || t.approach,
    design: t.design,
    product: t.product,
    outcome: t.outcome,
  }));

  const techInserts = technologies.map((technology) => ({
    project_id: project.id,
    technology,
  }));

  const translationResult = await supabase.from("project_translations").insert(translationsInserts);
  const technologyResult = techInserts.length ? await supabase.from("project_technologies").insert(techInserts) : { error: null };
  if (translationResult.error || technologyResult.error) {
    await supabase.from("projects").delete().eq("id", project.id);
    return res.status(500).json({ error: "Project content could not be saved" });
  }
  if (projectData.status !== "DRAFT") {
    const publication = await supabase.from("projects").update({ status: projectData.status }).eq("id", project.id);
    if (publication.error) return res.status(500).json({ error: "Project was saved as a draft; publication failed" });
  }

  res.status(201).json({ data: { ...project, status: projectData.status } });
});

router.put("/:id", async (req: Request, res: Response) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { translations, technologies, ...projectData } = parsed.data;

  const { error } = await supabase
    .from("projects")
    .update({
      slug: projectData.slug,
      category: projectData.category,
      short: projectData.short,
      summary: projectData.summary,
      problem: projectData.problem,
      solution: projectData.solution,
      approach: projectData.approach,
      architecture: projectData.architecture || projectData.approach,
      design: projectData.design,
      product: projectData.product,
      outcome: projectData.outcome,
      gallery: Array.isArray(projectData.gallery) ? projectData.gallery : [],
      accent_a: projectData.accentA,
      accent_b: projectData.accentB,
      span: projectData.span,
      client: projectData.client,
      status: projectData.status,
      featured: projectData.featured,
      order: projectData.order,
      updated_at: new Date().toISOString(),
    })
    .eq("id", req.params.id);

  if (error) return res.status(500).json({ error: error.message });

  const technologyDelete = await supabase.from("project_technologies").delete().eq("project_id", req.params.id);
  if (technologyDelete.error) return res.status(500).json({ error: "Project technologies could not be updated" });

  const translationsInserts = Object.entries(translations).map(([locale, t]) => ({
    project_id: req.params.id,
    locale,
    title: t.title,
    category: t.category,
    short: t.short,
    summary: t.summary,
    problem: t.problem,
    solution: t.solution,
    approach: t.approach,
    architecture: t.architecture || t.approach,
    design: t.design,
    product: t.product,
    outcome: t.outcome,
  }));

  const techInserts = technologies.map((technology) => ({
    project_id: req.params.id,
    technology,
  }));

  const translationResult = await supabase.from("project_translations").upsert(translationsInserts, { onConflict: "project_id,locale" });
  const technologyResult = techInserts.length ? await supabase.from("project_technologies").insert(techInserts) : { error: null };
  if (translationResult.error || technologyResult.error) return res.status(500).json({ error: "Project content could not be updated" });

  res.json({ message: "Project updated" });
});

router.delete("/:id", async (req: Request, res: Response) => {
  const { error } = await supabase.from("projects").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Project deleted" });
});

router.patch("/:id/featured", async (req: Request, res: Response) => {
  const { featured } = req.body;
  const { error } = await supabase
    .from("projects")
    .update({ featured, updated_at: new Date().toISOString() })
    .eq("id", req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Featured updated" });
});

router.patch("/:id/order", async (req: Request, res: Response) => {
  const { order } = req.body;
  const { error } = await supabase
    .from("projects")
    .update({ order, updated_at: new Date().toISOString() })
    .eq("id", req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Order updated" });
});

export default router;
