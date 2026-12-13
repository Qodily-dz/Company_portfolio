import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { Router, Request, Response } from "express";
import { supabase } from "../lib/supabase.js";
import {
  campaignSchema,
  campaignContentSchema,
  clientProjectSchema,
  clientSchema,
  freelancerSchema,
  leadCreateSchema,
  leadIngestSchema,
  leadUpdateSchema,
  payoutScheduleSchema,
  projectDocumentSchema,
  transactionSchema,
} from "../validators/schemas.js";

const admin = Router();
const ingest = Router();
const PROJECT_DOCUMENTS_BUCKET = "project-documents";

async function ensureProjectDocumentsBucket() {
  const { error } = await supabase.storage.createBucket(PROJECT_DOCUMENTS_BUCKET, { public: false });
  if (error && !/already exists/i.test(error.message)) throw new Error(error.message);
}

async function addSignedDocumentUrls<T extends { documents?: Array<Record<string, unknown>> }>(rows: T[]) {
  return Promise.all(rows.map(async (row) => ({
    ...row,
    documents: await Promise.all((row.documents || []).map(async (document) => {
      if (!document.storage_path) return document;
      const { data } = await supabase.storage.from(PROJECT_DOCUMENTS_BUCKET).createSignedUrl(String(document.storage_path), 3600);
      return data?.signedUrl ? { ...document, url: data.signedUrl } : document;
    })),
  })));
}

function actorId(req: Request) {
  return req.user?.userId || null;
}

async function audit(req: Request, entityType: string, entityId: string, action: string, afterData?: unknown) {
  await supabase.from("audit_logs").insert({
    actor_id: actorId(req),
    entity_type: entityType,
    entity_id: entityId,
    action,
    after_data: afterData || null,
  });
}

function mapLead(input: Record<string, unknown>) {
  const leadStage = input.leadStage || "NEW";
  const status = leadStage === "CONTACTED"
    ? "CONTACTED"
    : leadStage === "QUALIFIED" || leadStage === "PROPOSAL"
      ? "IN_DISCUSSION"
      : leadStage === "WON" || leadStage === "LOST" || leadStage === "CLOSED"
        ? "CLOSED"
        : "NEW";
  return {
    name: input.name,
    email: input.email || null,
    company: input.company || null,
    phone: input.phone || null,
    country: input.country || null,
    build: "Other",
    objective: input.objective || "",
    needs: [],
    budget: "Not sure",
    timeline: "Not sure",
    message: input.message || null,
    notes: input.notes || null,
    next_follow_up_at: input.nextFollowUpAt || null,
    lead_type: input.leadType || "CLIENT",
    lead_stage: leadStage,
    status,
    source: input.source || "manual",
    campaign_id: input.campaignId || null,
    utm_source: input.utmSource || null,
    utm_medium: input.utmMedium || null,
    utm_campaign: input.utmCampaign || null,
    utm_content: input.utmContent || null,
    utm_term: input.utmTerm || null,
    ...(input.receivedAt ? { created_at: input.receivedAt } : {}),
  };
}

admin.get("/leads", async (req: Request, res: Response) => {
  let query = supabase.from("contact_requests").select("*").is("archived_at", null).order("created_at", { ascending: false });
  if (typeof req.query.stage === "string") query = query.eq("lead_stage", req.query.stage);
  if (typeof req.query.source === "string") query = query.eq("source", req.query.source);
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.post("/leads", async (req: Request, res: Response) => {
  const parsed = leadCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid lead", details: parsed.error.flatten() });
  const payload = mapLead(parsed.data as unknown as Record<string, unknown>);
  const { data, error } = await supabase.from("contact_requests").insert(payload).select("*").single();
  if (error) return res.status(500).json({ error: error.message });
  await audit(req, "lead", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/leads/:id", async (req: Request, res: Response) => {
  const parsed = leadUpdateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid lead update", details: parsed.error.flatten() });
  const input = parsed.data;
  const compatibilityStatus = input.leadStage === "CONTACTED"
    ? "CONTACTED"
    : input.leadStage === "QUALIFIED" || input.leadStage === "PROPOSAL"
      ? "IN_DISCUSSION"
      : input.leadStage === "WON" || input.leadStage === "LOST" || input.leadStage === "CLOSED"
        ? "CLOSED"
        : "NEW";
  const patch: Record<string, unknown> = {
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.email !== undefined ? { email: input.email || null } : {}),
    ...(input.company !== undefined ? { company: input.company || null } : {}),
    ...(input.phone !== undefined ? { phone: input.phone || null } : {}),
    ...(input.country !== undefined ? { country: input.country || null } : {}),
    ...(input.leadType !== undefined ? { lead_type: input.leadType } : {}),
    ...(input.leadStage !== undefined ? { lead_stage: input.leadStage, status: compatibilityStatus } : {}),
    ...(input.ownerId !== undefined ? { owner_id: input.ownerId } : {}),
    ...(input.campaignId !== undefined ? { campaign_id: input.campaignId } : {}),
    ...(input.source !== undefined ? { source: input.source } : {}),
    ...(input.objective !== undefined ? { objective: input.objective } : {}),
    ...(input.notes !== undefined ? { notes: input.notes } : {}),
    ...(input.nextFollowUpAt !== undefined ? { next_follow_up_at: input.nextFollowUpAt } : {}),
    ...(input.receivedAt !== undefined ? { created_at: input.receivedAt } : {}),
    ...(input.lostReason !== undefined ? { lost_reason: input.lostReason } : {}),
    ...(input.clientId !== undefined ? { client_id: input.clientId } : {}),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("contact_requests").update(patch).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(404).json({ error: "Lead not found" });
  await audit(req, "lead", data.id, "updated", patch);
  res.json({ data });
});

admin.post("/leads/:id/convert", async (req: Request, res: Response) => {
  const parsed = clientSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid client", details: parsed.error.flatten() });
  const { data: client, error: clientError } = await supabase.from("clients").insert({
    name: parsed.data.name,
    company: parsed.data.company || null,
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
    country: parsed.data.country || null,
    notes: parsed.data.notes || null,
  }).select("*").single();
  if (clientError || !client) return res.status(500).json({ error: clientError?.message || "Failed to create client" });
  const { data: lead, error: leadError } = await supabase.from("contact_requests").update({
    client_id: client.id,
    lead_stage: "WON",
    status: "CLOSED",
    updated_at: new Date().toISOString(),
  }).eq("id", req.params.id).select("*").single();
  if (leadError || !lead) return res.status(404).json({ error: "Lead not found" });
  await audit(req, "lead", lead.id, "converted", { client_id: client.id });
  res.status(201).json({ data: { client, lead } });
});

admin.post("/leads/:id/archive", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("contact_requests").update({ archived_at: new Date().toISOString() }).eq("id", req.params.id).select("id").single();
  if (error || !data) return res.status(404).json({ error: "Lead not found" });
  await audit(req, "lead", data.id, "archived");
  res.json({ message: "Lead archived" });
});

admin.delete("/leads/:id", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("contact_requests").delete().eq("id", req.params.id).select("id").single();
  if (error || !data) return res.status(404).json({ error: "Lead not found" });
  await audit(req, "lead", data.id, "deleted");
  res.json({ message: "Lead deleted" });
});

admin.get("/campaigns", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("campaigns").select("*").order("created_at", { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.post("/campaigns", async (req: Request, res: Response) => {
  const parsed = campaignSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid campaign", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data, error } = await supabase.from("campaigns").insert({
    name: p.name, objective: p.objective, channel: p.channel, status: p.status, budget: p.budget ?? null,
    currency: p.currency, starts_at: p.startsAt || null, ends_at: p.endsAt || null, notes: p.notes || null,
  }).select("*").single();
  if (error) return res.status(500).json({ error: error.message });
  await audit(req, "campaign", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/campaigns/:id", async (req: Request, res: Response) => {
  const parsed = campaignSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid campaign", details: parsed.error.flatten() });
  const p = parsed.data;
  const patch = {
    ...(p.name !== undefined ? { name: p.name } : {}), ...(p.objective !== undefined ? { objective: p.objective } : {}),
    ...(p.channel !== undefined ? { channel: p.channel } : {}), ...(p.status !== undefined ? { status: p.status } : {}),
    ...(p.budget !== undefined ? { budget: p.budget } : {}), ...(p.currency !== undefined ? { currency: p.currency } : {}),
    ...(p.startsAt !== undefined ? { starts_at: p.startsAt } : {}), ...(p.endsAt !== undefined ? { ends_at: p.endsAt } : {}),
    ...(p.notes !== undefined ? { notes: p.notes } : {}), updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("campaigns").update(patch).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(404).json({ error: "Campaign not found" });
  await audit(req, "campaign", data.id, "updated", patch);
  res.json({ data });
});

admin.get("/campaigns/:id/content", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("campaign_content").select("*, owner:admin_users(id,name,email)").eq("campaign_id", req.params.id).order("planned_at", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.post("/campaigns/:id/content", async (req: Request, res: Response) => {
  const parsed = campaignContentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid campaign content", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data, error } = await supabase.from("campaign_content").insert({
    campaign_id: req.params.id, title: p.title, content_type: p.contentType, platforms: p.platforms, status: p.status,
    caption: p.caption, hashtags: p.hashtags, call_to_action: p.callToAction, link_url: p.linkUrl || null,
    script: p.script, production_notes: p.productionNotes, asset_url: p.assetUrl || null, asset_name: p.assetName || null,
    asset_mime: p.assetMime || null, owner_id: p.ownerId || null, planned_at: p.plannedAt || null,
    published_url: p.publishedUrl || null, review_notes: p.reviewNotes, tags: p.tags,
  }).select("*, owner:admin_users(id,name,email)").single();
  if (error) return res.status(500).json({ error: error.message });
  await audit(req, "campaign_content", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/campaign-content/:id", async (req: Request, res: Response) => {
  const parsed = campaignContentSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid campaign content", details: parsed.error.flatten() });
  const p = parsed.data;
  const patch = {
    ...(p.title !== undefined ? { title: p.title } : {}), ...(p.contentType !== undefined ? { content_type: p.contentType } : {}),
    ...(p.platforms !== undefined ? { platforms: p.platforms } : {}), ...(p.status !== undefined ? { status: p.status } : {}),
    ...(p.caption !== undefined ? { caption: p.caption } : {}), ...(p.hashtags !== undefined ? { hashtags: p.hashtags } : {}),
    ...(p.callToAction !== undefined ? { call_to_action: p.callToAction } : {}), ...(p.linkUrl !== undefined ? { link_url: p.linkUrl || null } : {}),
    ...(p.script !== undefined ? { script: p.script } : {}), ...(p.productionNotes !== undefined ? { production_notes: p.productionNotes } : {}),
    ...(p.assetUrl !== undefined ? { asset_url: p.assetUrl || null } : {}), ...(p.assetName !== undefined ? { asset_name: p.assetName || null } : {}),
    ...(p.assetMime !== undefined ? { asset_mime: p.assetMime || null } : {}), ...(p.ownerId !== undefined ? { owner_id: p.ownerId || null } : {}),
    ...(p.plannedAt !== undefined ? { planned_at: p.plannedAt || null } : {}), ...(p.publishedUrl !== undefined ? { published_url: p.publishedUrl || null } : {}),
    ...(p.reviewNotes !== undefined ? { review_notes: p.reviewNotes } : {}), ...(p.tags !== undefined ? { tags: p.tags } : {}), updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("campaign_content").update(patch).eq("id", req.params.id).select("*, owner:admin_users(id,name,email)").single();
  if (error || !data) return res.status(404).json({ error: "Campaign content not found" });
  await audit(req, "campaign_content", data.id, "updated", patch);
  res.json({ data });
});

admin.delete("/campaign-content/:id", async (req: Request, res: Response) => {
  const { data, error } = await supabase.from("campaign_content").delete().eq("id", req.params.id).select("id").single();
  if (error || !data) return res.status(404).json({ error: "Campaign content not found" });
  await audit(req, "campaign_content", data.id, "deleted");
  res.json({ message: "Campaign content deleted" });
});

admin.get("/clients", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("clients").select("*").order("created_at", { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.post("/clients", async (req: Request, res: Response) => {
  const parsed = clientSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid client", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data, error } = await supabase.from("clients").insert({ name: p.name, company: p.company || null, email: p.email || null, phone: p.phone || null, country: p.country || null, notes: p.notes || null }).select("*").single();
  if (error) return res.status(500).json({ error: error.message });
  await audit(req, "client", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/clients/:id", async (req: Request, res: Response) => {
  const parsed = clientSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid client", details: parsed.error.flatten() });
  const p = parsed.data;
  const patch = {
    ...(p.name !== undefined ? { name: p.name } : {}),
    ...(p.company !== undefined ? { company: p.company || null } : {}),
    ...(p.email !== undefined ? { email: p.email || null } : {}),
    ...(p.phone !== undefined ? { phone: p.phone || null } : {}),
    ...(p.country !== undefined ? { country: p.country || null } : {}),
    ...(p.notes !== undefined ? { notes: p.notes || null } : {}),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("clients").update(patch).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(404).json({ error: "Client not found" });
  await audit(req, "client", data.id, "updated", patch);
  res.json({ data });
});

admin.delete("/clients/:id", async (req: Request, res: Response) => {
  const { error } = await supabase.from("clients").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Client deleted" });
});

admin.get("/client-projects", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("client_projects").select("*, client:clients(*), lead:contact_requests(id, name, email, company, lead_stage), documents:project_documents(*), assignments:project_freelancers(*, freelancer:freelancers(*), payouts:payout_schedules(*))").order("updated_at", { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: await addSignedDocumentUrls(data || []) });
});

admin.post("/client-projects", async (req: Request, res: Response) => {
  const parsed = clientProjectSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid client project", details: parsed.error.flatten() });
  const p = parsed.data;
  if (!p.clientId && !p.leadId) return res.status(400).json({ error: "Link the project to a client or lead before saving" });
  const { data, error } = await supabase.from("client_projects").insert({
    name: p.name, client_id: p.clientId || null, lead_id: p.leadId || null, portfolio_project_id: p.portfolioProjectId || null,
    status: p.status, progress_percent: p.progressPercent, agreed_price: p.agreedPrice, currency: p.currency,
    starts_at: p.startsAt || null, due_at: p.dueAt || null, description: p.description || "", notes: p.notes || null,
  }).select("*").single();
  if (error) return res.status(500).json({ error: error.message });
  await audit(req, "client_project", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/client-projects/:id", async (req: Request, res: Response) => {
  const parsed = clientProjectSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid client project", details: parsed.error.flatten() });
  const p = parsed.data;
  if (p.clientId === null && p.leadId === null) return res.status(400).json({ error: "A project must remain linked to a client or lead" });
  const patch = {
    ...(p.name !== undefined ? { name: p.name } : {}), ...(p.clientId !== undefined ? { client_id: p.clientId } : {}),
    ...(p.leadId !== undefined ? { lead_id: p.leadId } : {}),
    ...(p.portfolioProjectId !== undefined ? { portfolio_project_id: p.portfolioProjectId } : {}), ...(p.status !== undefined ? { status: p.status } : {}),
    ...(p.progressPercent !== undefined ? { progress_percent: p.progressPercent } : {}), ...(p.agreedPrice !== undefined ? { agreed_price: p.agreedPrice } : {}),
    ...(p.currency !== undefined ? { currency: p.currency } : {}), ...(p.startsAt !== undefined ? { starts_at: p.startsAt } : {}),
    ...(p.dueAt !== undefined ? { due_at: p.dueAt } : {}), ...(p.notes !== undefined ? { notes: p.notes } : {}),
    ...(p.description !== undefined ? { description: p.description } : {}),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("client_projects").update(patch).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(404).json({ error: "Client project not found" });
  await audit(req, "client_project", data.id, "updated", patch);
  res.json({ data });
});

admin.delete("/client-projects/:id", async (req: Request, res: Response) => {
  const { error } = await supabase.from("client_projects").delete().eq("id", req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Client project deleted" });
});

admin.post("/client-projects/:id/documents", async (req: Request, res: Response) => {
  const parsed = projectDocumentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid project document", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data, error } = await supabase.from("project_documents").insert({
    project_id: req.params.id,
    name: p.name,
    document_type: p.documentType,
    url: p.url,
    mime_type: p.mimeType || null,
    notes: p.notes || null,
  }).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to add project document" });
  await audit(req, "project_document", data.id, "created", data);
  res.status(201).json({ data });
});

admin.post("/client-projects/:id/documents/upload", async (req: Request, res: Response) => {
  const { name, documentType = "PROPOSAL", mimeType = "application/pdf", notes = "", fileBase64 } = req.body || {};
  if (!name || typeof name !== "string" || !fileBase64 || typeof fileBase64 !== "string") {
    return res.status(400).json({ error: "name and fileBase64 are required" });
  }
  if (mimeType !== "application/pdf") return res.status(400).json({ error: "Only PDF uploads are supported for proposal documents" });
  const encoded = fileBase64.replace(/^data:application\/pdf;base64,/, "");
  const buffer = Buffer.from(encoded, "base64");
  if (!buffer.length) return res.status(400).json({ error: "The uploaded PDF is empty" });
  if (buffer.length > 7 * 1024 * 1024) return res.status(413).json({ error: "PDF uploads must be 7 MB or smaller" });
  if (buffer.subarray(0, 4).toString() !== "%PDF") return res.status(400).json({ error: "The uploaded file is not a valid PDF" });
  try {
    await ensureProjectDocumentsBucket();
    const safeName = name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").slice(0, 140) || "proposal.pdf";
    const storagePath = `${req.params.id}/${Date.now()}-${randomUUID()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from(PROJECT_DOCUMENTS_BUCKET).upload(storagePath, buffer, { contentType: mimeType, upsert: false });
    if (uploadError) return res.status(500).json({ error: uploadError.message });
    const { data, error } = await supabase.from("project_documents").insert({ project_id: req.params.id, name, document_type: documentType, url: "", storage_path: storagePath, mime_type: mimeType, notes }).select("*").single();
    if (error || !data) {
      await supabase.storage.from(PROJECT_DOCUMENTS_BUCKET).remove([storagePath]);
      return res.status(500).json({ error: error?.message || "Failed to save uploaded document" });
    }
    const { data: signed } = await supabase.storage.from(PROJECT_DOCUMENTS_BUCKET).createSignedUrl(storagePath, 3600);
    await audit(req, "project_document", data.id, "created", data);
    res.status(201).json({ data: signed?.signedUrl ? { ...data, url: signed.signedUrl } : data });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Failed to upload project document" });
  }
});

admin.delete("/client-projects/:projectId/documents/:documentId", async (req: Request, res: Response) => {
  const { data: document } = await supabase.from("project_documents").select("storage_path").eq("id", req.params.documentId).eq("project_id", req.params.projectId).maybeSingle();
  if (document?.storage_path) await supabase.storage.from(PROJECT_DOCUMENTS_BUCKET).remove([document.storage_path]);
  const { error } = await supabase.from("project_documents").delete().eq("id", req.params.documentId).eq("project_id", req.params.projectId);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: "Project document deleted" });
});

admin.get("/search", async (req: Request, res: Response) => {
  const rawQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (rawQuery.length < 2) return res.json({ data: [] });
  const query = rawQuery.replace(/[%,_]/g, " ").slice(0, 80);
  const offset=Math.max(0,Math.min(990,Number(req.query.offset)||0));
  const pattern = `%${query}%`;
  const [leads, projects, clients, campaigns] = await Promise.all([
    supabase.from("contact_requests").select("id,name,company,email,lead_stage").is("archived_at", null).or(`name.ilike.${pattern},company.ilike.${pattern},email.ilike.${pattern}`).limit(offset+11),
    supabase.from("client_projects").select("id,name,status,description").or(`name.ilike.${pattern},description.ilike.${pattern}`).limit(offset+11),
    supabase.from("clients").select("id,name,company,email").or(`name.ilike.${pattern},company.ilike.${pattern},email.ilike.${pattern}`).limit(offset+11),
    supabase.from("campaigns").select("id,name,channel,status").or(`name.ilike.${pattern},channel.ilike.${pattern}`).limit(offset+11),
  ]);
  const results = [
    ...(leads.data || []).map((row) => ({ id: row.id, title: row.name, subtitle: row.company || row.email || row.lead_stage, kind: "Lead", section: "leads" })),
    ...(projects.data || []).map((row) => ({ id: row.id, title: row.name, subtitle: row.status, kind: "Client project", section: "client-projects" })),
    ...(clients.data || []).map((row) => ({ id: row.id, title: row.company || row.name, subtitle: row.email || "Client", kind: "Client", section: "client-projects" })),
    ...(campaigns.data || []).map((row) => ({ id: row.id, title: row.name, subtitle: row.channel || row.status, kind: "Campaign", section: "campaigns" })),
  ];
  if([leads,projects,clients,campaigns].some(r=>r.error)) return res.status(500).json({error:"Search unavailable."});
  res.json({ data: results.slice(offset,offset+10),more:results.length>offset+10 });
});

admin.get("/activity", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("audit_logs").select("id,entity_type,entity_id,action,created_at,actor:admin_users(name)").order("created_at", { ascending: false }).limit(10);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.get("/freelancers", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("freelancers").select("*, assignments:project_freelancers(project:client_projects(id,name,status,progress_percent))").order("name");
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.post("/freelancers", async (req: Request, res: Response) => {
  const parsed = freelancerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid freelancer", details: parsed.error.flatten() });
  const p = parsed.data;
  const { data, error } = await supabase.from("freelancers").insert({ documents:p.documents || [], name: p.name, email: p.email || null, phone: p.phone || null, country: p.country || null, skills: p.skills, status: p.status, notes: p.notes || null, messaging_url: p.messagingUrl || null }).select("*").single();
  if (error) return res.status(500).json({ error: error.message });
  await audit(req, "freelancer", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/freelancers/:id", async (req: Request, res: Response) => {
  const parsed = freelancerSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid freelancer", details: parsed.error.flatten() });
  const p = parsed.data;
  const patch = {
    ...(p.name !== undefined ? { name: p.name } : {}), ...(p.email !== undefined ? { email: p.email } : {}), ...(p.phone !== undefined ? { phone: p.phone } : {}),
    ...(p.country !== undefined ? { country: p.country } : {}), ...(p.skills !== undefined ? { skills: p.skills } : {}), ...(p.status !== undefined ? { status: p.status } : {}),
    ...(p.notes !== undefined ? { notes: p.notes } : {}), ...(p.documents !== undefined ? { documents:p.documents } : {}), ...(p.messagingUrl !== undefined ? { messaging_url: p.messagingUrl } : {}), updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("freelancers").update(patch).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(404).json({ error: "Freelancer not found" });
  await audit(req, "freelancer", data.id, "updated", patch);
  res.json({ data });
});

admin.post("/client-projects/:id/freelancers", async (req: Request, res: Response) => {
  const freelancerId = typeof req.body?.freelancerId === "string" ? req.body.freelancerId : "";
  const poolSharePercent = Number(req.body?.poolSharePercent);
  if (!freelancerId || !Number.isFinite(poolSharePercent) || poolSharePercent < 0 || poolSharePercent > 100) return res.status(400).json({ error: "Invalid freelancer assignment" });
  const { data, error } = await supabase.from("project_freelancers").insert({ project_id: req.params.id, freelancer_id: freelancerId, pool_share_percent: poolSharePercent }).select("*").single();
  if (error) return res.status(500).json({ error: error.message });
  await supabase.from("payout_schedules").insert([
    { project_freelancer_id: data.id, label: "Kickoff", percent_of_payout: 10, status: "PLANNED" },
    { project_freelancer_id: data.id, label: "Accepted delivery", percent_of_payout: 90, status: "PLANNED" },
  ]);
  await audit(req, "project_freelancer", data.id, "created", data);
  res.status(201).json({ data });
});

admin.get("/freelancers/:id/files", async (req,res) => {
  const folder="freelancers/"+req.params.id;
  const bucket=supabase.storage.from(PROJECT_DOCUMENTS_BUCKET);
  const {data,error}=await bucket.list(folder);
  if(error)return res.status(500).json({error:"Could not load documents."});
  const files=data.filter(f=>f.id);
  if(!files.length)return res.json({data:[]});
  const signed=await bucket.createSignedUrls(files.map(f=>folder+"/"+f.name),600);
  if(signed.error)return res.status(500).json({error:"Could not open documents."});
  res.json({data:signed.data.map((f,i)=>({url:f.signedUrl,name:files[i].name.slice(37)}))});
});
admin.post("/freelancers/:id/files", async (req,res) => {
  const file=req.body;
  if(typeof file?.name!=="string" || typeof file.content!=="string") return res.status(400).json({error:"Choose a PDF."});
  const bytes=Buffer.from(file.content,"base64");
  if(bytes.length>7*1024*1024 || bytes.subarray(0,5).toString()!=="%PDF-")return res.status(400).json({error:"Choose a PDF under 7 MB."});
  const person=await supabase.from("freelancers").select("id").eq("id",req.params.id).maybeSingle();
  if(!person.data)return res.status(404).json({error:"Freelancer not found."});
  const name=file.name.replace(/[^a-zA-Z0-9._-]/g,"-").slice(-120);
  const {error}=await supabase.storage.from(PROJECT_DOCUMENTS_BUCKET).upload("freelancers/"+person.data.id+"/"+randomUUID()+"-"+name,bytes,{contentType:"application/pdf"});
  if(error)return res.status(500).json({error:"Could not store the PDF."});
  res.status(201).json({data:{name}});
});
admin.delete("/freelancers/:id", async (req,res) => {
  const {data,error}=await supabase.from("freelancers").delete().eq("id",req.params.id).select("id").maybeSingle();
  if(error) return res.status(409).json({error:"Assigned freelancers must be kept for project and payout history."});
  if(!data) return res.status(404).json({error:"Freelancer not found."});
  await audit(req,"freelancer",data.id,"deleted");
  res.json({data});
});
admin.post("/payouts", async (req,res) => {
  const {label,amount,freelancerId,dueAt}=req.body;
  if(typeof label!=="string" || !label.trim() || label.length>120 || typeof freelancerId!=="string" || !Number.isFinite(amount) || amount<=0 || amount>9999999999.99) return res.status(400).json({error:"Choose a freelancer, label and positive DZD amount."});
  const {data,error}=await supabase.from("payout_schedules").insert({freelancer_id:freelancerId,label:label.trim(),amount_dzd:amount,due_at:dueAt||null,status:"PLANNED"}).select("id").single();
  if(error) return res.status(400).json({error:"Could not schedule payout."});
  await audit(req,"payout",data.id,"created");
  res.status(201).json({data});
});
admin.get("/payouts", async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("payout_schedules").select("*, freelancer:freelancers(id,name), assignment:project_freelancers(*, project:client_projects(*), freelancer:freelancers(*))").order("due_at", { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.patch("/payouts/:id", async (req: Request, res: Response) => {
  const parsed = payoutScheduleSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid payout", details: parsed.error.flatten() });
  const p = parsed.data;
  const patch = {
    ...(p.label !== undefined ? { label: p.label } : {}), ...(p.percentOfPayout !== undefined ? { percent_of_payout: p.percentOfPayout } : {}),
    ...(p.dueAt !== undefined ? { due_at: p.dueAt } : {}), ...(p.status !== undefined ? { status: p.status, paid_at: p.status === "PAID" ? new Date().toISOString() : null } : {}),
    ...(p.notes !== undefined ? { notes: p.notes } : {}),
  };
  const { data, error } = await supabase.from("payout_schedules").update(patch).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(404).json({ error: "Payout not found" });
  await audit(req, "payout", data.id, "updated", patch);
  res.json({ data });
});

admin.get("/finance", async (req: Request, res: Response) => {
  let query = supabase.from("financial_transactions").select("*").order("occurred_on", { ascending: false }).order("created_at", { ascending: false });
  if (typeof req.query.direction === "string") query = query.eq("direction", req.query.direction);
  if (typeof req.query.status === "string") query = query.eq("status", req.query.status);
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: data || [] });
});

admin.post("/finance", async (req: Request, res: Response) => {
  const parsed = transactionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid transaction", details: parsed.error.flatten() });
  const p = parsed.data;
  if (p.status === "VOIDED") return res.status(400).json({ error: "Create the transaction first, then use the void action if it must be voided." });
  if (p.direction === "REFUND" && !p.reversesTransactionId) {
    return res.status(400).json({ error: "Refunds must be linked to the original transaction." });
  }
  if (p.reversesTransactionId) {
    const { data: original, error: originalError } = await supabase
      .from("financial_transactions")
      .select("id, status, direction, currency")
      .eq("id", p.reversesTransactionId)
      .maybeSingle();
    if (originalError || !original) return res.status(400).json({ error: "The original transaction could not be found." });
    if (original.status === "VOIDED") return res.status(400).json({ error: "A voided transaction cannot be refunded." });
    if (p.direction !== "REFUND") return res.status(400).json({ error: "Only refund transactions can reference an original transaction." });
    if (p.currency !== original.currency) return res.status(400).json({ error: "Refunds must use the original transaction currency." });
  }
  const { data, error } = await supabase.from("financial_transactions").insert({
    direction: p.direction, status: p.status, category: p.category, description: p.description, amount: p.amount, currency: p.currency,
    occurred_on: p.occurredOn || new Date().toISOString().slice(0, 10), project_id: p.projectId || null, campaign_id: p.campaignId || null,
    freelancer_id: p.freelancerId || null, external_reference: p.externalReference || null, reverses_transaction_id: p.reversesTransactionId || null, created_by: actorId(req),
  }).select("*").single();
  if (error) return res.status(500).json({ error: error.message });
  await audit(req, "financial_transaction", data.id, "created", data);
  res.status(201).json({ data });
});

admin.patch("/finance/:id", async (req: Request, res: Response) => {
  const parsed = transactionSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid transaction update", details: parsed.error.flatten() });
  const { data: existing, error: existingError } = await supabase.from("financial_transactions").select("*").eq("id", req.params.id).maybeSingle();
  if (existingError || !existing) return res.status(404).json({ error: "Transaction not found" });
  if (existing.status === "VOIDED") return res.status(409).json({ error: "Voided transactions cannot be edited." });
  if (existing.status === "SETTLED") return res.status(409).json({ error: "Settled transactions cannot be edited. Void it and create a corrective entry instead." });

  const p = parsed.data;
  const finalDirection = p.direction ?? existing.direction;
  const finalCurrency = p.currency ?? existing.currency;
  const finalReverseId = p.reversesTransactionId !== undefined ? p.reversesTransactionId : existing.reverses_transaction_id;
  if (finalDirection === "REFUND" && !finalReverseId) return res.status(400).json({ error: "Refunds must be linked to the original transaction." });
  if (finalReverseId) {
    if (finalReverseId === req.params.id) return res.status(400).json({ error: "A transaction cannot refund itself." });
    const { data: original, error: originalError } = await supabase.from("financial_transactions").select("id, status, direction, currency").eq("id", finalReverseId).maybeSingle();
    if (originalError || !original) return res.status(400).json({ error: "The original transaction could not be found." });
    if (original.status === "VOIDED") return res.status(400).json({ error: "A voided transaction cannot be refunded." });
    if (finalDirection !== "REFUND") return res.status(400).json({ error: "Only refund transactions can reference an original transaction." });
    if (finalCurrency !== original.currency) return res.status(400).json({ error: "Refunds must use the original transaction currency." });
  }
  if (p.status === "VOIDED") return res.status(400).json({ error: "Use the void action to void a transaction." });

  const patch: Record<string, unknown> = {
    ...(p.direction !== undefined ? { direction: p.direction } : {}),
    ...(p.status !== undefined ? { status: p.status } : {}),
    ...(p.category !== undefined ? { category: p.category } : {}),
    ...(p.description !== undefined ? { description: p.description } : {}),
    ...(p.amount !== undefined ? { amount: p.amount } : {}),
    ...(p.currency !== undefined ? { currency: p.currency } : {}),
    ...(p.occurredOn !== undefined ? { occurred_on: p.occurredOn || null } : {}),
    ...(p.projectId !== undefined ? { project_id: p.projectId || null } : {}),
    ...(p.campaignId !== undefined ? { campaign_id: p.campaignId || null } : {}),
    ...(p.freelancerId !== undefined ? { freelancer_id: p.freelancerId || null } : {}),
    ...(p.externalReference !== undefined ? { external_reference: p.externalReference || null } : {}),
    ...(p.reversesTransactionId !== undefined ? { reverses_transaction_id: p.reversesTransactionId || null } : {}),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase.from("financial_transactions").update(patch).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(500).json({ error: error?.message || "Failed to update transaction" });
  await audit(req, "financial_transaction", data.id, "updated", { before: existing, after: data });
  res.json({ data });
});

admin.patch("/finance/:id/void", async (req: Request, res: Response) => {
  const { data: existing, error: existingError } = await supabase.from("financial_transactions").select("id, status").eq("id", req.params.id).maybeSingle();
  if (existingError || !existing) return res.status(404).json({ error: "Transaction not found" });
  if (existing.status === "VOIDED") return res.status(409).json({ error: "Transaction is already voided." });
  const { data, error } = await supabase.from("financial_transactions").update({ status: "VOIDED", updated_at: new Date().toISOString() }).eq("id", req.params.id).select("*").single();
  if (error || !data) return res.status(404).json({ error: "Transaction not found" });
  await audit(req, "financial_transaction", data.id, "voided", data);
  res.json({ data });
});

ingest.post("/", async (req: Request, res: Response) => {
  const secret = process.env.LEAD_INGEST_SECRET || process.env.JWT_SECRET;
  if (!secret) return res.status(503).json({ error: "Lead ingestion is not configured" });
  const signature = req.header("x-lead-signature") || "";
  const expected = createHmac("sha256", secret).update(JSON.stringify(req.body)).digest("hex");
  const signaturesMatch = signature.length === expected.length && timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  if (!signaturesMatch) return res.status(401).json({ error: "Invalid signature" });

  const parsed = leadIngestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid lead event", details: parsed.error.flatten() });
  const event = parsed.data;
  const { data: existing } = await supabase.from("lead_events").select("id, lead_id, status").eq("provider", event.provider).eq("external_event_id", event.eventId).maybeSingle();
  if (existing) return res.status(200).json({ duplicate: true, leadId: existing.lead_id });

  const { data: eventRow, error: eventError } = await supabase.from("lead_events").insert({ provider: event.provider, external_event_id: event.eventId, payload: req.body, status: "RECEIVED" }).select("id").single();
  if (eventError || !eventRow) return res.status(500).json({ error: eventError?.message || "Failed to receive lead event" });

  const email = event.lead.email?.toLowerCase();
  let lead = email ? (await supabase.from("contact_requests").select("*").ilike("email", email).is("archived_at", null).limit(1).maybeSingle()).data : null;
  if (!lead) {
    const payload = mapLead({ ...event.lead, source: event.lead.source || event.provider });
    const inserted = await supabase.from("contact_requests").insert(payload).select("*").single();
    if (inserted.error || !inserted.data) {
      await supabase.from("lead_events").update({ status: "FAILED", error: inserted.error?.message || "Failed to create lead" }).eq("id", eventRow.id);
      return res.status(500).json({ error: "Failed to create lead" });
    }
    lead = inserted.data;
  }
  await supabase.from("lead_events").update({ status: "PROCESSED", lead_id: lead.id, processed_at: new Date().toISOString() }).eq("id", eventRow.id);
  res.status(201).json({ data: lead });
});

export { admin as operationsAdminRouter, ingest as leadIngestRouter };
